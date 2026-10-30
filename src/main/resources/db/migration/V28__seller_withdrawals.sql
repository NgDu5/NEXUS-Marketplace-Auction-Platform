-- HCJJ0T-92: a Seller withdraws their AVAILABLE balance by themselves, no administrator approval per request. Only the DEMO PayoutSimulator is ever called: no bank, no real money, and never the VNPAY
-- collection API. A request first moves the money atomically from available to withdrawing (ledger WITHDRAW_HOLD); SUCCEEDED settles it (WITHDRAW_SETTLE), FAILED gives it back once
-- (WITHDRAW_RELEASE), UNKNOWN keeps it withdrawing until a verified answer arrives and is never resent. One request key = one withdrawal.

CREATE TABLE seller_withdrawals (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  seller_id uuid NOT NULL,
  amount bigint NOT NULL,
  request_key text NOT NULL,
  request_hash text NOT NULL,
  status text NOT NULL,
  provider text DEFAULT 'PAYOUT_SIMULATOR' NOT NULL,
  provider_reference text,
  demo boolean DEFAULT true NOT NULL,
  failure_reason text,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  submitted_at timestamptz,
  completed_at timestamptz,
  version integer DEFAULT 1 NOT NULL,
  CONSTRAINT seller_withdrawals_key_uq UNIQUE (seller_id, request_key),
  CONSTRAINT seller_withdrawals_amount CHECK (amount > 0),
  CONSTRAINT seller_withdrawals_status CHECK (status IN ('PROCESSING', 'SUCCEEDED', 'FAILED', 'UNKNOWN')),
  CONSTRAINT seller_withdrawals_provider CHECK (provider = 'PAYOUT_SIMULATOR' AND demo),
  CONSTRAINT seller_withdrawals_final CHECK ((status IN ('SUCCEEDED', 'FAILED')) = (completed_at IS NOT NULL)),
  CONSTRAINT seller_withdrawals_seller_fk FOREIGN KEY (seller_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX seller_withdrawals_by_seller ON seller_withdrawals (seller_id, created_at DESC);
CREATE INDEX seller_withdrawals_open ON seller_withdrawals (created_at) WHERE status IN ('PROCESSING', 'UNKNOWN');
CREATE TRIGGER retain_seller_withdrawals BEFORE DELETE ON seller_withdrawals FOR EACH ROW EXECUTE FUNCTION deny_history_change();

-- Final withdrawals never change; the amount and owner never change at all.
CREATE FUNCTION guard_withdrawal_change() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
  IF ROW(NEW.id, NEW.seller_id, NEW.amount, NEW.request_key, NEW.request_hash, NEW.created_at) IS DISTINCT FROM ROW(OLD.id, OLD.seller_id, OLD.amount, OLD.request_key, OLD.request_hash, OLD.created_at)
    THEN RAISE EXCEPTION 'A withdrawal request is never rewritten'; END IF;
  IF OLD.status IN ('SUCCEEDED', 'FAILED') THEN RAISE EXCEPTION 'A final withdrawal is immutable'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER withdrawal_state_guard BEFORE UPDATE ON seller_withdrawals FOR EACH ROW EXECUTE FUNCTION guard_withdrawal_change();

-- A hold/settle/release entry must belong to a withdrawal of this Seller for exactly that amount, in the matching state.
CREATE FUNCTION guard_withdrawal_ledger() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE w seller_withdrawals;
BEGIN
  IF NEW.entry_type = 'ORDER_RELEASE' THEN RETURN NEW; END IF;
  SELECT * INTO w FROM seller_withdrawals WHERE id = NEW.withdrawal_id;
  IF NOT FOUND OR w.seller_id <> NEW.seller_id OR w.amount <> NEW.amount THEN RAISE EXCEPTION 'A withdrawal entry must match its withdrawal'; END IF;
  IF NEW.entry_type = 'WITHDRAW_SETTLE' AND w.status <> 'SUCCEEDED' THEN RAISE EXCEPTION 'Only a SUCCEEDED withdrawal settles'; END IF;
  IF NEW.entry_type = 'WITHDRAW_RELEASE' AND w.status <> 'FAILED' THEN RAISE EXCEPTION 'Only a FAILED withdrawal gives the money back'; END IF;
  RETURN NEW;
END $$;
CREATE CONSTRAINT TRIGGER withdrawal_ledger_guard AFTER INSERT ON seller_fund_ledger DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_withdrawal_ledger();
ALTER TABLE seller_fund_ledger ADD CONSTRAINT seller_fund_ledger_withdrawal_fk FOREIGN KEY (withdrawal_id) REFERENCES seller_withdrawals (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

-- Only an approved Seller can withdraw (seller-gated permission); anyone with PAYABLE.VIEW can read their list.
INSERT INTO permissions(id, code, description, seller_gated) VALUES
 (md5('permission:WITHDRAWAL.CREATE')::uuid, 'WITHDRAWAL.CREATE', 'Approved Seller withdraws available balance through the DEMO PayoutSimulator', true);
INSERT INTO role_permissions(role_id, permission_id) VALUES (md5('role:SELLER')::uuid, md5('permission:WITHDRAWAL.CREATE')::uuid);

GRANT SELECT, INSERT, UPDATE ON seller_withdrawals TO nexus_app;
