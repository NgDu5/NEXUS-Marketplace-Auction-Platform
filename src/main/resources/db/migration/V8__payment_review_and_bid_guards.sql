-- Business audit 2026-10-15, slice 1 (NX-02, NX-03, NX-04, NX-05; refund table groundwork for NX-11).
-- Additive only: V1..V7 are untouched. Functions are replaced with CREATE OR REPLACE (grants are preserved).

-- NX-04 / NX-05: a bid is accepted only while the seller, the listing and its category are still eligible to trade.
-- History stays readable; only NEW bids are refused. The idempotent replay of an already accepted bid still works.
CREATE OR REPLACE FUNCTION place_bid(p_auction uuid,p_bidder uuid,p_amount bigint,p_key text,p_hash text)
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
 -- NX-04/NX-05: seller disabled / lost the right to auction, listing no longer ACTIVE, or category switched off.
 IF NOT EXISTS(SELECT 1 FROM products p JOIN categories c ON c.id=p.category_id JOIN users u ON u.id=p.seller_id
      WHERE p.id=a.product_id AND p.status='ACTIVE' AND c.status='ACTIVE' AND u.status='ACTIVE')
    OR NOT user_has_permission(product_owner,'AUCTION.CREATE')
 THEN RAISE EXCEPTION 'Seller or listing unavailable for bids'; END IF;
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

-- NX-03: the handoff gate only blocks while a review is REQUIRED; a RESOLVED review lets the order continue.
CREATE OR REPLACE FUNCTION apply_shipment_event(p_shipment uuid,p_event_key text,p_status text,p_event_at timestamptz)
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

