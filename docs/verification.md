# Kiểm tra

BE: mvn -B verify chạy Spring Modulith boundary test và smoke test schema/health/API deny. Mặc định smoke test dùng H2 chỉ để kiểm tra bootstrap; GitLab CI đặt TEST_DB_URL/USERNAME/PASSWORD để chạy chính smoke test đó trên PostgreSQL 18. Chưa có kiểm thử nghiệp vụ, VNPAY, cạnh tranh tồn/tiền hoặc nghiệm thu SRS.

FE: npm ci, npm run lint, npm run typecheck, npm test, npm run build. npm test chạy Vitest (trang Identity, route, model, session/query-cache, transport); chưa có E2E trên trình duyệt. Test tự động không thay cho nghiệm thu tính năng.

Pipeline chỉ verify branch và Merge Request, không publish hoặc deploy. Kết quả GitLab phụ thuộc runner sẵn có; xem pipeline của commit tương ứng.

Kiểm tra local ngày 15/10/2026: FE lint, typecheck và production build thành công; Vitest chưa có test. BE `mvn -B verify` thành công với 2 tests. Chưa có kết quả GitLab CI tại thời điểm ghi nhận.
