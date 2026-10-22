# Kiểm tra

BE: mvn -B verify chạy ArchitectureTest (Spring Modulith verify và quy tắc tên/phụ thuộc layer controller/service/repository/dto), test HTTP Identity trên PostgreSQL và smoke test schema/health/API deny. Test cần PostgreSQL: đặt TEST_DB_URL/TEST_DB_USERNAME/TEST_DB_PASSWORD tới database test riêng (không dùng DB demo hay DB của nhóm); GitLab CI đặt biến này với PostgreSQL 18. Chưa có kiểm thử VNPAY, cạnh tranh tồn/tiền hoặc nghiệm thu SRS.

FE: npm ci, npm run lint, npm run typecheck, npm test, npm run build. Chưa có test nghiệp vụ; npm test dùng --passWithNoTests và sẽ chạy Vitest khi bổ sung test. Không coi thông báo không có test là nghiệm thu tính năng.

Pipeline chỉ verify branch và Merge Request, không publish hoặc deploy. Kết quả GitLab phụ thuộc runner sẵn có; xem pipeline của commit tương ứng.

Kiểm tra local ngày 15/10/2026: BE `mvn -B verify` thành công, 2 tests pass (H2 bootstrap và module boundary); FE lint, typecheck và build thành công, Vitest chưa có test. Compose dev đã qua `docker compose config --quiet`; chưa chạy PostgreSQL local vì Docker Engine chưa hoạt động trên máy kiểm tra. Chưa có kết quả pipeline PostgreSQL trên GitLab tại thời điểm ghi nhận.
