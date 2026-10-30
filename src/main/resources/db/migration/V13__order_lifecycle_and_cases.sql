-- Business audit 2026-10-15, slice 4 (NX-10, NX-11, NX-12, NX-13, NX-14, NX-15): the order does not finish when the carrier says "delivered".
--   IN_DELIVERY -> DELIVERED (carrier fact) -> COMPLETED (buyer confirms, or the receipt window passes with no open complaint)
--   PAID/PREPARING -> CANCELLED (paid cancellation before handoff: hold released once, full refund owed)
--   IN_DELIVERY/DELIVERED -> REFUNDED (delivery failed / complaint accepted: full refund succeeded)
-- Problems are handled as CASES with an owner, notes, a deadline and a recorded decision (staff workflow), never by editing flags.
-- V1..V12 are untouched; functions are replaced with CREATE OR REPLACE (grants are preserved).

-- ---------------------------------------------------------------- order states and deadlines
ALTER TABLE orders ADD COLUMN delivered_at timestamptz;
ALTER TABLE orders ADD COLUMN receipt_due_at timestamptz;
ALTER TABLE orders ADD COLUMN handoff_due_at timestamptz;
ALTER TABLE orders ADD COLUMN refunded_at timestamptz;
ALTER TABLE orders DROP CONSTRAINT orders_status_check;
ALTER TABLE orders DROP CONSTRAINT orders_check4;
ALTER TABLE orders DROP CONSTRAINT orders_check6;
ALTER TABLE orders ADD CONSTRAINT orders_status_check CHECK (status IN ('AWAITING_PAYMENT', 'PAID', 'PREPARING', 'IN_DELIVERY', 'DELIVERED', 'COMPLETED', 'CANCELLED', 'REFUNDED'));
ALTER TABLE orders ADD CONSTRAINT orders_paid_at_check CHECK (status NOT IN ('PAID', 'PREPARING', 'IN_DELIVERY', 'DELIVERED', 'COMPLETED', 'REFUNDED') OR paid_at IS NOT NULL);
-- A paid order that is cancelled before handoff keeps its paid_at (the money was taken); only an AWAITING_PAYMENT order has none.
ALTER TABLE orders ADD CONSTRAINT orders_unpaid_check CHECK (status <> 'AWAITING_PAYMENT' OR paid_at IS NULL);
ALTER TABLE orders ADD CONSTRAINT orders_delivered_check CHECK (status <> 'DELIVERED' OR (delivered_at IS NOT NULL AND receipt_due_at IS NOT NULL));
ALTER TABLE orders ADD CONSTRAINT orders_refunded_check CHECK ((status = 'REFUNDED') = (refunded_at IS NOT NULL));

