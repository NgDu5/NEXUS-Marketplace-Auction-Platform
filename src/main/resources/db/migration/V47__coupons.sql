-- Coupons (migration V47). A buyer may use one platform discount coupon, one shop coupon of the seller they buy from, and one free-shipping coupon (on the carrier fee) per order.
-- A platform coupon is paid by the platform: the buyer pays less, the seller is paid and charged commission exactly as if there had been no coupon.
-- A shop coupon is paid by the seller: it lowers the price the seller sells at (sale_amount), so the commission is taken on the lower price.
-- The order keeps the gross goods amount (generated column goods_amount), the two discounts, and the database checks the balance
--   total paid by the buyer = goods - goods discount + shipping fee - shipping discount
-- and the platform's cost of an order is discount_amount + shipping_discount. Additive, forward only.

INSERT INTO permissions(id,code,description) VALUES (md5('permission:COUPON.MANAGE')::uuid,'COUPON.MANAGE','Admin creates and manages coupons and reads their cost');
INSERT INTO permissions(id,code,description) VALUES (md5('permission:COUPON.SHOP')::uuid,'COUPON.SHOP','Seller creates coupons for their own shop and pays for them');
INSERT INTO role_permissions(role_id,permission_id) VALUES (md5('role:ADMIN')::uuid,md5('permission:COUPON.MANAGE')::uuid),(md5('role:SELLER')::uuid,md5('permission:COUPON.SHOP')::uuid);

CREATE TABLE coupons (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  code text NOT NULL,
  title text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('PERCENT', 'AMOUNT', 'FREESHIP')),
  percent_bps integer CHECK (percent_bps BETWEEN 1 AND 10000),
  amount bigint CHECK (amount > 0),
  max_discount bigint CHECK (max_discount > 0),
  min_order bigint DEFAULT 0 NOT NULL CHECK (min_order >= 0),
  category_id uuid REFERENCES categories (id) ON DELETE RESTRICT,
  user_id uuid REFERENCES users (id) ON DELETE RESTRICT,
  grant_on text CHECK (grant_on IN ('SIGNUP', 'FIRST_ORDER')),
  template_id uuid REFERENCES coupons (id) ON DELETE RESTRICT,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  total_limit integer CHECK (total_limit > 0),
  per_user_limit integer DEFAULT 1 NOT NULL CHECK (per_user_limit > 0),
  used_count integer DEFAULT 0 NOT NULL CHECK (used_count >= 0),
  status text DEFAULT 'ACTIVE' NOT NULL CHECK (status IN ('ACTIVE', 'INACTIVE')),
  funded_by text DEFAULT 'PLATFORM' NOT NULL CHECK (funded_by IN ('PLATFORM', 'SELLER')),
  seller_id uuid REFERENCES users (id) ON DELETE RESTRICT,
  created_by uuid REFERENCES users (id) ON DELETE RESTRICT,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT coupons_code_format CHECK (code ~ '^[A-Z0-9][A-Z0-9_-]{2,31}$'),
  CONSTRAINT coupons_value_by_kind CHECK ((kind = 'PERCENT') = (percent_bps IS NOT NULL) AND (kind = 'AMOUNT') = (amount IS NOT NULL)),
  CONSTRAINT coupons_window CHECK (ends_at > starts_at),
  CONSTRAINT coupons_limit CHECK (total_limit IS NULL OR used_count <= total_limit),
  CONSTRAINT coupons_template_shape CHECK (grant_on IS NULL OR (user_id IS NULL AND template_id IS NULL)),
  CONSTRAINT coupons_copy_shape CHECK (template_id IS NULL OR user_id IS NOT NULL),
  CONSTRAINT coupons_funding CHECK ((funded_by = 'SELLER') = (seller_id IS NOT NULL) AND (seller_id IS NULL OR (kind <> 'FREESHIP' AND grant_on IS NULL AND template_id IS NULL)))
);
CREATE UNIQUE INDEX coupons_code_uq ON coupons (code);
CREATE UNIQUE INDEX coupons_one_copy_per_user ON coupons (template_id, user_id) WHERE template_id IS NOT NULL;
CREATE INDEX coupons_by_user ON coupons (user_id) WHERE user_id IS NOT NULL;

