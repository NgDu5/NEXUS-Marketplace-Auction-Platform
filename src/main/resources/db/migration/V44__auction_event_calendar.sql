-- Auction calendar kept by the admin: events are opened a month at a time, and an event that has not started can be moved to another day.
-- Until now an event was frozen for good. A move is allowed only through move_auction_event(): it keeps the length of the event, writes one row of history, and carries
-- the lots of the event (draft or scheduled, none has bids yet) to the new time. Nothing else may change an event. Additive, forward only.

CREATE TABLE auction_event_changes (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  event_id uuid NOT NULL REFERENCES auction_events (id) ON DELETE RESTRICT,
  old_starts_at timestamptz NOT NULL,
  old_base_ends_at timestamptz NOT NULL,
  new_starts_at timestamptz NOT NULL,
  new_base_ends_at timestamptz NOT NULL,
  reason text NOT NULL,
  changed_by uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  lots_moved integer NOT NULL DEFAULT 0,
  changed_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT auction_event_changes_reason CHECK (length(btrim(reason)) BETWEEN 5 AND 300),
  CONSTRAINT auction_event_changes_window CHECK (new_base_ends_at > new_starts_at AND old_base_ends_at > old_starts_at),
  CONSTRAINT auction_event_changes_lots CHECK (lots_moved >= 0)
);
CREATE INDEX auction_event_changes_by_event ON auction_event_changes (event_id, changed_at);
CREATE TRIGGER immutable_auction_event_changes BEFORE UPDATE OR DELETE ON auction_event_changes FOR EACH ROW EXECUTE FUNCTION deny_history_change();
GRANT SELECT, INSERT ON auction_event_changes TO nexus_app;

-- Only the schedule of an event may change, and only inside move_auction_event(); an event is never deleted.
CREATE FUNCTION guard_auction_event_change() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
 IF TG_OP = 'DELETE' THEN RAISE EXCEPTION 'Auction events cannot be deleted'; END IF;
 IF current_setting('nexus.event_move', true) IS DISTINCT FROM 'on' THEN RAISE EXCEPTION 'Auction events change only through a recorded move'; END IF;
 IF (to_jsonb(NEW) - 'starts_at' - 'base_ends_at') IS DISTINCT FROM (to_jsonb(OLD) - 'starts_at' - 'base_ends_at') THEN RAISE EXCEPTION 'Only the schedule of an event can change'; END IF;
 RETURN NEW;
END $$;
DROP TRIGGER immutable_auction_events ON auction_events;
CREATE TRIGGER guard_auction_events BEFORE UPDATE OR DELETE ON auction_events FOR EACH ROW EXECUTE FUNCTION guard_auction_event_change();
GRANT UPDATE (starts_at, base_ends_at) ON auction_events TO nexus_app;