CREATE OR REPLACE FUNCTION guard_state_change() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
 IF TG_TABLE_NAME='orders' THEN
 IF NEW.status<>OLD.status AND NOT
  ((OLD.status='AWAITING_PAYMENT' AND NEW.status IN ('PAID','CANCELLED')) OR (OLD.status='PAID' AND NEW.status IN ('PREPARING','CANCELLED'))
   OR (OLD.status='PREPARING' AND NEW.status IN ('IN_DELIVERY','CANCELLED')) OR (OLD.status='IN_DELIVERY' AND NEW.status IN ('DELIVERED','REFUNDED'))
   OR (OLD.status='DELIVERED' AND NEW.status IN ('COMPLETED','REFUNDED'))) THEN RAISE EXCEPTION 'Invalid order transition'; END IF;
 END IF;
 IF TG_TABLE_NAME='payments' THEN
  IF OLD.provider_transaction_id IS NOT NULL AND NEW.provider_transaction_id IS DISTINCT FROM OLD.provider_transaction_id THEN RAISE EXCEPTION 'Verified transaction identity immutable'; END IF;
  IF OLD.status='SUCCEEDED' AND ROW(NEW.status,NEW.confirmed_amount,NEW.verified_at) IS DISTINCT FROM ROW(OLD.status,OLD.confirmed_amount,OLD.verified_at) THEN RAISE EXCEPTION 'Cannot regress/change verified success'; END IF;
 END IF;
 IF TG_TABLE_NAME='inventory_reservations' THEN
  IF OLD.order_item_id IS NOT NULL AND NEW.order_item_id IS DISTINCT FROM OLD.order_item_id THEN RAISE EXCEPTION 'Hold transfer cannot repeat'; END IF;
  IF OLD.status IN ('RELEASED','SHIPPED') AND NEW IS DISTINCT FROM OLD THEN RAISE EXCEPTION 'Terminal hold immutable'; END IF;
  IF NEW.status<>OLD.status AND NOT ((OLD.status='HELD' AND NEW.status IN ('CONFIRMED','RELEASED')) OR (OLD.status='CONFIRMED' AND NEW.status IN ('SHIPPED','RELEASED'))) THEN RAISE EXCEPTION 'Invalid hold phase'; END IF;
 END IF;
 IF TG_TABLE_NAME='auctions' THEN
  IF OLD.status<>'DRAFT' AND ROW(NEW.product_id,NEW.starting_price,NEW.bid_increment,NEW.starts_at,NEW.ends_at,NEW.sku_snapshot,NEW.product_title_snapshot,NEW.product_description_snapshot,NEW.condition_snapshot,NEW.image_ref_snapshot,NEW.product_version_snapshot,NEW.shipping_fee_snapshot,NEW.shipping_quote_reference,NEW.pickup_address_snapshot,NEW.pickup_address_id,NEW.pickup_contact_name_snapshot,NEW.pickup_contact_phone_snapshot)
  IS DISTINCT FROM ROW(OLD.product_id,OLD.starting_price,OLD.bid_increment,OLD.starts_at,OLD.ends_at,OLD.sku_snapshot,OLD.product_title_snapshot,OLD.product_description_snapshot,OLD.condition_snapshot,OLD.image_ref_snapshot,OLD.product_version_snapshot,OLD.shipping_fee_snapshot,OLD.shipping_quote_reference,OLD.pickup_address_snapshot,OLD.pickup_address_id,OLD.pickup_contact_name_snapshot,OLD.pickup_contact_phone_snapshot) THEN RAISE EXCEPTION 'Scheduled configuration/snapshot frozen'; END IF;
  IF OLD.status IN ('WON','NO_BIDS','CANCELLED','PAYMENT_EXPIRED') AND ROW(NEW.highest_bid_id,NEW.winning_bid_id,NEW.settled_at,NEW.winner_payment_due_at) IS DISTINCT FROM ROW(OLD.highest_bid_id,OLD.winning_bid_id,OLD.settled_at,OLD.winner_payment_due_at) THEN RAISE EXCEPTION 'Settlement facts immutable'; END IF;
  IF NEW.status<>OLD.status AND NOT ((OLD.status='DRAFT' AND NEW.status IN ('SCHEDULED','CANCELLED')) OR (OLD.status='SCHEDULED' AND NEW.status IN ('ACTIVE','WON','NO_BIDS','CANCELLED')) OR (OLD.status='ACTIVE' AND NEW.status IN ('WON','NO_BIDS','CANCELLED')) OR (OLD.status='WON' AND NEW.status='PAYMENT_EXPIRED')) THEN RAISE EXCEPTION 'Invalid auction transition'; END IF;
 END IF;
 IF TG_TABLE_NAME='shipments' THEN
 IF NEW.delivery_status<>OLD.delivery_status AND NOT
  ((OLD.delivery_status='AWAITING_HANDOFF' AND NEW.delivery_status='HANDED_OVER') OR (OLD.delivery_status='HANDED_OVER' AND NEW.delivery_status IN ('IN_TRANSIT','DELIVERED','DELIVERY_FAILED')) OR (OLD.delivery_status='IN_TRANSIT' AND NEW.delivery_status IN ('DELIVERED','DELIVERY_FAILED'))) THEN RAISE EXCEPTION 'Old/invalid shipment transition'; END IF;
 END IF;
 RETURN NEW;
END $$;

