# Fulfillment

Kho Seller, balance, reservation, movement, pick/pack, shipment và kiểm nhận trả hàng.

Schema sở hữu: `fulfillment`. Tham chiếu SRS v2 mục 12 và các yêu cầu liên quan.

- API công khai của module ở package gốc; implementation trong `internal`.
- `internal/web`: controller, request/response DTO và mapping HTTP.
- `internal/application`: use case, transaction, kiểm tra quyền và phạm vi tài nguyên.
- `internal/domain`: quy tắc nghiệp vụ, kiểu giá trị, trạng thái.
- `internal/infrastructure`: persistence, adapter provider, scheduler/worker handler.
- Chỉ ghi schema của mình. Gọi public application contract khi cần module khác.
- Khi thêm phụ thuộc, review chiều gọi và sửa allowlist trong package-info.java; không mở internal.
- Thêm test cùng package trong src/test/java; không commit implementation rỗng trả thành công.

Trạng thái: khung cấu trúc; chưa triển khai nghiệp vụ.
