-- Marketplace rules, part 2 (seller programme): staff verification, trust level override, VIP/PRO packages paid from the seller's own balance.
-- Additive: V1..V32 untouched. The trust LEVEL itself is computed from verification + history (never stored as a purchasable thing); only a staff override is stored.

CREATE TABLE seller_profiles (
  seller_id uuid NOT NULL PRIMARY KEY,
  verification_status text DEFAULT 'NONE' NOT NULL,
  verification_note text,
  requested_at timestamptz,
  verified_at timestamptz,
  verified_by uuid,
  enhanced boolean DEFAULT false NOT NULL,
  level_override integer,
  version integer DEFAULT 1 NOT NULL,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  updated_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT seller_profiles_status CHECK (verification_status IN ('NONE', 'PENDING', 'VERIFIED', 'REJECTED')),
  CONSTRAINT seller_profiles_override CHECK (level_override IS NULL OR level_override BETWEEN 0 AND 3),
  CONSTRAINT seller_profiles_verified CHECK ((verification_status = 'VERIFIED') = (verified_at IS NOT NULL)),
  CONSTRAINT seller_profiles_seller_fk FOREIGN KEY (seller_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT seller_profiles_by_fk FOREIGN KEY (verified_by) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
);

CREATE TABLE seller_packages (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  seller_id uuid NOT NULL,
  package_code text NOT NULL,
  started_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  expires_at timestamptz NOT NULL,
  price_amount bigint NOT NULL,
  purchase_reference text NOT NULL,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT seller_packages_code CHECK (package_code IN ('VIP', 'PRO')),
  CONSTRAINT seller_packages_price CHECK (price_amount > 0),
  CONSTRAINT seller_packages_window CHECK (expires_at > started_at),
  CONSTRAINT seller_packages_ref_uq UNIQUE (purchase_reference),
  CONSTRAINT seller_packages_seller_fk FOREIGN KEY (seller_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX seller_packages_seller ON seller_packages (seller_id, expires_at DESC);
CREATE TRIGGER immutable_seller_packages BEFORE UPDATE OR DELETE ON seller_packages FOR EACH ROW EXECUTE FUNCTION deny_history_change();

ALTER TABLE seller_fund_ledger DROP CONSTRAINT seller_fund_ledger_type;
ALTER TABLE seller_fund_ledger ADD CONSTRAINT seller_fund_ledger_type CHECK (entry_type IN ('ORDER_RELEASE', 'WITHDRAW_HOLD', 'WITHDRAW_SETTLE', 'WITHDRAW_RELEASE', 'PACKAGE_PURCHASE'));
ALTER TABLE seller_fund_ledger DROP CONSTRAINT seller_fund_ledger_subject;
ALTER TABLE seller_fund_ledger ADD CONSTRAINT seller_fund_ledger_subject CHECK (
  (entry_type = 'ORDER_RELEASE' AND order_id IS NOT NULL AND withdrawal_id IS NULL)
  OR (entry_type IN ('WITHDRAW_HOLD', 'WITHDRAW_SETTLE', 'WITHDRAW_RELEASE') AND withdrawal_id IS NOT NULL)
  OR (entry_type = 'PACKAGE_PURCHASE' AND order_id IS NULL AND withdrawal_id IS NULL));

CREATE OR REPLACE FUNCTION assert_seller_funds(p_seller uuid) RETURNS void LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE f seller_funds; l seller_fund_ledger;
BEGIN
  SELECT * INTO f FROM seller_funds WHERE seller_id = p_seller;
  SELECT * INTO l FROM seller_fund_ledger WHERE seller_id = p_seller ORDER BY seq DESC LIMIT 1;
  IF NOT FOUND THEN
    IF f.seller_id IS NOT NULL AND (f.available <> 0 OR f.withdrawing <> 0 OR f.withdrawn <> 0) THEN RAISE EXCEPTION 'Seller funds differ from an empty ledger'; END IF;
    RETURN;
  END IF;
  IF f.seller_id IS NULL OR ROW(f.available, f.withdrawing, f.withdrawn) IS DISTINCT FROM ROW(l.available_after, l.withdrawing_after, l.withdrawn_after) THEN RAISE EXCEPTION 'Seller funds differ from their ledger'; END IF;
  IF EXISTS (
    SELECT 1 FROM (SELECT entry_type, amount, available_after a, withdrawing_after w, withdrawn_after d,
                          lag(available_after, 1, 0::bigint) OVER (ORDER BY seq) pa, lag(withdrawing_after, 1, 0::bigint) OVER (ORDER BY seq) pw, lag(withdrawn_after, 1, 0::bigint) OVER (ORDER BY seq) pd
                   FROM seller_fund_ledger WHERE seller_id = p_seller) c
    WHERE NOT ((c.entry_type = 'ORDER_RELEASE'    AND c.a = c.pa + c.amount AND c.w = c.pw AND c.d = c.pd)
            OR (c.entry_type = 'WITHDRAW_HOLD'    AND c.a = c.pa - c.amount AND c.w = c.pw + c.amount AND c.d = c.pd)
            OR (c.entry_type = 'WITHDRAW_SETTLE'  AND c.a = c.pa AND c.w = c.pw - c.amount AND c.d = c.pd + c.amount)
            OR (c.entry_type = 'WITHDRAW_RELEASE' AND c.a = c.pa + c.amount AND c.w = c.pw - c.amount AND c.d = c.pd)
            OR (c.entry_type = 'PACKAGE_PURCHASE' AND c.a = c.pa - c.amount AND c.w = c.pw AND c.d = c.pd))) THEN
    RAISE EXCEPTION 'Seller fund ledger entries do not follow each other';
  END IF;
END $$;

CREATE OR REPLACE FUNCTION guard_withdrawal_ledger() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE w seller_withdrawals;
BEGIN
  IF NEW.entry_type = 'ORDER_RELEASE' THEN RETURN NEW; END IF;
  IF NEW.entry_type = 'PACKAGE_PURCHASE' THEN
    IF NOT EXISTS (SELECT 1 FROM seller_packages p WHERE p.purchase_reference = NEW.reference AND p.seller_id = NEW.seller_id AND p.price_amount = NEW.amount) THEN RAISE EXCEPTION 'A package purchase needs its package'; END IF;
    RETURN NEW;
  END IF;
  SELECT * INTO w FROM seller_withdrawals WHERE id = NEW.withdrawal_id;
  IF NOT FOUND OR w.seller_id <> NEW.seller_id OR w.amount <> NEW.amount THEN RAISE EXCEPTION 'A withdrawal entry must match its withdrawal'; END IF;
  IF NEW.entry_type = 'WITHDRAW_SETTLE' AND w.status <> 'SUCCEEDED' THEN RAISE EXCEPTION 'Only a SUCCEEDED withdrawal settles'; END IF;
  IF NEW.entry_type = 'WITHDRAW_RELEASE' AND w.status <> 'FAILED' THEN RAISE EXCEPTION 'Only a FAILED withdrawal gives the money back'; END IF;
  RETURN NEW;
END $$;

GRANT SELECT, INSERT, UPDATE ON seller_profiles TO nexus_app;
GRANT SELECT, INSERT ON seller_packages TO nexus_app;

INSERT INTO permissions(id,code,description) VALUES
 (md5('permission:SELLER.PROGRAM.VIEW')::uuid,'SELLER.PROGRAM.VIEW','Seller sees their trust level, limits and packages'),
 (md5('permission:SELLER.VERIFY.REQUEST')::uuid,'SELLER.VERIFY.REQUEST','Seller asks staff to verify their profile'),
 (md5('permission:SELLER.PACKAGE.BUY')::uuid,'SELLER.PACKAGE.BUY','Seller buys a VIP/PRO package from their balance'),
 (md5('permission:SELLER.VERIFY')::uuid,'SELLER.VERIFY','Staff verifies sellers and sets their trust level');
INSERT INTO role_permissions(role_id,permission_id) VALUES
 (md5('role:SELLER')::uuid,md5('permission:SELLER.PROGRAM.VIEW')::uuid),
 (md5('role:SELLER')::uuid,md5('permission:SELLER.VERIFY.REQUEST')::uuid),
 (md5('role:SELLER')::uuid,md5('permission:SELLER.PACKAGE.BUY')::uuid),
 (md5('role:SUPPORT')::uuid,md5('permission:SELLER.VERIFY')::uuid),
 (md5('role:ADMIN')::uuid,md5('permission:SELLER.VERIFY')::uuid);
