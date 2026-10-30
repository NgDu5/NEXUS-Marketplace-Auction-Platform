-- Business audit 2026-10-15, slice 2a (NX-06 moderation before publication, NX-26 sale mode groundwork, NX-25 category/product admin).
-- Moderation is independent of the seller's own sale switch: a listing is public/tradable only when status=ACTIVE AND moderation_status=APPROVED.
-- Rows that existed before this migration are grandfathered as APPROVED so running data keeps working.

ALTER TABLE products ADD COLUMN moderation_status text NOT NULL DEFAULT 'DRAFT';
ALTER TABLE products ADD COLUMN moderation_reason text;
ALTER TABLE products ADD COLUMN submitted_at timestamptz;
ALTER TABLE products ADD COLUMN moderated_by uuid;
ALTER TABLE products ADD COLUMN moderated_at timestamptz;
ALTER TABLE products ADD CONSTRAINT products_moderation_status_check CHECK (moderation_status IN ('DRAFT', 'PENDING', 'APPROVED', 'REJECTED'));
ALTER TABLE products ADD CONSTRAINT products_moderation_shape CHECK (
  moderation_status='DRAFT'
  OR (moderation_status='PENDING' AND submitted_at IS NOT NULL)
  OR (moderation_status='REJECTED' AND moderation_reason IS NOT NULL AND moderated_at IS NOT NULL)
  OR (moderation_status='APPROVED' AND moderated_at IS NOT NULL));
ALTER TABLE products ADD CONSTRAINT products_moderator_fk FOREIGN KEY (moderated_by) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE INDEX products_moderation_queue ON products(submitted_at) WHERE moderation_status='PENDING';

-- A bid also needs the listing to be moderation-approved (same "may be traded" rule as checkout/quote/new auctions).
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
 IF NOT EXISTS(SELECT 1 FROM products p JOIN categories c ON c.id=p.category_id JOIN users u ON u.id=p.seller_id
      WHERE p.id=a.product_id AND p.status='ACTIVE' AND p.moderation_status='APPROVED' AND c.status='ACTIVE' AND u.status='ACTIVE')
    OR NOT user_has_permission(product_owner,'AUCTION.CREATE')
 THEN RAISE EXCEPTION 'Seller or listing unavailable for bids'; END IF;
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

INSERT INTO permissions(id,code,description) VALUES
 (md5('permission:PRODUCT.MODERATE')::uuid,'PRODUCT.MODERATE','Approve or reject a seller product before it is published');
INSERT INTO role_permissions(role_id,permission_id) VALUES
 (md5('role:SUPPORT')::uuid,md5('permission:PRODUCT.MODERATE')::uuid),
 (md5('role:ADMIN')::uuid,md5('permission:PRODUCT.MODERATE')::uuid);

-- Last statement on purpose: nothing may ALTER products after this UPDATE (pending constraint-trigger events).
UPDATE products SET moderation_status='APPROVED', moderated_at=clock_timestamp(), moderation_reason='Grandfathered: listed before moderation existed' WHERE moderation_status='DRAFT';
