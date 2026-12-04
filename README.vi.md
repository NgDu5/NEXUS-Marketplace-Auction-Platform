<div align="center">

<img src="./docs/assets/nexus-banner.svg" alt="NEXUS — Sàn Giao Dịch Hiện Vật Độc Bản & Đấu Giá Trực Tuyến" width="100%" />

<br />

[![Java 21](https://img.shields.io/badge/Java-21_LTS-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](./BE/pom.xml)
[![Spring Boot 4.1](https://img.shields.io/badge/Spring_Boot-4.1.1-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](./BE/pom.xml)
[![Spring Modulith 2.1](https://img.shields.io/badge/Spring_Modulith-2.1.1-6DB33F?style=for-the-badge&logo=spring&logoColor=white)](./BE/docs/architecture.md)
[![PostgreSQL 18](https://img.shields.io/badge/PostgreSQL-18_(Pure_JDBC)-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](./BE/docs/database/ERD.md)
[![React 19](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](./FE/package.json)
[![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](./FE/tsconfig.json)
[![Vite 8](https://img.shields.io/badge/Vite-8.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)](./FE/vite.config.ts)
[![Playwright E2E](https://img.shields.io/badge/Playwright-E2E_Verified-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)](./FE/e2e)

<p align="center">
  <a href="./README.md">🇺🇸 English</a> &nbsp;|&nbsp; <strong>🇻🇳 Tiếng Việt</strong>
</p>

<p align="center">
  <a href="#-tổng-quan-dự-án">Tổng quan</a> •
  <a href="#-thông-số-kỹ-thuật-nổi-bật">Thông số</a> •
  <a href="#-kiến-trúc-hệ-thống">Kiến trúc</a> •
  <a href="#-điểm-nhấn-nghiệp-vụ--kỹ-thuật">Điểm nhấn</a> •
  <a href="#-hướng-dẫn-chạy-nhanh">Chạy nhanh</a> •
  <a href="#-kiểm-thử--đảm-bảo-chất-lượng">Kiểm thử</a> •
  <a href="#-kho-tài-liệu-chuyên-sâu">Tài liệu</a> •
  <a href="#-đội-ngũ-phát-triển">Đội ngũ</a>
</p>

</div>

---

## 🏛️ Tổng quan dự án

**NEXUS** (*Midnight Auction & Curated Physical Goods Marketplace*) là nền tảng thương mại điện tử kết hợp **mua ngay đa gian hàng** và **đấu giá hiện vật trực tuyến theo sự kiện**, được thiết kế với độ toàn vẹn dữ liệu cấp độ tài chính, ranh giới module nghiêm ngặt và cơ chế đặt giá thời gian thực.

Hướng tới giao dịch hiện vật sưu tầm, tác phẩm độc bản và hàng hóa giá trị cao, NEXUS tích hợp trọn vẹn quy trình từ **hồ sơ nguồn gốc hiện vật (Provenance Dossier) & thẩm định chuyên gia**, **sổ cái tài chính bất biến (Append-only Ledger)**, thanh toán/nạp ví/hoàn tiền qua **VNPAY Sandbox**, vận chuyển **Giao Hàng Nhanh (GHN)**, kênh đấu giá trực tiếp **WebSocket**, cho tới trợ lý chính sách & gợi ý mô tả sản phẩm bằng **Google Gemini AI**.

> [!IMPORTANT]
> **An toàn môi trường Sandbox & Mô phỏng**: Mọi luồng tiền trong hệ thống đều lưu trữ dưới dạng số nguyên `VND` (`BIGINT` trong PostgreSQL, chuỗi trong JSON), vận hành qua **VNPAY Sandbox**, **GHN Staging/Simulator** và trình mô phỏng rút tiền Seller. Không phát sinh giao dịch tiền thật.

---

## 📊 Thông số kỹ thuật nổi bật

| Hạng mục | Chi tiết |
| :--- | :--- |
| **Kiến trúc tổng thể** | Modular Monolith (`Spring Modulith 2.1.1`) + Feature-Sliced React 19 SPA |
| **Tầng truy cập dữ liệu** | **Thuần SQL (`JdbcTemplate` — không dùng ORM)** kết hợp Trigger, Stored Procedure & Deferred Constraint trên PostgreSQL 18 |
| **Lược đồ cơ sở dữ liệu** | **87 bảng** · **72 bản migration Flyway** (`V1`–`V72`) · Tách biệt 2 role DB tối thiểu quyền (`nexus_migrator` & `nexus_app`) |
| **Quy mô Backend** | **11 module nghiệp vụ** + hạ tầng `platform` dùng chung · **312** lớp Java chính |
| **Hệ thống API** | **247 HTTP Endpoint** (`/api/v1`, OpenAPI 3.1, chuẩn lỗi `application/problem+json`, `Idempotency-Key`) + **WebSocket** |
| **Quy mô Frontend** | **18 phân hệ (Feature Slices)** · **569** file TypeScript/TSX · Ngôn ngữ thiết kế *NEXUS Midnight Auction* |
| **Kiểm thử tự động** | **105** bộ test tích hợp & kiến trúc BE (**384+** bài test trên PostgreSQL thật) · **75** bộ Vitest (**501+** test) · **24** kịch bản Playwright E2E |

---

## 🏗️ Kiến trúc hệ thống

### Sơ đồ tổng thể các thành phần

```mermaid
flowchart TB
    subgraph Client["Frontend SPA — React 19 · TypeScript · TanStack Query · Tailwind CSS"]
        UI["18 Phân hệ giao diện<br/>(Catalog, Phòng Đấu Giá Live, Giỏ Hàng, Ví, Hồ Sơ Hiện Vật, Kênh Người Bán, Vận Hành)"]
    end

    subgraph Edge["Biên Giao Tiếp & Bảo Mật"]
        REST["REST API (/api/v1 · 247 Endpoints)<br/>RFC 9457 Problem Details + Idempotency-Key"]
        WS["Kênh WebSocket Thời Gian Thực<br/>(Giá thầu mới, Anti-Sniping +60s & Trạng thái phiên)"]
        AUTH["Bearer Token 256-bit (SHA-256) + Rotating Refresh Token<br/>RBAC đọc trực tiếp từ DB mỗi request (BUYER · SELLER · SUPPORT · ADMIN)"]
    end

    subgraph Modulith["Spring Boot 4.1 · Spring Modulith 2.1 (Kiểm chứng tự động bởi ArchitectureTest)"]
        direction TB
        M1["identity"] & M2["catalog"] & M3["inventory"] & M4["auctions"]
        M5["orders"] & M6["payments"] & M7["fulfillment"] & M8["aftersales"]
        M9["reputation"] & M10["notifications"] & M11["media"]
        CORE["platform (Hạ tầng chung: auth · audit · crypto · idempotency · jdbc · validation · integration)"]
    end

    subgraph Data["PostgreSQL 18 — 87 Bảng · 72 Flyway Migrations"]
        MIG["nexus_migrator<br/>(Chạy Flyway khi khởi động)"]
        APP["nexus_app<br/>(Role runtime quyền tối thiểu)"]
        SQL["Hàm nguyên tử (place_bid, move_auction_event)<br/>Sổ cái bất biến & Trigger đối soát số dư cuối giao dịch"]
    end

    subgraph External["Cổng Tích Hợp Bên Ngoài"]
        VNPAY["VNPAY Sandbox<br/>(Thanh toán đơn, Nạp ví, Gói VIP/PRO, IPN, querydr, API Hoàn tiền)"]
        GHN["Giao Hàng Nhanh (GHN)<br/>(Báo phí ký số, Tạo vận đơn, Webhook & Đồng bộ định kỳ)"]
        GOOGLE["Google OAuth 2.0 & Email OTP (SMTP)"]
        GEMINI["Google Gemini AI<br/>(Trợ lý chính sách Buyer & Soạn nháp mô tả Seller)"]
    end

    UI -->|HTTPS JSON| REST
    UI <-->|WebSocket| WS
    REST --> AUTH --> Modulith
    WS --> Modulith
    Modulith --> CORE
    CORE -->|JDBC Runtime| APP --> SQL
    MIG -.->|Startup DDL| SQL
    CORE <--> VNPAY
    CORE <--> GHN
    CORE <--> GOOGLE
    CORE <--> GEMINI
```

---

## ✨ Điểm nhấn nghiệp vụ & kỹ thuật

1. **Kiến trúc Modular Monolith được cưỡng chế bằng bài test (`ArchitectureTest`)**:
   - Mỗi module nghiệp vụ trong `com.group04.platform.<module>` bắt buộc có đúng 5 package phẳng: `controller → service → repository`, tách độc lập `dto` và `model`.
   - Các module chỉ giao tiếp qua `@NamedInterface("api")` (service) và `@NamedInterface("model")`, tuyệt đối không có vòng phụ thuộc hay gọi chéo repository/DTO.
2. **Thuần SQL (`JdbcTemplate`) & Chống Deadlock ở mức Database**:
   - Mọi giao dịch tranh chấp cao tuân thủ **thứ tự khóa dòng cố định** (`users → products → auctions → buyer_reputation` cho đấu giá/uy tín; `users → wallets → orders/topups → payments` cho luồng tiền), được kiểm chứng 0 deadlock bằng `LockOrderDeadlockTest` đọc trực tiếp `pg_stat_database.deadlocks`.
   - Sổ cái ví Buyer (`wallet_ledger`), sổ tiền Seller (`seller_fund_ledger`) và sổ uy tín (`reputation_ledger`) đều là **sổ chỉ ghi thêm (append-only)** có trigger chặn sửa/xóa và ràng buộc `DEFERRABLE` kiểm tra tổng phát sinh khớp tuyệt đối với số dư trước khi commit.
3. **Đấu giá sự kiện trực tiếp & Anti-Sniping `+60 giây` không giới hạn**:
   - Tổ chức theo lịch cố định Thứ Tư & Thứ Sáu (`00:00 ICT`), hỗ trợ Admin mở lịch theo tháng hoặc dời lịch qua hàm `move_auction_event()` có lưu vết bất biến.
   - Mọi lượt đặt giá hợp lệ trong 60 giây cuối cùng tự động cộng thêm `+60 giây` vào `ends_at` của riêng lot đó ngay trong hàm `place_bid()`, hỗ trợ **giá sàn ẩn (Hidden Reserve)**, **Mua ngay (Buy-It-Now)**, hạn mức slot theo sự kiện (`seller_event_slots`) và tự động đăng lại (`autoRelist`).
4. **Hồ sơ nguồn gốc hiện vật (Provenance Dossier) & Thẩm định**:
   - Hỗ trợ thuộc tính động theo danh mục (`JSONB attribute_schema`), tải lên tài liệu chứng minh nguồn gốc, định giá cơ sở và quy trình nhân viên nhận/hoàn tất thẩm định.
5. **Đối soát thanh toán VNPAY Fail-Closed & Hoàn tiền 4 mắt (Four-Eyes)**:
   - Tách bạch thời điểm thanh toán tại cổng (`provider_paid_at` từ `vnp_PayDate`) với thời điểm server nhận IPN (`ipn_received_at`); xử lý an toàn trường hợp đóng trình duyệt, IPN trễ, thanh toán quá hạn (`EXTRA_CAPTURE` đưa vào hàng đợi đối soát tài chính) và hoàn tiền ví theo nguyên tắc **người tạo yêu cầu khác người phê duyệt**.
6. **Chương trình Cấp độ Tin cậy Seller (4 cấp) & Sổ Uy tín Buyer (100 điểm)**:
   - Seller thăng hạng tự động theo lịch sử đơn và tỷ lệ khiếu nại (`Unverified` → `Verified` → `Trusted` → `Elite`) kết hợp gói `VIP` / `PRO`, kiểm soát trần giá trị lot (`5M–500M VNĐ`), hạn mức rút tiền/ngày và số ngày giữ tiền sau hoàn tất đơn.
   - Buyer bỏ cọc đơn thắng đấu giá bị trừ `-10` điểm uy tín; vi phạm đủ **3 lần trong cửa sổ trượt 30 ngày** sẽ tự động khóa quyền đặt giá **7 ngày** ở cả tầng Service và tầng hàm SQL.
7. **Vận chuyển GHN & Bằng chứng Đóng gói / Mở hộp**:
   - Chuẩn hóa địa giới hành chính với dữ liệu gốc GHN, ký số báo giá vận chuyển ngay từ bước checkout (`expires.fee.signature`), bắt buộc ảnh bằng chứng đóng gói với đơn giá trị cao (`≥ 20M VNĐ`), đồng bộ qua cả Webhook (`X-Nexus-Webhook-Token`) và job truy vấn định kỳ.

---

## 📂 Cấu trúc thư mục

```text
NEXUS-Marketplace-Auction-Platform/
├── BE/                                  # Backend: Spring Boot 4.1, Spring Modulith, Pure JDBC, Flyway
│   ├── docs/                            # Hơn 30 tài liệu thiết kế, OpenAPI 3.1, ERD, DBML & Schema SQL
│   ├── scripts/                         # Bộ công cụ khởi tạo DB riêng, Docker, kiểm tra RBAC & VNPAY
│   ├── src/main/java/com/group04/platform/
│   │   ├── aftersales/  auctions/  catalog/  fulfillment/  identity/  inventory/
│   │   ├── media/       notifications/       orders/       payments/  reputation/
│   │   └── platform/                    # Hạ tầng bảo mật, audit, idempotency, JDBC & cổng tích hợp
│   ├── src/main/resources/db/migration/ # 72 file SQL migration (V1__ .. V72__)
│   ├── src/test/java/                   # 105 lớp kiểm thử kiến trúc & tích hợp trên PostgreSQL thật
│   └── compose.yml                      # Docker Compose chạy trọn bộ PostgreSQL 18 + BE + FE
├── FE/                                  # Frontend: React 19, TypeScript 5.9, Vite 8.3, Tailwind CSS 3.4
│   ├── docs/                            # Thiết kế hệ thống NEXUS Midnight Auction
│   ├── e2e/                             # 24 kịch bản kiểm thử trình duyệt thật bằng Playwright
│   └── src/                             # app/ (providers, layouts, routes), features/ (18 phân hệ), shared/
├── docs/assets/                         # Tài nguyên hình ảnh minh họa của kho lưu trữ
├── README.md                            # Tài liệu tiếng Anh (English)
└── README.vi.md                         # Tài liệu tiếng Việt (file hiện tại)
```

---

## 🚀 Hướng dẫn chạy nhanh

### Cách 1: Chạy trọn bộ bằng Docker Compose (Khuyên dùng)

Yêu cầu cài đặt **Docker Desktop**. Từ thư mục `BE`, chạy một lệnh duy nhất:

```powershell
cd BE
.\scripts\docker.ps1 up
```

Script tự động sinh file `.env.docker` (đã được `.gitignore` bỏ qua) với mật khẩu ngẫu nhiên cho PostgreSQL 18 (`nexus_migrator`, `nexus_app`) và khởi chạy cả 3 dịch vụ:
- **Giao diện Web (FE)**: `http://127.0.0.1:15173`
- **Backend API**: `http://127.0.0.1:18080/api/v1`
- **Swagger UI**: `http://127.0.0.1:18080/swagger-ui.html`
- **Health Check**: `http://127.0.0.1:18080/actuator/health`

*(Lưu ý: Nếu chạy offline chưa cấu hình khóa `VNPAY_TMN_CODE` / `VNPAY_HASH_SECRET`, hãy đặt `NEXUS_PAYMENT_PROVIDER=simulator` trong `BE/.env.docker`).*

---

### Cách 2: Chạy trực tiếp trên máy Local (Phục vụ phát triển & Debug)

Yêu cầu: **JDK 21+**, **Maven 3.9+**, **PostgreSQL 16–18**, **Node.js 22.12+**.

```powershell
# Terminal 1 — Khởi tạo cluster PostgreSQL độc lập trong BE/.local và chạy Backend
cd BE
.\scripts\setup-local-db.ps1
. .\.local\env.ps1
$env:NEXUS_PAYMENT_PROVIDER = "simulator"
$env:NEXUS_AUTH_OTP_ENABLED = "false"
mvn -B -ntp spring-boot:run
```

```powershell
# Terminal 2 — Chạy Frontend Vite Dev Server (tự động proxy /api sang cổng 18080)
cd FE
npm ci
npm run dev
```

### 🔐 Tài khoản mẫu (`demo` profile)

Mỗi tài khoản mang **đúng một vai trò duy nhất** (`V2__demo_fixtures.sql`), dùng chung mật khẩu mẫu cục bộ `NexusDemo!2026`:

| Email đăng nhập | Vai trò | Chức năng chính |
| :--- | :--- | :--- |
| `buyer-a@nexus-demo.invalid` | `BUYER` | Mua hàng, đặt giá đấu giá / Mua ngay, nạp ví, thanh toán, khiếu nại |
| `buyer-b@nexus-demo.invalid` | `BUYER` | Người mua thứ hai để thử nghiệm tranh giá trực tiếp & Anti-Sniping `+60s` |
| `seller-a@nexus-demo.invalid` | `SELLER` | Đăng sản phẩm & hồ sơ thẩm định, mở lot đấu giá, tạo vận đơn GHN, rút tiền |
| `seller-b@nexus-demo.invalid` | `SELLER` | Gian hàng thứ hai để thử giỏ hàng đa shop, mã giảm giá & cấp độ Seller |
| `support@nexus-demo.invalid` | `SUPPORT` | Đối soát thanh toán/vận đơn, xử lý khiếu nại hoàn tiền, duyệt sản phẩm & hỗ trợ |
| `admin@nexus-demo.invalid` | `ADMIN` | Quản lý lịch sự kiện đấu giá, xác minh Seller, giải phóng giữ tiền, đảo phạt uy tín |

---

## 🧪 Kiểm thử & Đảm bảo chất lượng

Dự án **không dùng H2 giả lập** — toàn bộ bài kiểm thử tích hợp của Backend đều khởi chạy trên PostgreSQL thật:

```powershell
# Kiểm thử kiến trúc Modulith + 105 lớp test tích hợp BE + báo cáo độ phủ JaCoCo
cd BE
. .\.local\env.ps1
mvn -B -ntp verify

# Kiểm tra kiểu TypeScript, ESLint (0 warning), 75 bộ Vitest và đóng gói FE
cd ..\FE
npm run typecheck
npm run lint
npm test
npm run build

# Chạy toàn bộ 24 kịch bản kiểm thử trình duyệt thật Playwright E2E
$env:NEXUS_FE_URL = "http://127.0.0.1:15174"
$env:NEXUS_BROWSER_CHANNEL = "msedge"
node e2e/run-all.mjs
```

---

## 📚 Kho tài liệu chuyên sâu

- **Kiến trúc & Vận hành**: [Kiến trúc Backend](./BE/docs/architecture.md) · [Cài đặt Local](./BE/docs/local-setup.md) · [Docker Compose](./BE/docs/docker.md) · [Team Docker](./BE/docs/team-docker.md) · [Giới hạn đã biết](./BE/docs/known-limitations.md)
- **Quy tắc Nghiệp vụ**: [Luật Đấu giá, Uy tín & Tiền Seller](./BE/docs/auction-rules.md) · [Cấp tin cậy Seller, Gói VIP/PRO & GHN](./BE/docs/marketplace-rules.md) · [Luồng tiền, Sổ cái Ví & VNPAY](./BE/docs/money-flow-and-payments.md)
- **Xác thực & Tích hợp**: [Tài khoản & Phân quyền RBAC](./BE/docs/accounts-and-roles.md) · [Email OTP & Google OAuth 2.0](./BE/docs/auth-otp-google.md) · [VNPAY Sandbox & IPN Tunnel](./BE/docs/vnpay-sandbox.md)
- **API & Cơ sở dữ liệu**: [Danh sách 247 API Endpoint](./BE/docs/api-endpoints.md) · [OpenAPI 3.1 JSON](./BE/docs/api/openapi.json) · [Sơ đồ ERD](./BE/docs/database/ERD.md) · [Từ điển dữ liệu 87 bảng](./BE/docs/database/data-dictionary.md) · [Mô hình DBML](./BE/docs/database/nexus.dbml) · [Toàn bộ Schema SQL](./BE/docs/database/schema.sql)
- **Giao diện**: [Hệ thống thiết kế NEXUS Midnight Auction](./FE/docs/design-system.md)

---

## 👥 Đội ngũ phát triển

Thực hiện bởi **Nhóm 04 (`HCM26_CPL_JS_JAVA_04`)** — Dự án tốt nghiệp kỳ thực tập OJT tại **FPT University & FPT Software Academy**:

| Thành viên | Tài khoản | Vai trò |
| :--- | :--- | :--- |
| **Nguyễn Dư** | [@NgDu5](https://github.com/NgDu5) | Full-Stack Developer (Backend & Frontend) |
| **Nguyễn Hồng Thái** | `Nguyễn Hồng Thái` | Full-Stack Developer & Architecture Lead |
| **Võ An Bình** | `An Bình` | Full-Stack Developer (Frontend & Auction UX) |
| **Bùi Văn Phương** | `Phuong Bui` | Full-Stack Developer (Backend & Frontend) |
| **Tạ Đào Thiên Phước** | `Ta Dao Thien Phuoc` | Full-Stack Developer (Backend & Frontend) |
| **Đinh Duy** | `duydinh2508` | Full-Stack Developer (Backend & Frontend) |

---

<div align="center">
  <sub>Phát triển với <strong>Spring Boot 4.1</strong>, <strong>Spring Modulith</strong>, <strong>PostgreSQL 18</strong> và <strong>React 19</strong> · <strong>NEXUS</strong> © 2026 Group 04</sub>
</div>
