CREATE TABLE shop_follows (
    buyer_id uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    seller_id uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    PRIMARY KEY (buyer_id, seller_id),
    CHECK (buyer_id <> seller_id)
);
CREATE INDEX shop_follows_by_seller ON shop_follows (seller_id);

CREATE TABLE order_reviews (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid NOT NULL REFERENCES orders (id) ON DELETE RESTRICT,
    product_id uuid,
    rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment text NOT NULL CHECK (char_length(comment) <= 1000),
    created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    edited_at timestamptz,
    seller_reply text CHECK (char_length(seller_reply) BETWEEN 1 AND 1000),
    seller_replied_at timestamptz,
    hidden_at timestamptz,
    hidden_by uuid REFERENCES users (id) ON DELETE RESTRICT,
    hidden_reason text CHECK (char_length(hidden_reason) BETWEEN 1 AND 300),
    FOREIGN KEY (order_id, product_id) REFERENCES order_items (order_id, product_id) ON DELETE RESTRICT,
    CHECK ((seller_reply IS NULL) = (seller_replied_at IS NULL)),
    CHECK ((hidden_at IS NULL) = (hidden_by IS NULL) AND (hidden_at IS NULL) = (hidden_reason IS NULL))
);
CREATE UNIQUE INDEX order_reviews_one_shop_per_order ON order_reviews (order_id) WHERE product_id IS NULL;
CREATE UNIQUE INDEX order_reviews_one_per_product ON order_reviews (order_id, product_id) WHERE product_id IS NOT NULL;
CREATE INDEX order_reviews_public_product ON order_reviews (product_id, created_at DESC, id) WHERE hidden_at IS NULL AND product_id IS NOT NULL;
CREATE INDEX order_reviews_moderation_feed ON order_reviews (created_at DESC, id);

GRANT SELECT, INSERT, DELETE ON shop_follows TO nexus_app;
GRANT SELECT, INSERT ON order_reviews TO nexus_app;
GRANT UPDATE (rating, comment, edited_at, seller_reply, seller_replied_at, hidden_at, hidden_by, hidden_reason) ON order_reviews TO nexus_app;
