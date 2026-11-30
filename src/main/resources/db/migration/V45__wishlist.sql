-- A buyer's wish list: products they marked as favourites. A preference, not a record of money, so a row may be added and removed freely.
-- Additive, forward only.
CREATE TABLE wishlist_items (
  user_id uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  product_id uuid NOT NULL REFERENCES products (id) ON DELETE RESTRICT,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  PRIMARY KEY (user_id, product_id)
);
CREATE INDEX wishlist_items_by_product ON wishlist_items (product_id);
GRANT SELECT, INSERT, DELETE ON wishlist_items TO nexus_app;
