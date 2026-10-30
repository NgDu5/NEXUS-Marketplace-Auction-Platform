-- Nexus MVP revision: 21 tables; data-managed multi-role RBAC. Target PostgreSQL 18.x; tested version in validation/results.md.

-- Run only on a NEW EMPTY database; no DROP, no provider calls, no live money.

-- Backend owns authentication/resource authorization and uses the documented lock order.




CREATE TABLE public.users (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  email text NOT NULL,
  full_name text NOT NULL,
  phone text NOT NULL,
  delivery_address text,
  password_hash text NOT NULL,
  status text NOT NULL,
  CHECK (status IN ('ACTIVE', 'DISABLED', 'DELETED')),
  version integer DEFAULT 1 NOT NULL,
  CHECK (version > 0),
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  updated_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT users_uq1 UNIQUE (email)
);

CREATE TABLE public.roles (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  code varchar(50) NOT NULL,
  name varchar(100) NOT NULL,
  description text,
  is_active boolean DEFAULT true NOT NULL,
  CONSTRAINT roles_uq1 UNIQUE (code),
  CHECK (code ~ '^[A-Z][A-Z0-9_]*$')
);

CREATE TABLE public.permissions (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  code varchar(100) NOT NULL,
  description text NOT NULL,
  is_active boolean DEFAULT true NOT NULL,
  CONSTRAINT permissions_uq1 UNIQUE (code),
  CHECK (code ~ '^[A-Z][A-Z0-9_.]*$')
);

CREATE TABLE public.user_roles (
  user_id uuid NOT NULL,
  role_id uuid NOT NULL,
  assigned_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  assigned_by uuid,
  PRIMARY KEY (user_id, role_id)
);

