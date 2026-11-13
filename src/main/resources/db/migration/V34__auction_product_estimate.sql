-- Marketplace rules, part 3 (catalog): an auction product carries an estimated value and its basis. Staff reviews both together with the product (moderation), and the
-- auction price rules (start 10-100 % of the estimate, buy-it-now at most 150 %) are measured against it. Additive: V1..V33 are untouched.
ALTER TABLE products ADD COLUMN estimated_value bigint;
ALTER TABLE products ADD COLUMN estimate_basis text;
ALTER TABLE products ADD CONSTRAINT products_estimate_range CHECK (estimated_value IS NULL OR estimated_value BETWEEN 1000 AND 100000000);
ALTER TABLE products ADD CONSTRAINT products_estimate_basis_len CHECK (estimate_basis IS NULL OR char_length(estimate_basis) <= 500);
