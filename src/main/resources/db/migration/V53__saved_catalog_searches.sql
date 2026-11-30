CREATE TABLE saved_searches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid NOT NULL REFERENCES users(id),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 80),
  q text NOT NULL CHECK (char_length(q) <= 200),
  maker text NOT NULL CHECK (char_length(maker) <= 120),
  period text NOT NULL CHECK (char_length(period) <= 120),
  category_id uuid REFERENCES categories(id),
  min_price bigint CHECK (min_price >= 0),
  max_price bigint CHECK (max_price >= 0),
  in_stock boolean NOT NULL,
  alerts boolean NOT NULL,
  active_since timestamptz NOT NULL DEFAULT clock_timestamp(),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CHECK (min_price <= max_price),
  CHECK (q <> '' OR maker <> '' OR period <> '' OR category_id IS NOT NULL OR min_price IS NOT NULL OR max_price IS NOT NULL OR in_stock)
);

CREATE INDEX saved_searches_by_buyer ON saved_searches (buyer_id, created_at DESC);
CREATE INDEX saved_searches_alerts ON saved_searches (active_since, category_id) WHERE alerts;

CREATE TABLE saved_search_publications (
  product_id uuid PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
  published_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  processed_at timestamptz
);

CREATE INDEX saved_search_publications_pending ON saved_search_publications (published_at, product_id) WHERE processed_at IS NULL;

-- Existing listings are already known to a buyer when this feature is introduced.
INSERT INTO saved_search_publications (product_id, processed_at)
SELECT id, clock_timestamp() FROM products WHERE fixed_sale_enabled AND moderation_status='APPROVED';

CREATE FUNCTION record_saved_search_publication() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.fixed_sale_enabled AND NEW.status = 'ACTIVE' AND NEW.moderation_status = 'APPROVED'
      AND (TG_OP = 'INSERT' OR NOT OLD.fixed_sale_enabled OR OLD.status <> 'ACTIVE' OR OLD.moderation_status <> 'APPROVED') THEN
    INSERT INTO saved_search_publications (product_id) VALUES (NEW.id) ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER record_saved_search_publication AFTER INSERT OR UPDATE OF status, moderation_status, fixed_sale_enabled ON products
    FOR EACH ROW EXECUTE FUNCTION record_saved_search_publication();

GRANT SELECT, INSERT, UPDATE, DELETE ON saved_searches TO nexus_app;
GRANT SELECT, INSERT ON saved_search_publications TO nexus_app;
GRANT UPDATE (processed_at) ON saved_search_publications TO nexus_app;
