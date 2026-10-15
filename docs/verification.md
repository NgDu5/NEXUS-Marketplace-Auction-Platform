# Kiểm tra scaffold

BE: mvn -B verify chạy Spring Modulith boundary test và smoke test schema/health/API deny. Mặc định smoke test dùng H2 chỉ để kiểm tra bootstrap; GitLab CI đặt TEST_DB_URL/USERNAME/PASSWORD để chạy chính smoke test đó trên PostgreSQL 18. Chưa có kiểm thử nghiệp vụ, VNPAY, cạnh tranh tồn/tiền hoặc nghiệm thu SRS.

FE: npm ci, npm run lint, npm run typecheck, npm test, npm run build. Chưa có test nghiệp vụ; npm test dùng --passWithNoTests và sẽ chạy Vitest khi bổ sung test. Không coi thông báo không có test là nghiệm thu tính năng.

Pipeline chỉ verify branch và Merge Request, không publish hoặc deploy. Kết quả GitLab phụ thuộc runner sẵn có; xem pipeline của commit tương ứng.

Kiểm tra local ngày 15/10/2026: BE `mvn -B verify` thành công, 2 tests pass (H2 bootstrap và module boundary); FE lint, typecheck và build thành công, Vitest chưa có test. Compose dev đã qua `docker compose config --quiet`; chưa chạy PostgreSQL local vì Docker Engine chưa hoạt động trên máy kiểm tra. Chưa có kết quả pipeline PostgreSQL trên GitLab tại thời điểm ghi nhận.