CREATE TABLE public.role_permissions (
  role_id uuid NOT NULL,
  permission_id uuid NOT NULL,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE public.user_addresses (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  user_id uuid NOT NULL,
  label varchar(100) NOT NULL,
  contact_name varchar(150) NOT NULL,
  contact_phone varchar(30) NOT NULL,
  address_line text NOT NULL,
  is_default boolean DEFAULT false NOT NULL,
  is_active boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  updated_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT user_addresses_uq1 UNIQUE (id, user_id),
  CHECK (NOT is_default OR is_active),
  CHECK (length(btrim(label)) > 0 AND length(btrim(contact_name)) > 0
    AND length(btrim(contact_phone)) > 0 AND length(btrim(address_line)) > 0)
);

CREATE TABLE public.auth_sessions (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  user_id uuid NOT NULL,
  refresh_token_hash text NOT NULL,
  issued_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  last_seen_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  version integer DEFAULT 1 NOT NULL,
  CHECK (version > 0),
  CONSTRAINT auth_sessions_uq1 UNIQUE (refresh_token_hash)
);

CREATE TABLE public.categories (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  code text NOT NULL,
  name text NOT NULL,
  status text NOT NULL,
  CHECK (status IN ('ACTIVE', 'INACTIVE')),
  version integer DEFAULT 1 NOT NULL,
  CHECK (version > 0),
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT categories_uq1 UNIQUE (code)
);

CREATE TABLE public.products (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  seller_id uuid NOT NULL,
  category_id uuid NOT NULL,
  sku_code text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  condition text NOT NULL,
  CHECK (condition IN ('NEW', 'USED')),
  price_amount bigint NOT NULL,
  CHECK (price_amount > 0),
  main_image_ref text NOT NULL,
  fixed_sale_enabled boolean NOT NULL,
  auction_enabled boolean NOT NULL,
  on_hand_quantity integer DEFAULT 0 NOT NULL,
  CHECK (on_hand_quantity >= 0),
  reserved_quantity integer DEFAULT 0 NOT NULL,
  CHECK (reserved_quantity >= 0),
  status text NOT NULL,
  CHECK (status IN ('DRAFT', 'ACTIVE', 'INACTIVE', 'ARCHIVED')),
  version integer DEFAULT 1 NOT NULL,
  CHECK (version > 0),
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  updated_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT products_uq1 UNIQUE (seller_id, sku_code)
);

CREATE TABLE public.carts (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  user_id uuid NOT NULL,
  version integer DEFAULT 1 NOT NULL,
  CHECK (version > 0),
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  updated_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT carts_uq1 UNIQUE (user_id)
);

CREATE TABLE public.cart_items (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  cart_id uuid NOT NULL,
  product_id uuid NOT NULL,
  quantity integer NOT NULL,
  CHECK (quantity > 0),
  added_at timestamptz NOT NULL,
  CONSTRAINT cart_items_uq1 UNIQUE (cart_id, product_id)
);

CREATE TABLE public.orders (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  order_number text NOT NULL,
  buyer_id uuid NOT NULL,
  seller_id uuid NOT NULL,
  source text NOT NULL,
  CHECK (source IN ('FIXED_PRICE', 'AUCTION')),
  auction_id uuid,
  checkout_key text,
  request_hash text,
  CHECK (request_hash ~ '^[0-9a-f]{64}$'),
  status text NOT NULL,
  CHECK (status IN ('AWAITING_PAYMENT', 'PAID', 'PREPARING', 'IN_DELIVERY', 'COMPLETED', 'CANCELLED')),
  payment_review_status text NOT NULL,
  CHECK (payment_review_status IN ('NONE', 'REQUIRED')),
  payment_review_reason text,
  payment_review_opened_at timestamptz,
  total_amount bigint NOT NULL,
  CHECK (total_amount > 0),
  shipping_fee bigint NOT NULL,
  CHECK (shipping_fee >= 0),
  shipping_quote_reference text NOT NULL,
  payment_due_at timestamptz NOT NULL,
  recipient_name text NOT NULL,
  recipient_phone text NOT NULL,
  delivery_address text NOT NULL,
  delivery_country text NOT NULL,
  CHECK (delivery_country = 'VN'),
  pickup_address_id uuid NOT NULL,
  pickup_contact_name_snapshot text NOT NULL,
  pickup_contact_phone_snapshot text NOT NULL,
  pickup_address_snapshot text NOT NULL,
  paid_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  cancel_reason text,
  version integer DEFAULT 1 NOT NULL,
  CHECK (version > 0),
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT orders_uq1 UNIQUE (order_number),
  CONSTRAINT orders_uq2 UNIQUE (buyer_id, checkout_key),
  CONSTRAINT orders_uq3 UNIQUE (auction_id)
);

CREATE TABLE public.order_items (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  order_id uuid NOT NULL,
  product_id uuid NOT NULL,
  line_number integer NOT NULL,
  CHECK (line_number > 0),
  quantity integer NOT NULL,
  CHECK (quantity > 0),
  sku_snapshot text NOT NULL,
  product_title_snapshot text NOT NULL,
  product_description_snapshot text NOT NULL,
  condition_snapshot text NOT NULL,
  CHECK (condition_snapshot IN ('NEW', 'USED')),
  image_ref_snapshot text NOT NULL,
  unit_price_snapshot bigint NOT NULL,
  CHECK (unit_price_snapshot > 0),
  product_version_snapshot integer NOT NULL,
  CHECK (product_version_snapshot > 0),
  CONSTRAINT order_items_uq1 UNIQUE (order_id, line_number),
  CONSTRAINT order_items_uq2 UNIQUE (order_id, product_id)
);

CREATE TABLE public.payments (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  order_id uuid NOT NULL,
  attempt_number integer NOT NULL,
  CHECK (attempt_number > 0),
  request_key text NOT NULL,
  request_hash text NOT NULL,
  CHECK (request_hash ~ '^[0-9a-f]{64}$'),
  provider_code text NOT NULL,
  provider_mode text NOT NULL,
  CHECK (provider_mode IN ('SANDBOX', 'SIMULATED')),
  merchant_reference text NOT NULL,
  provider_transaction_id text,
  requested_amount bigint NOT NULL,
  CHECK (requested_amount > 0),
  confirmed_amount bigint,
  CHECK (confirmed_amount > 0),
  status text NOT NULL,
  CHECK (status IN ('INITIATED', 'PENDING', 'UNKNOWN', 'SUCCEEDED', 'FAILED')),
  initiated_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  dispatched_at timestamptz,
  verified_at timestamptz,
  last_provider_event_at timestamptz,
  reconciliation_due_at timestamptz,
  last_reconciled_at timestamptz,
  reconciliation_note text,
  failure_code text,
  lease_owner text,
  lease_until timestamptz,
  version integer DEFAULT 1 NOT NULL,
  CHECK (version > 0),
  CONSTRAINT payments_uq1 UNIQUE (order_id, attempt_number),
  CONSTRAINT payments_uq2 UNIQUE (order_id, request_key),
  CONSTRAINT payments_uq3 UNIQUE (provider_code, provider_mode, merchant_reference),
  CONSTRAINT payments_uq4 UNIQUE (provider_code, provider_mode, provider_transaction_id)
);

CREATE TABLE public.auctions (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  product_id uuid NOT NULL,
  creation_key text NOT NULL,
  request_hash text NOT NULL,
  CHECK (request_hash ~ '^[0-9a-f]{64}$'),
  status text NOT NULL,
  CHECK (status IN ('DRAFT', 'SCHEDULED', 'ACTIVE', 'WON', 'NO_BIDS', 'CANCELLED', 'PAYMENT_EXPIRED')),
  starting_price bigint NOT NULL,
  CHECK (starting_price > 0),
  bid_increment bigint NOT NULL,
  CHECK (bid_increment > 0),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  highest_bid_id uuid,
  winning_bid_id uuid,
  sku_snapshot text NOT NULL,
  product_title_snapshot text NOT NULL,
  product_description_snapshot text NOT NULL,
  condition_snapshot text NOT NULL,
  CHECK (condition_snapshot IN ('NEW', 'USED')),
  image_ref_snapshot text NOT NULL,
  product_version_snapshot integer NOT NULL,
  CHECK (product_version_snapshot > 0),
  shipping_fee_snapshot bigint NOT NULL,
  CHECK (shipping_fee_snapshot >= 0),
  shipping_quote_reference text NOT NULL,
  pickup_address_id uuid NOT NULL,
  pickup_contact_name_snapshot text NOT NULL,
  pickup_contact_phone_snapshot text NOT NULL,
  pickup_address_snapshot text NOT NULL,
  settled_at timestamptz,
  winner_payment_due_at timestamptz,
  version integer DEFAULT 1 NOT NULL,
  CHECK (version > 0),
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT auctions_uq1 UNIQUE (product_id, creation_key)
);

CREATE TABLE public.bids (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  auction_id uuid NOT NULL,
  bidder_id uuid NOT NULL,
  sequence_number integer NOT NULL,
  CHECK (sequence_number > 0),
  amount bigint NOT NULL,
  CHECK (amount > 0),
  request_key text NOT NULL,
  request_hash text NOT NULL,
  CHECK (request_hash ~ '^[0-9a-f]{64}$'),
  accepted_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT bids_uq1 UNIQUE (auction_id, sequence_number),
  CONSTRAINT bids_uq2 UNIQUE (bidder_id, request_key),
  CONSTRAINT bids_uq3 UNIQUE (id, auction_id)
);

CREATE TABLE public.inventory_reservations (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  product_id uuid NOT NULL,
  order_item_id uuid,
  auction_id uuid,
  quantity integer NOT NULL,
  CHECK (quantity > 0),
  status text NOT NULL,
  CHECK (status IN ('HELD', 'CONFIRMED', 'RELEASED', 'SHIPPED')),
  expires_at timestamptz,
  confirmed_at timestamptz,
  transferred_at timestamptz,
  released_at timestamptz,
  shipped_at timestamptz,
  release_reason text,
  creation_key text NOT NULL,
  request_hash text NOT NULL,
  CHECK (request_hash ~ '^[0-9a-f]{64}$'),
  version integer DEFAULT 1 NOT NULL,
  CHECK (version > 0),
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT inventory_reservations_uq1 UNIQUE (order_item_id),
  CONSTRAINT inventory_reservations_uq2 UNIQUE (auction_id),
  CONSTRAINT inventory_reservations_uq3 UNIQUE (creation_key)
);

CREATE TABLE public.inventory_movements (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  product_id uuid NOT NULL,
  reservation_id uuid,
  actor_id uuid,
  kind text NOT NULL,
  CHECK (kind IN ('INTAKE', 'ADJUST', 'RESERVE', 'TRANSFER', 'RELEASE', 'SHIP')),
  quantity integer NOT NULL,
  CHECK (quantity > 0),
  delta_on_hand integer NOT NULL,
  delta_reserved integer NOT NULL,
  operation_key text NOT NULL,
  request_hash text NOT NULL,
  CHECK (request_hash ~ '^[0-9a-f]{64}$'),
  reason text NOT NULL,
  occurred_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT inventory_movements_uq1 UNIQUE (operation_key)
);

CREATE TABLE public.shipments (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  order_id uuid NOT NULL,
  carrier_code text NOT NULL,
  provider_mode text NOT NULL,
  CHECK (provider_mode IN ('SIMULATED', 'SANDBOX', 'LIVE')),
  request_reference text NOT NULL,
  request_hash text NOT NULL,
  CHECK (request_hash ~ '^[0-9a-f]{64}$'),
  tracking_code text,
  request_status text NOT NULL,
  CHECK (request_status IN ('INITIATED', 'SUCCEEDED', 'FAILED', 'UNKNOWN')),
  delivery_status text NOT NULL,
  CHECK (delivery_status IN ('AWAITING_HANDOFF', 'HANDED_OVER', 'IN_TRANSIT', 'DELIVERED', 'DELIVERY_FAILED')),
  carrier_event_at timestamptz,
  last_synced_at timestamptz,
  handed_over_at timestamptz,
  delivered_at timestamptz,
  version integer DEFAULT 1 NOT NULL,
  CHECK (version > 0),
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  updated_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT shipments_uq1 UNIQUE (order_id),
  CONSTRAINT shipments_uq2 UNIQUE (provider_mode, carrier_code, request_reference),
  CONSTRAINT shipments_uq3 UNIQUE (provider_mode, carrier_code, tracking_code)
);

CREATE TABLE public.invoices (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  order_id uuid NOT NULL,
  invoice_number varchar(100) NOT NULL,
  document_kind varchar(30) DEFAULT 'DEMO_TRANSACTION_RECEIPT' NOT NULL,
  issued_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  seller_name_snapshot text NOT NULL,
  buyer_name_snapshot text NOT NULL,
  seller_address_snapshot text NOT NULL,
  buyer_address_snapshot text NOT NULL,
  CONSTRAINT invoices_uq1 UNIQUE (order_id),
  CONSTRAINT invoices_uq2 UNIQUE (invoice_number),
  CHECK (document_kind = 'DEMO_TRANSACTION_RECEIPT')
);

CREATE TABLE public.audit_logs (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  event_key text NOT NULL,
  actor_id uuid,
  actor_kind text NOT NULL,
  CHECK (actor_kind IN ('USER', 'SYSTEM')),
  action text NOT NULL,
  product_id uuid,
  order_id uuid,
  payment_id uuid,
  auction_id uuid,
  reservation_id uuid,
  shipment_id uuid,
  old_state text,
  new_state text,
  reason text,
  correlation_id uuid NOT NULL,
  details text NOT NULL,
  occurred_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT audit_logs_uq1 UNIQUE (event_key)
);

ALTER TABLE public.auth_sessions ADD CONSTRAINT auth_sessions_fk1 FOREIGN KEY (user_id) REFERENCES public.users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.products ADD CONSTRAINT products_fk1 FOREIGN KEY (seller_id) REFERENCES public.users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.products ADD CONSTRAINT products_fk2 FOREIGN KEY (category_id) REFERENCES public.categories (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.carts ADD CONSTRAINT carts_fk1 FOREIGN KEY (user_id) REFERENCES public.users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.cart_items ADD CONSTRAINT cart_items_fk1 FOREIGN KEY (cart_id) REFERENCES public.carts (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.cart_items ADD CONSTRAINT cart_items_fk2 FOREIGN KEY (product_id) REFERENCES public.products (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.orders ADD CONSTRAINT orders_fk1 FOREIGN KEY (buyer_id) REFERENCES public.users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.orders ADD CONSTRAINT orders_fk2 FOREIGN KEY (seller_id) REFERENCES public.users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.orders ADD CONSTRAINT orders_fk3 FOREIGN KEY (auction_id) REFERENCES public.auctions (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.order_items ADD CONSTRAINT order_items_fk1 FOREIGN KEY (order_id) REFERENCES public.orders (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.order_items ADD CONSTRAINT order_items_fk2 FOREIGN KEY (product_id) REFERENCES public.products (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.payments ADD CONSTRAINT payments_fk1 FOREIGN KEY (order_id) REFERENCES public.orders (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.auctions ADD CONSTRAINT auctions_fk1 FOREIGN KEY (product_id) REFERENCES public.products (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.auctions ADD CONSTRAINT auctions_fk2 FOREIGN KEY (highest_bid_id, id) REFERENCES public.bids (id, auction_id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.auctions ADD CONSTRAINT auctions_fk3 FOREIGN KEY (winning_bid_id, id) REFERENCES public.bids (id, auction_id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.bids ADD CONSTRAINT bids_fk1 FOREIGN KEY (auction_id) REFERENCES public.auctions (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.bids ADD CONSTRAINT bids_fk2 FOREIGN KEY (bidder_id) REFERENCES public.users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.inventory_reservations ADD CONSTRAINT inventory_reservations_fk1 FOREIGN KEY (product_id) REFERENCES public.products (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.inventory_reservations ADD CONSTRAINT inventory_reservations_fk2 FOREIGN KEY (order_item_id) REFERENCES public.order_items (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.inventory_reservations ADD CONSTRAINT inventory_reservations_fk3 FOREIGN KEY (auction_id) REFERENCES public.auctions (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.inventory_movements ADD CONSTRAINT inventory_movements_fk1 FOREIGN KEY (product_id) REFERENCES public.products (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.inventory_movements ADD CONSTRAINT inventory_movements_fk2 FOREIGN KEY (reservation_id) REFERENCES public.inventory_reservations (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.inventory_movements ADD CONSTRAINT inventory_movements_fk3 FOREIGN KEY (actor_id) REFERENCES public.users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.shipments ADD CONSTRAINT shipments_fk1 FOREIGN KEY (order_id) REFERENCES public.orders (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.audit_logs ADD CONSTRAINT audit_logs_fk1 FOREIGN KEY (actor_id) REFERENCES public.users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.audit_logs ADD CONSTRAINT audit_logs_fk2 FOREIGN KEY (product_id) REFERENCES public.products (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.audit_logs ADD CONSTRAINT audit_logs_fk3 FOREIGN KEY (order_id) REFERENCES public.orders (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.audit_logs ADD CONSTRAINT audit_logs_fk4 FOREIGN KEY (payment_id) REFERENCES public.payments (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.audit_logs ADD CONSTRAINT audit_logs_fk5 FOREIGN KEY (auction_id) REFERENCES public.auctions (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.audit_logs ADD CONSTRAINT audit_logs_fk6 FOREIGN KEY (reservation_id) REFERENCES public.inventory_reservations (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.audit_logs ADD CONSTRAINT audit_logs_fk7 FOREIGN KEY (shipment_id) REFERENCES public.shipments (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.user_roles ADD CONSTRAINT user_roles_fk1 FOREIGN KEY (user_id) REFERENCES public.users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE public.user_roles ADD CONSTRAINT user_roles_fk2 FOREIGN KEY (role_id) REFERENCES public.roles (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE public.user_roles ADD CONSTRAINT user_roles_fk3 FOREIGN KEY (assigned_by) REFERENCES public.users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE public.role_permissions ADD CONSTRAINT role_permissions_fk1 FOREIGN KEY (role_id) REFERENCES public.roles (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE public.role_permissions ADD CONSTRAINT role_permissions_fk2 FOREIGN KEY (permission_id) REFERENCES public.permissions (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE public.user_addresses ADD CONSTRAINT user_addresses_fk1 FOREIGN KEY (user_id) REFERENCES public.users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE public.orders ADD CONSTRAINT orders_pickup_fk FOREIGN KEY (pickup_address_id, seller_id) REFERENCES public.user_addresses (id, user_id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE public.auctions ADD CONSTRAINT auctions_pickup_fk FOREIGN KEY (pickup_address_id) REFERENCES public.user_addresses (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE public.invoices ADD CONSTRAINT invoices_fk1 FOREIGN KEY (order_id) REFERENCES public.orders (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

-- Additional row/transition/aggregate guards below. No JSON business collections.

ALTER TABLE users ADD CHECK (email = lower(btrim(email)) AND position('@' in email)>1);
ALTER TABLE cart_items ALTER COLUMN added_at SET DEFAULT clock_timestamp();
ALTER TABLE auth_sessions ADD CHECK (expires_at>issued_at AND (revoked_at IS NULL OR revoked_at>=issued_at));
ALTER TABLE products ADD CHECK (reserved_quantity<=on_hand_quantity);
ALTER TABLE orders ADD CHECK (buyer_id<>seller_id);
ALTER TABLE orders ADD CHECK ((source='AUCTION' AND auction_id IS NOT NULL AND checkout_key IS NULL AND request_hash IS NULL) OR (source='FIXED_PRICE' AND auction_id IS NULL AND checkout_key IS NOT NULL AND request_hash IS NOT NULL));
ALTER TABLE orders ADD CHECK ((status='CANCELLED')=(cancelled_at IS NOT NULL) AND (status<>'CANCELLED' OR cancel_reason IS NOT NULL));
ALTER TABLE orders ADD CHECK ((status='COMPLETED')=(completed_at IS NOT NULL));
ALTER TABLE orders ADD CHECK (status NOT IN ('PAID','PREPARING','IN_DELIVERY','COMPLETED') OR paid_at IS NOT NULL);
ALTER TABLE orders ADD CHECK ((payment_review_status='REQUIRED' AND payment_review_reason IS NOT NULL AND payment_review_opened_at IS NOT NULL) OR (payment_review_status='NONE' AND payment_review_reason IS NULL AND payment_review_opened_at IS NULL));
ALTER TABLE orders ADD CHECK (status NOT IN ('AWAITING_PAYMENT','CANCELLED') OR paid_at IS NULL);
ALTER TABLE payments ADD CHECK ((lease_owner IS NULL)=(lease_until IS NULL));
ALTER TABLE payments ADD CHECK (provider_code IN ('VNPAY','NEXUS_PAYMENT_SIMULATOR'));
ALTER TABLE payments ADD CHECK (status<>'SUCCEEDED' OR (provider_transaction_id IS NOT NULL AND confirmed_amount IS NOT NULL AND verified_at IS NOT NULL));
ALTER TABLE auctions ADD CHECK (ends_at>starts_at);
ALTER TABLE auctions ADD CHECK ((status IN ('WON','PAYMENT_EXPIRED') AND winning_bid_id IS NOT NULL AND settled_at IS NOT NULL AND winner_payment_due_at IS NOT NULL) OR (status NOT IN ('WON','PAYMENT_EXPIRED') AND winning_bid_id IS NULL AND settled_at IS NULL AND winner_payment_due_at IS NULL));
ALTER TABLE inventory_reservations ADD CHECK (order_item_id IS NOT NULL OR auction_id IS NOT NULL);
ALTER TABLE inventory_reservations ADD CHECK ((transferred_at IS NOT NULL)=(order_item_id IS NOT NULL AND auction_id IS NOT NULL));
ALTER TABLE inventory_reservations ADD CHECK ((status='RELEASED')=(released_at IS NOT NULL) AND (status<>'RELEASED' OR release_reason IS NOT NULL));
ALTER TABLE inventory_reservations ADD CHECK ((status='SHIPPED')=(shipped_at IS NOT NULL));
ALTER TABLE inventory_reservations ADD CHECK (status NOT IN ('CONFIRMED','SHIPPED') OR (confirmed_at IS NOT NULL AND expires_at IS NULL));
ALTER TABLE inventory_movements ADD CHECK (
 (kind='INTAKE' AND reservation_id IS NULL AND delta_on_hand=quantity AND delta_reserved=0) OR
 (kind='ADJUST' AND reservation_id IS NULL AND abs(delta_on_hand::bigint)=quantity AND delta_reserved=0) OR
 (kind='RESERVE' AND reservation_id IS NOT NULL AND delta_on_hand=0 AND delta_reserved=quantity) OR
 (kind='TRANSFER' AND reservation_id IS NOT NULL AND delta_on_hand=0 AND delta_reserved=0) OR
 (kind='RELEASE' AND reservation_id IS NOT NULL AND delta_on_hand=0 AND delta_reserved=-quantity) OR
 (kind='SHIP' AND reservation_id IS NOT NULL AND delta_on_hand=-quantity AND delta_reserved=-quantity));
-- Shipment uses a single demo worker + transaction locks, not payment worker leases.
ALTER TABLE shipments ADD CHECK ((carrier_code='NEXUS_CARRIER_SIMULATOR')=(provider_mode='SIMULATED'));
ALTER TABLE shipments ADD CHECK (request_status<>'SUCCEEDED' OR tracking_code IS NOT NULL);
ALTER TABLE shipments ADD CHECK (delivery_status='AWAITING_HANDOFF' OR (handed_over_at IS NOT NULL AND request_status='SUCCEEDED'));
ALTER TABLE shipments ADD CHECK ((delivery_status='DELIVERED')=(delivered_at IS NOT NULL));
ALTER TABLE audit_logs ADD CHECK ((actor_kind='USER' AND actor_id IS NOT NULL) OR (actor_kind='SYSTEM' AND actor_id IS NULL));

CREATE UNIQUE INDEX auctions_one_open_product ON auctions(product_id) WHERE status IN ('SCHEDULED','ACTIVE');
CREATE UNIQUE INDEX inventory_one_phase_effect ON inventory_movements(reservation_id,kind) WHERE reservation_id IS NOT NULL;
CREATE INDEX orders_buyer_timeline ON orders(buyer_id,created_at DESC);
CREATE INDEX orders_seller_timeline ON orders(seller_id,status,created_at DESC);
CREATE INDEX products_discovery ON products(category_id,status,price_amount);
CREATE INDEX bids_history ON bids(auction_id,sequence_number DESC);
CREATE INDEX payments_reconcile ON payments(reconciliation_due_at) WHERE status IN ('INITIATED','PENDING','UNKNOWN');
CREATE INDEX auctions_due ON auctions(ends_at) WHERE status IN ('SCHEDULED','ACTIVE');
CREATE INDEX inventory_active_product ON inventory_reservations(product_id,status);
CREATE INDEX inventory_movement_history ON inventory_movements(product_id,occurred_at);
CREATE INDEX audit_order_history ON audit_logs(order_id,occurred_at);

-- Backend still checks the authenticated actor. DB helpers are INVOKER, not an authorization API.
-- Call inside the common UoW, with users -> cart -> products -> auction -> order -> payments -> holds -> shipment locking.
CREATE FUNCTION apply_inventory_movement(
 p_product uuid,p_kind text,p_quantity integer,p_key text,p_hash text,
 p_reservation uuid DEFAULT NULL,p_actor uuid DEFAULT NULL,p_reason text DEFAULT 'MVP inventory operation')
RETURNS uuid LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE old_m inventory_movements; r inventory_reservations; d_hand integer:=0; d_reserved integer:=0; effect_id uuid;
BEGIN
 PERFORM 1 FROM products WHERE id=p_product FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Unknown product'; END IF;
 SELECT * INTO old_m FROM inventory_movements WHERE operation_key=p_key;
 IF FOUND THEN
  IF ROW(old_m.product_id,old_m.kind,old_m.quantity,old_m.reservation_id,old_m.actor_id,old_m.request_hash,old_m.reason)
     IS DISTINCT FROM ROW(p_product,p_kind,abs(p_quantity),p_reservation,p_actor,p_hash,p_reason) THEN
   RAISE EXCEPTION 'Idempotency conflict';
  END IF;
  RETURN old_m.id;
 END IF;
 IF p_quantity=0 OR (p_kind<>'ADJUST' AND p_quantity<0) THEN RAISE EXCEPTION 'Invalid quantity'; END IF;
 IF p_kind IN ('RESERVE','TRANSFER','RELEASE','SHIP') THEN
  SELECT * INTO r FROM inventory_reservations WHERE id=p_reservation FOR UPDATE;
  IF NOT FOUND OR r.product_id<>p_product OR r.quantity<>p_quantity THEN RAISE EXCEPTION 'Reservation mismatch'; END IF;
  IF p_kind='SHIP' THEN
   IF r.status<>'CONFIRMED' THEN RAISE EXCEPTION 'Handoff needs confirmed hold'; END IF;
   IF EXISTS(SELECT 1 FROM order_items i JOIN orders o ON o.id=i.order_id WHERE i.id=r.order_item_id AND o.payment_review_status='REQUIRED') THEN RAISE EXCEPTION 'Payment review prevents new handoff'; END IF;
   UPDATE inventory_reservations SET status='SHIPPED',shipped_at=clock_timestamp(),version=version+1 WHERE id=r.id;
   d_hand:=-p_quantity; d_reserved:=-p_quantity;
  ELSIF p_kind='RELEASE' THEN
   IF r.status<>'HELD' THEN RAISE EXCEPTION 'Only unpaid held stock can release'; END IF;
   UPDATE inventory_reservations SET status='RELEASED',released_at=clock_timestamp(),release_reason=p_reason,version=version+1 WHERE id=r.id;
   d_reserved:=-p_quantity;
  ELSIF p_kind='RESERVE' THEN
   IF r.status<>'HELD' THEN RAISE EXCEPTION 'Reserve needs HELD'; END IF;
   d_reserved:=p_quantity;
  ELSE
   IF r.status<>'HELD' OR r.order_item_id IS NULL OR r.auction_id IS NULL OR r.transferred_at IS NULL THEN RAISE EXCEPTION 'Transfer requires auction -> item provenance'; END IF;
  END IF;
 ELSIF p_kind IN ('INTAKE','ADJUST') THEN
  IF p_reservation IS NOT NULL THEN RAISE EXCEPTION 'Adjustment has no hold'; END IF;
  d_hand:=p_quantity;
 ELSE RAISE EXCEPTION 'Unknown movement kind'; END IF;
 UPDATE products SET on_hand_quantity=on_hand_quantity+d_hand,reserved_quantity=reserved_quantity+d_reserved,version=version+1,updated_at=clock_timestamp() WHERE id=p_product;
 INSERT INTO inventory_movements(product_id,reservation_id,actor_id,kind,quantity,delta_on_hand,delta_reserved,operation_key,request_hash,reason)
 VALUES(p_product,p_reservation,p_actor,p_kind,abs(p_quantity),d_hand,d_reserved,p_key,p_hash,p_reason) RETURNING id INTO effect_id;
 RETURN effect_id;
END $$;

CREATE FUNCTION assert_product(p_id uuid) RETURNS void LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE p products; h bigint; r bigint; live bigint;
BEGIN
 SELECT * INTO p FROM products WHERE id=p_id FOR UPDATE;
 IF NOT FOUND THEN RETURN; END IF;
 -- Owner identity is historical; current entitlement is checked on new actions.
 SELECT coalesce(sum(delta_on_hand),0),coalesce(sum(delta_reserved),0) INTO h,r FROM inventory_movements WHERE product_id=p_id;
 SELECT coalesce(sum(quantity),0) INTO live FROM inventory_reservations WHERE product_id=p_id AND status IN ('HELD','CONFIRMED');
 IF p.on_hand_quantity<>h OR p.reserved_quantity<>r OR r<>live THEN RAISE EXCEPTION 'Inventory projection mismatch for %',p_id; END IF;
 IF EXISTS(SELECT 1 FROM inventory_movements m JOIN inventory_reservations x ON x.id=m.reservation_id WHERE m.product_id=p_id AND (x.product_id<>m.product_id OR x.quantity<>m.quantity)) THEN RAISE EXCEPTION 'Movement ownership mismatch'; END IF;
END $$;

CREATE FUNCTION assert_order(p_id uuid) RETURNS void LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE o orders; n bigint; total numeric; successes bigint; good bigint; unresolved bigint;
BEGIN
 SELECT * INTO o FROM orders WHERE id=p_id;
 IF NOT FOUND THEN RETURN; END IF;
 -- Existing order remains valid after role revocation; creation has a separate guard.
 SELECT count(*),coalesce(sum(quantity::numeric*unit_price_snapshot),0) INTO n,total FROM order_items WHERE order_id=p_id;
 IF n=0 OR o.total_amount<>total+o.shipping_fee THEN RAISE EXCEPTION 'Order items/total mismatch'; END IF;
 IF EXISTS(SELECT 1 FROM order_items i JOIN products p ON p.id=i.product_id LEFT JOIN inventory_reservations r ON r.order_item_id=i.id
   WHERE i.order_id=p_id AND (p.seller_id<>o.seller_id OR r.id IS NULL OR r.product_id<>i.product_id OR r.quantity<>i.quantity OR r.auction_id IS DISTINCT FROM o.auction_id
   OR (o.status='AWAITING_PAYMENT' AND r.status<>'HELD') OR (o.status IN ('PAID','PREPARING') AND r.status<>'CONFIRMED')
   OR (o.status IN ('IN_DELIVERY','COMPLETED') AND r.status<>'SHIPPED') OR (o.status='CANCELLED' AND r.status<>'RELEASED'))) THEN RAISE EXCEPTION 'Order Seller/hold phase mismatch'; END IF;
 IF o.source='AUCTION' AND (n<>1 OR NOT EXISTS(SELECT 1 FROM auctions a JOIN bids b ON b.id=a.winning_bid_id JOIN order_items i ON i.order_id=o.id
   WHERE a.id=o.auction_id AND a.status IN ('WON','PAYMENT_EXPIRED') AND b.bidder_id=o.buyer_id AND i.product_id=a.product_id AND i.quantity=1 AND i.unit_price_snapshot=b.amount AND o.payment_due_at=a.winner_payment_due_at)) THEN RAISE EXCEPTION 'Auction result order mismatch'; END IF;
 IF EXISTS(SELECT 1 FROM payments WHERE order_id=p_id AND requested_amount<>o.total_amount) THEN RAISE EXCEPTION 'Requested amount must match immutable total'; END IF;
 SELECT count(*) FILTER(WHERE status='SUCCEEDED'),count(*) FILTER(WHERE status='SUCCEEDED' AND confirmed_amount=o.total_amount),count(*) FILTER(WHERE status IN ('PENDING','UNKNOWN') OR (status='INITIATED' AND dispatched_at IS NOT NULL)) INTO successes,good,unresolved FROM payments WHERE order_id=p_id;
 IF o.status IN ('PAID','PREPARING','IN_DELIVERY','COMPLETED') AND good=0 THEN RAISE EXCEPTION 'Paid order needs verified full payment'; END IF;
 IF o.payment_review_status='NONE' AND (successes>1 OR successes>good OR (successes>0 AND (o.status IN ('CANCELLED','AWAITING_PAYMENT') OR unresolved>0))) THEN RAISE EXCEPTION 'Payment anomaly requires review'; END IF;
 IF o.status='CANCELLED' AND unresolved>0 THEN RAISE EXCEPTION 'Unresolved payment prevents cancellation/release'; END IF;
 IF o.status='COMPLETED' AND NOT EXISTS(SELECT 1 FROM shipments WHERE order_id=p_id AND delivery_status='DELIVERED') THEN RAISE EXCEPTION 'Completed requires delivery fact'; END IF;
 IF EXISTS(SELECT 1 FROM shipments s WHERE s.order_id=p_id AND ((s.delivery_status<>'AWAITING_HANDOFF' AND o.status NOT IN ('IN_DELIVERY','COMPLETED')) OR o.status IN ('AWAITING_PAYMENT','CANCELLED'))) THEN RAISE EXCEPTION 'Shipment/order states disagree'; END IF;
END $$;

CREATE FUNCTION assert_auction(p_id uuid) RETURNS void LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE a auctions; highest uuid; n bigint; r inventory_reservations;
BEGIN
 SELECT * INTO a FROM auctions WHERE id=p_id;
 IF NOT FOUND THEN RETURN; END IF;
 SELECT count(*) INTO n FROM bids WHERE auction_id=p_id;
 SELECT id INTO highest FROM bids WHERE auction_id=p_id ORDER BY sequence_number DESC LIMIT 1;
 IF highest IS DISTINCT FROM a.highest_bid_id THEN RAISE EXCEPTION 'Highest bid projection mismatch'; END IF;
 IF EXISTS(SELECT 1 FROM (SELECT amount,accepted_at,sequence_number,lag(amount) OVER(ORDER BY sequence_number) prev FROM bids WHERE auction_id=p_id) b
 WHERE b.amount<a.starting_price OR (b.prev IS NOT NULL AND b.amount<b.prev+a.bid_increment) OR b.accepted_at<a.starts_at OR b.accepted_at>=a.ends_at) THEN RAISE EXCEPTION 'Bid price/time invalid'; END IF;
 IF n>0 AND n<>(SELECT max(sequence_number) FROM bids WHERE auction_id=p_id) THEN RAISE EXCEPTION 'Bid sequence gap'; END IF;
 IF EXISTS(SELECT 1 FROM bids b JOIN products p ON p.id=a.product_id WHERE b.auction_id=p_id AND b.bidder_id=p.seller_id) THEN RAISE EXCEPTION 'Self bid forbidden'; END IF;
 SELECT * INTO r FROM inventory_reservations WHERE auction_id=p_id;
 IF a.status IN ('SCHEDULED','ACTIVE','WON','PAYMENT_EXPIRED','NO_BIDS') AND (r.id IS NULL OR r.product_id<>a.product_id OR r.quantity<>1) THEN RAISE EXCEPTION 'Auction requires one matching hold'; END IF;
 IF a.status IN ('SCHEDULED','ACTIVE') AND (r.status<>'HELD' OR r.order_item_id IS NOT NULL OR r.expires_at IS NOT NULL) THEN RAISE EXCEPTION 'Auction pending hold invalid'; END IF;
 IF a.status IN ('WON','PAYMENT_EXPIRED') AND (a.winning_bid_id IS DISTINCT FROM highest OR r.order_item_id IS NULL OR NOT EXISTS(SELECT 1 FROM orders WHERE auction_id=p_id)) THEN RAISE EXCEPTION 'Winner/order/transfer incomplete'; END IF;
 IF a.status='NO_BIDS' AND (n<>0 OR r.status<>'RELEASED') THEN RAISE EXCEPTION 'NO_BIDS requires empty history and release'; END IF;
 IF a.status IN ('DRAFT','CANCELLED','NO_BIDS') AND EXISTS(SELECT 1 FROM orders WHERE auction_id=p_id) THEN RAISE EXCEPTION 'Non-winning auction cannot have result order'; END IF;
END $$;

CREATE FUNCTION guard_consistency() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE oid uuid; aid uuid; pid uuid;
BEGIN
 IF TG_TABLE_NAME='products' THEN PERFORM assert_product(NEW.id);
 ELSIF TG_TABLE_NAME='inventory_movements' THEN PERFORM assert_product(NEW.product_id);
 ELSIF TG_TABLE_NAME='inventory_reservations' THEN
  PERFORM assert_product(NEW.product_id);
  IF NEW.order_item_id IS NOT NULL THEN SELECT order_id INTO oid FROM order_items WHERE id=NEW.order_item_id; PERFORM assert_order(oid); END IF;
  IF NEW.auction_id IS NOT NULL THEN PERFORM assert_auction(NEW.auction_id); END IF;
 ELSIF TG_TABLE_NAME='auctions' THEN PERFORM assert_product(NEW.product_id); PERFORM assert_auction(NEW.id);
 ELSIF TG_TABLE_NAME='bids' THEN PERFORM assert_auction(NEW.auction_id);
 ELSIF TG_TABLE_NAME='orders' THEN PERFORM assert_order(NEW.id); IF NEW.auction_id IS NOT NULL THEN PERFORM assert_auction(NEW.auction_id); END IF;
 ELSIF TG_TABLE_NAME IN ('order_items','payments','shipments') THEN PERFORM assert_order(NEW.order_id);
 ELSIF TG_TABLE_NAME='users' THEN
  NULL; -- No single role field: identity references survive revocation.
 ELSIF TG_TABLE_NAME='cart_items' THEN
  IF (SELECT count(DISTINCT p.seller_id) FROM cart_items i JOIN products p ON p.id=i.product_id WHERE i.cart_id=NEW.cart_id)>1 THEN RAISE EXCEPTION 'Cart requires one Seller'; END IF;
  IF EXISTS(SELECT 1 FROM carts c JOIN products p ON p.id=NEW.product_id WHERE c.id=NEW.cart_id AND c.user_id=p.seller_id) THEN RAISE EXCEPTION 'Self purchase forbidden'; END IF;
 END IF;
 RETURN NULL;
END $$;

CREATE FUNCTION deny_history_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION '% is immutable: use a new event or soft status',TG_TABLE_NAME; END $$;

CREATE FUNCTION guard_state_change() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
 IF TG_TABLE_NAME='orders' THEN
 IF NEW.status<>OLD.status AND NOT
  ((OLD.status='AWAITING_PAYMENT' AND NEW.status IN ('PAID','CANCELLED')) OR (OLD.status='PAID' AND NEW.status='PREPARING') OR (OLD.status='PREPARING' AND NEW.status='IN_DELIVERY') OR (OLD.status='IN_DELIVERY' AND NEW.status='COMPLETED')) THEN RAISE EXCEPTION 'Invalid order transition'; END IF;
 END IF;
 IF TG_TABLE_NAME='payments' THEN
  IF OLD.provider_transaction_id IS NOT NULL AND NEW.provider_transaction_id IS DISTINCT FROM OLD.provider_transaction_id THEN RAISE EXCEPTION 'Verified transaction identity immutable'; END IF;
  IF OLD.status='SUCCEEDED' AND ROW(NEW.status,NEW.confirmed_amount,NEW.verified_at) IS DISTINCT FROM ROW(OLD.status,OLD.confirmed_amount,OLD.verified_at) THEN RAISE EXCEPTION 'Cannot regress/change verified success'; END IF;
 END IF;
 IF TG_TABLE_NAME='inventory_reservations' THEN
  IF OLD.order_item_id IS NOT NULL AND NEW.order_item_id IS DISTINCT FROM OLD.order_item_id THEN RAISE EXCEPTION 'Hold transfer cannot repeat'; END IF;
  IF OLD.status IN ('RELEASED','SHIPPED') AND NEW IS DISTINCT FROM OLD THEN RAISE EXCEPTION 'Terminal hold immutable'; END IF;
  IF NEW.status<>OLD.status AND NOT ((OLD.status='HELD' AND NEW.status IN ('CONFIRMED','RELEASED')) OR (OLD.status='CONFIRMED' AND NEW.status='SHIPPED')) THEN RAISE EXCEPTION 'Invalid hold phase'; END IF;
 END IF;
 IF TG_TABLE_NAME='auctions' THEN
  IF OLD.status<>'DRAFT' AND ROW(NEW.product_id,NEW.starting_price,NEW.bid_increment,NEW.starts_at,NEW.ends_at,NEW.sku_snapshot,NEW.product_title_snapshot,NEW.product_description_snapshot,NEW.condition_snapshot,NEW.image_ref_snapshot,NEW.product_version_snapshot,NEW.shipping_fee_snapshot,NEW.shipping_quote_reference,NEW.pickup_address_snapshot,NEW.pickup_address_id,NEW.pickup_contact_name_snapshot,NEW.pickup_contact_phone_snapshot)
  IS DISTINCT FROM ROW(OLD.product_id,OLD.starting_price,OLD.bid_increment,OLD.starts_at,OLD.ends_at,OLD.sku_snapshot,OLD.product_title_snapshot,OLD.product_description_snapshot,OLD.condition_snapshot,OLD.image_ref_snapshot,OLD.product_version_snapshot,OLD.shipping_fee_snapshot,OLD.shipping_quote_reference,OLD.pickup_address_snapshot,OLD.pickup_address_id,OLD.pickup_contact_name_snapshot,OLD.pickup_contact_phone_snapshot) THEN RAISE EXCEPTION 'Scheduled configuration/snapshot frozen'; END IF;
  IF OLD.status IN ('WON','NO_BIDS','CANCELLED','PAYMENT_EXPIRED') AND ROW(NEW.highest_bid_id,NEW.winning_bid_id,NEW.settled_at,NEW.winner_payment_due_at) IS DISTINCT FROM ROW(OLD.highest_bid_id,OLD.winning_bid_id,OLD.settled_at,OLD.winner_payment_due_at) THEN RAISE EXCEPTION 'Settlement facts immutable'; END IF;
  IF NEW.status<>OLD.status AND NOT ((OLD.status='DRAFT' AND NEW.status IN ('SCHEDULED','CANCELLED')) OR (OLD.status='SCHEDULED' AND NEW.status IN ('ACTIVE','WON','NO_BIDS','CANCELLED')) OR (OLD.status='ACTIVE' AND NEW.status IN ('WON','NO_BIDS')) OR (OLD.status='WON' AND NEW.status='PAYMENT_EXPIRED')) THEN RAISE EXCEPTION 'Invalid auction transition'; END IF;
 END IF;
 IF TG_TABLE_NAME='shipments' THEN
 IF NEW.delivery_status<>OLD.delivery_status AND NOT
  ((OLD.delivery_status='AWAITING_HANDOFF' AND NEW.delivery_status='HANDED_OVER') OR (OLD.delivery_status='HANDED_OVER' AND NEW.delivery_status IN ('IN_TRANSIT','DELIVERED','DELIVERY_FAILED')) OR (OLD.delivery_status='IN_TRANSIT' AND NEW.delivery_status IN ('DELIVERED','DELIVERY_FAILED'))) THEN RAISE EXCEPTION 'Old/invalid shipment transition'; END IF;
 END IF;
 RETURN NEW;
END $$;


CREATE FUNCTION freeze_orders() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id,NEW.order_number,NEW.buyer_id,NEW.seller_id,NEW.source,NEW.auction_id,NEW.checkout_key,NEW.request_hash,NEW.total_amount,NEW.shipping_fee,NEW.shipping_quote_reference,NEW.payment_due_at,NEW.recipient_name,NEW.recipient_phone,NEW.delivery_address,NEW.delivery_country,NEW.pickup_address_id,NEW.pickup_contact_name_snapshot,NEW.pickup_contact_phone_snapshot,NEW.pickup_address_snapshot,NEW.created_at) IS DISTINCT FROM ROW(OLD.id,OLD.order_number,OLD.buyer_id,OLD.seller_id,OLD.source,OLD.auction_id,OLD.checkout_key,OLD.request_hash,OLD.total_amount,OLD.shipping_fee,OLD.shipping_quote_reference,OLD.payment_due_at,OLD.recipient_name,OLD.recipient_phone,OLD.delivery_address,OLD.delivery_country,OLD.pickup_address_id,OLD.pickup_contact_name_snapshot,OLD.pickup_contact_phone_snapshot,OLD.pickup_address_snapshot,OLD.created_at) THEN RAISE EXCEPTION 'orders identity/snapshot immutable'; END IF; RETURN NEW;
END $$;

CREATE TRIGGER freeze_orders BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION freeze_orders();

CREATE FUNCTION freeze_payments() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id,NEW.order_id,NEW.attempt_number,NEW.request_key,NEW.request_hash,NEW.provider_code,NEW.provider_mode,NEW.merchant_reference,NEW.requested_amount,NEW.initiated_at) IS DISTINCT FROM ROW(OLD.id,OLD.order_id,OLD.attempt_number,OLD.request_key,OLD.request_hash,OLD.provider_code,OLD.provider_mode,OLD.merchant_reference,OLD.requested_amount,OLD.initiated_at) THEN RAISE EXCEPTION 'payments identity/snapshot immutable'; END IF; RETURN NEW;
END $$;

CREATE TRIGGER freeze_payments BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION freeze_payments();

CREATE FUNCTION freeze_inventory_reservations() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id,NEW.product_id,NEW.auction_id,NEW.quantity,NEW.creation_key,NEW.request_hash,NEW.created_at) IS DISTINCT FROM ROW(OLD.id,OLD.product_id,OLD.auction_id,OLD.quantity,OLD.creation_key,OLD.request_hash,OLD.created_at) THEN RAISE EXCEPTION 'inventory_reservations identity/snapshot immutable'; END IF; RETURN NEW;
END $$;

CREATE TRIGGER freeze_inventory_reservations BEFORE UPDATE ON inventory_reservations FOR EACH ROW EXECUTE FUNCTION freeze_inventory_reservations();

CREATE FUNCTION freeze_shipments() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id,NEW.order_id,NEW.carrier_code,NEW.provider_mode,NEW.request_reference,NEW.request_hash,NEW.created_at) IS DISTINCT FROM ROW(OLD.id,OLD.order_id,OLD.carrier_code,OLD.provider_mode,OLD.request_reference,OLD.request_hash,OLD.created_at) THEN RAISE EXCEPTION 'shipments identity/snapshot immutable'; END IF; RETURN NEW;
END $$;

CREATE TRIGGER freeze_shipments BEFORE UPDATE ON shipments FOR EACH ROW EXECUTE FUNCTION freeze_shipments();

CREATE FUNCTION freeze_products() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id,NEW.seller_id,NEW.sku_code,NEW.created_at) IS DISTINCT FROM ROW(OLD.id,OLD.seller_id,OLD.sku_code,OLD.created_at) THEN RAISE EXCEPTION 'products identity/snapshot immutable'; END IF; RETURN NEW;
END $$;

CREATE TRIGGER freeze_products BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION freeze_products();

CREATE FUNCTION freeze_auth_sessions() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id,NEW.user_id,NEW.issued_at) IS DISTINCT FROM ROW(OLD.id,OLD.user_id,OLD.issued_at) THEN RAISE EXCEPTION 'auth_sessions identity/snapshot immutable'; END IF; RETURN NEW;
END $$;

CREATE TRIGGER freeze_auth_sessions BEFORE UPDATE ON auth_sessions FOR EACH ROW EXECUTE FUNCTION freeze_auth_sessions();

CREATE TRIGGER immutable_bids BEFORE UPDATE OR DELETE ON bids FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE TRIGGER immutable_order_items BEFORE UPDATE OR DELETE ON order_items FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE TRIGGER immutable_inventory_movements BEFORE UPDATE OR DELETE ON inventory_movements FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE TRIGGER immutable_audit_logs BEFORE UPDATE OR DELETE ON audit_logs FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE TRIGGER retain_users BEFORE DELETE ON users FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE TRIGGER retain_categories BEFORE DELETE ON categories FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE TRIGGER retain_products BEFORE DELETE ON products FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE TRIGGER retain_orders BEFORE DELETE ON orders FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE TRIGGER retain_payments BEFORE DELETE ON payments FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE TRIGGER retain_auctions BEFORE DELETE ON auctions FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE TRIGGER retain_inventory_reservations BEFORE DELETE ON inventory_reservations FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE TRIGGER retain_shipments BEFORE DELETE ON shipments FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE TRIGGER state_orders BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION guard_state_change();

CREATE TRIGGER state_payments BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION guard_state_change();

CREATE TRIGGER state_auctions BEFORE UPDATE ON auctions FOR EACH ROW EXECUTE FUNCTION guard_state_change();

CREATE TRIGGER state_inventory_reservations BEFORE UPDATE ON inventory_reservations FOR EACH ROW EXECUTE FUNCTION guard_state_change();

CREATE TRIGGER state_shipments BEFORE UPDATE ON shipments FOR EACH ROW EXECUTE FUNCTION guard_state_change();

CREATE CONSTRAINT TRIGGER consistency_products AFTER INSERT OR UPDATE ON products DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_consistency();

CREATE CONSTRAINT TRIGGER consistency_orders AFTER INSERT OR UPDATE ON orders DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_consistency();

CREATE CONSTRAINT TRIGGER consistency_order_items AFTER INSERT OR UPDATE ON order_items DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_consistency();

CREATE CONSTRAINT TRIGGER consistency_payments AFTER INSERT OR UPDATE ON payments DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_consistency();

CREATE CONSTRAINT TRIGGER consistency_auctions AFTER INSERT OR UPDATE ON auctions DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_consistency();

CREATE CONSTRAINT TRIGGER consistency_bids AFTER INSERT OR UPDATE ON bids DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_consistency();

CREATE CONSTRAINT TRIGGER consistency_inventory_reservations AFTER INSERT OR UPDATE ON inventory_reservations DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_consistency();

CREATE CONSTRAINT TRIGGER consistency_inventory_movements AFTER INSERT OR UPDATE ON inventory_movements DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_consistency();

CREATE CONSTRAINT TRIGGER consistency_shipments AFTER INSERT OR UPDATE ON shipments DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_consistency();

CREATE CONSTRAINT TRIGGER consistency_users AFTER INSERT OR UPDATE ON users DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_consistency();

CREATE CONSTRAINT TRIGGER consistency_cart_items AFTER INSERT OR UPDATE ON cart_items DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_consistency();

ALTER TABLE auth_sessions ADD CHECK (refresh_token_hash ~ '^[0-9a-f]{64}$');


-- RBAC helpers are SECURITY INVOKER. Actor UUID must come from authenticated backend,
-- never a client-supplied identity. These do not replace API ownership checks.
CREATE FUNCTION user_has_permission(p_user uuid, p_permission text)
RETURNS boolean LANGUAGE sql STABLE SET search_path=public,pg_catalog AS $$
 SELECT EXISTS (
  SELECT 1 FROM users u JOIN user_roles ur ON ur.user_id=u.id
  JOIN roles r ON r.id=ur.role_id JOIN role_permissions rp ON rp.role_id=r.id
  JOIN permissions p ON p.id=rp.permission_id
  WHERE u.id=p_user AND u.status='ACTIVE' AND r.is_active AND p.is_active AND p.code=p_permission
 );
$$;

CREATE FUNCTION guard_new_action() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE address user_addresses; owner_id uuid;
BEGIN
 IF TG_TABLE_NAME='products' THEN
  IF NOT user_has_permission(NEW.seller_id,'PRODUCT.CREATE') THEN RAISE EXCEPTION 'Seller cannot create product'; END IF;
 ELSIF TG_TABLE_NAME='orders' THEN
  -- Settlement fulfills a previously accepted bid, even if winner role was later revoked.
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
  IF NOT EXISTS(SELECT 1 FROM users WHERE id=NEW.bidder_id AND delivery_address IS NOT NULL)
    THEN RAISE EXCEPTION 'Bidder needs recipient address'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER new_product_action BEFORE INSERT ON products FOR EACH ROW EXECUTE FUNCTION guard_new_action();
CREATE TRIGGER new_order_action BEFORE INSERT ON orders FOR EACH ROW EXECUTE FUNCTION guard_new_action();
CREATE TRIGGER new_auction_action BEFORE INSERT OR UPDATE ON auctions FOR EACH ROW EXECUTE FUNCTION guard_new_action();
CREATE TRIGGER new_bid_action BEFORE INSERT ON bids FOR EACH ROW EXECUTE FUNCTION guard_new_action();

CREATE UNIQUE INDEX user_addresses_one_default ON user_addresses(user_id) WHERE is_default AND is_active;
CREATE INDEX user_roles_by_role ON user_roles(role_id,user_id);
CREATE INDEX role_permissions_by_permission ON role_permissions(permission_id,role_id);
CREATE INDEX user_addresses_owner ON user_addresses(user_id,is_active);
CREATE TRIGGER retain_user_addresses BEFORE DELETE ON user_addresses FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE FUNCTION freeze_address_owner() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id,NEW.user_id,NEW.created_at) IS DISTINCT FROM ROW(OLD.id,OLD.user_id,OLD.created_at)
 THEN RAISE EXCEPTION 'Address identity/owner immutable'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER freeze_address_owner BEFORE UPDATE ON user_addresses FOR EACH ROW EXECUTE FUNCTION freeze_address_owner();

CREATE FUNCTION guard_last_admin() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
 PERFORM 1 FROM roles WHERE code='ADMIN' FOR UPDATE;
 IF NOT EXISTS(SELECT 1 FROM users u JOIN user_roles ur ON ur.user_id=u.id JOIN roles r ON r.id=ur.role_id
    WHERE u.status='ACTIVE' AND r.code='ADMIN' AND r.is_active
    AND user_has_permission(u.id,'ROLE.UPDATE') AND user_has_permission(u.id,'USER.ASSIGN_ROLE'))
 THEN RAISE EXCEPTION 'Must retain an active administrator with RBAC management rights'; END IF;
 RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER admin_after_users AFTER UPDATE ON users DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_last_admin();
CREATE CONSTRAINT TRIGGER admin_after_assignments AFTER INSERT OR UPDATE OR DELETE ON user_roles DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_last_admin();
CREATE CONSTRAINT TRIGGER admin_after_roles AFTER UPDATE OR DELETE ON roles DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_last_admin();
CREATE CONSTRAINT TRIGGER admin_after_permissions AFTER UPDATE OR DELETE ON permissions DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_last_admin();
CREATE CONSTRAINT TRIGGER admin_after_grants AFTER UPDATE OR DELETE ON role_permissions DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_last_admin();

CREATE FUNCTION freeze_catalog_code() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id,NEW.code) IS DISTINCT FROM ROW(OLD.id,OLD.code) THEN RAISE EXCEPTION 'RBAC identity/code immutable'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER freeze_role_code BEFORE UPDATE ON roles FOR EACH ROW EXECUTE FUNCTION freeze_catalog_code();
CREATE TRIGGER freeze_permission_code BEFORE UPDATE ON permissions FOR EACH ROW EXECUTE FUNCTION freeze_catalog_code();

CREATE FUNCTION issue_invoice(p_order uuid) RETURNS uuid LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE o orders; document_id uuid;
BEGIN
 SELECT * INTO o FROM orders WHERE id=p_order FOR UPDATE;
 IF NOT FOUND OR o.status<>'COMPLETED' THEN RAISE EXCEPTION 'Invoice requires completed order'; END IF;
 SELECT id INTO document_id FROM invoices WHERE order_id=p_order;
 IF FOUND THEN RETURN document_id; END IF;
 INSERT INTO invoices(order_id,invoice_number,seller_name_snapshot,buyer_name_snapshot,seller_address_snapshot,buyer_address_snapshot)
 SELECT o.id,'NX-'||o.order_number,u.full_name,o.recipient_name,o.pickup_address_snapshot,o.delivery_address
 FROM users u WHERE u.id=o.seller_id RETURNING id INTO document_id;
 RETURN document_id;
END $$;
CREATE FUNCTION guard_invoice() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM orders WHERE id=NEW.order_id AND status='COMPLETED') THEN RAISE EXCEPTION 'Invoice requires completed order'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER new_invoice BEFORE INSERT ON invoices FOR EACH ROW EXECUTE FUNCTION guard_invoice();
CREATE TRIGGER immutable_invoices BEFORE UPDATE OR DELETE ON invoices FOR EACH ROW EXECUTE FUNCTION deny_history_change();
CREATE FUNCTION invoice_after_completion() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
 IF NEW.status='COMPLETED' THEN PERFORM issue_invoice(NEW.id); END IF;
 RETURN NULL;
END $$;
CREATE TRIGGER invoice_after_completion AFTER INSERT OR UPDATE OF status ON orders FOR EACH ROW EXECUTE FUNCTION invoice_after_completion();

-- Transaction helper: uses the exact price supplied by client, never silently raises it.
CREATE FUNCTION place_bid(p_auction uuid,p_bidder uuid,p_amount bigint,p_key text,p_hash text)
RETURNS uuid LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE a auctions; product_owner uuid; product_key uuid; previous bids; bid_id uuid; seq integer; minimum numeric;
BEGIN
 PERFORM 1 FROM users WHERE id=p_bidder FOR UPDATE;
 IF NOT user_has_permission(p_bidder,'AUCTION.BID') THEN RAISE EXCEPTION 'Bid permission missing'; END IF;
 SELECT product_id INTO product_key FROM auctions WHERE id=p_auction;
 SELECT seller_id INTO product_owner FROM products WHERE id=product_key FOR UPDATE;
 SELECT * INTO a FROM auctions WHERE id=p_auction FOR UPDATE;
 IF NOT FOUND OR product_owner=p_bidder THEN RAISE EXCEPTION 'Unknown auction/self bid'; END IF;
 SELECT * INTO previous FROM bids WHERE bidder_id=p_bidder AND request_key=p_key;
 IF FOUND THEN
  IF ROW(previous.auction_id,previous.amount,previous.request_hash) IS DISTINCT FROM ROW(p_auction,p_amount,p_hash)
    THEN RAISE EXCEPTION 'Bid idempotency conflict'; END IF;
  RETURN previous.id;
 END IF;
 -- Recheck server time AFTER waiting for locks.
 IF a.status NOT IN ('SCHEDULED','ACTIVE') OR clock_timestamp()<a.starts_at OR clock_timestamp()>=a.ends_at
 THEN RAISE EXCEPTION 'Auction not accepting bids'; END IF;
 SELECT * INTO previous FROM bids WHERE auction_id=p_auction ORDER BY sequence_number DESC LIMIT 1;
 seq:=coalesce(previous.sequence_number,0)+1;
 minimum:=CASE WHEN previous.id IS NULL THEN a.starting_price::numeric ELSE previous.amount::numeric+a.bid_increment END;
 IF p_amount IS NULL OR p_amount<minimum THEN RAISE EXCEPTION 'Bid below minimum'; END IF;
 INSERT INTO bids(auction_id,bidder_id,sequence_number,amount,request_key,request_hash,accepted_at)
 VALUES(p_auction,p_bidder,seq,p_amount,p_key,p_hash,clock_timestamp()) RETURNING id INTO bid_id;
 UPDATE auctions SET highest_bid_id=bid_id,version=version+1 WHERE id=p_auction;
 RETURN bid_id;
END $$;

-- Trusted backend webhook/adapter entry point; it must verify carrier authenticity first.
CREATE FUNCTION apply_shipment_event(p_shipment uuid,p_event_key text,p_status text,p_event_at timestamptz)
RETURNS text LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE s shipments; order_key uuid; current_order orders; item record;
BEGIN
 IF p_event_key IS NULL OR btrim(p_event_key)='' OR p_event_at IS NULL OR p_status IS NULL THEN RAISE EXCEPTION 'Missing event identity/time/status'; END IF;
 SELECT order_id INTO order_key FROM shipments WHERE id=p_shipment;
 IF NOT FOUND THEN RAISE EXCEPTION 'Unknown shipment'; END IF;
 -- Same inventory lock order as checkout: products -> order -> holds -> shipment.
 PERFORM p.id FROM products p JOIN order_items i ON i.product_id=p.id WHERE i.order_id=order_key ORDER BY p.id FOR UPDATE OF p;
 SELECT * INTO current_order FROM orders WHERE id=order_key FOR UPDATE;
 PERFORM r.id FROM inventory_reservations r JOIN order_items i ON i.id=r.order_item_id WHERE i.order_id=order_key ORDER BY r.id FOR UPDATE OF r;
 SELECT * INTO s FROM shipments WHERE id=p_shipment FOR UPDATE;
 IF EXISTS(SELECT 1 FROM audit_logs WHERE event_key=p_event_key) THEN
  IF NOT EXISTS(SELECT 1 FROM audit_logs WHERE event_key=p_event_key AND shipment_id=p_shipment AND new_state=p_status AND occurred_at=p_event_at)
    THEN RAISE EXCEPTION 'Carrier event identity conflict'; END IF;
  RETURN 'REPLAY';
 END IF;
 IF s.carrier_event_at IS NOT NULL AND p_event_at<s.carrier_event_at THEN RETURN 'STALE'; END IF;
 IF s.carrier_event_at=p_event_at AND s.delivery_status<>p_status THEN RAISE EXCEPTION 'Same-time conflicting event needs reconciliation'; END IF;
 IF p_status NOT IN ('AWAITING_HANDOFF','HANDED_OVER','IN_TRANSIT','DELIVERED','DELIVERY_FAILED') THEN RAISE EXCEPTION 'Unsupported delivery state'; END IF;
 IF s.delivery_status<>p_status THEN
  IF s.delivery_status IN ('DELIVERED','DELIVERY_FAILED') THEN RETURN 'TERMINAL'; END IF;
  IF s.delivery_status='AWAITING_HANDOFF' AND p_status IN ('HANDED_OVER','IN_TRANSIT','DELIVERED') THEN
   IF s.request_status<>'SUCCEEDED' OR current_order.status NOT IN ('PAID','PREPARING') OR current_order.payment_review_status<>'NONE'
     THEN RAISE EXCEPTION 'Handoff requires paid, reviewed order and created label'; END IF;
   IF current_order.status='PAID' THEN UPDATE orders SET status='PREPARING',version=version+1 WHERE id=order_key; END IF;
   FOR item IN SELECT r.id,r.product_id,r.quantity FROM inventory_reservations r JOIN order_items i ON i.id=r.order_item_id WHERE i.order_id=order_key ORDER BY r.product_id,r.id LOOP
    PERFORM apply_inventory_movement(item.product_id,'SHIP',item.quantity,'ship:'||s.id||':'||item.id,s.request_hash,item.id,NULL,'Verified carrier handoff');
   END LOOP;
   UPDATE orders SET status='IN_DELIVERY',version=version+1 WHERE id=order_key;
   UPDATE shipments SET delivery_status='HANDED_OVER',handed_over_at=p_event_at,version=version+1 WHERE id=s.id;
  END IF;
  UPDATE shipments SET delivery_status=p_status,delivered_at=CASE WHEN p_status='DELIVERED' THEN p_event_at ELSE delivered_at END,
    carrier_event_at=p_event_at,last_synced_at=clock_timestamp(),updated_at=clock_timestamp(),version=version+1 WHERE id=s.id;
 ELSE
  UPDATE shipments SET carrier_event_at=p_event_at,last_synced_at=clock_timestamp(),updated_at=clock_timestamp(),version=version+1 WHERE id=s.id;
 END IF;
 IF p_status='DELIVERED' AND current_order.status<>'COMPLETED' THEN
  UPDATE orders SET status='COMPLETED',completed_at=clock_timestamp(),version=version+1 WHERE id=order_key;
 END IF;
 INSERT INTO audit_logs(event_key,actor_kind,action,order_id,shipment_id,old_state,new_state,occurred_at,correlation_id,details)
 VALUES(p_event_key,'SYSTEM','SHIPMENT.CARRIER_EVENT',order_key,s.id,s.delivery_status,p_status,p_event_at,gen_random_uuid(),
   CASE WHEN s.delivery_status='AWAITING_HANDOFF' AND p_status IN ('IN_TRANSIT','DELIVERED')
    THEN 'Handoff inferred from verified carrier event; handed_over_at is evidence time, not exact physical handoff time'
    ELSE 'Verified adapter event; exception reason may be recorded separately' END);
 RETURN 'APPLIED';
END $$;

-- PUBLIC has no function execution by default for this baseline. Grant required helper
-- functions to the application's trusted DB role after provisioning (see README).
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public FROM PUBLIC;

