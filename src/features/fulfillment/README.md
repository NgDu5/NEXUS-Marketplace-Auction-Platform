# Fulfillment

Kho Seller, balance, reservation, movement, pick/pack, shipment và kiểm nhận trả hàng.

Chưa có tính năng chạy thật. Khi triển khai: api.ts (request/query keys), types.ts (DTO), hooks/, components/, pages/; export public API qua index.ts. Route đăng ký tại src/app/routes.ts khi đã có màn hình và kiểm tra quyền. Không import trực tiếp internal file của feature khác; dùng public API hoặc shared. Quyền tại UI không thay thế kiểm tra tại backend.
