-- 27/11/2026: a seller application is reviewed on its papers (photos of the identity or business registration, or of the shop).
-- The shop's address and phone are no longer part of the application: the approved seller enters them in the pickup point book.

ALTER TABLE seller_applications ALTER COLUMN pickup_address DROP NOT NULL;
ALTER TABLE seller_applications DROP CONSTRAINT seller_applications_check;
ALTER TABLE seller_applications ADD CONSTRAINT seller_applications_check
  CHECK (length(btrim(shop_name)) > 1 AND length(btrim(contact_name)) > 1 AND (pickup_address IS NULL OR length(btrim(pickup_address)) > 9));

CREATE TABLE seller_application_documents (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  application_id uuid NOT NULL,
  position integer NOT NULL CHECK (position BETWEEN 1 AND 4),
  kind text NOT NULL CHECK (kind IN ('PAPER', 'SHOP')),
  content_type text NOT NULL CHECK (content_type IN ('image/jpeg', 'image/png', 'image/webp')),
  data bytea NOT NULL CHECK (length(data) BETWEEN 1 AND 716800),
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  UNIQUE (application_id, position)
);
ALTER TABLE seller_application_documents ADD CONSTRAINT seller_application_documents_fk1 FOREIGN KEY (application_id) REFERENCES seller_applications (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE TRIGGER retain_seller_application_documents BEFORE DELETE ON seller_application_documents FOR EACH ROW EXECUTE FUNCTION deny_history_change();

GRANT SELECT, INSERT ON seller_application_documents TO nexus_app;