CREATE TABLE coupon_redemptions (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  coupon_id uuid NOT NULL REFERENCES coupons (id) ON DELETE RESTRICT,
  order_id uuid NOT NULL REFERENCES orders (id) ON DELETE RESTRICT,
  user_id uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  kind text NOT NULL CHECK (kind IN ('PERCENT', 'AMOUNT', 'FREESHIP')),
  amount bigint NOT NULL CHECK (amount > 0),
  funded_by text DEFAULT 'PLATFORM' NOT NULL CHECK (funded_by IN ('PLATFORM', 'SELLER')),
  state text DEFAULT 'APPLIED' NOT NULL CHECK (state IN ('APPLIED', 'RELEASED')),
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  released_at timestamptz,
  CONSTRAINT coupon_redemptions_uq UNIQUE (order_id, coupon_id),
  CHECK ((state = 'RELEASED') = (released_at IS NOT NULL))
);
CREATE INDEX coupon_redemptions_by_coupon_user ON coupon_redemptions (coupon_id, user_id, state);
CREATE FUNCTION guard_coupon_redemption() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
 IF TG_OP = 'DELETE' THEN RAISE EXCEPTION 'Coupon redemptions are kept'; END IF;
 IF OLD.state <> 'APPLIED' OR NEW.state <> 'RELEASED' OR (to_jsonb(NEW) - 'state' - 'released_at') IS DISTINCT FROM (to_jsonb(OLD) - 'state' - 'released_at') THEN RAISE EXCEPTION 'A redemption can only be released, once'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER guard_coupon_redemptions BEFORE UPDATE OR DELETE ON coupon_redemptions FOR EACH ROW EXECUTE FUNCTION guard_coupon_redemption();
GRANT SELECT, INSERT, UPDATE ON coupons TO nexus_app;
GRANT SELECT, INSERT, UPDATE ON coupon_redemptions TO nexus_app;

ALTER TABLE orders ADD COLUMN discount_amount bigint DEFAULT 0 NOT NULL CHECK (discount_amount >= 0);
ALTER TABLE orders ADD COLUMN shipping_discount bigint DEFAULT 0 NOT NULL CHECK (shipping_discount >= 0);
ALTER TABLE orders ADD COLUMN seller_discount bigint DEFAULT 0 NOT NULL CHECK (seller_discount >= 0);
-- goods_amount: the goods at full price. sale_amount: the price the seller sells at (after a shop coupon); commission and the seller's money are worked out on it.
ALTER TABLE orders ADD COLUMN goods_amount bigint GENERATED ALWAYS AS (total_amount - shipping_fee + discount_amount + shipping_discount + seller_discount) STORED;
ALTER TABLE orders ADD COLUMN sale_amount bigint GENERATED ALWAYS AS (total_amount - shipping_fee + discount_amount + shipping_discount) STORED;
ALTER TABLE orders ADD CONSTRAINT orders_discount_balance CHECK (shipping_discount <= shipping_fee AND sale_amount - discount_amount >= 1000);

CREATE OR REPLACE FUNCTION freeze_orders() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id,NEW.order_number,NEW.buyer_id,NEW.seller_id,NEW.seller_name_snapshot,NEW.source,NEW.auction_id,NEW.checkout_key,NEW.request_hash,NEW.total_amount,NEW.shipping_fee,NEW.shipping_quote_reference,NEW.payment_due_at,NEW.recipient_name,NEW.recipient_phone,NEW.delivery_address,NEW.delivery_country,NEW.pickup_address_id,NEW.pickup_contact_name_snapshot,NEW.pickup_contact_phone_snapshot,NEW.pickup_address_snapshot,NEW.created_at,NEW.delivery_address_id,NEW.delivery_province_code,NEW.delivery_province_name,NEW.delivery_ward_code,NEW.delivery_ward_name,NEW.platform_fee_bps,NEW.discount_amount,NEW.shipping_discount,NEW.seller_discount)
   IS DISTINCT FROM ROW(OLD.id,OLD.order_number,OLD.buyer_id,OLD.seller_id,OLD.seller_name_snapshot,OLD.source,OLD.auction_id,OLD.checkout_key,OLD.request_hash,OLD.total_amount,OLD.shipping_fee,OLD.shipping_quote_reference,OLD.payment_due_at,OLD.recipient_name,OLD.recipient_phone,OLD.delivery_address,OLD.delivery_country,OLD.pickup_address_id,OLD.pickup_contact_name_snapshot,OLD.pickup_contact_phone_snapshot,OLD.pickup_address_snapshot,OLD.created_at,OLD.delivery_address_id,OLD.delivery_province_code,OLD.delivery_province_name,OLD.delivery_ward_code,OLD.delivery_ward_name,OLD.platform_fee_bps,OLD.discount_amount,OLD.shipping_discount,OLD.seller_discount)
 THEN RAISE EXCEPTION 'orders identity/snapshot immutable'; END IF; RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION assert_order(p_id uuid) RETURNS void LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE o orders; n bigint; total numeric; successes bigint; good bigint; unresolved bigint;
