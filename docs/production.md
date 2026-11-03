# Triển khai

Image production được build từ `Dockerfile` (bản build Vite phục vụ bằng nginx không đặc quyền, cổng 8080, cấu hình ở `deploy/`). CI trong `.gitlab-ci.yml` chỉ chạy khi nhóm đặt biến CI/CD `NEXUS_CI_ENABLED=true`; job cài đặt, kiểm tra kiểu, lint, chạy unit test và build, không triển khai.

Trước khi đưa lên môi trường thật cần thiết kế riêng: TLS, tiêu đề bảo mật theo tên miền thật, giới hạn tần suất ở lớp proxy, và backend ở chế độ production (xem `BE/docs/production.md`).
