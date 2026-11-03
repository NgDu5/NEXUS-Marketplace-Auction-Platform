# Chạy và kiểm thử trên máy local

Các lệnh dưới đây chạy từ thư mục `BE`. Frontend nằm ở repo `FE`, đặt cạnh `BE`.

## Yêu cầu

- JDK 21 trở lên và Maven 3.9+. Các script PowerShell dùng `JAVA_HOME` nếu có, nếu không thì `java` trong `PATH`.
- PostgreSQL 16+ có `initdb`, `pg_ctl`, `psql` (hoặc Docker, xem [docker.md](docker.md)). Đặt `NEXUS_PG_BIN` (hoặc `PG_BIN`) trỏ tới thư mục `bin` của PostgreSQL, nếu không các script tìm trong `PATH`; `setup-local-db.ps1` còn tự dò các bản cài mặc định.
- Node.js 22.12+ cho frontend và các script `.mjs`.

## 1. Cơ sở dữ liệu riêng

```powershell
.\scripts\setup-local-db.ps1 [-PgBin '<thư mục bin của PostgreSQL>'] [-Port 55432]
. .\.local\env.ps1
```

Script tạo hoặc khởi động lại một cluster PostgreSQL riêng trong `.local/postgres-data`, không đụng service PostgreSQL của máy. Nó tạo role `nexus_migrator` (sở hữu schema, chạy Flyway) và `nexus_app` (quyền thấp, role runtime), hai database `nexus_private_demo` (chạy ứng dụng) và `nexus_private_test` (chạy test), cùng `.local/env.ps1` với mật khẩu sinh ngẫu nhiên. `.local/` được git bỏ qua; không in hay commit nội dung của nó.

## 2. Backend

```powershell
mvn -B -ntp verify                     # kiến trúc + toàn bộ test tích hợp (HTTP thật, PostgreSQL thật) trên TEST_DB_URL
mvn -B -ntp spring-boot:run            # http://127.0.0.1:18080
```

Chạy từ jar: `mvn -B -ntp -DskipTests package`, rồi `.\scripts\run-be.ps1` (cổng 38080, dừng bằng `.\scripts\stop-be.ps1`).

Test chỉ chạy trên `TEST_DB_URL`. Khi chạy lại nhiều lần trên cùng một database test, dùng database trống mới cho mỗi lượt đầy đủ; `.\scripts\run-tests.ps1 -Args2 verify -TestDb <tên> -Log .local\mvn-verify.log` chạy trên database trống do bạn tạo trước (owner `nexus_migrator`, xem `ci/setup-test-db.sql`). Giới hạn cache ngữ cảnh Spring bằng `-Dspring.test.context.cache.maxSize=2` nếu máy ít kết nối.

Địa chỉ: API `/api/v1`, Swagger `/swagger-ui.html`, OpenAPI `/v3/api-docs`, health `/actuator/health`.

## 3. Cấu hình

| Biến | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | từ `.local/env.ps1` | kết nối của ứng dụng |
| `MIGRATION_USER`, `MIGRATION_PASSWORD` | từ `.local/env.ps1` | role chạy Flyway |
| `TEST_DB_URL` | từ `.local/env.ps1` | database dành riêng cho test |
| `NEXUS_DEMO_SIGNING_KEY` | sinh trong `.local/env.ps1` | khóa ký của profile demo |
| `SERVER_PORT` | `18080` | cổng backend |
| `SPRING_PROFILES_ACTIVE` | `demo` | `demo`, `dev` hoặc `prod` (prod tắt Swagger, simulator và sự kiện đấu giá demo) |
| `NEXUS_PAYMENT_PROVIDER` | `vnpay` | `vnpay` = cổng VNPAY sandbox (mặc định, fail-closed); `simulator` chỉ cho test tự động và phải đặt tường minh |
| `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET`, `VNPAY_RETURN_URL` | trống | thông tin merchant sandbox, bắt buộc; thiếu thì backend không khởi động (không rơi về simulator) |
| `NEXUS_WALLET_MIN_TOPUP`, `NEXUS_WALLET_MAX_TOPUP` | 10.000 / 50.000.000 ₫ | giới hạn một lần nạp ví |
| `NEXUS_WALLET_TOPUP_WINDOW_MINUTES` | 15 | thời gian một lần nạp sandbox còn hiệu lực |
| `NEXUS_DOCS_ENABLED` | `true` (demo), `false` (dev, prod) | bật Swagger và `/v3/api-docs` |

