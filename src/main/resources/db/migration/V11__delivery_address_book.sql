-- Business audit 2026-10-15, slice 2c (NX-08 address book for buyers, NX-09 validated delivery area).
-- A buyer keeps several delivery addresses (label, recipient, province/ward from a supported list, street) with one default; checkout picks one
-- and the order stores its own snapshot (text + codes), so editing or retiring an address never changes an order already placed.
-- The province/ward lists below are a DEMO dataset for the supported delivery area; replace them with the team's official list by a later migration.

CREATE TABLE admin_provinces (
  code text NOT NULL PRIMARY KEY,
  name text NOT NULL,
  supported boolean DEFAULT false NOT NULL
);
CREATE TABLE admin_wards (
  code text NOT NULL PRIMARY KEY,
  province_code text NOT NULL,
  name text NOT NULL,
  CONSTRAINT admin_wards_uq1 UNIQUE (code, province_code)
);
ALTER TABLE admin_wards ADD CONSTRAINT admin_wards_fk1 FOREIGN KEY (province_code) REFERENCES admin_provinces (code) ON DELETE RESTRICT;

INSERT INTO admin_provinces(code,name,supported) VALUES
 ('HCM','Thành phố Hồ Chí Minh',true),
 ('HN','Thành phố Hà Nội',true),
 ('DN','Thành phố Đà Nẵng',true),
 ('CT','Thành phố Cần Thơ',false);
INSERT INTO admin_wards(code,province_code,name) VALUES
 ('HCM-001','HCM','Phường Bến Nghé'),('HCM-002','HCM','Phường Bến Thành'),('HCM-003','HCM','Phường Tân Định'),
 ('HCM-004','HCM','Phường Thủ Đức'),('HCM-005','HCM','Phường Bình Thạnh'),('HCM-006','HCM','Phường Tân Sơn Nhất'),
 ('HN-001','HN','Phường Hoàn Kiếm'),('HN-002','HN','Phường Ba Đình'),('HN-003','HN','Phường Cầu Giấy'),
 ('HN-004','HN','Phường Đống Đa'),('HN-005','HN','Phường Hai Bà Trưng'),
 ('DN-001','DN','Phường Hải Châu'),('DN-002','DN','Phường Thanh Khê'),('DN-003','DN','Phường Sơn Trà'),
 ('CT-001','CT','Phường Ninh Kiều');

CREATE TABLE delivery_addresses (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  user_id uuid NOT NULL,
  label varchar(100) NOT NULL,
  recipient_name varchar(150) NOT NULL,
  recipient_phone varchar(15) NOT NULL,
  province_code text NOT NULL,
  ward_code text NOT NULL,
  street_line text NOT NULL,
  is_default boolean DEFAULT false NOT NULL,
  is_active boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  updated_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT delivery_addresses_uq1 UNIQUE (id, user_id),
  CHECK (NOT is_default OR is_active),
  CHECK (recipient_phone ~ '^0[0-9]{9}$'),
  CHECK (length(btrim(label)) > 0 AND length(btrim(recipient_name)) > 1 AND length(btrim(street_line)) > 4 AND street_line ~ '[A-Za-zÀ-ỹ]')
);
ALTER TABLE delivery_addresses ADD CONSTRAINT delivery_addresses_fk1 FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
-- (ward, province) must be a real pair: a ward that does not belong to the chosen province cannot be stored.
ALTER TABLE delivery_addresses ADD CONSTRAINT delivery_addresses_fk2 FOREIGN KEY (ward_code, province_code) REFERENCES admin_wards (code, province_code) ON DELETE RESTRICT;
CREATE UNIQUE INDEX delivery_addresses_one_default ON delivery_addresses(user_id) WHERE is_default AND is_active;
CREATE INDEX delivery_addresses_owner ON delivery_addresses(user_id, is_active);
CREATE TRIGGER retain_delivery_addresses BEFORE DELETE ON delivery_addresses FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE FUNCTION freeze_delivery_address_owner() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id,NEW.user_id,NEW.created_at) IS DISTINCT FROM ROW(OLD.id,OLD.user_id,OLD.created_at) THEN RAISE EXCEPTION 'Delivery address identity/owner immutable'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER freeze_delivery_address_owner BEFORE UPDATE ON delivery_addresses FOR EACH ROW EXECUTE FUNCTION freeze_delivery_address_owner();

-- Orders keep their own copy of where the goods go (labels + codes); the old free-text column stays as the readable form.
ALTER TABLE orders ADD COLUMN delivery_address_id uuid;
ALTER TABLE orders ADD COLUMN delivery_province_code text;
ALTER TABLE orders ADD COLUMN delivery_province_name text;
ALTER TABLE orders ADD COLUMN delivery_ward_code text;
ALTER TABLE orders ADD COLUMN delivery_ward_name text;
ALTER TABLE orders ADD CONSTRAINT orders_delivery_address_fk FOREIGN KEY (delivery_address_id) REFERENCES delivery_addresses (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE OR REPLACE FUNCTION freeze_orders() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id,NEW.order_number,NEW.buyer_id,NEW.seller_id,NEW.seller_name_snapshot,NEW.source,NEW.auction_id,NEW.checkout_key,NEW.request_hash,NEW.total_amount,NEW.shipping_fee,NEW.shipping_quote_reference,NEW.payment_due_at,NEW.recipient_name,NEW.recipient_phone,NEW.delivery_address,NEW.delivery_country,NEW.pickup_address_id,NEW.pickup_contact_name_snapshot,NEW.pickup_contact_phone_snapshot,NEW.pickup_address_snapshot,NEW.created_at,NEW.delivery_address_id,NEW.delivery_province_code,NEW.delivery_province_name,NEW.delivery_ward_code,NEW.delivery_ward_name)
   IS DISTINCT FROM ROW(OLD.id,OLD.order_number,OLD.buyer_id,OLD.seller_id,OLD.seller_name_snapshot,OLD.source,OLD.auction_id,OLD.checkout_key,OLD.request_hash,OLD.total_amount,OLD.shipping_fee,OLD.shipping_quote_reference,OLD.payment_due_at,OLD.recipient_name,OLD.recipient_phone,OLD.delivery_address,OLD.delivery_country,OLD.pickup_address_id,OLD.pickup_contact_name_snapshot,OLD.pickup_contact_phone_snapshot,OLD.pickup_address_snapshot,OLD.created_at,OLD.delivery_address_id,OLD.delivery_province_code,OLD.delivery_province_name,OLD.delivery_ward_code,OLD.delivery_ward_name)
 THEN RAISE EXCEPTION 'orders identity/snapshot immutable'; END IF; RETURN NEW;
