-- Discount campaigns (migration V61), a step on from the coupon lifecycle of V60.
-- 1. A shop's coupon may be limited to one product of that shop (product_id); the database checks that the product belongs to the same shop.
-- 2. The status follows the calendar: a published campaign that starts later is SCHEDULED, a running one is ACTIVE, one past its end is ENDED. A scheduled job moves them (see CouponService.rollStatuses);
--    the guard of the frozen terms still lets the status move, and now also freezes the product.
-- Additive, forward only.

ALTER TABLE coupons ADD COLUMN product_id uuid REFERENCES products (id) ON DELETE RESTRICT;
ALTER TABLE coupons ADD CONSTRAINT coupons_product_scope CHECK (product_id IS NULL OR (seller_id IS NOT NULL AND kind <> 'FREESHIP' AND category_id IS NULL AND grant_on IS NULL AND template_id IS NULL));
CREATE INDEX coupons_by_product ON coupons (product_id) WHERE product_id IS NOT NULL;

CREATE FUNCTION check_coupon_product() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
  IF NEW.product_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM products p WHERE p.id = NEW.product_id AND p.seller_id = NEW.seller_id) THEN
    RAISE EXCEPTION 'A shop coupon can only target a product of the same shop';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER check_coupon_product BEFORE INSERT OR UPDATE OF product_id, seller_id ON coupons FOR EACH ROW EXECUTE FUNCTION check_coupon_product();

ALTER TABLE coupons DROP CONSTRAINT coupons_status_values;
ALTER TABLE coupons ADD CONSTRAINT coupons_status_values CHECK (status IN ('DRAFT', 'SCHEDULED', 'ACTIVE', 'INACTIVE', 'ENDED'));
-- coupons that are published today: those that have already ended become ENDED, those that start later SCHEDULED
UPDATE coupons SET status = 'ENDED' WHERE status = 'ACTIVE' AND ends_at <= clock_timestamp();
UPDATE coupons SET status = 'SCHEDULED' WHERE status = 'ACTIVE' AND starts_at > clock_timestamp();

CREATE OR REPLACE FUNCTION guard_coupon_terms() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
  IF OLD.status <> 'DRAFT' THEN
    IF NEW.status = 'DRAFT' THEN RAISE EXCEPTION 'A published coupon cannot go back to draft'; END IF;
    IF ROW(NEW.code, NEW.kind, NEW.percent_bps, NEW.amount, NEW.max_discount, NEW.min_order, NEW.category_id, NEW.user_id, NEW.grant_on, NEW.template_id, NEW.starts_at, NEW.per_user_limit, NEW.funded_by, NEW.seller_id, NEW.new_buyer_only, NEW.product_id)
       IS DISTINCT FROM ROW(OLD.code, OLD.kind, OLD.percent_bps, OLD.amount, OLD.max_discount, OLD.min_order, OLD.category_id, OLD.user_id, OLD.grant_on, OLD.template_id, OLD.starts_at, OLD.per_user_limit, OLD.funded_by, OLD.seller_id, OLD.new_buyer_only, OLD.product_id)
      THEN RAISE EXCEPTION 'The terms of a published coupon never change'; END IF;
  END IF;
  RETURN NEW;
END $$;

-- A new percent or free-shipping campaign must carry its ceiling (the service says so in words; this is the database's own guard). It only looks at rows being written and at changes to the kind or the ceiling,
-- so campaigns made before this migration keep working (counting a use does not touch those columns); a personal copy of an automatic gift takes its terms from its template and is not checked again.
CREATE FUNCTION check_coupon_ceiling() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
  IF NEW.template_id IS NULL AND NEW.kind IN ('PERCENT', 'FREESHIP') AND NEW.max_discount IS NULL THEN
    RAISE EXCEPTION 'A percent or free-shipping campaign needs its ceiling (max_discount)';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER check_coupon_ceiling BEFORE INSERT OR UPDATE OF kind, max_discount ON coupons FOR EACH ROW EXECUTE FUNCTION check_coupon_ceiling();
