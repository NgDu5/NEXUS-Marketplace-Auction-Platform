-- Coupon lifecycle (migration V60). A coupon is first a DRAFT that only its maker sees and can edit freely; publishing makes it ACTIVE; a published coupon can be paused (INACTIVE) and resumed, and its
-- terms (code, kind, value, minimum order, scope, per-buyer limit, start, who funds it) never change again, so what a buyer was promised and what an order recorded stay true.
-- A coupon can also be limited to NEW buyers: those with no earlier order that was not cancelled (on the platform for a platform coupon, at the shop for a shop coupon). Additive, forward only.

DO $$
DECLARE c record;
BEGIN
  FOR c IN SELECT conname FROM pg_constraint WHERE conrelid = 'coupons'::regclass AND contype = 'c' AND pg_get_constraintdef(oid) LIKE '%status%' AND pg_get_constraintdef(oid) LIKE '%INACTIVE%' LOOP
    EXECUTE format('ALTER TABLE coupons DROP CONSTRAINT %I', c.conname);
  END LOOP;
END $$;
ALTER TABLE coupons ADD CONSTRAINT coupons_status_values CHECK (status IN ('DRAFT', 'ACTIVE', 'INACTIVE'));
ALTER TABLE coupons ADD COLUMN new_buyer_only boolean DEFAULT false NOT NULL;
-- a draft has never been used, and a "new buyer" coupon is a public one: a personal or automatic coupon already belongs to one person
ALTER TABLE coupons ADD CONSTRAINT coupons_draft_unused CHECK (status <> 'DRAFT' OR used_count = 0);
ALTER TABLE coupons ADD CONSTRAINT coupons_new_buyer_scope CHECK (NOT new_buyer_only OR (user_id IS NULL AND template_id IS NULL AND grant_on IS NULL));

CREATE FUNCTION guard_coupon_terms() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
  IF OLD.status <> 'DRAFT' THEN
    IF NEW.status = 'DRAFT' THEN RAISE EXCEPTION 'A published coupon cannot go back to draft'; END IF;
    IF ROW(NEW.code, NEW.kind, NEW.percent_bps, NEW.amount, NEW.max_discount, NEW.min_order, NEW.category_id, NEW.user_id, NEW.grant_on, NEW.template_id, NEW.starts_at, NEW.per_user_limit, NEW.funded_by, NEW.seller_id, NEW.new_buyer_only)
       IS DISTINCT FROM ROW(OLD.code, OLD.kind, OLD.percent_bps, OLD.amount, OLD.max_discount, OLD.min_order, OLD.category_id, OLD.user_id, OLD.grant_on, OLD.template_id, OLD.starts_at, OLD.per_user_limit, OLD.funded_by, OLD.seller_id, OLD.new_buyer_only)
      THEN RAISE EXCEPTION 'The terms of a published coupon never change'; END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER guard_coupon_terms BEFORE UPDATE ON coupons FOR EACH ROW EXECUTE FUNCTION guard_coupon_terms();

-- Only a draft may be deleted: a coupon that was ever published stays on record (its redemptions point at it).
CREATE FUNCTION guard_coupon_delete() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
  IF OLD.status <> 'DRAFT' THEN RAISE EXCEPTION 'Only a draft coupon can be deleted'; END IF;
  RETURN OLD;
END $$;
CREATE TRIGGER guard_coupon_delete BEFORE DELETE ON coupons FOR EACH ROW EXECUTE FUNCTION guard_coupon_delete();
GRANT DELETE ON coupons TO nexus_app;