-- guard_state_change() as it was in V32, with one addition: while an event is being moved, a SCHEDULED lot may change its start and end (and nothing else).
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
  IF OLD.provider_paid_at IS NOT NULL AND ROW(NEW.provider_paid_at,NEW.ipn_received_at,NEW.paid_on_time,NEW.provider_pay_date_raw) IS DISTINCT FROM ROW(OLD.provider_paid_at,OLD.ipn_received_at,OLD.paid_on_time,OLD.provider_pay_date_raw) THEN RAISE EXCEPTION 'Provider paid time is stored once'; END IF;
 END IF;
 IF TG_TABLE_NAME='inventory_reservations' THEN
  IF OLD.order_item_id IS NOT NULL AND NEW.order_item_id IS DISTINCT FROM OLD.order_item_id THEN RAISE EXCEPTION 'Hold transfer cannot repeat'; END IF;
  IF OLD.status IN ('RELEASED','SHIPPED') AND NEW IS DISTINCT FROM OLD THEN RAISE EXCEPTION 'Terminal hold immutable'; END IF;
  IF NEW.status<>OLD.status AND NOT ((OLD.status='HELD' AND NEW.status IN ('CONFIRMED','RELEASED')) OR (OLD.status='CONFIRMED' AND NEW.status IN ('SHIPPED','RELEASED'))) THEN RAISE EXCEPTION 'Invalid hold phase'; END IF;
 END IF;
 IF TG_TABLE_NAME='auctions' THEN
  IF current_setting('nexus.event_move', true) = 'on' AND OLD.status='SCHEDULED' AND NEW.status='SCHEDULED' AND OLD.highest_bid_id IS NULL
     AND (to_jsonb(NEW) - 'starts_at' - 'ends_at') = (to_jsonb(OLD) - 'starts_at' - 'ends_at') THEN RETURN NEW; END IF;
  IF OLD.status<>'DRAFT' AND ROW(NEW.reserve_price,NEW.buy_now_price,NEW.estimated_value,NEW.relist_of,NEW.product_id,NEW.starting_price,NEW.bid_increment,NEW.starts_at,NEW.sku_snapshot,NEW.product_title_snapshot,NEW.product_description_snapshot,NEW.condition_snapshot,NEW.image_ref_snapshot,NEW.product_version_snapshot,NEW.shipping_fee_snapshot,NEW.shipping_quote_reference,NEW.pickup_address_snapshot,NEW.pickup_address_id,NEW.pickup_contact_name_snapshot,NEW.pickup_contact_phone_snapshot,NEW.event_id)
  IS DISTINCT FROM ROW(OLD.reserve_price,OLD.buy_now_price,OLD.estimated_value,OLD.relist_of,OLD.product_id,OLD.starting_price,OLD.bid_increment,OLD.starts_at,OLD.sku_snapshot,OLD.product_title_snapshot,OLD.product_description_snapshot,OLD.condition_snapshot,OLD.image_ref_snapshot,OLD.product_version_snapshot,OLD.shipping_fee_snapshot,OLD.shipping_quote_reference,OLD.pickup_address_snapshot,OLD.pickup_address_id,OLD.pickup_contact_name_snapshot,OLD.pickup_contact_phone_snapshot,OLD.event_id) THEN RAISE EXCEPTION 'Scheduled configuration/snapshot frozen'; END IF;
  IF OLD.result_ready_at IS NOT NULL AND ROW(NEW.result_ready_at,NEW.payment_window_seconds) IS DISTINCT FROM ROW(OLD.result_ready_at,OLD.payment_window_seconds) THEN RAISE EXCEPTION 'Result time is stored once'; END IF;
  IF OLD.status<>'DRAFT' AND NEW.ends_at IS DISTINCT FROM OLD.ends_at AND (NEW.ends_at<OLD.ends_at OR OLD.status NOT IN ('SCHEDULED','ACTIVE') OR NEW.status NOT IN ('SCHEDULED','ACTIVE')) THEN RAISE EXCEPTION 'End time can only be extended while the lot is open'; END IF;
  IF OLD.status IN ('WON','NO_BIDS','RESERVE_NOT_MET','CANCELLED','PAYMENT_EXPIRED') AND ROW(NEW.highest_bid_id,NEW.winning_bid_id,NEW.settled_at,NEW.winner_payment_due_at) IS DISTINCT FROM ROW(OLD.highest_bid_id,OLD.winning_bid_id,OLD.settled_at,OLD.winner_payment_due_at) THEN RAISE EXCEPTION 'Settlement facts immutable'; END IF;
  IF NEW.status<>OLD.status AND NOT ((OLD.status='DRAFT' AND NEW.status IN ('SCHEDULED','CANCELLED')) OR (OLD.status='SCHEDULED' AND NEW.status IN ('ACTIVE','WON','NO_BIDS','RESERVE_NOT_MET','CANCELLED')) OR (OLD.status='ACTIVE' AND NEW.status IN ('WON','NO_BIDS','RESERVE_NOT_MET','CANCELLED')) OR (OLD.status='WON' AND NEW.status='PAYMENT_EXPIRED')) THEN RAISE EXCEPTION 'Invalid auction transition'; END IF;
 END IF;
 IF TG_TABLE_NAME='shipments' THEN
 IF NEW.delivery_status<>OLD.delivery_status AND NOT
  ((OLD.delivery_status='AWAITING_HANDOFF' AND NEW.delivery_status='HANDED_OVER') OR (OLD.delivery_status='HANDED_OVER' AND NEW.delivery_status IN ('IN_TRANSIT','DELIVERED','DELIVERY_FAILED')) OR (OLD.delivery_status='IN_TRANSIT' AND NEW.delivery_status IN ('DELIVERED','DELIVERY_FAILED'))) THEN RAISE EXCEPTION 'Old/invalid shipment transition'; END IF;
 END IF;
 RETURN NEW;
END $$;

-- Moves an event that has not started to a new start time (same length). Returns how many lots moved with it.
CREATE FUNCTION move_auction_event(p_event uuid, p_new_start timestamptz, p_actor uuid, p_reason text) RETURNS integer LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE e auction_events; span interval; moved integer;
BEGIN
 SELECT * INTO e FROM auction_events WHERE id = p_event FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Auction event missing'; END IF;
 IF e.starts_at <= clock_timestamp() THEN RAISE EXCEPTION 'An event that has started cannot be moved'; END IF;
 IF p_new_start <= clock_timestamp() + interval '1 hour' THEN RAISE EXCEPTION 'The new start must be at least one hour away'; END IF;
 IF p_new_start = e.starts_at THEN RAISE EXCEPTION 'The event already starts at this time'; END IF;
 span := e.base_ends_at - e.starts_at;
 PERFORM set_config('nexus.event_move', 'on', true);
 UPDATE auctions SET starts_at = p_new_start, ends_at = p_new_start + span WHERE event_id = p_event AND status IN ('DRAFT','SCHEDULED');
 GET DIAGNOSTICS moved = ROW_COUNT;
 UPDATE auction_events SET starts_at = p_new_start, base_ends_at = p_new_start + span WHERE id = p_event;
 PERFORM set_config('nexus.event_move', 'off', true);
 INSERT INTO auction_event_changes(event_id, old_starts_at, old_base_ends_at, new_starts_at, new_base_ends_at, reason, changed_by, lots_moved)
   VALUES (p_event, e.starts_at, e.base_ends_at, p_new_start, p_new_start + span, p_reason, p_actor, moved);
 RETURN moved;
END $$;
GRANT EXECUTE ON FUNCTION move_auction_event(uuid, timestamptz, uuid, text) TO nexus_app;
