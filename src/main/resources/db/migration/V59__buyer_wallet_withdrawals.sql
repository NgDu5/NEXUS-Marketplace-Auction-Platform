-- Buyer wallet withdrawals (a SIMULATED bank transfer: no real money leaves anywhere). Everything around the transfer behaves like the real thing: a linked bank account whose holder name is looked up and
-- must be the account owner's, limits, the money leaving the balance at request time (so it cannot be spent twice), a durable reference, a bank that answers after a few seconds, a failure that
-- gives the money back exactly once, and an unclear answer that keeps the money held until a later query settles it. Only the last hop (the bank) is the simulator, behind its own port.

INSERT INTO permissions(id, code, description) VALUES
 (md5('permission:WALLET.WITHDRAW')::uuid, 'WALLET.WITHDRAW', 'Buyer links a bank account and withdraws the wallet balance (simulated bank transfer)');
INSERT INTO role_permissions(role_id, permission_id) VALUES
 (md5('role:BUYER')::uuid, md5('permission:WALLET.WITHDRAW')::uuid);

CREATE TABLE wallet_bank_accounts (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  user_id uuid NOT NULL,
  bank_code text NOT NULL,
  account_number text NOT NULL,
  account_holder text NOT NULL,
  status text DEFAULT 'ACTIVE' NOT NULL,
  verified_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  removed_at timestamptz,
  CONSTRAINT wallet_bank_accounts_bank_check CHECK (bank_code ~ '^[A-Z0-9]{2,12}$'),
  CONSTRAINT wallet_bank_accounts_number_check CHECK (account_number ~ '^[0-9]{6,19}$'),
  CONSTRAINT wallet_bank_accounts_holder_check CHECK (length(btrim(account_holder)) >= 2),
  CONSTRAINT wallet_bank_accounts_status_values CHECK (status IN ('ACTIVE', 'REMOVED')),
  CONSTRAINT wallet_bank_accounts_removed_check CHECK ((status = 'REMOVED') = (removed_at IS NOT NULL)),
  CONSTRAINT wallet_bank_accounts_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
);
CREATE UNIQUE INDEX wallet_bank_accounts_active_uq ON wallet_bank_accounts (user_id, bank_code, account_number) WHERE status = 'ACTIVE';
CREATE INDEX wallet_bank_accounts_of_user ON wallet_bank_accounts (user_id, created_at DESC);
CREATE TRIGGER retain_wallet_bank_accounts BEFORE DELETE ON wallet_bank_accounts FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE TABLE wallet_withdrawals (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  wallet_id uuid NOT NULL,
  user_id uuid NOT NULL,
  account_id uuid NOT NULL,
  request_key text NOT NULL,
  request_hash text NOT NULL,
  amount bigint NOT NULL,
  bank_code text NOT NULL,
  account_number text NOT NULL,
  account_holder text NOT NULL,
  reference text NOT NULL,
  status text DEFAULT 'PROCESSING' NOT NULL,
  requested_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  due_at timestamptz NOT NULL,
  submitted_at timestamptz,
  finished_at timestamptz,
  last_checked_at timestamptz,
  bank_transaction_id text,
  failure_code text,
  note text,
  version integer DEFAULT 1 NOT NULL,
  CONSTRAINT wallet_withdrawals_amount_check CHECK (amount > 0),
  CONSTRAINT wallet_withdrawals_hash_check CHECK (request_hash ~ '^[0-9a-f]{64}$'),
  CONSTRAINT wallet_withdrawals_status_values CHECK (status IN ('PROCESSING', 'UNKNOWN', 'SUCCEEDED', 'FAILED')),
  CONSTRAINT wallet_withdrawals_success_check CHECK ((status = 'SUCCEEDED') = (bank_transaction_id IS NOT NULL)),
  CONSTRAINT wallet_withdrawals_final_check CHECK ((status IN ('SUCCEEDED', 'FAILED')) = (finished_at IS NOT NULL)),
  CONSTRAINT wallet_withdrawals_version_check CHECK (version > 0),
  CONSTRAINT wallet_withdrawals_key_uq UNIQUE (wallet_id, request_key),
  CONSTRAINT wallet_withdrawals_reference_uq UNIQUE (reference),
  CONSTRAINT wallet_withdrawals_wallet_fk FOREIGN KEY (wallet_id) REFERENCES wallets (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT wallet_withdrawals_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT wallet_withdrawals_account_fk FOREIGN KEY (account_id) REFERENCES wallet_bank_accounts (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX wallet_withdrawals_of_user ON wallet_withdrawals (user_id, requested_at DESC);
CREATE INDEX wallet_withdrawals_open ON wallet_withdrawals (due_at) WHERE status IN ('PROCESSING', 'UNKNOWN');
CREATE TRIGGER retain_wallet_withdrawals BEFORE DELETE ON wallet_withdrawals FOR EACH ROW EXECUTE FUNCTION deny_history_change();

-- What was asked never changes, and a final result is final.
CREATE FUNCTION guard_wallet_withdrawal() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
 IF ROW(NEW.id, NEW.wallet_id, NEW.user_id, NEW.account_id, NEW.request_key, NEW.request_hash, NEW.amount, NEW.bank_code, NEW.account_number, NEW.account_holder, NEW.reference, NEW.requested_at)
    IS DISTINCT FROM ROW(OLD.id, OLD.wallet_id, OLD.user_id, OLD.account_id, OLD.request_key, OLD.request_hash, OLD.amount, OLD.bank_code, OLD.account_number, OLD.account_holder, OLD.reference, OLD.requested_at)
   THEN RAISE EXCEPTION 'A withdrawal request is immutable'; END IF;
 IF OLD.status IN ('SUCCEEDED', 'FAILED') AND NEW.status <> OLD.status THEN RAISE EXCEPTION 'A final withdrawal cannot change'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER state_wallet_withdrawals BEFORE UPDATE ON wallet_withdrawals FOR EACH ROW EXECUTE FUNCTION guard_wallet_withdrawal();

-- The wallet ledger gains two sources: the money leaving the balance when the withdrawal is requested (DEBIT), and, only if the bank refuses it, the same money coming back (CREDIT). Each moves once.
ALTER TABLE wallet_ledger ADD COLUMN withdrawal_id uuid;
ALTER TABLE wallet_ledger ADD CONSTRAINT wallet_ledger_withdrawal_fk FOREIGN KEY (withdrawal_id) REFERENCES wallet_withdrawals (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE wallet_ledger DROP CONSTRAINT wallet_ledger_source_check;
ALTER TABLE wallet_ledger ADD CONSTRAINT wallet_ledger_source_check CHECK (
    (source = 'TOPUP' AND entry_type = 'CREDIT' AND topup_id IS NOT NULL AND payment_id IS NULL AND refund_id IS NULL AND withdrawal_id IS NULL) OR
    (source = 'ORDER_PAYMENT' AND entry_type = 'DEBIT' AND payment_id IS NOT NULL AND topup_id IS NULL AND refund_id IS NULL AND withdrawal_id IS NULL) OR
    (source = 'REFUND' AND entry_type = 'CREDIT' AND refund_id IS NOT NULL AND topup_id IS NULL AND payment_id IS NULL AND withdrawal_id IS NULL) OR
    (source = 'WITHDRAWAL' AND entry_type = 'DEBIT' AND withdrawal_id IS NOT NULL AND topup_id IS NULL AND payment_id IS NULL AND refund_id IS NULL) OR
    (source = 'WITHDRAWAL_RETURN' AND entry_type = 'CREDIT' AND withdrawal_id IS NOT NULL AND topup_id IS NULL AND payment_id IS NULL AND refund_id IS NULL));
CREATE UNIQUE INDEX wallet_ledger_one_withdrawal ON wallet_ledger (withdrawal_id) WHERE source = 'WITHDRAWAL';
CREATE UNIQUE INDEX wallet_ledger_one_withdrawal_return ON wallet_ledger (withdrawal_id) WHERE source = 'WITHDRAWAL_RETURN';

GRANT SELECT, INSERT, UPDATE ON wallet_bank_accounts, wallet_withdrawals TO nexus_app;
