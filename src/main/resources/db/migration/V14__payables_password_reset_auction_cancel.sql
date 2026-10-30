-- Business audit 2026-10-15, slice 5 (NX-17 seller payable, NX-18 password reset and login throttling, NX-19 auction cancellation).

-- ---------------------------------------------------------------- NX-17: what the seller is owed
-- The platform fee in force when the order is created is stored on the order (a later policy change never rewrites it).
ALTER TABLE orders ADD COLUMN platform_fee_bps integer DEFAULT 0 NOT NULL CHECK (platform_fee_bps BETWEEN 0 AND 3000);
CREATE OR REPLACE FUNCTION freeze_orders() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id,NEW.order_number,NEW.buyer_id,NEW.seller_id,NEW.seller_name_snapshot,NEW.source,NEW.auction_id,NEW.checkout_key,NEW.request_hash,NEW.total_amount,NEW.shipping_fee,NEW.shipping_quote_reference,NEW.payment_due_at,NEW.recipient_name,NEW.recipient_phone,NEW.delivery_address,NEW.delivery_country,NEW.pickup_address_id,NEW.pickup_contact_name_snapshot,NEW.pickup_contact_phone_snapshot,NEW.pickup_address_snapshot,NEW.created_at,NEW.delivery_address_id,NEW.delivery_province_code,NEW.delivery_province_name,NEW.delivery_ward_code,NEW.delivery_ward_name,NEW.platform_fee_bps)
   IS DISTINCT FROM ROW(OLD.id,OLD.order_number,OLD.buyer_id,OLD.seller_id,OLD.seller_name_snapshot,OLD.source,OLD.auction_id,OLD.checkout_key,OLD.request_hash,OLD.total_amount,OLD.shipping_fee,OLD.shipping_quote_reference,OLD.payment_due_at,OLD.recipient_name,OLD.recipient_phone,OLD.delivery_address,OLD.delivery_country,OLD.pickup_address_id,OLD.pickup_contact_name_snapshot,OLD.pickup_contact_phone_snapshot,OLD.pickup_address_snapshot,OLD.created_at,OLD.delivery_address_id,OLD.delivery_province_code,OLD.delivery_province_name,OLD.delivery_ward_code,OLD.delivery_ward_name,OLD.platform_fee_bps)
 THEN RAISE EXCEPTION 'orders identity/snapshot immutable'; END IF; RETURN NEW;
END $$;