-- A held-and-paid (CONFIRMED) unit may be released when a paid order is cancelled before handoff.
CREATE OR REPLACE FUNCTION apply_inventory_movement(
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
   IF r.status NOT IN ('HELD','CONFIRMED') THEN RAISE EXCEPTION 'Only a held or paid-but-unshipped hold can release'; END IF;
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

CREATE OR REPLACE FUNCTION assert_order(p_id uuid) RETURNS void LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE o orders; n bigint; total numeric; successes bigint; good bigint; unresolved bigint;
BEGIN
 SELECT * INTO o FROM orders WHERE id=p_id;
 IF NOT FOUND THEN RETURN; END IF;
 SELECT count(*),coalesce(sum(quantity::numeric*unit_price_snapshot),0) INTO n,total FROM order_items WHERE order_id=p_id;
 IF n=0 OR o.total_amount<>total+o.shipping_fee THEN RAISE EXCEPTION 'Order items/total mismatch'; END IF;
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

-- The carrier reports delivery; the order is only DELIVERED. Completion needs the buyer's confirmation or the receipt window (3 days, project policy).
CREATE OR REPLACE FUNCTION apply_shipment_event(p_shipment uuid,p_event_key text,p_status text,p_event_at timestamptz)
RETURNS text LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE s shipments; order_key uuid; current_order orders; item record;
BEGIN
 IF p_event_key IS NULL OR btrim(p_event_key)='' OR p_event_at IS NULL OR p_status IS NULL THEN RAISE EXCEPTION 'Missing event identity/time/status'; END IF;
 SELECT order_id INTO order_key FROM shipments WHERE id=p_shipment;
 IF NOT FOUND THEN RAISE EXCEPTION 'Unknown shipment'; END IF;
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
   IF s.request_status<>'SUCCEEDED' OR current_order.status NOT IN ('PAID','PREPARING') OR current_order.payment_review_status='REQUIRED'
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
 IF p_status='DELIVERED' THEN
  UPDATE orders SET status='DELIVERED',delivered_at=p_event_at,receipt_due_at=p_event_at+interval '3 days',version=version+1 WHERE id=order_key AND status='IN_DELIVERY';
 END IF;
 INSERT INTO audit_logs(event_key,actor_kind,action,order_id,shipment_id,old_state,new_state,occurred_at,correlation_id,details)
 VALUES(p_event_key,'SYSTEM','SHIPMENT.CARRIER_EVENT',order_key,s.id,s.delivery_status,p_status,p_event_at,gen_random_uuid(),
   CASE WHEN s.delivery_status='AWAITING_HANDOFF' AND p_status IN ('IN_TRANSIT','DELIVERED')
    THEN 'Handoff inferred from verified carrier event; handed_over_at is evidence time, not exact physical handoff time'
    ELSE 'Verified adapter event; exception reason may be recorded separately' END);
 RETURN 'APPLIED';
END $$;

-- ---------------------------------------------------------------- cases (complaint, cancellation request, delivery failure, seller problems)
CREATE TABLE order_cases (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  order_id uuid NOT NULL,
  case_type text NOT NULL CHECK (case_type IN ('COMPLAINT', 'CANCEL_REQUEST', 'DELIVERY_FAILURE', 'SELLER_OVERDUE', 'SELLER_UNAVAILABLE')),
  status text NOT NULL CHECK (status IN ('OPEN', 'IN_REVIEW', 'AWAITING_RETURN', 'RESOLVED')),
  opened_by uuid,
  opened_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  summary text NOT NULL,
  complaint_kind text CHECK (complaint_kind IN ('DAMAGED', 'NOT_AS_DESCRIBED', 'MISSING_ITEM', 'NOT_RECEIVED', 'OTHER')),
  detail text,
  seller_response text,
  seller_responded_at timestamptz,
  assigned_to uuid,
  assigned_at timestamptz,
  due_at timestamptz,
  return_status text CHECK (return_status IN ('REQUESTED', 'SHIPPED_BACK', 'RECEIVED')),
  return_note text,
  return_updated_at timestamptz,
  decision text,
  decision_note text,
  decided_by uuid,
  decided_at timestamptz,
  version integer DEFAULT 1 NOT NULL CHECK (version > 0),
  CHECK (length(btrim(summary)) > 0),
  CHECK ((status = 'RESOLVED') = (decision IS NOT NULL AND decided_at IS NOT NULL)),
  CHECK ((assigned_to IS NULL) = (assigned_at IS NULL)),
  CHECK (case_type <> 'COMPLAINT' OR complaint_kind IS NOT NULL),
  CHECK (status <> 'AWAITING_RETURN' OR return_status IS NOT NULL)
);
ALTER TABLE order_cases ADD CONSTRAINT order_cases_fk1 FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE order_cases ADD CONSTRAINT order_cases_fk2 FOREIGN KEY (opened_by) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE order_cases ADD CONSTRAINT order_cases_fk3 FOREIGN KEY (assigned_to) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE order_cases ADD CONSTRAINT order_cases_fk4 FOREIGN KEY (decided_by) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE UNIQUE INDEX order_cases_one_open ON order_cases(order_id, case_type) WHERE status <> 'RESOLVED';
CREATE INDEX order_cases_queue ON order_cases(status, case_type, opened_at);
CREATE INDEX order_cases_assignee ON order_cases(assigned_to) WHERE status <> 'RESOLVED';
CREATE TRIGGER retain_order_cases BEFORE DELETE ON order_cases FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE FUNCTION guard_case_state() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id,NEW.order_id,NEW.case_type,NEW.opened_by,NEW.opened_at,NEW.summary,NEW.complaint_kind,NEW.detail) IS DISTINCT FROM ROW(OLD.id,OLD.order_id,OLD.case_type,OLD.opened_by,OLD.opened_at,OLD.summary,OLD.complaint_kind,OLD.detail)
   THEN RAISE EXCEPTION 'Case identity/content immutable'; END IF;
 IF OLD.status='RESOLVED' THEN RAISE EXCEPTION 'A resolved case is final'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER state_order_cases BEFORE UPDATE ON order_cases FOR EACH ROW EXECUTE FUNCTION guard_case_state();