Khóa VNPAY chỉ đặt qua biến môi trường hoặc file `.local/vnpay.env.ps1` (mẫu: [scripts/vnpay.env.example.ps1](../scripts/vnpay.env.example.ps1), bị git bỏ qua). Cấu hình thanh toán đầy đủ: [money-flow-and-payments.md](money-flow-and-payments.md).

## 4. Tài khoản mẫu

Mỗi tài khoản có đúng một vai trò: `buyer-a`, `buyer-b`, `seller-a`, `seller-b`, `support`, `admin`, đều dạng `<tên>@nexus-demo.invalid`, cùng mật khẩu giả `NexusDemo!2026` do migration `V2__demo_fixtures.sql` tạo. Chỉ dùng cục bộ. Chi tiết vai trò: [accounts-and-roles.md](accounts-and-roles.md).

Dữ liệu trưng bày tùy chọn (8 sản phẩm qua API, chạy lại không nhân đôi):

```powershell
node scripts\seed-demo-products.mjs http://127.0.0.1:18080 '<mật khẩu tài khoản mẫu>'
```

## 5. Frontend và kiểm thử trình duyệt

```powershell
cd ..\FE
npm ci
npm run typecheck; npm run lint; npm test; npm run build
npm run dev                            # http://127.0.0.1:15173, proxy /api tới backend (VITE_API_TARGET)
```

Các bộ kiểm thử trình duyệt thật (Playwright) nằm ở `FE/e2e`; chúng cần backend, PostgreSQL và trình duyệt cùng chạy, xem `README.md` của repo FE.

## 6. Kiểm tra bổ sung

| Lệnh | Mục đích |
| --- | --- |
| `node scripts\role-matrix-check.mjs <backend-url>` | mỗi vai trò chỉ làm đúng việc của mình |
| `node scripts\role-readonly-check.mjs <backend-url>` | các vai trò không được ghi vào dữ liệu của người khác |
| `node scripts\restart-recovery-check.mjs ...` | nạp ví và thanh toán đang chờ vẫn chốt đúng một lần sau khi khởi động lại |
| `.\scripts\upgrade-check.ps1` | nâng cấp cơ sở dữ liệu cũ lên phiên bản hiện tại trên database tạm |
| `python scripts\gen-schema-docs.py <database> [--check]` | sinh lại hoặc kiểm tra lệch [docs/database](database) |
| `node scripts\gen-api-docs.mjs <backend-url>` | sinh lại [api/openapi.json](api/openapi.json) và [api-endpoints.md](api-endpoints.md) |
| `node scripts\check-dbml.mjs` | phân tích `nexus.dbml` bằng parser DBML chính thức |

## 7. Script trong `scripts/`

| Script | Việc làm |
| --- | --- |
| `setup-local-db.ps1 [-PgBin <bin>] [-Port <p>]` | tạo hoặc khởi động cluster PostgreSQL riêng và `.local/env.ps1` |
| `run-be.ps1 [-Port 38080] [-Database <tên>] [-Name <tên>] [-FrontendPort <p>] [-Simulator]` | chạy backend từ jar trong `target`; pid và log ở `.local/run` |
| `stop-be.ps1 [-Name <tên>]` | dừng đúng backend do `run-be.ps1` mở |
| `run-tests.ps1 [-Args2 verify] [-TestDb <tên>] [-Log <file>]` | chạy Maven trên database test riêng, ghi ra file |
| `docker.ps1 db\|up\|test\|status\|logs\|down\|destroy-data [-Member <tên>]` | stack Docker, xem [docker.md](docker.md) |
| `upgrade-check.ps1` | nâng cấp database cũ lên phiên bản hiện tại trên database tạm; ghi log vào `.local` |
| `seed-demo-products.mjs`, `role-matrix-check.mjs`, `role-readonly-check.mjs`, `restart-recovery-check.mjs` | dữ liệu mẫu và kiểm tra quyền, khôi phục |
| `gen-schema-docs.py`, `gen-api-docs.mjs`, `check-dbml.mjs` | sinh và kiểm tài liệu schema, API |
| `db-invariants.sql`, `pre-v17-role-check.sql` | truy vấn chỉ đọc kiểm bất biến dữ liệu, kiểm tài khoản trước khi nâng cấp |
| `run-ipn-tunnel.ps1`, `keep-ipn-tunnel.ps1`, `verify-ipn-exposure.ps1`, `stop-ipn-tunnel.ps1`, `sandbox-*` | VNPAY sandbox, xem [vnpay-sandbox.md](vnpay-sandbox.md) |
