ALTER TABLE media_files ADD COLUMN dossier_product_id uuid REFERENCES products(id);

CREATE TABLE product_dossiers (
    product_id uuid PRIMARY KEY REFERENCES products(id),
    revision integer NOT NULL CHECK (revision > 0),
    declaration jsonb NOT NULL CHECK (jsonb_typeof(declaration) = 'object'),
    checked_at timestamptz,
    checked_by uuid REFERENCES users(id),
    CHECK ((checked_at IS NULL) = (checked_by IS NULL))
);

CREATE TABLE auction_dossier_snapshots (
    auction_id uuid PRIMARY KEY REFERENCES auctions(id),
    dossier jsonb NOT NULL
);

CREATE TABLE order_dossier_snapshots (
    order_item_id uuid PRIMARY KEY REFERENCES order_items(id),
    dossier jsonb NOT NULL
);

CREATE TRIGGER freeze_auction_dossier BEFORE UPDATE OR DELETE ON auction_dossier_snapshots
    FOR EACH ROW EXECUTE FUNCTION deny_history_change();
CREATE TRIGGER freeze_order_dossier BEFORE UPDATE OR DELETE ON order_dossier_snapshots
    FOR EACH ROW EXECUTE FUNCTION deny_history_change();

GRANT SELECT, INSERT, DELETE ON product_dossiers TO nexus_app;
GRANT UPDATE (revision, declaration, checked_at, checked_by) ON product_dossiers TO nexus_app;
GRANT SELECT, INSERT ON auction_dossier_snapshots, order_dossier_snapshots TO nexus_app;

CREATE FUNCTION capture_auction_dossier() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.status IN ('SCHEDULED', 'ACTIVE') AND (TG_OP = 'INSERT' OR OLD.status = 'DRAFT') THEN
        INSERT INTO auction_dossier_snapshots (auction_id, dossier)
        SELECT NEW.id, d.declaration || jsonb_build_object('revision', d.revision, 'checkedAt', d.checked_at)
        FROM product_dossiers d JOIN products p ON p.id = d.product_id
        JOIN categories c ON c.id = p.category_id
        WHERE d.product_id = NEW.product_id AND c.code = 'CERAMICS' AND p.moderation_status = 'APPROVED';
    END IF;
    RETURN NEW;
END $$;

CREATE TRIGGER capture_auction_dossier AFTER INSERT OR UPDATE OF status ON auctions
    FOR EACH ROW EXECUTE FUNCTION capture_auction_dossier();

CREATE FUNCTION capture_order_dossier() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE lot uuid;
BEGIN
    SELECT auction_id INTO lot FROM orders WHERE id = NEW.order_id;
    IF lot IS NOT NULL THEN
        INSERT INTO order_dossier_snapshots (order_item_id, dossier)
        SELECT NEW.id, dossier FROM auction_dossier_snapshots WHERE auction_id = lot;
    ELSE
        INSERT INTO order_dossier_snapshots (order_item_id, dossier)
        SELECT NEW.id, d.declaration || jsonb_build_object('revision', d.revision, 'checkedAt', d.checked_at)
        FROM product_dossiers d JOIN products p ON p.id = d.product_id
        JOIN categories c ON c.id = p.category_id
        WHERE d.product_id = NEW.product_id AND c.code = 'CERAMICS' AND p.moderation_status = 'APPROVED';
    END IF;
    RETURN NEW;
END $$;

CREATE TRIGGER capture_order_dossier AFTER INSERT ON order_items
    FOR EACH ROW EXECUTE FUNCTION capture_order_dossier();

CREATE FUNCTION clear_dossier_on_category_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.category_id <> OLD.category_id THEN
        DELETE FROM product_dossiers WHERE product_id = NEW.id;
    END IF;
    RETURN NEW;
END $$;

CREATE TRIGGER clear_dossier_on_category_change AFTER UPDATE OF category_id ON products
    FOR EACH ROW EXECUTE FUNCTION clear_dossier_on_category_change();
