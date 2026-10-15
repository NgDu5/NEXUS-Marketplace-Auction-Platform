# Phân chia module

Chưa gán tên thành viên. Nhóm ghi owner và reviewer trên issue trước khi bắt đầu; một người có thể làm nhiều module. Backend package và frontend feature dùng cùng tên để dễ tìm.

| Module | Phạm vi SRS v2 | Backend schema | Owner/reviewer |
| --- | --- | --- | --- |
| identity | Mục 4: tài khoản, Seller, quyền, uy tín | identity | Chốt trên issue |
| catalog | Mục 5: SKU, revision, kiểm duyệt, review sản phẩm | catalog | Chốt trên issue |
| commerce | Mục 3, 6, 9, 10: checkout, order, payment, case, refund, ledger, payout | commerce | Chốt trên issue |
| auction | Mục 7: phiên, bid, winner, settlement | auction | Chốt trên issue |
| fulfillment | Mục 8, phần kiểm nhận ở mục 9: tồn, reservation, vận chuyển | fulfillment | Chốt trên issue |
| notification | Mục 11: in-app, email/push, preference | notification | Chốt trên issue |
| platform | Mục 11–14: outbox/job, audit, cấu hình, lịch, HTTP infrastructure | platform | Chốt trên issue |

Commerce lớn: chia issue theo cart/checkout, order, payment, case/return/refund và finance/payout; vẫn cùng module/schema, không tạo microservice hay repo mới. Inventory thuộc Fulfillment, payment thuộc Commerce; UI có thể thêm subfeature khi đã có use case.

Các điểm phải phối hợp: Catalog → Fulfillment để tạo tồn; Commerce → Fulfillment để reserve/confirm/release; Auction → Fulfillment để giữ hàng và → Commerce để tạo đơn winner; module nghiệp vụ → outbox, Notification tiêu thụ event. Đây là hướng gọi dự kiến, không phải API đã implement; review graph và cập nhật allowlist trước khi thêm dependency để không tạo vòng gọi.
