-- Each order has at most one shipping coupon. Preserve the seller-funded
-- portion so past promotions never change what the buyer paid or the seller is owed.
ALTER TABLE coupons DROP CONSTRAINT coupons_funding;
ALTER TABLE coupons ADD CONSTRAINT coupons_funding CHECK (
  (funded_by = 'SELLER') = (seller_id IS NOT NULL)
  AND (seller_id IS NULL OR (grant_on IS NULL AND template_id IS NULL
    AND (kind <> 'FREESHIP' OR max_discount IS NOT NULL)))
);

ALTER TABLE orders ADD COLUMN seller_shipping_discount bigint DEFAULT 0 NOT NULL;
ALTER TABLE orders ADD CONSTRAINT orders_seller_shipping_discount_check CHECK (
  (seller_shipping_discount = 0 OR seller_shipping_discount = shipping_discount)
  AND seller_shipping_discount <= sale_amount - least(sale_amount, greatest(sale_amount * platform_fee_bps / 10000, platform_fee_min))
);

CREATE FUNCTION guard_order_shipping_discount() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.seller_shipping_discount IS DISTINCT FROM OLD.seller_shipping_discount THEN
    RAISE EXCEPTION 'Order shipping subsidy is immutable';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER freeze_order_shipping_discount BEFORE UPDATE OF seller_shipping_discount ON orders
  FOR EACH ROW EXECUTE FUNCTION guard_order_shipping_discount();

ALTER TABLE seller_payables ADD COLUMN seller_shipping_discount bigint DEFAULT 0 NOT NULL;
ALTER TABLE seller_payables DROP CONSTRAINT seller_payables_net_amount_check, DROP CONSTRAINT seller_payables_check;
ALTER TABLE seller_payables ADD CONSTRAINT seller_payables_net_check CHECK (
  net_amount >= 0 AND seller_shipping_discount BETWEEN 0 AND shipping_fee
  AND net_amount = goods_amount - platform_fee - seller_shipping_discount
);

CREATE OR REPLACE FUNCTION guard_payable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id,NEW.order_id,NEW.seller_id,NEW.goods_amount,NEW.shipping_fee,NEW.fee_bps,NEW.platform_fee,NEW.net_amount,NEW.eligible_at,NEW.seller_shipping_discount) IS DISTINCT FROM ROW(OLD.id,OLD.order_id,OLD.seller_id,OLD.goods_amount,OLD.shipping_fee,OLD.fee_bps,OLD.platform_fee,OLD.net_amount,OLD.eligible_at,OLD.seller_shipping_discount)
   THEN RAISE EXCEPTION 'payable amounts immutable'; END IF;
 IF OLD.status='PAID_OUT' THEN RAISE EXCEPTION 'A paid-out payable is final'; END IF;
 IF OLD.released_at IS NOT NULL AND ROW(NEW.refund_amount,NEW.released_amount,NEW.released_at) IS DISTINCT FROM ROW(OLD.refund_amount,OLD.released_amount,OLD.released_at)
   THEN RAISE EXCEPTION 'A released payable is credited once and then frozen'; END IF;
 RETURN NEW;
END $$;
