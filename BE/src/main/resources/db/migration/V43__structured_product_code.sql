-- Product codes follow a rule instead of nine random digits: <category prefix>-<year and month YYMM>-<running number of that category in that month>, for example CER-2611-0007.
-- Only new products get the new code; codes already issued (and every order line, auction and invoice that copied them) are never renumbered. Additive, forward only.
CREATE TABLE sku_counters (
  prefix text NOT NULL,
  period text NOT NULL,
  last_value integer NOT NULL,
  PRIMARY KEY (prefix, period),
  CONSTRAINT sku_counters_prefix_format CHECK (prefix ~ '^[A-Z]{3}$'),
  CONSTRAINT sku_counters_period_format CHECK (period ~ '^[0-9]{4}$'),
  CONSTRAINT sku_counters_positive CHECK (last_value > 0)
);
GRANT SELECT, INSERT, UPDATE ON sku_counters TO nexus_app;

-- The generator uses this index as its ON CONFLICT arbiter: a code is unique across all sellers.
CREATE UNIQUE INDEX products_sku_structured_unique ON products (sku_code) WHERE sku_code ~ '^[A-Z]{3}-[0-9]{4}-[0-9]{4,}$';
