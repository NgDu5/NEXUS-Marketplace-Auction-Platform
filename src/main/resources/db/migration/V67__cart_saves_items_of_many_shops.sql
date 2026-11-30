-- The cart now keeps saved items from several shops, shown shop by shop (owner, 27/11/2026). One order is still one shop: checkout refuses a mixed list.
-- Only the one-shop rule of the cart branch is dropped; every other consistency check is the V1 text unchanged.

CREATE OR REPLACE FUNCTION guard_consistency() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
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
  IF EXISTS(SELECT 1 FROM carts c JOIN products p ON p.id=NEW.product_id WHERE c.id=NEW.cart_id AND c.user_id=p.seller_id) THEN RAISE EXCEPTION 'Self purchase forbidden'; END IF;
 END IF;
 RETURN NULL;
END $$;