-- NX-02: every verified capture beyond the attempt's own verified capture is kept as durable evidence (never rolled back).
CREATE TABLE payment_events (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  payment_id uuid NOT NULL,
  order_id uuid NOT NULL,
  kind text NOT NULL CHECK (kind IN ('EXTRA_CAPTURE')),
  provider_transaction_id text NOT NULL,
  amount bigint NOT NULL CHECK (amount > 0),
  event_at timestamptz NOT NULL,
  evidence_hash text NOT NULL CHECK (evidence_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT payment_events_uq1 UNIQUE (payment_id, provider_transaction_id)
);
ALTER TABLE payment_events ADD CONSTRAINT payment_events_fk1 FOREIGN KEY (payment_id) REFERENCES payments (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE payment_events ADD CONSTRAINT payment_events_fk2 FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE INDEX payment_events_by_order ON payment_events(order_id, created_at);
CREATE TRIGGER immutable_payment_events BEFORE UPDATE OR DELETE ON payment_events FOR EACH ROW EXECUTE FUNCTION deny_history_change();

-- NX-03: a review is closed only by an explicit, attributed decision; the order keeps the last decision for the UI.
ALTER TABLE orders ADD COLUMN payment_review_resolved_at timestamptz;
ALTER TABLE orders ADD COLUMN payment_review_resolved_by uuid;
ALTER TABLE orders ADD COLUMN payment_review_resolution text;
ALTER TABLE orders ADD COLUMN payment_review_note text;
ALTER TABLE orders ADD CONSTRAINT orders_review_resolver_fk FOREIGN KEY (payment_review_resolved_by) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE orders DROP CONSTRAINT orders_payment_review_status_check;
ALTER TABLE orders DROP CONSTRAINT orders_check5;
ALTER TABLE orders ADD CONSTRAINT orders_payment_review_status_check CHECK (payment_review_status IN ('NONE', 'REQUIRED', 'RESOLVED'));
ALTER TABLE orders ADD CONSTRAINT orders_review_shape CHECK (
  (payment_review_status='NONE' AND payment_review_reason IS NULL AND payment_review_opened_at IS NULL AND payment_review_resolved_at IS NULL)
  OR (payment_review_status='REQUIRED' AND payment_review_reason IS NOT NULL AND payment_review_opened_at IS NOT NULL AND payment_review_resolved_at IS NULL)
  OR (payment_review_status='RESOLVED' AND payment_review_reason IS NOT NULL AND payment_review_opened_at IS NOT NULL AND payment_review_resolved_at IS NOT NULL AND payment_review_resolution IS NOT NULL));

CREATE TABLE payment_review_actions (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  order_id uuid NOT NULL,
  action text NOT NULL CHECK (action IN ('OPENED', 'RESOLVED')),
  actor_id uuid,
  decision text,
  note text,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CHECK ((action='RESOLVED' AND actor_id IS NOT NULL AND decision IS NOT NULL) OR action='OPENED')
);
ALTER TABLE payment_review_actions ADD CONSTRAINT payment_review_actions_fk1 FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE payment_review_actions ADD CONSTRAINT payment_review_actions_fk2 FOREIGN KEY (actor_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE INDEX payment_review_actions_by_order ON payment_review_actions(order_id, created_at);
CREATE TRIGGER immutable_payment_review_actions BEFORE UPDATE OR DELETE ON payment_review_actions FOR EACH ROW EXECUTE FUNCTION deny_history_change();

-- NX-11 groundwork: refund obligations. A refund never exceeds what was captured (guard below), and an UNKNOWN refund
-- must be queried, never repeated as a second row. Full-order refunds only in the MVP.
CREATE TABLE refunds (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  order_id uuid NOT NULL,
  payment_id uuid NOT NULL,
  payment_event_id uuid,
  amount bigint NOT NULL CHECK (amount > 0),
  reason_code text NOT NULL CHECK (reason_code IN ('EXTRA_CAPTURE', 'LATE_CAPTURE', 'ORDER_CANCELLED', 'COMPLAINT', 'DELIVERY_FAILED', 'SELLER_UNAVAILABLE')),
  case_id uuid,
  status text NOT NULL CHECK (status IN ('REQUESTED', 'PROCESSING', 'SUCCEEDED', 'FAILED', 'UNKNOWN')),
  request_key text NOT NULL,
  provider_code text,
  provider_mode text CHECK (provider_mode IN ('SANDBOX', 'SIMULATED')),
  merchant_reference text,
  provider_transaction_id text,
  requested_by uuid,
  approved_by uuid,
  note text,
  failure_note text,
  requested_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  processed_at timestamptz,
  last_reconciled_at timestamptz,
  version integer DEFAULT 1 NOT NULL CHECK (version > 0),
  CONSTRAINT refunds_uq1 UNIQUE (request_key),
  CONSTRAINT refunds_uq2 UNIQUE (provider_code, provider_mode, merchant_reference),
  CHECK (status <> 'SUCCEEDED' OR (provider_transaction_id IS NOT NULL AND processed_at IS NOT NULL))
);
ALTER TABLE refunds ADD CONSTRAINT refunds_fk1 FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE refunds ADD CONSTRAINT refunds_fk2 FOREIGN KEY (payment_id) REFERENCES payments (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE refunds ADD CONSTRAINT refunds_fk3 FOREIGN KEY (payment_event_id) REFERENCES payment_events (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE refunds ADD CONSTRAINT refunds_fk4 FOREIGN KEY (requested_by) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE refunds ADD CONSTRAINT refunds_fk5 FOREIGN KEY (approved_by) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE INDEX refunds_by_order ON refunds(order_id, requested_at);
CREATE INDEX refunds_open ON refunds(status) WHERE status IN ('REQUESTED', 'PROCESSING', 'UNKNOWN');
CREATE TRIGGER retain_refunds BEFORE DELETE ON refunds FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE FUNCTION guard_refund_state() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
 IF ROW(NEW.id,NEW.order_id,NEW.payment_id,NEW.payment_event_id,NEW.amount,NEW.reason_code,NEW.request_key,NEW.requested_at)
    IS DISTINCT FROM ROW(OLD.id,OLD.order_id,OLD.payment_id,OLD.payment_event_id,OLD.amount,OLD.reason_code,OLD.request_key,OLD.requested_at)
   THEN RAISE EXCEPTION 'refunds identity/amount immutable'; END IF;
 IF NEW.status<>OLD.status AND NOT ((OLD.status='REQUESTED' AND NEW.status IN ('PROCESSING','FAILED'))
    OR (OLD.status='PROCESSING' AND NEW.status IN ('SUCCEEDED','FAILED','UNKNOWN')) OR (OLD.status='UNKNOWN' AND NEW.status IN ('SUCCEEDED','FAILED')))
   THEN RAISE EXCEPTION 'Invalid refund transition'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER state_refunds BEFORE UPDATE ON refunds FOR EACH ROW EXECUTE FUNCTION guard_refund_state();

-- Serialised per captured payment: the second concurrent refund waits, then sees the first one's committed amount.
CREATE FUNCTION guard_refund_total() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE cap bigint; used bigint;
BEGIN
 PERFORM 1 FROM payments WHERE id=NEW.payment_id FOR UPDATE;
 IF NEW.payment_event_id IS NULL THEN
  SELECT confirmed_amount INTO cap FROM payments WHERE id=NEW.payment_id AND status='SUCCEEDED';
  SELECT coalesce(sum(amount),0) INTO used FROM refunds WHERE payment_id=NEW.payment_id AND payment_event_id IS NULL AND status<>'FAILED';
 ELSE
  SELECT amount INTO cap FROM payment_events WHERE id=NEW.payment_event_id AND payment_id=NEW.payment_id;
  SELECT coalesce(sum(amount),0) INTO used FROM refunds WHERE payment_event_id=NEW.payment_event_id AND status<>'FAILED';
 END IF;
 IF cap IS NULL OR used>cap THEN RAISE EXCEPTION 'Refund exceeds captured amount'; END IF;
 RETURN NULL;
END $$;
CREATE TRIGGER total_refunds AFTER INSERT OR UPDATE OF amount,status ON refunds FOR EACH ROW EXECUTE FUNCTION guard_refund_total();

GRANT SELECT, INSERT ON payment_events, payment_review_actions TO nexus_app;
GRANT SELECT, INSERT, UPDATE ON refunds TO nexus_app;

-- Staff request refunds and close payment reviews; only an Admin approves the money movement (NX-15).
INSERT INTO permissions(id,code,description) VALUES
 (md5('permission:REFUND.REQUEST')::uuid,'REFUND.REQUEST','Request a full refund obligation for an order'),
 (md5('permission:REFUND.APPROVE')::uuid,'REFUND.APPROVE','Approve a requested refund (Admin)');
INSERT INTO role_permissions(role_id,permission_id) VALUES
 (md5('role:SUPPORT')::uuid,md5('permission:REFUND.REQUEST')::uuid),
 (md5('role:ADMIN')::uuid,md5('permission:REFUND.REQUEST')::uuid),
 (md5('role:ADMIN')::uuid,md5('permission:REFUND.APPROVE')::uuid);
