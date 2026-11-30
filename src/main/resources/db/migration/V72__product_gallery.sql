-- 27/11/2026: more photos of a product (other angles) beside its cover image. A JSON list of image references, like document_refs.
ALTER TABLE products ADD COLUMN gallery_refs jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE products ADD CONSTRAINT products_gallery_array CHECK (jsonb_typeof(gallery_refs) = 'array' AND jsonb_array_length(gallery_refs) <= 8);
