-- Category specific product fields (mentor note): the seller fills fields that fit the category (year, condition, origin, papers, material, brand...) and the reviewer
-- judges the estimate from them. Only the category "Khác" (OTHER) keeps the free-text "basis of the estimated value".
-- Additive: a category without a schema behaves exactly as before (free text basis). Forward only.
ALTER TABLE categories ADD COLUMN attribute_schema jsonb DEFAULT '[]'::jsonb NOT NULL;
ALTER TABLE categories ADD CONSTRAINT categories_schema_array CHECK (jsonb_typeof(attribute_schema) = 'array');
ALTER TABLE products ADD COLUMN attributes jsonb DEFAULT '{}'::jsonb NOT NULL;
ALTER TABLE products ADD CONSTRAINT products_attributes_object CHECK (jsonb_typeof(attributes) = 'object');

INSERT INTO categories(id, code, name, status) VALUES (md5('category:other')::uuid, 'OTHER', 'Khác', 'ACTIVE') ON CONFLICT (code) DO NOTHING;

-- common fields, then the fields of each category
UPDATE categories SET attribute_schema = '[
 {"key":"year","label":"Năm sản xuất","type":"number","required":true},
 {"key":"freshness","label":"Độ mới","type":"select","required":true,"options":["Mới nguyên seal","Như mới (trên 95%)","Tốt (80–95%)","Đã qua sử dụng (dưới 80%)"]},
 {"key":"origin","label":"Xuất xứ","type":"text","required":true},
 {"key":"papers","label":"Giấy tờ kèm theo","type":"select","required":true,"options":["Có giấy tờ kèm theo","Không có giấy tờ"]},
 {"key":"material","label":"Chất liệu","type":"text","required":true},
 {"key":"size","label":"Kích thước","type":"text","required":true},
 {"key":"maker","label":"Nghệ nhân hoặc lò gốm","type":"text","required":false}
]'::jsonb WHERE code = 'CERAMICS';

UPDATE categories SET attribute_schema = '[
 {"key":"year","label":"Năm sản xuất","type":"number","required":true},
 {"key":"freshness","label":"Độ mới","type":"select","required":true,"options":["Mới nguyên seal","Như mới (trên 95%)","Tốt (80–95%)","Đã qua sử dụng (dưới 80%)"]},
 {"key":"origin","label":"Xuất xứ","type":"text","required":true},
 {"key":"papers","label":"Giấy tờ kèm theo","type":"select","required":true,"options":["Có giấy tờ kèm theo","Không có giấy tờ"]},
 {"key":"brand","label":"Hãng","type":"text","required":true},
 {"key":"model","label":"Đời máy (model)","type":"text","required":true},
 {"key":"lens","label":"Tình trạng ống kính","type":"text","required":true}
]'::jsonb WHERE code = 'CAMERAS';

UPDATE categories SET attribute_schema = '[
 {"key":"year","label":"Năm sản xuất","type":"number","required":true},
 {"key":"freshness","label":"Độ mới","type":"select","required":true,"options":["Mới nguyên seal","Như mới (trên 95%)","Tốt (80–95%)","Đã qua sử dụng (dưới 80%)"]},
 {"key":"origin","label":"Xuất xứ","type":"text","required":true},
 {"key":"papers","label":"Giấy tờ kèm theo","type":"select","required":true,"options":["Có giấy tờ kèm theo","Không có giấy tờ"]},
 {"key":"leather","label":"Chất liệu da","type":"text","required":true},
 {"key":"brand","label":"Thương hiệu","type":"text","required":false}
]'::jsonb WHERE code = 'LEATHER';

UPDATE categories SET attribute_schema = '[
 {"key":"year","label":"Năm sản xuất","type":"number","required":true},
 {"key":"freshness","label":"Độ mới","type":"select","required":true,"options":["Mới nguyên seal","Như mới (trên 95%)","Tốt (80–95%)","Đã qua sử dụng (dưới 80%)"]},
 {"key":"origin","label":"Xuất xứ","type":"text","required":true},
 {"key":"papers","label":"Giấy tờ kèm theo","type":"select","required":true,"options":["Có giấy tờ kèm theo","Không có giấy tờ"]},
 {"key":"brand","label":"Hãng","type":"text","required":true},
 {"key":"model","label":"Model","type":"text","required":true},
 {"key":"serial","label":"Số seri","type":"text","required":false}
]'::jsonb WHERE code = 'DEVICES';
