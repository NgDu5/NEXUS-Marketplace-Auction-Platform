# Nexus — Backend

Backend của sàn mua ngay và đấu giá hiện vật Nexus: Spring Boot 4.1, Java 21+, JDBC thuần (không ORM), Flyway, PostgreSQL 18, Spring Modulith. Phiên đăng nhập là bearer token đục; quyền (RBAC) đọc từ cơ sở dữ liệu ở mỗi request, mỗi tài khoản có đúng một vai trò (`BUYER`, `SELLER`, `SUPPORT`, `ADMIN`).

Nạp ví, thanh toán và hoàn tiền khoản thu chạy qua VNPAY sandbox; vận chuyển và rút tiền Seller là mô phỏng DEMO; không có giao dịch tiền thật. Repo giao diện nằm riêng (`FE`), hai repo đặt cạnh nhau khi chạy bằng Docker.

## Tài liệu

| Tài liệu | Nội dung |
| --- | --- |
| [docs/local-setup.md](docs/local-setup.md) | PostgreSQL cục bộ, biến môi trường, chạy, kiểm thử, dữ liệu mẫu |
| [docs/docker.md](docs/docker.md), [docs/team-docker.md](docs/team-docker.md) | Compose: PostgreSQL 18 riêng cho từng máy, backend và frontend |
| [docs/architecture.md](docs/architecture.md) | Cấu trúc package, luật phụ thuộc, kiểm tra kiến trúc |
| [docs/api.md](docs/api.md), [docs/api-endpoints.md](docs/api-endpoints.md), [docs/api/openapi.json](docs/api/openapi.json) | Quy ước API, danh sách endpoint, OpenAPI |
| [docs/auction-rules.md](docs/auction-rules.md) | Event đấu giá, anti-sniping, hạn thanh toán, uy tín Buyer, tiền Seller |
| [docs/money-flow-and-payments.md](docs/money-flow-and-payments.md) | Ví Buyer, nạp ví, thanh toán đơn, hoàn tiền, cấu hình VNPAY |
| [docs/accounts-and-roles.md](docs/accounts-and-roles.md) | Mô hình một tài khoản một vai trò, đăng ký, tài khoản mẫu |
| [docs/auth-otp-google.md](docs/auth-otp-google.md) | Mã OTP qua email, kiểm tra nhập liệu, đăng nhập Google; cấu hình SMTP và `GOOGLE_CLIENT_ID` |
| [docs/database](docs/database) | Lược đồ: `schema.sql`, `nexus.dbml`, `ERD.md`, `data-dictionary.md`, `permission-matrix.md`, `account-role-mapping.md` |
| [docs/vnpay-sandbox.md](docs/vnpay-sandbox.md) | Cấu hình VNPAY sandbox và tunnel IPN |
| [docs/production.md](docs/production.md), [docs/known-limitations.md](docs/known-limitations.md) | Phạm vi triển khai và giới hạn đã biết |

## Chạy nhanh

Yêu cầu: JDK 21 trở lên, Maven 3.9+, PostgreSQL 16+ (hoặc Docker). Cấu hình nằm trong biến môi trường; mẫu ở [.env.example](.env.example). Không commit mật khẩu hay khóa.

```powershell
.\scripts\setup-local-db.ps1                 # cluster PostgreSQL riêng trong .local (không đụng PostgreSQL của máy)
. .\.local\env.ps1                           # nạp DB_URL, TEST_DB_URL, mật khẩu sinh ngẫu nhiên, SERVER_PORT
mvn -B -ntp verify                           # kiểm thử kiến trúc và nghiệp vụ trên cơ sở dữ liệu test riêng
mvn -B -ntp spring-boot:run                  # http://127.0.0.1:18080 ; Swagger tại /swagger-ui.html
```

Docker (PostgreSQL 18 riêng mỗi máy, backend và frontend cùng chạy):

```powershell
.\scripts\docker.ps1 up
```

## Cấu trúc mã

`com.group04.platform` gồm 11 module nghiệp vụ `aftersales`, `auctions`, `catalog`, `fulfillment`, `identity`, `inventory`, `media`, `notifications`, `orders`, `payments`, `reputation` và hạ tầng dùng chung `platform`. Mỗi module nghiệp vụ có đúng năm package:

```text
controller  →  service  →  repository      dto: request/response HTTP      model: dữ liệu repository/service dùng
```

Module chỉ gọi nhau qua `service` (`@NamedInterface("api")`) và `model` (`@NamedInterface("model")`). `ArchitectureTest` kiểm tra các luật này; xem [docs/architecture.md](docs/architecture.md).

## Migration

Flyway nằm ở `src/main/resources/db/migration` (V1–V28). Migration đã áp dụng không được sửa; thay đổi lược đồ luôn là file mới.
