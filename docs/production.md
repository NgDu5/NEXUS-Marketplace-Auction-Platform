# Bố trí sau khi tách repository

Clone backend và frontend cạnh nhau như README. `compose.yml` nằm ở repository backend: backend build context `.`, web build context `../frontend`, public config mount từ `../frontend/deploy/config.js`. Cấu hình `.env` ở backend. Frontend repository sở hữu Nginx và public OIDC config. Chạy lệnh Docker Compose trong thư mục backend.

# Triển khai production

Đây là nền tảng scaffold có kiểm thử, không phải chứng nhận sẵn sàng production cho mọi nghiệp vụ.

1. Thiết lập OIDC provider; public SPA client `group04-web`, Authorization Code + PKCE S256, redirect URI `https://<domain>/auth/callback`, logout URI `https://<domain>`. Cho phép CORS từ chính domain này ở identity provider. Access token phải có audience `group04-api` và scope `projects.write` cho người được quyền ghi.
2. Copy `.env.example` thành `.env`; thay password, issuer, audience, domain. Chỉnh `../frontend/deploy/config.js` từ repository backend tương ứng. File này chỉ chứa public config. Không commit `.env`.
3. Chạy `docker compose config` rồi `docker compose up --build -d`. Chỉ web bind loopback 8088; DB/backend/management không publish ra host.
4. Dùng reverse proxy/ingress trên host để terminate TLS vào localhost:8088; cấu hình DNS, HTTPS, HSTS, CSP (bao gồm identity provider), rate limiting, giới hạn request và timeout theo hệ thống thực tế. Không dùng dev profile.
5. Dùng secret manager hoặc secret injection phù hợp môi trường triển khai; biến môi trường trong Compose là giao diện cấu hình mẫu. Hạn chế quyền đọc Docker trên host.
6. Dùng PostgreSQL managed/backup định kỳ; kiểm thử restore; tách tài khoản migration và runtime trước khi triển khai môi trường có yêu cầu least privilege. Scaffold hiện dùng cùng một tài khoản DB để thuận tiện khởi động.
7. Image nền hiện pin major/minor tag; khi release hãy khóa digest đã kiểm tra, quét CVE/SBOM và ký image. CI container-package là manual, cần runner hỗ trợ Docker-in-Docker TLS và registry đã bật. Chưa tự deploy.
8. Định nghĩa SLO, log retention, alert, tải kỳ vọng, resource limits và smoke test môi trường thật. Log JSON có requestId; không log bearer token. Chưa có load test, backup automation hay dashboard vận hành.

Nginx có CSP mặc định không cho inline script, object hoặc iframe embedding. `connect-src` hiện cho HTTPS để hỗ trợ issuer cấu hình được; thu hẹp về đúng origin của identity provider trước khi release. Chưa có tự cấu hình TLS vì cần domain và chứng chỉ thực tế.

## Health và cập nhật

- Liveness: backend internal `:8081/actuator/health/liveness`.
- Readiness: backend internal `:8081/actuator/health/readiness` bao gồm DB.
- Web: `/healthz`.
- Flyway chạy trước Hibernate validate. Migration đã release không sửa lại; thêm V2, V3…
- Dùng expand/contract cho schema compatibility; backup trước migration có rủi ro. Rollback image không tự rollback schema.
- Tắt app theo graceful shutdown. Container chạy non-root, drop Linux capabilities.

## Nguồn thiết kế

- https://docs.spring.io/spring-boot/system-requirements.html
- https://docs.spring.io/spring-modulith/reference/fundamentals.html
- https://react.dev/versions
