# Nexus — Frontend

Giao diện của sàn mua ngay và đấu giá hiện vật Nexus: React 19, TypeScript, Vite, TanStack Query, Tailwind 3. Định tuyến theo hash, các nhóm trang tải lười, token thiết kế trong `tailwind.config.js` và `src/shared/styles`. Giao diện bằng tiếng Việt.

Backend nằm ở repo `BE` (hướng dẫn chạy và API: `BE/README.md`). Frontend gọi API qua đường dẫn `/api`, được proxy tới backend.

## Yêu cầu

Node.js 22.12 trở lên và npm.

## Lệnh thường dùng

```powershell
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run dev        # http://127.0.0.1:15173, proxy /api tới VITE_API_TARGET (mặc định http://127.0.0.1:18080)
npm run preview    # phục vụ bản build tại http://127.0.0.1:15174
```

Biến môi trường mẫu nằm ở [.env.example](.env.example). Build với `VITE_DEMO_MODE=true` để trang đăng nhập hiện gợi ý tài khoản mẫu; tài khoản và mật khẩu mẫu được ghi trong `BE/docs/local-setup.md`.

## Docker

`Dockerfile` build bản production và phục vụ bằng nginx (cấu hình trong `deploy/`). Chạy cả ba dịch vụ (PostgreSQL, backend, frontend) từ repo BE: `BE/docs/docker.md`.

## Kiểm thử trình duyệt

Các bộ Playwright trong `e2e/` chạy trên trình duyệt thật, không mock API và không dùng SQL; chúng cần backend, PostgreSQL và một bản FE đang chạy.

```powershell
$env:NEXUS_FE_URL = 'http://127.0.0.1:15174'
$env:NEXUS_BROWSER_CHANNEL = 'msedge'      # hoặc chrome; hoặc: npx playwright install chromium
node e2e/run-all.mjs                       # toàn bộ; hoặc chạy từng file, ví dụ node e2e/journey-mvp.mjs
```

Ảnh chụp và kết quả ghi ra ngoài repo; đặt `NEXUS_E2E_OUT` và `NEXUS_E2E_EVIDENCE` để chọn nơi lưu. Các bộ chạy ghi dữ liệu thật vào database của backend được trỏ tới, vì vậy chỉ chạy trên database dành riêng cho kiểm thử.

`scripts/run-fe.ps1` và `scripts/stop-fe.ps1` phục vụ bản build trên cổng 35173 (proxy tới backend 38080) cho các lượt kiểm thử trình duyệt dùng script của BE.

## Cấu trúc mã

```text
src/app/{providers,layouts,routes}        QueryClient và session provider, khung workspace, điều hướng (nav.ts), bảng route có guard theo quyền
src/shared/{api,hooks,lib,ui,styles}      dùng chung, không phụ thuộc app hay feature
src/features/<tên>/{types.ts,api.ts,model.ts,hooks,components,pages}
                                          catalog, inventory, checkout, orders, payments, fulfillment, auctions, operations, identity, aftersales, notifications...
src/stitch                                màn hình thiết kế xem trước; thư mục generated/ do scripts/stitch-convert.mjs sinh ra, không sửa tay
public/assets                             ảnh và tài nguyên tĩnh
e2e/                                      kiểm thử trình duyệt
deploy/                                   cấu hình nginx cho image production
```

Query key và `queryOptions` nằm trong `api.ts` của từng feature; hành động dùng `useAction(refresh)` và chỉ làm mới các key đã khai báo. Quyền hiển thị chỉ là gợi ý của giao diện, backend kiểm tra lại mọi lệnh. Không lưu bí mật hay dữ liệu cá nhân trong URL.

Hệ thống thiết kế: [docs/design-system.md](docs/design-system.md). Phạm vi triển khai: [docs/production.md](docs/production.md).

## Phụ thuộc

`postcss` được ghim ở 8.5.31 và `overrides` ghim `postcss-selector-parser` 7.1.6 để lấy bản vá bảo mật mà vẫn giữ Tailwind 3. Các nâng cấp major (eslint 10, tailwindcss 4, typescript 7, jsdom 30...) cần tách thành công việc riêng kèm kiểm tra giao diện.
