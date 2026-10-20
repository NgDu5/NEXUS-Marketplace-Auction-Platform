# Tài khoản & vai trò (Một tài khoản = Đúng một vai trò)

> **TV2 Baseline & Architecture Contract**: DB và RBAC - Một tài khoản có đúng một role.

## 1. Mô hình dữ liệu

- `identity.users.role_id UUID NOT NULL REFERENCES identity.roles(id) ON DELETE RESTRICT`:
  - **Không UNIQUE**: Nhiều tài khoản có thể cùng giữ một vai trò.
  - Bảng phụ `user_roles` (nhiều–nhiều) đã bị loại bỏ; một tài khoản luôn có đúng một vai trò duy nhất.
- Bốn vai trò chuẩn:
  - `BUYER`: Người mua hàng tiêu chuẩn.
  - `SELLER`: Người bán hàng trên sàn (có cổng kiểm duyệt).
  - `SUPPORT`: Nhân viên hỗ trợ vận hành, khiếu nại và CSKH.
  - `ADMIN`: Quản trị viên hệ thống nền tảng.
- Email tài khoản là duy nhất không phân biệt hoa thường qua index biểu thức:
  `CREATE UNIQUE INDEX users_email_lower_uidx ON identity.users (lower(email));`
- Phiên đăng nhập có thể thu hồi (`identity.auth_sessions`):
  Hỗ trợ cơ chế thu hồi tức thì (`revoked_at`) khi đổi vai trò hoặc đăng xuất toàn bộ.

## 2. Cơ chế kiểm tra quyền & Gating Seller

- Quyền được kiểm tra trực tiếp tại Backend qua hàm SQL:
  `identity.user_has_permission(p_user uuid, p_permission text)`
- Đi từ `users.role_id` -> `role_permissions` -> `permissions`.
- **Cổng Seller (`seller_gated`)**:
  - Các quyền người bán liên quan trực tiếp đến tạo/quản lý sản phẩm, kho, đấu giá và vận chuyển chỉ có hiệu lực khi `users.seller_approved_at IS NOT NULL` (đã được nhân viên/quản trị viên duyệt).
  - Seller chưa duyệt chỉ được phép thao tác hồ sơ cá nhân và nộp đơn đăng ký bán hàng (`SELLER_APPLICATION.SUBMIT`).
  - Giao diện người dùng (Frontend) ẩn/hiện menu theo quyền trả về từ `/me`, nhưng Backend luôn kiểm soát và bảo vệ nghiêm ngặt ở mỗi yêu cầu (`Access.writing` / `Access.require`).

## 3. An toàn quản trị & Cơ chế chống mất Admin cuối cùng

- Hàm trigger `identity.guard_last_admin()` bảo vệ trên các bảng `identity.users`, `identity.roles`, `identity.role_permissions`.
- Khi có bất kỳ thao tác UPDATE hoặc DELETE nào trên tài khoản admin, trigger tự động khoá hàng `roles WHERE code = 'ADMIN' FOR UPDATE` để tuần tự hoá (serialise) các giao dịch đồng thời và đảm bảo luôn tồn tại ít nhất một quản trị viên đang hoạt động với đầy đủ quyền quản trị RBAC (`ROLE.UPDATE` và `USER.ASSIGN_ROLE`).

## 4. Giao diện nguyên thủy dùng chung (Shared Primitives)

- `Access`: Primitive kiểm tra quyền và phiên làm việc trong module `platform`.
- `UserSessions`: Primitive công bố cho TV3/Thai quản lý phiên:
  - `revokeAllSessions(UUID userId)`: Thu hồi mọi phiên làm việc của người dùng khi đổi quyền hoặc đổi mật khẩu.
  - `revokeSession(UUID sessionId)`: Thu hồi một phiên cụ thể khi đăng xuất.
  - `isSessionActive(UUID sessionId)`: Kiểm tra tính hợp lệ của phiên.
