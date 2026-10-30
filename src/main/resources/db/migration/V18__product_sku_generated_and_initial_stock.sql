-- Server-generated SKU (nine digits, leading zeros kept, unique across the whole marketplace) and "opening stock" on product creation. V1..V17 are untouched.
-- Existing SKU codes and every snapshot that copied them (order lines, auctions, invoices) are NOT renumbered: only NEW products get a generated code.

-- 1. Creation idempotency: a retried "create product" (lost response, reload) returns the same product and never takes the opening stock twice.
ALTER TABLE products ADD COLUMN creation_key text;
ALTER TABLE products ADD COLUMN creation_hash text;
ALTER TABLE products ADD CONSTRAINT products_creation_pair CHECK ((creation_key IS NULL) = (creation_hash IS NULL));
CREATE UNIQUE INDEX products_creation_key ON products (seller_id, creation_key) WHERE creation_key IS NOT NULL;

-- 2. SKU uniqueness across sellers. The generated codes ("^[0-9]{9}$") are unique by an index that the generator can use as its ON CONFLICT arbiter.
--    The whole column becomes unique as well when the legacy data allows it; if two sellers already used the same free-text code, that code is left alone
--    (history is never rewritten) and the migration only reports how many such codes exist.
CREATE UNIQUE INDEX products_sku_generated_unique ON products (sku_code) WHERE sku_code ~ '^[0-9]{9}$';
DO $$
DECLARE duplicated integer;
BEGIN
  SELECT count(*) INTO duplicated FROM (SELECT sku_code FROM products GROUP BY sku_code HAVING count(*) > 1) d;
  IF duplicated = 0 THEN
    EXECUTE 'CREATE UNIQUE INDEX products_sku_unique ON products (sku_code)';
  ELSE
    RAISE NOTICE 'products_sku_unique NOT created: % legacy SKU codes are used by more than one seller; new products are still unique through products_sku_generated_unique', duplicated;
  END IF;
END $$;

-- 3. The seller's product table tells "never stocked" from "sold out": whether any inventory movement ever existed for the product.
CREATE INDEX IF NOT EXISTS inventory_movements_by_product ON inventory_movements (product_id);
