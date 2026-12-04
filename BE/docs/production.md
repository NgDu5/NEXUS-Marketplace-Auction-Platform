# Triển khai và vận hành

Repo cung cấp cấu hình để chạy cục bộ và bằng Docker ([local-setup.md](local-setup.md), [docker.md](docker.md)). CI trong `.gitlab-ci.yml` chỉ chạy khi nhóm đặt biến CI/CD `NEXUS_CI_ENABLED=true`; job chỉ build và kiểm thử, không triển khai.

Trước khi đưa lên môi trường thật cần thiết kế riêng và kiểm chứng:

- nhà cung cấp thanh toán, vận chuyển và chi trả thật thay cho simulator;
- TLS, bảo vệ CSRF nếu chuyển sang cookie, giới hạn tần suất (rate limiting);
- quản lý bí mật (khóa ký, mật khẩu cơ sở dữ liệu, khóa VNPAY) ngoài repo;
- sao lưu cơ sở dữ liệu và quy trình nâng cấp migration;
- chạy với `SPRING_PROFILES_ACTIVE=prod` (Swagger, simulator và sự kiện đấu giá demo tắt, hạn thanh toán 24 giờ) và rà soát dữ liệu mẫu do migration `V2__demo_fixtures.sql` tạo, vì migration chạy trên mọi môi trường.

Các giới hạn hiện tại: [known-limitations.md](known-limitations.md).
