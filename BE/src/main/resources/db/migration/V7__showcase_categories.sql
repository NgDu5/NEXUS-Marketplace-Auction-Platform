-- Reference categories used by the Stitch catalog filters (pub_002 / pub_001 tabs). Data only: no schema change,
-- still 21 business tables. There is no category-admin API in the MVP; fixed ids keep re-runs deterministic.
INSERT INTO categories(id,code,name,status) VALUES
 (md5('category:ceramics')::uuid,'CERAMICS','Gốm nghệ thuật','ACTIVE'),
 (md5('category:cameras')::uuid,'CAMERAS','Nhiếp ảnh cổ điển','ACTIVE'),
 (md5('category:leather')::uuid,'LEATHER','Phụ kiện da thủ công','ACTIVE')
ON CONFLICT (code) DO NOTHING;
