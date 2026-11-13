-- Marketplace rules, part 1 (auctions): reserve price, buy-it-now (BIN), relist, estimate snapshot, "no two bids in a row", auction commission floor.
-- Additive: V1..V31 are untouched. The trigger/assert/place_bid functions are replaced from their CURRENT definitions (tools/gen_v32.py).

ALTER TABLE auctions ADD COLUMN reserve_price bigint;
ALTER TABLE auctions ADD COLUMN buy_now_price bigint;
ALTER TABLE auctions ADD COLUMN estimated_value bigint;
ALTER TABLE auctions ADD COLUMN bought_now boolean DEFAULT false NOT NULL;
ALTER TABLE auctions ADD COLUMN auto_relist_remaining integer DEFAULT 0 NOT NULL;
ALTER TABLE auctions ADD COLUMN relist_of uuid;
ALTER TABLE auctions ADD COLUMN relist_count integer DEFAULT 0 NOT NULL;
ALTER TABLE auctions ADD CONSTRAINT auctions_reserve_check CHECK (reserve_price IS NULL OR reserve_price >= starting_price);
ALTER TABLE auctions ADD CONSTRAINT auctions_buy_now_check CHECK (buy_now_price IS NULL OR (buy_now_price > starting_price AND (reserve_price IS NULL OR buy_now_price >= reserve_price)));
ALTER TABLE auctions ADD CONSTRAINT auctions_relist_check CHECK (auto_relist_remaining >= 0 AND relist_count >= 0 AND relist_count <= 20);
ALTER TABLE auctions ADD CONSTRAINT auctions_relist_fk FOREIGN KEY (relist_of) REFERENCES auctions (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE UNIQUE INDEX auctions_one_relist_per_lot ON auctions (relist_of) WHERE relist_of IS NOT NULL AND status <> 'CANCELLED';

ALTER TABLE auctions DROP CONSTRAINT auctions_status_check;
ALTER TABLE auctions ADD CONSTRAINT auctions_status_check CHECK (status IN ('DRAFT', 'SCHEDULED', 'ACTIVE', 'WON', 'NO_BIDS', 'RESERVE_NOT_MET', 'CANCELLED', 'PAYMENT_EXPIRED'));

-- The commission floor (VND) is copied onto the order together with the rate; auction orders use it, direct sales keep 0.
ALTER TABLE orders ADD COLUMN platform_fee_min integer DEFAULT 0 NOT NULL CHECK (platform_fee_min >= 0 AND platform_fee_min <= 1000000);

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

CREATE OR REPLACE FUNCTION assert_auction(p_id uuid) RETURNS void LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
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
 IF a.status IN ('SCHEDULED','ACTIVE','WON','PAYMENT_EXPIRED','NO_BIDS','RESERVE_NOT_MET') AND (r.id IS NULL OR r.product_id<>a.product_id OR r.quantity<>1) THEN RAISE EXCEPTION 'Auction requires one matching hold'; END IF;
 IF a.status IN ('SCHEDULED','ACTIVE') AND (r.status<>'HELD' OR r.order_item_id IS NOT NULL OR r.expires_at IS NOT NULL) THEN RAISE EXCEPTION 'Auction pending hold invalid'; END IF;
 IF a.status IN ('WON','PAYMENT_EXPIRED') AND (a.winning_bid_id IS DISTINCT FROM highest OR r.order_item_id IS NULL OR NOT EXISTS(SELECT 1 FROM orders WHERE auction_id=p_id)) THEN RAISE EXCEPTION 'Winner/order/transfer incomplete'; END IF;
 IF a.status='NO_BIDS' AND (n<>0 OR r.status<>'RELEASED') THEN RAISE EXCEPTION 'NO_BIDS requires empty history and release'; END IF;
 IF a.status='RESERVE_NOT_MET' AND (n=0 OR a.reserve_price IS NULL OR r.status<>'RELEASED' OR (SELECT amount FROM bids WHERE id=a.highest_bid_id)>=a.reserve_price) THEN RAISE EXCEPTION 'RESERVE_NOT_MET requires bids below the reserve and a released hold'; END IF;
 IF a.bought_now AND (a.status NOT IN ('WON','PAYMENT_EXPIRED') OR a.buy_now_price IS NULL OR (SELECT amount FROM bids WHERE id=a.winning_bid_id)<>a.buy_now_price) THEN RAISE EXCEPTION 'Buy-now result invalid'; END IF;
 IF a.status IN ('DRAFT','CANCELLED','NO_BIDS','RESERVE_NOT_MET') AND EXISTS(SELECT 1 FROM orders WHERE auction_id=p_id) THEN RAISE EXCEPTION 'Non-winning auction cannot have result order'; END IF;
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
 -- HCJJ0T-90: a Buyer under a bid suspension cannot place NEW bids (a replay was returned above). The reputation row is share-locked so a suspension that is being created
 -- in another transaction is either seen here or waits for this bid; paying earlier obligations is not affected (no payment path reads this).
 PERFORM 1 FROM buyer_reputation WHERE user_id=p_bidder FOR SHARE;
 IF EXISTS(SELECT 1 FROM buyer_bid_suspensions WHERE user_id=p_bidder AND lifted_at IS NULL AND blocked_until>clock_timestamp()) THEN RAISE EXCEPTION 'Bidding suspended'; END IF;
 IF NOT EXISTS(SELECT 1 FROM products p JOIN categories c ON c.id=p.category_id JOIN users u ON u.id=p.seller_id
      WHERE p.id=a.product_id AND p.status='ACTIVE' AND p.moderation_status='APPROVED' AND c.status='ACTIVE' AND u.status='ACTIVE')
    OR NOT user_has_permission(product_owner,'AUCTION.CREATE')
 THEN RAISE EXCEPTION 'Seller or listing unavailable for bids'; END IF;
 moment:=clock_timestamp();
 IF a.status NOT IN ('SCHEDULED','ACTIVE') OR moment<a.starts_at OR moment>=a.ends_at
 THEN RAISE EXCEPTION 'Auction not accepting bids'; END IF;
 SELECT * INTO previous FROM bids WHERE auction_id=p_auction ORDER BY sequence_number DESC LIMIT 1;
 IF previous.id IS NOT NULL AND previous.bidder_id=p_bidder THEN RAISE EXCEPTION 'Consecutive bid by the leader'; END IF;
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
