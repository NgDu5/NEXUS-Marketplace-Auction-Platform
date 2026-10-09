# Group04 Backend

Spring Boot 4.1 + Java 21, **modular monolith** được kiểm tra ranh giới bằng Spring Modulith. Tách repository frontend không làm backend thành microservices.

## Cấu trúc

```text
src/main/java/com/group04/platform/
  projects/   API công khai; internal/domain, application, infrastructure, web
  reporting/  Chỉ gọi facade Projects của module projects
  platform/   Security, errors, request IDs
src/main/resources/  Profiles và Flyway migrations
src/test/            Domain, architecture, API, security tests
docs/                Architecture, API contract, deployment runbook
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

Cần JDK 21+, Maven 3.9+ và Docker Engine để chạy PostgreSQL local. Từ thư mục `backend`:

```powershell
docker compose -f compose.dev.yml up -d --wait
$env:SPRING_PROFILES_ACTIVE='dev'
mvn spring-boot:run
```

API: http://localhost:8080/api/v1. Profile dev không yêu cầu auth, chỉ dùng local. PostgreSQL bind loopback. Frontend Vite proxy sang cổng 8080.

## Kiểm thử

```powershell
mvn verify
```

5 tests kiểm tra domain, kiến trúc module, REST và quyền đọc/ghi. Local dùng H2 PostgreSQL compatibility; GitLab CI dùng PostgreSQL thật với TEST_DB_URL/TEST_DB_USERNAME/TEST_DB_PASSWORD. CI container publish là manual và cần runner/registry hoạt động.

## Production

Copy `.env.example` thành `.env`, cấu hình OIDC/JWT và password DB, rồi cấu hình public OIDC settings trong `../frontend/deploy/config.js`. Từ thư mục `backend`:

```powershell
docker compose config
docker compose up --build -d
```

Compose build backend tại `.` và frontend tại `../frontend`; DB/backend không publish ra host, chỉ web bind localhost:8088. Dùng HTTPS ingress thật. Production API mặc định yêu cầu JWT, issuer/audience đúng; API ghi cần scope `projects.write`.

Chi tiết: [kiến trúc](docs/architecture.md), [API](docs/api.md), [production](docs/production.md), [xác minh](docs/verification.md).

Phát triển qua branch `feat/...` và Merge Request về `main`. Không commit `.env`, token, private key hoặc `target/`.
