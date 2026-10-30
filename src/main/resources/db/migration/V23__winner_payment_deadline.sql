-- HCJJ0T-85: the winner's payment deadline starts when the RESULT is ready, not before. result_ready_at is stored exactly once, in the same transaction that decides the winner, creates the
-- order and the in-app notification; winner_payment_due_at = result_ready_at + the payment window (demo 5 minutes, production 24 hours) and the window is kept with the result so retries or a
-- restart can never move the deadline. Lots settled before this migration keep NULL here.

ALTER TABLE auctions ADD COLUMN result_ready_at timestamptz;
ALTER TABLE auctions ADD COLUMN payment_window_seconds integer;
ALTER TABLE auctions ADD CONSTRAINT auctions_deadline_from_result CHECK (result_ready_at IS NULL OR (payment_window_seconds IS NOT NULL AND payment_window_seconds > 0 AND winner_payment_due_at = result_ready_at + payment_window_seconds * interval '1 second'));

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
  IF OLD.status<>'DRAFT' AND ROW(NEW.product_id,NEW.starting_price,NEW.bid_increment,NEW.starts_at,NEW.sku_snapshot,NEW.product_title_snapshot,NEW.product_description_snapshot,NEW.condition_snapshot,NEW.image_ref_snapshot,NEW.product_version_snapshot,NEW.shipping_fee_snapshot,NEW.shipping_quote_reference,NEW.pickup_address_snapshot,NEW.pickup_address_id,NEW.pickup_contact_name_snapshot,NEW.pickup_contact_phone_snapshot,NEW.event_id)
  IS DISTINCT FROM ROW(OLD.product_id,OLD.starting_price,OLD.bid_increment,OLD.starts_at,OLD.sku_snapshot,OLD.product_title_snapshot,OLD.product_description_snapshot,OLD.condition_snapshot,OLD.image_ref_snapshot,OLD.product_version_snapshot,OLD.shipping_fee_snapshot,OLD.shipping_quote_reference,OLD.pickup_address_snapshot,OLD.pickup_address_id,OLD.pickup_contact_name_snapshot,OLD.pickup_contact_phone_snapshot,OLD.event_id) THEN RAISE EXCEPTION 'Scheduled configuration/snapshot frozen'; END IF;
  IF OLD.result_ready_at IS NOT NULL AND ROW(NEW.result_ready_at,NEW.payment_window_seconds) IS DISTINCT FROM ROW(OLD.result_ready_at,OLD.payment_window_seconds) THEN RAISE EXCEPTION 'Result time is stored once'; END IF;
  IF OLD.status<>'DRAFT' AND NEW.ends_at IS DISTINCT FROM OLD.ends_at AND (NEW.ends_at<OLD.ends_at OR OLD.status NOT IN ('SCHEDULED','ACTIVE') OR NEW.status NOT IN ('SCHEDULED','ACTIVE')) THEN RAISE EXCEPTION 'End time can only be extended while the lot is open'; END IF;
  IF OLD.status IN ('WON','NO_BIDS','CANCELLED','PAYMENT_EXPIRED') AND ROW(NEW.highest_bid_id,NEW.winning_bid_id,NEW.settled_at,NEW.winner_payment_due_at) IS DISTINCT FROM ROW(OLD.highest_bid_id,OLD.winning_bid_id,OLD.settled_at,OLD.winner_payment_due_at) THEN RAISE EXCEPTION 'Settlement facts immutable'; END IF;
  IF NEW.status<>OLD.status AND NOT ((OLD.status='DRAFT' AND NEW.status IN ('SCHEDULED','CANCELLED')) OR (OLD.status='SCHEDULED' AND NEW.status IN ('ACTIVE','WON','NO_BIDS','CANCELLED')) OR (OLD.status='ACTIVE' AND NEW.status IN ('WON','NO_BIDS','CANCELLED')) OR (OLD.status='WON' AND NEW.status='PAYMENT_EXPIRED')) THEN RAISE EXCEPTION 'Invalid auction transition'; END IF;
 END IF;
 IF TG_TABLE_NAME='shipments' THEN
 IF NEW.delivery_status<>OLD.delivery_status AND NOT
  ((OLD.delivery_status='AWAITING_HANDOFF' AND NEW.delivery_status='HANDED_OVER') OR (OLD.delivery_status='HANDED_OVER' AND NEW.delivery_status IN ('IN_TRANSIT','DELIVERED','DELIVERY_FAILED')) OR (OLD.delivery_status='IN_TRANSIT' AND NEW.delivery_status IN ('DELIVERED','DELIVERY_FAILED'))) THEN RAISE EXCEPTION 'Old/invalid shipment transition'; END IF;
 END IF;
 RETURN NEW;
END $$;
