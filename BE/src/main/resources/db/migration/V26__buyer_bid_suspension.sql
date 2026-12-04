-- HCJJ0T-90: 3 valid (not reversed) no-payment violations inside a rolling 30 days block NEW bids for 7 days. Paying the won orders you already have and reading your account stay possible.
-- Only a NEW violation can create a suspension (a worker re-reading the same three never extends it), a new violation during an active suspension does not extend it, it ends by itself after
-- 7 days, and reversing one of the three recomputes it: it is lifted (history kept) when fewer than 3 valid violations remain in the window that triggered it.

CREATE TABLE buyer_bid_suspensions (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  user_id uuid NOT NULL,
  triggering_entry_id uuid NOT NULL,
  trigger_at timestamptz NOT NULL,
  starts_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  blocked_until timestamptz NOT NULL,
  reason text NOT NULL,
  lifted_at timestamptz,
  lift_reason text,
  lifted_by_entry_id uuid,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT bid_suspension_seven_days CHECK (blocked_until = starts_at + interval '7 days'),
  CONSTRAINT bid_suspension_lift_shape CHECK ((lifted_at IS NULL) = (lift_reason IS NULL)),
  CONSTRAINT bid_suspension_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT bid_suspension_trigger_fk FOREIGN KEY (triggering_entry_id) REFERENCES reputation_ledger (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT bid_suspension_lifted_by_fk FOREIGN KEY (lifted_by_entry_id) REFERENCES reputation_ledger (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
);
CREATE UNIQUE INDEX bid_suspension_one_per_trigger ON buyer_bid_suspensions (triggering_entry_id);
CREATE INDEX bid_suspension_user_active ON buyer_bid_suspensions (user_id, blocked_until) WHERE lifted_at IS NULL;

-- The violations that justified the suspension (the newest and the two or more before it, all inside the 30 days).
CREATE TABLE bid_suspension_violations (
  suspension_id uuid NOT NULL,
  penalty_entry_id uuid NOT NULL,
  PRIMARY KEY (suspension_id, penalty_entry_id),
  CONSTRAINT bid_suspension_violations_s_fk FOREIGN KEY (suspension_id) REFERENCES buyer_bid_suspensions (id) ON DELETE RESTRICT,
  CONSTRAINT bid_suspension_violations_p_fk FOREIGN KEY (penalty_entry_id) REFERENCES reputation_ledger (id) ON DELETE RESTRICT
);
CREATE TRIGGER immutable_bid_suspension_violations BEFORE UPDATE OR DELETE ON bid_suspension_violations FOR EACH ROW EXECUTE FUNCTION deny_history_change();
CREATE TRIGGER retain_buyer_bid_suspensions BEFORE DELETE ON buyer_bid_suspensions FOR EACH ROW EXECUTE FUNCTION deny_history_change();

-- Only the lift columns may change, and only once.
CREATE FUNCTION guard_suspension_change() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
  IF ROW(NEW.id,NEW.user_id,NEW.triggering_entry_id,NEW.trigger_at,NEW.starts_at,NEW.blocked_until,NEW.reason,NEW.created_at) IS DISTINCT FROM ROW(OLD.id,OLD.user_id,OLD.triggering_entry_id,OLD.trigger_at,OLD.starts_at,OLD.blocked_until,OLD.reason,OLD.created_at)
    THEN RAISE EXCEPTION 'A suspension is never rewritten, only lifted'; END IF;
  IF OLD.lifted_at IS NOT NULL THEN RAISE EXCEPTION 'A lifted suspension is final'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER suspension_only_lifts BEFORE UPDATE ON buyer_bid_suspensions FOR EACH ROW EXECUTE FUNCTION guard_suspension_change();

GRANT SELECT, INSERT, UPDATE ON buyer_bid_suspensions TO nexus_app;
GRANT SELECT, INSERT ON bid_suspension_violations TO nexus_app;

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
