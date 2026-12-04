-- HCJJ0T-84: anti-sniping with NO limit. A valid new bid placed with 0 < time left <= 60 s extends THAT lot's ends_at by 60 s from its current ends_at, every time; there is no cap on the
-- number of extensions and no hard end. Every extension is recorded (auction_extensions, immutable, one per bid). Replays and rejected bids never extend. The old fixed-end rule is gone.
-- ends_at is the only auction column that may change after publication, and only upward while the lot is SCHEDULED/ACTIVE; the event's base end never closes an extended lot.

CREATE TABLE auction_extensions (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  auction_id uuid NOT NULL,
  bid_id uuid NOT NULL,
  previous_ends_at timestamptz NOT NULL,
  new_ends_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT auction_extensions_bid_uq UNIQUE (bid_id),
  CONSTRAINT auction_extensions_step CHECK (new_ends_at = previous_ends_at + interval '60 seconds'),
  CONSTRAINT auction_extensions_auction_fk FOREIGN KEY (auction_id) REFERENCES auctions (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT auction_extensions_bid_fk FOREIGN KEY (bid_id) REFERENCES bids (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX auction_extensions_auction ON auction_extensions (auction_id, created_at);
CREATE TRIGGER immutable_auction_extensions BEFORE UPDATE OR DELETE ON auction_extensions FOR EACH ROW EXECUTE FUNCTION deny_history_change();
GRANT SELECT, INSERT ON auction_extensions TO nexus_app;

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

CREATE OR REPLACE FUNCTION place_bid(p_auction uuid,p_bidder uuid,p_amount bigint,p_key text,p_hash text)
RETURNS uuid LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE a auctions; product_owner uuid; product_key uuid; previous bids; bid_id uuid; seq integer; minimum numeric; moment timestamptz; remaining interval;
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
 IF NOT EXISTS(SELECT 1 FROM products p JOIN categories c ON c.id=p.category_id JOIN users u ON u.id=p.seller_id
      WHERE p.id=a.product_id AND p.status='ACTIVE' AND p.moderation_status='APPROVED' AND c.status='ACTIVE' AND u.status='ACTIVE')
    OR NOT user_has_permission(product_owner,'AUCTION.CREATE')
 THEN RAISE EXCEPTION 'Seller or listing unavailable for bids'; END IF;
 moment:=clock_timestamp();
 IF a.status NOT IN ('SCHEDULED','ACTIVE') OR moment<a.starts_at OR moment>=a.ends_at
 THEN RAISE EXCEPTION 'Auction not accepting bids'; END IF;
 SELECT * INTO previous FROM bids WHERE auction_id=p_auction ORDER BY sequence_number DESC LIMIT 1;
 seq:=coalesce(previous.sequence_number,0)+1;
 minimum:=CASE WHEN previous.id IS NULL THEN a.starting_price::numeric ELSE previous.amount::numeric+a.bid_increment END;
 IF p_amount IS NULL OR p_amount<minimum THEN RAISE EXCEPTION 'Bid below minimum'; END IF;
 INSERT INTO bids(auction_id,bidder_id,sequence_number,amount,request_key,request_hash,accepted_at)
 VALUES(p_auction,p_bidder,seq,p_amount,p_key,p_hash,moment) RETURNING id INTO bid_id;
 -- Anti-sniping: a valid NEW bid with 0 < time left <= 60 s moves the lot's end 60 s past its CURRENT end. No limit on how often, no hard end. Replays returned above and
 -- rejected bids (exceptions above roll everything back) never reach this point. The row is locked FOR UPDATE and the server clock is the only clock.
 remaining:=a.ends_at-moment;
 IF remaining>interval '0' AND remaining<=interval '60 seconds' THEN
  INSERT INTO auction_extensions(auction_id,bid_id,previous_ends_at,new_ends_at) VALUES(p_auction,bid_id,a.ends_at,a.ends_at+interval '60 seconds');
  UPDATE auctions SET highest_bid_id=bid_id,ends_at=a.ends_at+interval '60 seconds',version=version+1 WHERE id=p_auction;
 ELSE
  UPDATE auctions SET highest_bid_id=bid_id,version=version+1 WHERE id=p_auction;
 END IF;
 RETURN bid_id;
END $$;
