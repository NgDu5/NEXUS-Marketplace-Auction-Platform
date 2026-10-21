# Thái: giao diện quản trị tài khoản một vai trò

Hoàn thiện route `#/admin/users` trên shell tài khoản hiện có sau TV1–TV5. Không chép cả giao diện demo hoặc nghiệp vụ commerce lên `main`.

- Dữ liệu thật qua `GET /api/v1/users`: tìm kiếm tên/email, phân trang 25 dòng, trạng thái và một nhãn vai trò.
- Danh sách vai trò đang hoạt động lấy qua `GET /api/v1/roles/assignable`. Một ô chọn, chỉ BUYER/SUPPORT/ADMIN; không cấp SELLER tại đây.
- ADMIN có `USER.ASSIGN_ROLE` được đổi vai trò người khác. Dòng chính mình chỉ hiển thị hướng dẫn, không có điều khiển đổi.
- Xác nhận tác động thu hồi phiên trước khi gửi `PUT /api/v1/users/{id}/role`; chỉ thông báo thành công sau API thành công. Có loading, trạng thái rỗng, lỗi API và giữ vai trò hiện tại khi BE từ chối.
- SUPPORT có `USER.LIST` được xem theo ma trận hiện tại nhưng không tải role choices hoặc hiện điều khiển đổi.
- Không có selector “Tư cách”. Quyền vẫn được kiểm tại BE; API 401 dùng cơ chế SessionProvider hiện có để xóa phiên FE.

## Kiểm chứng local

Windows: `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` PASS. 22 test FE PASS, gồm 6 test mới cho admin UI và route: một role/không tự đổi/không cấp Seller; xác nhận + payload một role + reload; Support chỉ xem; xử lý 409; tìm kiếm; nhận 401 thì thoát phiên.

Test component dùng API mock. Test BE liên kết thật HTTP → PostgreSQL được ghi ở tài liệu cùng tên bên BE (29 PASS). Chưa chạy browser E2E của hai checkout mới hoặc UAT nhóm; không gộp bằng chứng với bộ E2E của demo cũ.

Ghép cùng MR BE của nhánh `feat/thai-account-administration-20261021`. Xem API và checklist UAT trong `BE/docs/team-integration/THAI.md`. GitLab pipeline chưa được coi là PASS chỉ vì kiểm tra local đạt. Không auto-merge, deploy hoặc đổi cấu hình CI.
