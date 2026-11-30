-- A buyer can write to a shop before any order exists (owner, 27/11/2026). Kind SHOP: buyer and seller, no order, no case.
-- Contact details and links are hidden in these messages as in order messages. Additive, forward only.
ALTER TABLE conversations DROP CONSTRAINT conversations_kind_check;
ALTER TABLE conversations ADD CONSTRAINT conversations_kind_check CHECK (kind IN ('SUPPORT', 'ORDER', 'SHOP'));
ALTER TABLE conversations ADD CONSTRAINT conversations_shop_shape CHECK (kind <> 'SHOP' OR (seller_id IS NOT NULL AND order_id IS NULL AND case_id IS NULL AND seller_id <> buyer_id));
CREATE UNIQUE INDEX conversations_one_open_per_shop ON conversations (buyer_id, seller_id) WHERE kind = 'SHOP' AND status = 'OPEN';
