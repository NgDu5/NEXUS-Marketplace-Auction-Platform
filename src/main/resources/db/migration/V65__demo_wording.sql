-- The sample accounts and products created by V2 read like test data ("Demo Buyer A", "Hàng giả cho test"). Give them proper Vietnamese wording.
-- Only the sample rows, and only while they still hold exactly the original value: nothing a person typed or edited is touched.
-- Order and auction snapshots stay as they were written (history is frozen); the screens translate those old names.

UPDATE users SET full_name = v.new_name
FROM (VALUES ('u:admin', 'Demo Admin', 'Quản trị viên'), ('u:support', 'Demo Support', 'Nhân viên hỗ trợ'),
             ('u:seller-a', 'Demo Seller A', 'Người bán A'), ('u:seller-b', 'Demo Seller B', 'Người bán B'),
             ('u:buyer-a', 'Demo Buyer A', 'Người mua A'), ('u:buyer-b', 'Demo Buyer B', 'Người mua B')) AS v(key, old_name, new_name)
WHERE users.id = md5(v.key)::uuid AND users.full_name = v.old_name;

UPDATE categories SET name = 'Đồ sưu tầm khác' WHERE id = md5('category:devices')::uuid AND name = 'Thiết bị demo';

UPDATE products SET title = v.new_title, description = v.new_description
FROM (VALUES
  ('p:mouse', 'Chuột demo', 'Mô tả chuột giả', 'Máy ảnh phim cổ', 'Máy ảnh phim đã qua sử dụng, thân kim loại, ống kính còn trong. Sản phẩm mẫu để dùng thử sàn.'),
  ('p:keyboard', 'Bàn phím demo', 'Mô tả bàn phím giả', 'Dây da thủ công', 'Dây da bò khâu tay, khóa đồng. Sản phẩm mẫu để dùng thử sàn.'),
  ('p:auction', 'Hàng đấu giá demo', 'Hàng giả phục vụ kiểm thử', 'Bình gốm hoa lam', 'Bình gốm vẽ lam đã qua sử dụng, men còn bóng. Sản phẩm mẫu để dùng thử đấu giá.'),
  ('p:last', 'Hàng cuối demo', 'Hàng giả cho test concurrent reserve', 'Chén trà men ngọc', 'Chén trà gốm men ngọc, chỉ còn một chiếc. Sản phẩm mẫu để dùng thử sàn.'),
  ('p:receipt', 'Chứng từ demo', 'Fake receipt fixture', 'Tủ trưng bày sưu tầm', 'Tủ kính trưng bày đồ sưu tầm. Sản phẩm mẫu để dùng thử sàn.')
) AS v(key, old_title, old_description, new_title, new_description)
WHERE products.id = md5(v.key)::uuid AND products.title = v.old_title AND products.description = v.old_description;

UPDATE user_addresses SET label = v.new_label, contact_name = v.new_name, address_line = v.new_line
FROM (VALUES ('address:seller-a', 'Demo Pickup A', 'Địa điểm lấy hàng giả A, Việt Nam', 'Kho A', 'Kho Người bán A', '12 Đường Mẫu A, Việt Nam'),
             ('address:seller-a-alt', 'Demo Pickup A2', 'Địa điểm lấy hàng giả A2, Việt Nam', 'Kho phụ A', 'Kho phụ Người bán A', '14 Đường Mẫu A, Việt Nam'),
             ('address:seller-b', 'Demo Pickup B', 'Địa điểm lấy hàng giả B, Việt Nam', 'Kho B', 'Kho Người bán B', '21 Đường Mẫu B, Việt Nam'))
  AS v(key, old_name, old_line, new_label, new_name, new_line)
WHERE user_addresses.id = md5(v.key)::uuid AND user_addresses.contact_name = v.old_name AND user_addresses.address_line = v.old_line;

-- Delivery addresses of the sample accounts (copied into the address book when it was introduced).
UPDATE user_addresses SET address_line = replace(address_line, ' giả ', ' mẫu ')
WHERE user_id IN (md5('u:seller-a')::uuid, md5('u:seller-b')::uuid, md5('u:buyer-a')::uuid, md5('u:buyer-b')::uuid) AND address_line LIKE 'Địa chỉ % giả %';

-- The delivery address text kept on the sample accounts themselves.
UPDATE users SET delivery_address = replace(delivery_address, ' giả ', ' mẫu ')
WHERE id IN (md5('u:seller-a')::uuid, md5('u:seller-b')::uuid, md5('u:buyer-a')::uuid, md5('u:buyer-b')::uuid) AND delivery_address LIKE 'Địa chỉ % giả %';
