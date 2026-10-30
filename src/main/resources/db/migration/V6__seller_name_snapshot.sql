-- Preserve seller display name at ORDER creation, not invoice issuance.
-- Existing demo orders: backfill observed name; prior invoices remain untouched.
ALTER TABLE orders ADD COLUMN seller_name_snapshot text;
UPDATE orders o SET seller_name_snapshot=u.full_name FROM users u WHERE u.id=o.seller_id;
-- Validate/flush deferred consistency events before further ALTER (no trigger disabled).
SET CONSTRAINTS ALL IMMEDIATE;
ALTER TABLE orders ALTER COLUMN seller_name_snapshot SET NOT NULL;
SET CONSTRAINTS ALL DEFERRED;
CREATE OR REPLACE FUNCTION freeze_orders() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id,NEW.order_number,NEW.buyer_id,NEW.seller_id,NEW.seller_name_snapshot,NEW.source,NEW.auction_id,NEW.checkout_key,NEW.request_hash,NEW.total_amount,NEW.shipping_fee,NEW.shipping_quote_reference,NEW.payment_due_at,NEW.recipient_name,NEW.recipient_phone,NEW.delivery_address,NEW.delivery_country,NEW.pickup_address_id,NEW.pickup_contact_name_snapshot,NEW.pickup_contact_phone_snapshot,NEW.pickup_address_snapshot,NEW.created_at) IS DISTINCT FROM ROW(OLD.id,OLD.order_number,OLD.buyer_id,OLD.seller_id,OLD.seller_name_snapshot,OLD.source,OLD.auction_id,OLD.checkout_key,OLD.request_hash,OLD.total_amount,OLD.shipping_fee,OLD.shipping_quote_reference,OLD.payment_due_at,OLD.recipient_name,OLD.recipient_phone,OLD.delivery_address,OLD.delivery_country,OLD.pickup_address_id,OLD.pickup_contact_name_snapshot,OLD.pickup_contact_phone_snapshot,OLD.pickup_address_snapshot,OLD.created_at) THEN RAISE EXCEPTION 'orders identity/snapshot immutable'; END IF; RETURN NEW;
END $$;


CREATE OR REPLACE FUNCTION issue_invoice(p_order uuid) RETURNS uuid LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE o orders; document_id uuid;
BEGIN
 SELECT * INTO o FROM orders WHERE id=p_order FOR UPDATE;
 IF NOT FOUND OR o.status<>'COMPLETED' THEN RAISE EXCEPTION 'Invoice requires completed order'; END IF;
 SELECT id INTO document_id FROM invoices WHERE order_id=p_order;
 IF FOUND THEN RETURN document_id; END IF;
 INSERT INTO invoices(order_id,invoice_number,seller_name_snapshot,buyer_name_snapshot,seller_address_snapshot,buyer_address_snapshot)
 SELECT o.id,'NX-'||o.order_number,o.seller_name_snapshot,o.recipient_name,o.pickup_address_snapshot,o.delivery_address
 FROM users u WHERE u.id=o.seller_id RETURNING id INTO document_id;
 RETURN document_id;
END $$;
