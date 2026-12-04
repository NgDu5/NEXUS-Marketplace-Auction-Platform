-- Search ignores Vietnamese diacritics and case ("dong ho" finds "Đồng hồ"). The extension is marked trusted, so the migration role may create it.
-- Additive, forward only.
CREATE EXTENSION IF NOT EXISTS unaccent;