BEGIN
 SELECT * INTO o FROM orders WHERE id=p_id;
 IF NOT FOUND THEN RETURN; END IF;
 SELECT count(*),coalesce(sum(quantity::numeric*unit_price_snapshot),0) INTO n,total FROM order_items WHERE order_id=p_id;
 IF n=0 OR o.total_amount<>total+o.shipping_fee-o.discount_amount-o.shipping_discount-o.seller_discount THEN RAISE EXCEPTION 'Order items/total mismatch'; END IF;
 IF EXISTS(SELECT 1 FROM order_items i JOIN products p ON p.id=i.product_id LEFT JOIN inventory_reservations r ON r.order_item_id=i.id
   WHERE i.order_id=p_id AND (p.seller_id<>o.seller_id OR r.id IS NULL OR r.product_id<>i.product_id OR r.quantity<>i.quantity OR r.auction_id IS DISTINCT FROM o.auction_id
   OR (o.status='AWAITING_PAYMENT' AND r.status<>'HELD') OR (o.status IN ('PAID','PREPARING') AND r.status<>'CONFIRMED')
   OR (o.status IN ('IN_DELIVERY','DELIVERED','COMPLETED','REFUNDED') AND r.status<>'SHIPPED') OR (o.status='CANCELLED' AND r.status<>'RELEASED'))) THEN RAISE EXCEPTION 'Order Seller/hold phase mismatch'; END IF;
 IF o.source='AUCTION' AND (n<>1 OR NOT EXISTS(SELECT 1 FROM auctions a JOIN bids b ON b.id=a.winning_bid_id JOIN order_items i ON i.order_id=o.id
   WHERE a.id=o.auction_id AND a.status IN ('WON','PAYMENT_EXPIRED') AND b.bidder_id=o.buyer_id AND i.product_id=a.product_id AND i.quantity=1 AND i.unit_price_snapshot=b.amount AND o.payment_due_at=a.winner_payment_due_at)) THEN RAISE EXCEPTION 'Auction result order mismatch'; END IF;
 IF EXISTS(SELECT 1 FROM payments WHERE order_id=p_id AND requested_amount<>o.total_amount) THEN RAISE EXCEPTION 'Requested amount must match immutable total'; END IF;
 SELECT count(*) FILTER(WHERE status='SUCCEEDED'),count(*) FILTER(WHERE status='SUCCEEDED' AND confirmed_amount=o.total_amount),count(*) FILTER(WHERE status IN ('PENDING','UNKNOWN') OR (status='INITIATED' AND dispatched_at IS NOT NULL)) INTO successes,good,unresolved FROM payments WHERE order_id=p_id;
 IF o.status IN ('PAID','PREPARING','IN_DELIVERY','DELIVERED','COMPLETED','REFUNDED') AND good=0 THEN RAISE EXCEPTION 'Paid order needs verified full payment'; END IF;
 -- A cancelled order that holds captured money needs either an open review or a refund obligation on record.
 IF o.payment_review_status='NONE' AND (successes>1 OR successes>good OR (successes>0 AND (o.status='AWAITING_PAYMENT' OR unresolved>0
      OR (o.status='CANCELLED' AND NOT EXISTS(SELECT 1 FROM refunds f WHERE f.order_id=p_id AND f.status<>'FAILED'))))) THEN RAISE EXCEPTION 'Payment anomaly requires review'; END IF;
 IF o.status='CANCELLED' AND unresolved>0 THEN RAISE EXCEPTION 'Unresolved payment prevents cancellation/release'; END IF;
 IF o.status IN ('DELIVERED','COMPLETED') AND NOT EXISTS(SELECT 1 FROM shipments WHERE order_id=p_id AND delivery_status='DELIVERED') THEN RAISE EXCEPTION 'Delivered/completed requires delivery fact'; END IF;
 IF o.status='REFUNDED' AND NOT EXISTS(SELECT 1 FROM refunds f WHERE f.order_id=p_id AND f.status='SUCCEEDED') THEN RAISE EXCEPTION 'Refunded order needs a successful refund'; END IF;
 IF EXISTS(SELECT 1 FROM shipments s WHERE s.order_id=p_id AND ((s.delivery_status<>'AWAITING_HANDOFF' AND o.status NOT IN ('IN_DELIVERY','DELIVERED','COMPLETED','REFUNDED'))
      OR o.status='AWAITING_PAYMENT' OR (o.status='CANCELLED' AND s.delivery_status<>'AWAITING_HANDOFF'))) THEN RAISE EXCEPTION 'Shipment/order states disagree'; END IF;
END $$;

-- A cancelled order gives its coupons back: the redemptions are released and the usage counts go down, in the same transaction as the cancellation, whichever path cancels it.
CREATE FUNCTION release_coupons_of_cancelled_order() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
 IF NEW.status = 'CANCELLED' AND OLD.status <> 'CANCELLED' THEN
  UPDATE coupons c SET used_count = c.used_count - 1 FROM coupon_redemptions r WHERE r.order_id = NEW.id AND r.state = 'APPLIED' AND r.coupon_id = c.id;
  UPDATE coupon_redemptions SET state = 'RELEASED', released_at = clock_timestamp() WHERE order_id = NEW.id AND state = 'APPLIED';
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER release_coupons AFTER UPDATE OF status ON orders FOR EACH ROW EXECUTE FUNCTION release_coupons_of_cancelled_order();
