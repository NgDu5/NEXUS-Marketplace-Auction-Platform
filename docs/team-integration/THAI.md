# Thái: quản trị tài khoản một vai trò

Phạm vi: nối phần quản trị còn thiếu sau TV1–TV5 vào `main`. Mỗi tài khoản vẫn có một `identity.users.role_id`; không thêm bảng, không sửa migration đã merge.

## API

| Method / đường dẫn dưới `/api/v1` | Quyền | Hành vi |
| --- | --- | --- |
| `GET /users?q=&page=0&size=25` | `USER.LIST` | Tìm tên/email theo chuỗi literal, phân trang; `page` 0–100000, `size` 1–100, `q` tối đa 200 ký tự. Trả mảng `UserRow`, mỗi dòng một `role`. Không trả password/hash/session. |
| `GET /roles/assignable` | `USER.ASSIGN_ROLE` | Đọc từ dữ liệu roles đang hoạt động; chỉ BUYER, SUPPORT, ADMIN. |
| `PUT /users/{id}/role` | `USER.ASSIGN_ROLE` | Body `{ "role": "SUPPORT" }`. Không cấp SELLER trực tiếp; không đổi vai trò chính mình. |

Thay đổi vai trò, thu hồi tất cả session của đối tượng và audit `USER.ASSIGN_ROLE` thuộc cùng transaction. Gửi lại đúng vai trò hiện tại là no-op: không ghi audit trùng và không thu hồi phiên mới. Request cũ của người vừa bị đổi quyền bị từ chối ở lần gọi tiếp theo. Không có cơ chế đẩy logout tức thời qua WebSocket.

Thao tác quản trị được tuần tự hóa bằng advisory transaction lock; actor/target được khóa theo UUID để tránh hai admin giữ khóa chéo nhau. Sau khi lấy khóa, BE kiểm lại session và permission. Không cho hạ quyền quản trị viên hoạt động cuối cùng có đủ quyền quản lý RBAC; trigger `guard_last_admin` hiện có vẫn được giữ.

Các lỗi nghiệp vụ chính: `401` chưa đăng nhập/phiên bị thu hồi, `403` thiếu quyền, `404` không có tài khoản đích, `422` vai trò/bộ lọc sai, `409 SELF_ROLE_CHANGE_FORBIDDEN`, `409 LAST_ADMIN_REQUIRED`.

## Sửa tích hợp TV5, tách commit riêng

`main` BE tại `6e172bf` chưa compile: hai lời gọi audit truyền event key dạng String vào tham số UUID. Đổi sang UUID chủ hồ sơ và lưu ID application trong detail. Test TV5 được chuyển sang `IdentityTestSupport.User` và schema `identity.*` hiện tại. Không đổi chức năng duyệt của TV5 hay tác giả các commit trước.

## Kiểm chứng

- Windows, Java 25 (release target 21), Maven 3.9.16, PostgreSQL 18.
- Toàn bộ `mvn -o -B verify`: 29 test PASS; bao gồm HTTP thật tới API và PostgreSQL test riêng, test seller review đã sửa, boundary last admin, và hai admin đổi quyền đồng thời.
- Test API mới kiểm tìm kiếm/phân trang, một vai trò, không lộ password/hash, đọc theo quyền, cấm tự đổi/cấp SELLER, thu hồi hai session, replay không thu hồi phiên mới và audit một lần.
- Log local: `../test-runtime/be-verify-final.log` tính từ thư mục checkout BE; log không được commit.
- GitLab CI và UAT nhóm là bước riêng; kết quả local không thay cho pipeline hoặc nghiệm thu thiết kế.

## Tự nghiệm thu sau khi ghép FE/BE

1. ADMIN đăng nhập, mở `#/admin/users`: một nhãn vai trò mỗi dòng; dòng của mình không có ô đổi.
2. Đăng nhập BUYER đích ở hai cửa sổ độc lập. ADMIN đổi BUYER đó thành SUPPORT và xác nhận.
3. Cả hai phiên cũ bị 401 ở request kế tiếp. Đăng nhập lại thấy đúng SUPPORT và menu theo permission mới.
4. SUPPORT được xem danh sách theo quyền hiện có nhưng không có điều khiển đổi role; gọi PUT trực tiếp trả 403.
5. Không có SELLER trong danh sách lựa chọn. Luồng đăng ký/duyệt Seller của TV4–TV5 giữ nguyên.

Không đưa ví, thanh toán, commerce, 12 Jira task mở rộng hay bản demo đầy đủ vào nhánh này. Không thay đổi CI, quyền GitLab, dữ liệu demo hoặc migration cũ. MR nhắm `main`, không auto-merge.
