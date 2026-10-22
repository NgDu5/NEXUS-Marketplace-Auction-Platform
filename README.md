# Nexus Backend

Khung Spring Boot 4.1.1 / Java 21+ / Maven 3.9+ cho SRS Nexus v2. Một modular monolith với PostgreSQL 18 và Spring Modulith. Main có module Identity (tài khoản một vai trò, đăng nhập, RBAC, hồ sơ Seller, quản trị tài khoản) và khung các module còn lại; chức năng demo tham khảo ở feature/nexus-private-demo.

## Clone

```sh
git clone https://git.fsoft-academy.edu.vn/hcm26_cpl_js_java_04/group-04/be.git be
git clone https://git.fsoft-academy.edu.vn/hcm26_cpl_js_java_04/group-04/fe.git fe
```

Hai repo nằm cạnh nhau, mỗi repo commit/push riêng. Không cần công cụ hoặc thư mục handoff bên ngoài.

## Chạy local trên Windows

Cài JDK 21+, Maven 3.9+, Docker Engine. Từ thư mục be:

```powershell
Copy-Item .env.example .env
docker compose -f compose.dev.yml up -d --wait
./scripts/dev.ps1
```

Chỉ copy .env lần đầu; không ghi đè cấu hình riêng đã có. Script đọc các biến được cho phép từ .env và chạy Maven trong terminal hiện tại; Ctrl+C để dừng. Spring Boot không tự đọc .env nếu chạy Maven trực tiếp. Trên macOS/Linux, export DB_URL/DB_USERNAME/DB_PASSWORD từ cấu hình local và SPRING_PROFILES_ACTIVE=dev rồi mvn spring-boot:run.

DB local: 127.0.0.1:55432/nexus, account nexus_dev, mật khẩu local mẫu trong .env.example. Dùng database mới; xem [migration](docs/migration.md) nếu từng chạy sample hoặc demo. Nếu cổng 55432 đã dùng, chỉnh port Compose và DB_URL cùng nhau. Docker volume chỉ dành scaffold, không tự xóa khi dừng.

Backend ở 127.0.0.1:8080, health/readiness ở 127.0.0.1:8081/actuator/health/readiness. API Identity dùng bearer session (POST /api/v1/auth/login); các API nghiệp vụ khác chưa có và bị deny. Khung không bỏ auth trong dev.

## Cấu trúc

```text
src/main/java/com/group04/platform/
  identity/       Tài khoản, Seller, uy tín
  catalog/        Hàng hóa, SKU, kiểm duyệt
  commerce/       Giỏ, đơn, payment, case/refund, finance/payout
  auction/        Phiên, bid, settlement
  fulfillment/    Tồn, reservation, vận chuyển
  notification/   In-app và các kênh gửi
  platform/       HTTP, audit/job/idempotency và hạ tầng chung
src/main/resources/db/migration/   Flyway, schema theo module
src/test/                         Kiểm tra boundary và bootstrap
docs/                             Kiến trúc, contract, ownership, SRS
.gitlab/                          Template issue và Merge Request
scripts/dev.ps1                   Chạy local với .env
```

Package gốc module là API công khai (chỉ contract module khác cần); implementation trong internal/{controller,service,repository,dto} (thêm model, adapter khi có code thật). Không tạo endpoint/repository/package rỗng. Xem [kiến trúc](docs/architecture.md). Chạy mvn -B verify trước khi mở MR.

Đọc [làm việc nhóm](CONTRIBUTING.md), [phân chia module](docs/ownership.md), [kiến trúc](docs/architecture.md), [contract](docs/api.md), [kiểm tra](docs/verification.md), [trạng thái triển khai](docs/production.md) và [SRS nguồn](docs/requirements/README.md).