-- One payable per order, created once when the order COMPLETES (never for cancelled/refunded orders, never while a complaint is open).
-- goods = items total, shipping is carrier money (not the seller's), fee = floor(goods * bps / 10000). PAID_OUT is a SIMULATED payout.
CREATE TABLE seller_payables (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  order_id uuid NOT NULL,
  seller_id uuid NOT NULL,
  goods_amount bigint NOT NULL CHECK (goods_amount > 0),
  shipping_fee bigint NOT NULL CHECK (shipping_fee >= 0),
  fee_bps integer NOT NULL CHECK (fee_bps BETWEEN 0 AND 3000),
  platform_fee bigint NOT NULL CHECK (platform_fee >= 0),
  net_amount bigint NOT NULL CHECK (net_amount > 0),
  status text NOT NULL CHECK (status IN ('PENDING', 'PAID_OUT')),
  eligible_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  payout_reference text,
  paid_out_at timestamptz,
  paid_out_by uuid,
  version integer DEFAULT 1 NOT NULL CHECK (version > 0),
  CONSTRAINT seller_payables_uq1 UNIQUE (order_id),
  CHECK (net_amount = goods_amount - platform_fee),
  CHECK ((status = 'PAID_OUT') = (payout_reference IS NOT NULL AND paid_out_at IS NOT NULL AND paid_out_by IS NOT NULL))
);
ALTER TABLE seller_payables ADD CONSTRAINT seller_payables_fk1 FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE seller_payables ADD CONSTRAINT seller_payables_fk2 FOREIGN KEY (seller_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE seller_payables ADD CONSTRAINT seller_payables_fk3 FOREIGN KEY (paid_out_by) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE INDEX seller_payables_by_seller ON seller_payables(seller_id, status, eligible_at DESC);
CREATE TRIGGER retain_seller_payables BEFORE DELETE ON seller_payables FOR EACH ROW EXECUTE FUNCTION deny_history_change();
CREATE FUNCTION guard_payable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id,NEW.order_id,NEW.seller_id,NEW.goods_amount,NEW.shipping_fee,NEW.fee_bps,NEW.platform_fee,NEW.net_amount,NEW.eligible_at) IS DISTINCT FROM ROW(OLD.id,OLD.order_id,OLD.seller_id,OLD.goods_amount,OLD.shipping_fee,OLD.fee_bps,OLD.platform_fee,OLD.net_amount,OLD.eligible_at)
   THEN RAISE EXCEPTION 'payable amounts immutable'; END IF;
 IF OLD.status='PAID_OUT' THEN RAISE EXCEPTION 'A paid-out payable is final'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER state_seller_payables BEFORE UPDATE ON seller_payables FOR EACH ROW EXECUTE FUNCTION guard_payable();
GRANT SELECT, INSERT, UPDATE ON seller_payables TO nexus_app;

-- ---------------------------------------------------------------- NX-18: password reset and login throttling
-- Only the hash of a reset token is stored; a token is single-use and short-lived.
CREATE TABLE password_reset_tokens (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  user_id uuid NOT NULL,
  token_hash text NOT NULL CHECK (token_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  CONSTRAINT password_reset_tokens_uq1 UNIQUE (token_hash),
  CHECK (expires_at > created_at)
);
ALTER TABLE password_reset_tokens ADD CONSTRAINT password_reset_tokens_fk1 FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE INDEX password_reset_tokens_by_user ON password_reset_tokens(user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE ON password_reset_tokens TO nexus_app;

-- Failed-attempt counters kept outside the request transaction so that a rejected request still counts. `key_hash` never holds an e-mail in clear.
CREATE TABLE auth_throttle (
  scope text NOT NULL,
  key_hash text NOT NULL,
  window_started_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  attempts integer DEFAULT 0 NOT NULL CHECK (attempts >= 0),
  blocked_until timestamptz,
  PRIMARY KEY (scope, key_hash)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON auth_throttle TO nexus_app;

-- ---------------------------------------------------------------- NX-19: a seller or an Admin can stop an auction, with a reason
ALTER TABLE auctions ADD COLUMN cancelled_at timestamptz;
ALTER TABLE auctions ADD COLUMN cancelled_by uuid;
ALTER TABLE auctions ADD COLUMN cancel_reason text;
ALTER TABLE auctions ADD CONSTRAINT auctions_cancel_check CHECK ((status = 'CANCELLED') = (cancelled_at IS NOT NULL AND cancel_reason IS NOT NULL));
ALTER TABLE auctions ADD CONSTRAINT auctions_cancelled_by_fk FOREIGN KEY (cancelled_by) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

INSERT INTO permissions(id,code,description) VALUES
 (md5('permission:PAYABLE.VIEW')::uuid,'PAYABLE.VIEW','Seller sees the amounts they are owed'),
 (md5('permission:PAYOUT.APPROVE')::uuid,'PAYOUT.APPROVE','Admin records a (simulated) payout to a seller'),
 (md5('permission:AUCTION.SUSPEND')::uuid,'AUCTION.SUSPEND','Admin stops an auction that already has bids');
INSERT INTO role_permissions(role_id,permission_id) VALUES
 (md5('role:SELLER')::uuid,md5('permission:PAYABLE.VIEW')::uuid),
 (md5('role:ADMIN')::uuid,md5('permission:PAYOUT.APPROVE')::uuid),
 (md5('role:ADMIN')::uuid,md5('permission:AUCTION.SUSPEND')::uuid);