CREATE TABLE case_notes (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  case_id uuid NOT NULL,
  author_id uuid,
  kind text NOT NULL CHECK (kind IN ('BUYER', 'SELLER', 'STAFF', 'SYSTEM')),
  body text NOT NULL CHECK (length(btrim(body)) > 0),
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL
);
ALTER TABLE case_notes ADD CONSTRAINT case_notes_fk1 FOREIGN KEY (case_id) REFERENCES order_cases (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE case_notes ADD CONSTRAINT case_notes_fk2 FOREIGN KEY (author_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE INDEX case_notes_by_case ON case_notes(case_id, created_at);
CREATE TRIGGER immutable_case_notes BEFORE UPDATE OR DELETE ON case_notes FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE TABLE case_evidence (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  case_id uuid NOT NULL,
  added_by uuid NOT NULL,
  ref text NOT NULL CHECK (ref ~ '^(/assets/|https://)'),
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL
);
ALTER TABLE case_evidence ADD CONSTRAINT case_evidence_fk1 FOREIGN KEY (case_id) REFERENCES order_cases (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE case_evidence ADD CONSTRAINT case_evidence_fk2 FOREIGN KEY (added_by) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE INDEX case_evidence_by_case ON case_evidence(case_id);
CREATE TRIGGER immutable_case_evidence BEFORE UPDATE OR DELETE ON case_evidence FOR EACH ROW EXECUTE FUNCTION deny_history_change();

ALTER TABLE refunds ADD CONSTRAINT refunds_case_fk FOREIGN KEY (case_id) REFERENCES order_cases (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

GRANT SELECT, INSERT, UPDATE ON order_cases TO nexus_app;
GRANT SELECT, INSERT ON case_notes, case_evidence TO nexus_app;

-- Who may do what with cases (NX-15): buyers open them, sellers answer them, staff handle the ones assigned to them, an Admin sees/decides all.
INSERT INTO permissions(id,code,description) VALUES
 (md5('permission:CASE.OPEN')::uuid,'CASE.OPEN','Buyer opens a complaint or a cancellation request on an own order'),
 (md5('permission:CASE.RESPOND')::uuid,'CASE.RESPOND','Seller answers cases on own orders'),
 (md5('permission:CASE.HANDLE')::uuid,'CASE.HANDLE','Staff claim and decide cases assigned to them'),
 (md5('permission:CASE.MANAGE_ALL')::uuid,'CASE.MANAGE_ALL','See, reassign and decide every case (Admin)'),
 (md5('permission:ORDER.VIEW_ALL')::uuid,'ORDER.VIEW_ALL','Read any order in full (Admin); staff see only orders of their assigned cases');
INSERT INTO role_permissions(role_id,permission_id) VALUES
 (md5('role:BUYER')::uuid,md5('permission:CASE.OPEN')::uuid),
 (md5('role:SELLER')::uuid,md5('permission:CASE.RESPOND')::uuid),
 (md5('role:SUPPORT')::uuid,md5('permission:CASE.HANDLE')::uuid),
 (md5('role:ADMIN')::uuid,md5('permission:CASE.HANDLE')::uuid),
 (md5('role:ADMIN')::uuid,md5('permission:CASE.MANAGE_ALL')::uuid),
 (md5('role:ADMIN')::uuid,md5('permission:ORDER.VIEW_ALL')::uuid);

-- Last: data fixes that touch orders (nothing may ALTER orders after this point in the migration).
-- Orders that completed before the DELIVERED step existed keep their delivery fact; open paid orders get a handoff deadline of 48 hours after payment.
UPDATE orders o SET delivered_at=s.delivered_at FROM shipments s WHERE s.order_id=o.id AND o.status='COMPLETED' AND s.delivered_at IS NOT NULL;
UPDATE orders SET handoff_due_at=paid_at+interval '48 hours' WHERE status IN ('PAID','PREPARING') AND paid_at IS NOT NULL;
