-- Buyer wallet (internal, DEMO balance - not an e-money product): top-ups through VNPAY sandbox, paying an order from the balance, refunds of wallet payments back to the wallet.
-- Money is whole VND in bigint, never float. The balance is a projection that moves in the same transaction as an append-only ledger entry and is checked against the ledger.
-- V1..V18 are untouched. A top-up has its OWN table (payments.order_id is NOT NULL and a top-up is not an order payment); both flows draw their provider references from one registry.

CREATE TABLE wallets (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  user_id uuid NOT NULL,
  currency text DEFAULT 'VND' NOT NULL,
  balance bigint DEFAULT 0 NOT NULL,
  version integer DEFAULT 1 NOT NULL,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  updated_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT wallets_user_uq UNIQUE (user_id),
  CONSTRAINT wallets_currency_check CHECK (currency = 'VND'),
  CONSTRAINT wallets_balance_check CHECK (balance >= 0),
  CONSTRAINT wallets_version_check CHECK (version > 0),
  CONSTRAINT wallets_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
);

-- One registry for every reference / transaction the provider sees, whichever flow made it: a reference or a provider transaction belongs to exactly ONE order payment or ONE top-up.
CREATE TABLE provider_references (
  reference text NOT NULL PRIMARY KEY,
  flow text NOT NULL,
  subject_id uuid NOT NULL,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT provider_references_flow_values CHECK (flow IN ('ORDER_PAYMENT', 'WALLET_TOPUP'))
);
CREATE TABLE provider_transactions (
  provider_code text NOT NULL,
  provider_mode text NOT NULL,
  transaction_id text NOT NULL,
  flow text NOT NULL,
  subject_id uuid NOT NULL,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  PRIMARY KEY (provider_code, provider_mode, transaction_id),
  CONSTRAINT provider_transactions_flow_values CHECK (flow IN ('ORDER_PAYMENT', 'WALLET_TOPUP'))
);
CREATE TRIGGER immutable_provider_references BEFORE UPDATE OR DELETE ON provider_references FOR EACH ROW EXECUTE FUNCTION deny_history_change();
CREATE TRIGGER immutable_provider_transactions BEFORE UPDATE OR DELETE ON provider_transactions FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE TABLE wallet_topups (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  wallet_id uuid NOT NULL,
  user_id uuid NOT NULL,
  request_key text NOT NULL,
  request_hash text NOT NULL,
  amount bigint NOT NULL,
  provider_code text NOT NULL,
  provider_mode text NOT NULL,
  merchant_reference text NOT NULL,
  provider_transaction_id text,
  confirmed_amount bigint,
  status text NOT NULL,
  initiated_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  dispatched_at timestamptz,
  verified_at timestamptz,
  last_provider_event_at timestamptz,
  reconciliation_due_at timestamptz,
  last_reconciled_at timestamptz,
  reconciliation_note text,
  failure_code text,
  version integer DEFAULT 1 NOT NULL,
  CONSTRAINT wallet_topups_hash_check CHECK (request_hash ~ '^[0-9a-f]{64}$'),
  CONSTRAINT wallet_topups_amount_check CHECK (amount > 0),
  CONSTRAINT wallet_topups_confirmed_check CHECK (confirmed_amount IS NULL OR confirmed_amount > 0),
  CONSTRAINT wallet_topups_provider_check CHECK ((provider_code = 'VNPAY' AND provider_mode = 'SANDBOX') OR (provider_code = 'NEXUS_PAYMENT_SIMULATOR' AND provider_mode = 'SIMULATED')),
  CONSTRAINT wallet_topups_status_values CHECK (status IN ('PENDING', 'UNKNOWN', 'SUCCEEDED', 'FAILED')),
  CONSTRAINT wallet_topups_success_check CHECK ((status = 'SUCCEEDED') = (confirmed_amount IS NOT NULL AND verified_at IS NOT NULL AND provider_transaction_id IS NOT NULL)),
  CONSTRAINT wallet_topups_version_check CHECK (version > 0),
  CONSTRAINT wallet_topups_key_uq UNIQUE (wallet_id, request_key),
  CONSTRAINT wallet_topups_reference_uq UNIQUE (provider_code, provider_mode, merchant_reference),
  CONSTRAINT wallet_topups_transaction_uq UNIQUE (provider_code, provider_mode, provider_transaction_id),
  CONSTRAINT wallet_topups_wallet_fk FOREIGN KEY (wallet_id) REFERENCES wallets (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT wallet_topups_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX wallet_topups_of_user ON wallet_topups (user_id, initiated_at DESC);
CREATE INDEX wallet_topups_due ON wallet_topups (reconciliation_due_at) WHERE status IN ('PENDING', 'UNKNOWN');
CREATE TRIGGER retain_wallet_topups BEFORE DELETE ON wallet_topups FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE FUNCTION guard_wallet_topup() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
 IF ROW(NEW.id, NEW.wallet_id, NEW.user_id, NEW.request_key, NEW.request_hash, NEW.amount, NEW.provider_code, NEW.provider_mode, NEW.merchant_reference, NEW.initiated_at)
    IS DISTINCT FROM ROW(OLD.id, OLD.wallet_id, OLD.user_id, OLD.request_key, OLD.request_hash, OLD.amount, OLD.provider_code, OLD.provider_mode, OLD.merchant_reference, OLD.initiated_at)
   THEN RAISE EXCEPTION 'A top-up identity and amount are immutable'; END IF;
 IF OLD.status = 'SUCCEEDED' AND ROW(NEW.status, NEW.confirmed_amount, NEW.provider_transaction_id, NEW.verified_at) IS DISTINCT FROM ROW(OLD.status, OLD.confirmed_amount, OLD.provider_transaction_id, OLD.verified_at)
   THEN RAISE EXCEPTION 'A succeeded top-up cannot change'; END IF;
 IF OLD.status = 'FAILED' AND NEW.status <> 'FAILED' THEN RAISE EXCEPTION 'A failed top-up is final'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER state_wallet_topups BEFORE UPDATE ON wallet_topups FOR EACH ROW EXECUTE FUNCTION guard_wallet_topup();

CREATE TABLE wallet_ledger (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  seq bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  wallet_id uuid NOT NULL,
  entry_type text NOT NULL,
  source text NOT NULL,
  amount bigint NOT NULL,
  balance_after bigint NOT NULL,
  operation_key text NOT NULL,
  topup_id uuid,
  payment_id uuid,
  refund_id uuid,
  reference text NOT NULL,
  actor_id uuid,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT wallet_ledger_operation_uq UNIQUE (operation_key),
  CONSTRAINT wallet_ledger_entry_values CHECK (entry_type IN ('CREDIT', 'DEBIT')),
  CONSTRAINT wallet_ledger_amount_check CHECK (amount > 0 AND balance_after >= 0),
  CONSTRAINT wallet_ledger_source_check CHECK (
    (source = 'TOPUP' AND entry_type = 'CREDIT' AND topup_id IS NOT NULL AND payment_id IS NULL AND refund_id IS NULL) OR
    (source = 'ORDER_PAYMENT' AND entry_type = 'DEBIT' AND payment_id IS NOT NULL AND topup_id IS NULL AND refund_id IS NULL) OR
    (source = 'REFUND' AND entry_type = 'CREDIT' AND refund_id IS NOT NULL AND topup_id IS NULL AND payment_id IS NULL)),
  CONSTRAINT wallet_ledger_wallet_fk FOREIGN KEY (wallet_id) REFERENCES wallets (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT wallet_ledger_topup_fk FOREIGN KEY (topup_id) REFERENCES wallet_topups (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT wallet_ledger_payment_fk FOREIGN KEY (payment_id) REFERENCES payments (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT wallet_ledger_refund_fk FOREIGN KEY (refund_id) REFERENCES refunds (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT wallet_ledger_actor_fk FOREIGN KEY (actor_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
);
-- Each money event moves the balance exactly once: a top-up credits once, an order payment debits once, a refund credits once.
CREATE UNIQUE INDEX wallet_ledger_one_topup ON wallet_ledger (topup_id) WHERE topup_id IS NOT NULL;
CREATE UNIQUE INDEX wallet_ledger_one_payment ON wallet_ledger (payment_id) WHERE payment_id IS NOT NULL;
CREATE UNIQUE INDEX wallet_ledger_one_refund ON wallet_ledger (refund_id) WHERE refund_id IS NOT NULL;
CREATE UNIQUE INDEX wallet_ledger_seq ON wallet_ledger (seq);
CREATE INDEX wallet_ledger_of_wallet ON wallet_ledger (wallet_id, seq DESC);
CREATE TRIGGER immutable_wallet_ledger BEFORE UPDATE OR DELETE ON wallet_ledger FOR EACH ROW EXECUTE FUNCTION deny_history_change();

-- The balance equals the ledger (credits - debits) and the last entry's balance_after, checked at commit for every wallet touched.
CREATE FUNCTION assert_wallet(p_wallet uuid) RETURNS void LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE w wallets; total bigint; last_after bigint;
BEGIN
 SELECT * INTO w FROM wallets WHERE id = p_wallet;
 IF NOT FOUND THEN RETURN; END IF;
 SELECT coalesce(sum(CASE entry_type WHEN 'CREDIT' THEN amount ELSE -amount END), 0) INTO total FROM wallet_ledger WHERE wallet_id = p_wallet;
 SELECT balance_after INTO last_after FROM wallet_ledger WHERE wallet_id = p_wallet ORDER BY seq DESC LIMIT 1;
 IF w.balance <> total THEN RAISE EXCEPTION 'Wallet balance differs from its ledger'; END IF;
 IF last_after IS NOT NULL AND last_after <> w.balance THEN RAISE EXCEPTION 'Wallet balance differs from the last ledger entry'; END IF;
END $$;
CREATE FUNCTION guard_wallet_consistency() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
 IF TG_TABLE_NAME = 'wallets' THEN PERFORM assert_wallet(NEW.id); ELSE PERFORM assert_wallet(NEW.wallet_id); END IF;
 RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER wallet_consistency AFTER INSERT OR UPDATE ON wallets DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_wallet_consistency();
CREATE CONSTRAINT TRIGGER wallet_ledger_consistency AFTER INSERT ON wallet_ledger DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_wallet_consistency();
-- Only a wallet that is created empty or moved by a ledger entry in the same transaction can change.
CREATE FUNCTION guard_wallet_identity() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id, NEW.user_id, NEW.currency, NEW.created_at) IS DISTINCT FROM ROW(OLD.id, OLD.user_id, OLD.currency, OLD.created_at) THEN RAISE EXCEPTION 'A wallet identity is immutable'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER freeze_wallets BEFORE UPDATE ON wallets FOR EACH ROW EXECUTE FUNCTION guard_wallet_identity();
CREATE TRIGGER retain_wallets BEFORE DELETE ON wallets FOR EACH ROW EXECUTE FUNCTION deny_history_change();

-- Wallet payments and wallet refunds are providers of their own in the existing payment / refund tables.
DO $$
DECLARE c record;
BEGIN
  FOR c IN SELECT conname FROM pg_constraint WHERE conrelid = 'payments'::regclass AND contype = 'c' AND pg_get_constraintdef(oid) LIKE '%SANDBOX%' AND pg_get_constraintdef(oid) LIKE '%provider_mode%' LOOP
    EXECUTE format('ALTER TABLE payments DROP CONSTRAINT %I', c.conname);
  END LOOP;
  FOR c IN SELECT conname FROM pg_constraint WHERE conrelid = 'payments'::regclass AND contype = 'c' AND pg_get_constraintdef(oid) LIKE '%provider_code%' AND pg_get_constraintdef(oid) LIKE '%NEXUS_PAYMENT_SIMULATOR%' LOOP
    EXECUTE format('ALTER TABLE payments DROP CONSTRAINT %I', c.conname);
  END LOOP;
  FOR c IN SELECT conname FROM pg_constraint WHERE conrelid = 'refunds'::regclass AND contype = 'c' AND pg_get_constraintdef(oid) LIKE '%SANDBOX%' AND pg_get_constraintdef(oid) LIKE '%provider_mode%' LOOP
    EXECUTE format('ALTER TABLE refunds DROP CONSTRAINT %I', c.conname);
  END LOOP;
END $$;
ALTER TABLE payments ADD CONSTRAINT payments_provider_code_values CHECK (provider_code IN ('VNPAY', 'NEXUS_PAYMENT_SIMULATOR', 'NEXUS_WALLET'));
ALTER TABLE payments ADD CONSTRAINT payments_provider_mode_values CHECK (provider_mode IN ('SANDBOX', 'SIMULATED', 'WALLET'));
ALTER TABLE payments ADD CONSTRAINT payments_wallet_provider CHECK ((provider_mode = 'WALLET') = (provider_code = 'NEXUS_WALLET'));
ALTER TABLE refunds ADD CONSTRAINT refunds_provider_mode_values CHECK (provider_mode IN ('SANDBOX', 'SIMULATED', 'WALLET'));
ALTER TABLE refunds ADD CONSTRAINT refunds_wallet_provider CHECK (provider_mode IS DISTINCT FROM 'WALLET' OR provider_code = 'NEXUS_WALLET');

GRANT SELECT, INSERT, UPDATE ON wallets, wallet_topups TO nexus_app;
GRANT SELECT, INSERT ON wallet_ledger, provider_references, provider_transactions TO nexus_app;
