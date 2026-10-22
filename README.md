# Nexus Frontend

Khung React 19 / TypeScript / Vite / TanStack Query theo module của SRS Nexus v2. Main có module Identity (đăng nhập, đăng ký, hồ sơ Seller, duyệt, quản trị tài khoản) và trang chờ phát triển cho phần còn lại; không đưa chức năng demo khác lên main. Có thể đọc feature/nexus-private-demo để tham khảo từng phần.

## Chạy local

Cần Node >=22.12 (khuyến nghị Node 24 như CI). Clone repository, chạy từ thư mục fe:

```sh
npm ci
```

Copy .env.example thành .env lần đầu (PowerShell: Copy-Item .env.example .env), sau đó npm run dev. Vite ở http://127.0.0.1:5173, proxy /api đến backend 8080; VITE_API_TARGET đổi upstream khi cần. Chỉ cấu hình public trong VITE_*, không lưu secret. Các màn hình Identity cần backend chạy (proxy /api).

## Cấu trúc

```text
src/app/                    Bootstrap, providers, route
src/layouts/                Layout dùng chung (AccountLayout)
src/features/
  identity/                 Tài khoản và uy tín
  catalog/                  Hàng hóa, kiểm duyệt
  commerce/                 Giỏ/checkout/đơn/payment/case/refund/finance
  auction/                  Phiên và bid
  fulfillment/              Tồn và vận chuyển
  notification/             Thông báo
src/shared/{api,components,hooks}  Thành phần dùng chung
src/test/                   Vitest setup
docs/                       Kiến trúc, contract, ownership
.gitlab/                    Template issue và MR
```

Mỗi feature có pages/, components/, hooks/, api.ts, queries.ts, types.ts, model.ts, index.ts (chỉ tạo khi có code); xem [kiến trúc](docs/architecture.md). Không import internal file của feature khác; route đăng ký ở src/app/routes.tsx.

## Kiểm tra và phối hợp

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

Vitest chạy các test Identity, session/query-cache và transport. npm ci sau khi pull lockfile mới. Mỗi feature làm trên branch riêng và MR về main. Đọc [quy trình Git](CONTRIBUTING.md), [ownership](docs/ownership.md), [kiến trúc](docs/architecture.md), [API](docs/api.md) và [tham khảo demo](docs/migration.md). SRS v1/v2 được lưu ở docs/requirements của [backend repository](https://git.fsoft-academy.edu.vn/hcm26_cpl_js_java_04/group-04/be/-/tree/main/docs/requirements).
