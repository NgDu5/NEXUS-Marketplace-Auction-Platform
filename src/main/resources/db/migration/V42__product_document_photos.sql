-- Photos of the papers that come with a product (invoice, certificate, appraisal). Links to uploaded media, at most five, checked by the service.
-- Additive, forward only.
ALTER TABLE products ADD COLUMN document_refs jsonb DEFAULT '[]'::jsonb NOT NULL;
ALTER TABLE products ADD CONSTRAINT products_document_refs_array CHECK (jsonb_typeof(document_refs) = 'array' AND jsonb_array_length(document_refs) <= 5);
