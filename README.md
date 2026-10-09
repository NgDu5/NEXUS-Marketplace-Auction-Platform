# Group04 Frontend

React 19 + TypeScript strict + Vite + TanStack Query. Module quản lý dự án kết nối REST API của Group04 Backend, có tạo/cập nhật trạng thái và loading/error/empty states.

## Cấu trúc

```text
src/app/                 Khởi tạo ứng dụng và OIDC
src/features/projects/   UI và API theo nghiệp vụ
src/shared/              Runtime config, auth, HTTP client
src/test/                Test setup
public/config.js         Public config mặc định
deploy/                  Nginx, security headers, production runtime config
```

## Repository

- Backend: https://git.fsoft-academy.edu.vn/hcm26_cpl_js_java_04/group-04/be/backend
- Frontend: https://git.fsoft-academy.edu.vn/hcm26_cpl_js_java_04/group-04/fe/frontend
- Lịch sử gốc: https://git.fsoft-academy.edu.vn/hcm26_cpl_js_java_04/group-04/platform

Lịch sử commit của source được tách bằng `git subtree split`, không reset hoặc ghi đè lịch sử repository gốc.

## Clone cả hai repository

```powershell
git clone https://git.fsoft-academy.edu.vn/hcm26_cpl_js_java_04/group-04/be/backend.git
git clone https://git.fsoft-academy.edu.vn/hcm26_cpl_js_java_04/group-04/fe/frontend.git
```

Giữ tên thư mục `backend` và `frontend` nằm cạnh nhau nếu dùng Compose tích hợp:

```text
workspace/
  backend/   pom.xml, src/, Dockerfile, compose.yml
  frontend/  package.json, src/, public/, Dockerfile, deploy/
```

## Chạy local

Cần Node 22.12+. Chạy backend ở localhost:8080 trước. Từ thư mục `frontend`:

```powershell
Copy-Item .env.example .env.local
npm ci
npm run dev
```

Mở http://localhost:5173. Vite proxy `/api` sang backend; không cần CORS toàn cục. Development auth bypass chỉ dùng trong Vite dev mode và backend profile dev.

## Kiểm tra

```powershell
npm run lint
npm test
npm run build
npm audit --omit=dev --audit-level=high
```

## Production

Chỉnh `deploy/config.js` theo identity provider và domain thật. OIDC Authorization Code + PKCE dùng public client, không có client secret. Cấu hình redirect URI `https://<domain>/auth/callback`, logout URI `https://<domain>` và audience/scope tương ứng với backend.

Build image riêng bằng `docker build -t group04-frontend .`, hoặc chạy Compose tích hợp từ `../backend` theo [production runbook](docs/production.md). Nginx phục vụ SPA và proxy `/api/` sang service Docker tên `backend`. Image cần chạy cùng mạng Docker với service này; Compose backend đã cấu hình điều đó.

Chỉ dùng public settings trong config.js; không đưa token hoặc password vào file này. GitLab CI chạy npm ci/lint/test/build/audit; container publish là manual và cần runner/registry.

Chi tiết: [API contract](docs/api.md), [kiến trúc](docs/architecture.md), [production](docs/production.md), [xác minh](docs/verification.md).
