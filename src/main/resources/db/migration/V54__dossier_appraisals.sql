ALTER TABLE products ADD COLUMN dossier_revision integer NOT NULL DEFAULT 0 CHECK (dossier_revision >= 0);

-- Keep the sequence even when a category change deletes the current declaration.
WITH revisions AS (
    SELECT product_id, revision FROM product_dossiers
    UNION ALL
    SELECT a.product_id, (s.dossier->>'revision')::integer
    FROM auction_dossier_snapshots s JOIN auctions a ON a.id = s.auction_id
    UNION ALL
    SELECT i.product_id, (s.dossier->>'revision')::integer
    FROM order_dossier_snapshots s JOIN order_items i ON i.id = s.order_item_id
), latest AS (
    SELECT product_id, max(revision) AS revision FROM revisions GROUP BY product_id
)
UPDATE products p SET dossier_revision = l.revision FROM latest l WHERE p.id = l.product_id;

GRANT UPDATE (dossier_revision) ON products TO nexus_app;

CREATE TABLE dossier_appraisals (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL REFERENCES products(id),
    product_title text NOT NULL,
    category_code text NOT NULL CHECK (category_code IN ('CERAMICS', 'CAMERAS')),
    revision integer NOT NULL CHECK (revision > 0),
    dossier jsonb NOT NULL CHECK (jsonb_typeof(dossier) = 'object'),
    requested_by uuid NOT NULL REFERENCES users(id),
    requested_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    claimed_by uuid REFERENCES users(id),
    claimed_at timestamptz,
    completed_at timestamptz,
    status text NOT NULL DEFAULT 'REQUESTED',
    outcome text CHECK (outcome IN ('CONSISTENT', 'DISCREPANCY', 'INCONCLUSIVE')),
    note text CHECK (char_length(btrim(note)) BETWEEN 1 AND 1200),
    UNIQUE (product_id, revision),
    CHECK (claimed_by IS DISTINCT FROM requested_by),
    CHECK ((claimed_by IS NULL) = (claimed_at IS NULL)),
    CHECK ((completed_at IS NULL) = (outcome IS NULL) AND (outcome IS NULL) = (note IS NULL)),
    CHECK (
        (status = 'REQUESTED' AND claimed_by IS NULL AND completed_at IS NULL)
        OR (status = 'IN_REVIEW' AND claimed_by IS NOT NULL AND completed_at IS NULL)
        OR (status = 'COMPLETED' AND claimed_by IS NOT NULL AND completed_at IS NOT NULL)
    )
);

CREATE INDEX dossier_appraisals_queue ON dossier_appraisals (status, requested_at, id);
GRANT SELECT, INSERT ON dossier_appraisals TO nexus_app;
GRANT UPDATE (status, claimed_by, claimed_at, completed_at, outcome, note) ON dossier_appraisals TO nexus_app;

CREATE VIEW current_product_dossiers AS
SELECT d.product_id,
       d.declaration || jsonb_build_object('revision', d.revision, 'checkedAt', d.checked_at)
       || CASE WHEN a.id IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('appraisal', jsonb_build_object(
           'outcome', a.outcome, 'note', a.note, 'completedAt', a.completed_at
       )) END AS dossier
FROM product_dossiers d
LEFT JOIN dossier_appraisals a ON a.product_id = d.product_id AND a.revision = d.revision AND a.status = 'COMPLETED';

GRANT SELECT ON current_product_dossiers TO nexus_app;

CREATE OR REPLACE FUNCTION capture_auction_dossier() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.status IN ('SCHEDULED', 'ACTIVE') AND (TG_OP = 'INSERT' OR OLD.status = 'DRAFT') THEN
        INSERT INTO auction_dossier_snapshots (auction_id, dossier)
        SELECT NEW.id, d.dossier
        FROM current_product_dossiers d JOIN products p ON p.id = d.product_id
        JOIN categories c ON c.id = p.category_id
        WHERE d.product_id = NEW.product_id AND c.code IN ('CERAMICS', 'CAMERAS') AND p.moderation_status = 'APPROVED';
    END IF;
    RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION capture_order_dossier() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE lot uuid;
BEGIN
    SELECT auction_id INTO lot FROM orders WHERE id = NEW.order_id;
    IF lot IS NOT NULL THEN
        INSERT INTO order_dossier_snapshots (order_item_id, dossier)
        SELECT NEW.id, dossier FROM auction_dossier_snapshots WHERE auction_id = lot;
    ELSE
        INSERT INTO order_dossier_snapshots (order_item_id, dossier)
        SELECT NEW.id, d.dossier
        FROM current_product_dossiers d JOIN products p ON p.id = d.product_id
        JOIN categories c ON c.id = p.category_id
        WHERE d.product_id = NEW.product_id AND c.code IN ('CERAMICS', 'CAMERAS') AND p.moderation_status = 'APPROVED';
    END IF;
    RETURN NEW;
END $$;
