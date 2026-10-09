# Kết quả xác minh

Ngày kiểm tra: 09/10/2026. Môi trường: Windows, JDK 21.0.11, Node 24.15.0, npm 11.12.1.

| Kiểm tra | Kết quả |
|---|---|
| Backend `mvn verify` | Thành công; 5 tests, 0 lỗi, 0 skipped |
| Spring Modulith architecture | Không vòng phụ thuộc hoặc truy cập internal trái phép |
| Domain | Tên trống bị từ chối, tên được normalize, hỗ trợ đổi trạng thái |
| API integration | Create/read/update/report, giới hạn page size, 404 và optimistic conflict 409 |
| Production security filter | 401 khi chưa login; read token được GET; ghi thiếu scope bị 403; write scope được POST |
| Frontend ESLint | Thành công, không warning |
| Frontend Vitest | 2 tests thành công: tạo project, hiển thị lỗi API |
| TypeScript + Vite production build | Thành công |
| npm audit runtime dependencies | 0 vulnerabilities tại thời điểm kiểm tra |
| Production + development Compose config | Cú pháp hợp lệ |

Giới hạn tại thời điểm kiểm tra local: backend integration dùng H2 ở PostgreSQL mode. JWT decoder trong security test được mock để kiểm tra filter và scope; chưa kiểm tra đăng nhập với identity provider thật. GitLab CI đã cấu hình chạy tests trên PostgreSQL; xem trạng thái pipeline trực tiếp trên GitLab sau khi push. Docker Engine trên máy chưa hoạt động nên chưa build/run container hoặc kiểm tra PostgreSQL thật. Chưa load test hoặc deploy. Không coi kết quả này là xác nhận production đã vận hành.