END $$;

-- A bidder must be able to receive the goods: an active default delivery address replaces the old free-text column.
CREATE OR REPLACE FUNCTION guard_new_action() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE address user_addresses; owner_id uuid;
BEGIN
 IF TG_TABLE_NAME='products' THEN
  IF NOT user_has_permission(NEW.seller_id,'PRODUCT.CREATE') THEN RAISE EXCEPTION 'Seller cannot create product'; END IF;
 ELSIF TG_TABLE_NAME='orders' THEN
  IF NEW.source='FIXED_PRICE' AND NOT user_has_permission(NEW.buyer_id,'CHECKOUT.START') THEN RAISE EXCEPTION 'Buyer cannot checkout'; END IF;
  SELECT * INTO address FROM user_addresses WHERE id=NEW.pickup_address_id;
  IF NOT FOUND OR address.user_id<>NEW.seller_id THEN RAISE EXCEPTION 'Pickup owner mismatch'; END IF;
  IF NEW.source='FIXED_PRICE' AND (NOT address.is_active OR
    ROW(NEW.pickup_contact_name_snapshot,NEW.pickup_contact_phone_snapshot,NEW.pickup_address_snapshot)
    IS DISTINCT FROM ROW(address.contact_name::text,address.contact_phone::text,address.address_line))
    THEN RAISE EXCEPTION 'Checkout pickup snapshot invalid'; END IF;
  IF NEW.source='AUCTION' AND NOT EXISTS(SELECT 1 FROM auctions a WHERE a.id=NEW.auction_id
    AND ROW(a.pickup_address_id,a.pickup_contact_name_snapshot,a.pickup_contact_phone_snapshot,a.pickup_address_snapshot)
    IS NOT DISTINCT FROM ROW(NEW.pickup_address_id,NEW.pickup_contact_name_snapshot,NEW.pickup_contact_phone_snapshot,NEW.pickup_address_snapshot))
    THEN RAISE EXCEPTION 'Settlement pickup differs from auction'; END IF;
 ELSIF TG_TABLE_NAME='auctions' THEN
  IF TG_OP='UPDATE' THEN
   IF OLD.status<>'DRAFT' THEN RETURN NEW; END IF;
  END IF;
  SELECT seller_id INTO owner_id FROM products WHERE id=NEW.product_id;
  SELECT * INTO address FROM user_addresses WHERE id=NEW.pickup_address_id;
  IF NOT user_has_permission(owner_id,'AUCTION.CREATE') OR address.id IS NULL
    OR address.user_id<>owner_id OR NOT address.is_active THEN RAISE EXCEPTION 'Invalid auction owner/pickup'; END IF;
  IF ROW(NEW.pickup_contact_name_snapshot,NEW.pickup_contact_phone_snapshot,NEW.pickup_address_snapshot)
    IS DISTINCT FROM ROW(address.contact_name::text,address.contact_phone::text,address.address_line)
    THEN RAISE EXCEPTION 'Auction pickup snapshot invalid'; END IF;
 ELSIF TG_TABLE_NAME='bids' THEN
  IF NOT user_has_permission(NEW.bidder_id,'AUCTION.BID') THEN RAISE EXCEPTION 'Bid permission missing'; END IF;
  IF NOT EXISTS(SELECT 1 FROM delivery_addresses WHERE user_id=NEW.bidder_id AND is_default AND is_active)
    THEN RAISE EXCEPTION 'Bidder needs recipient address'; END IF;
 END IF;
 RETURN NEW;
END $$;

GRANT SELECT ON admin_provinces, admin_wards TO nexus_app;
GRANT SELECT, INSERT, UPDATE ON delivery_addresses TO nexus_app;

INSERT INTO permissions(id,code,description) VALUES
 (md5('permission:ADDRESS.MANAGE')::uuid,'ADDRESS.MANAGE','Manage own delivery address book');
INSERT INTO role_permissions(role_id,permission_id) VALUES
 (md5('role:BUYER')::uuid,md5('permission:ADDRESS.MANAGE')::uuid);

-- Demo accounts only: give the fixture people a valid default address (their old free-text line becomes the street line).
INSERT INTO delivery_addresses(user_id,label,recipient_name,recipient_phone,province_code,ward_code,street_line,is_default)
SELECT u.id,'Địa chỉ mặc định',u.full_name,u.phone,'HCM','HCM-001',u.delivery_address,true
FROM users u WHERE u.email LIKE '%@nexus-demo.invalid' AND u.delivery_address IS NOT NULL AND length(btrim(u.delivery_address)) >= 5 AND u.phone ~ '^0[0-9]{9}$';
