# Commerce

Giỏ, checkout, đơn, payment, case/refund và finance/payout.

Schema sở hữu: `commerce`. Tham chiếu SRS v2 mục 12 và các yêu cầu liên quan.

- API công khai của module ở package gốc (chỉ khi module khác cần); implementation trong `internal`.
- Khi triển khai, tạo đúng các package có code trong `internal/`: `controller` (chỉ HTTP), `service` (use case, transaction, quyền, audit), `repository` (SQL/JdbcTemplate), `dto` (request/response), `model` và `adapter` (chỉ khi thật sự cần). Mẫu đầy đủ: module `identity`.
- Chỉ ghi schema của mình. Gọi public contract của module khác; không import `internal` của module khác.
- Khi thêm phụ thuộc, review chiều gọi và sửa allowlist trong package-info.java.
- Thêm test cùng package trong src/test/java; không commit implementation rỗng trả thành công.

Trạng thái: chưa triển khai nghiệp vụ; package này chỉ giữ ranh giới module (package-info.java).
