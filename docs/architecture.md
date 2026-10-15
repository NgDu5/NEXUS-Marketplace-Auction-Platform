# Kiến trúc Nexus

Baseline tổ chức theo SRS-Nexus-v2.0, đặc biệt mục 12. SRS v1 dùng đối chiếu; khi khác nhau, v2 là căn cứ triển khai. Main là khung dự án, chưa có luồng mua hàng/đấu giá chạy thật.

Backend là một Spring Boot modular monolith, một PostgreSQL database nexus với schema identity, catalog, commerce, auction, fulfillment, notification, platform. Không tách microservice, không yêu cầu RabbitMQ/Kafka. Web và worker sau này có thể cùng codebase/release.

Mỗi module có package API công khai ở gốc; implementation trong internal/web, internal/application, internal/domain, internal/infrastructure. Controller chỉ xử lý HTTP; application service quản lý use case, transaction, quyền và ownership; persistence chỉ ghi schema module mình. Module khác chỉ gọi contract công khai hoặc event được review. Không import repository/entity internal của module khác. Spring Modulith verify kiểm tra dependency và vòng gọi; allowlist ban đầu chỉ cho dùng platform. Platform không phụ thuộc module nghiệp vụ.

Frontend có src/app (bootstrap, đăng ký route), src/features/<module> (api/types/hooks/components/pages khi triển khai), src/shared/{api,hooks,lib,ui}, src/test. TanStack Query đã có provider; tạo query keys và invalidate ở feature tương ứng. Không đặt nghiệp vụ vào shared. Feature chỉ dùng public export index.ts của feature khác.

## Quy ước nghiệp vụ khi bổ sung code

- API version /api/v1; DTO tách persistence; validate input và trả lỗi tiếng Việt với request ID.
- Tiền số nguyên VND; không float/double; thời điểm lưu UTC, hiển thị Asia/Ho_Chi_Minh.
- Backend kiểm tra quyền, ownership, assignment và xung đột lợi ích; route guard frontend chỉ phục vụ UX.
- Giao dịch tiền/tồn cần idempotency, transaction/locking phù hợp và test cạnh tranh.
- Snapshot đơn/chính sách bất biến. Migrations append-only; không đổi migration đã chạy ở database chung.
- Outbox cùng transaction nghiệp vụ; job bền vững, lease/retry/dedup/DLQ; không giả thành công nếu chỉ ghi event.
- VNPAY Sandbox phải được triển khai và nghiệm thu riêng; carrier, refund/payout demo có nhãn mô phỏng theo SRS.

## Trạng thái hiện tại

Đã có boundary module, schema rỗng, health/readiness, request ID và error handler dùng chung. Mọi business endpoint đang bị deny trong cả dev/prod cho tới khi Identity được implement và có kiểm thử. Không có auth bypass, tài khoản seed, bảng nghiệp vụ, provider adapter hoặc worker thật. CI và smoke test xác minh scaffold; không chứng minh hoàn thành SRS hoặc sẵn sàng production.
