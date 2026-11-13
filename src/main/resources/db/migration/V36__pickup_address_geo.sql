-- A pickup point (kho lấy hàng) of a seller gets the same structured address as the buyer's address book:
-- province and ward from the administrative tables plus the street line. Old rows keep their free text (all three columns empty).
ALTER TABLE user_addresses
  ADD COLUMN province_code text,
  ADD COLUMN ward_code text,
  ADD COLUMN street_line text;

ALTER TABLE user_addresses
  ADD CONSTRAINT user_addresses_geo_fk FOREIGN KEY (ward_code, province_code) REFERENCES admin_wards(code, province_code),
  ADD CONSTRAINT user_addresses_geo_complete CHECK (
    (province_code IS NULL AND ward_code IS NULL AND street_line IS NULL)
    OR (province_code IS NOT NULL AND ward_code IS NOT NULL AND length(btrim(street_line)) > 0));
