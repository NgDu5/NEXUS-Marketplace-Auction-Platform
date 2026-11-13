# Tài khoản & vai trò (một tài khoản = đúng một vai trò)

## Mô hình dữ liệu

- `users.role_id uuid NOT NULL REFERENCES roles(id)` — **không UNIQUE** (nhiều tài khoản cùng một vai trò). Bảng `user_roles` (nhiều–nhiều) đã **bị xoá** ở V17.
- `roles`, `permissions`, `role_permissions` vẫn là **dữ liệu** (không hard-code theo tên vai trò trong controller). Bốn vai trò chuẩn: `BUYER`, `SELLER`, `SUPPORT`, `ADMIN`.
- Quyền được kiểm tra **ở BE mỗi request** qua hàm SQL `user_has_permission(user, permission)` (đi từ `users.role_id`). Quyền `seller_gated` của SELLER chỉ có hiệu lực khi `users.seller_approved_at` có giá trị (nhân viên đã duyệt hồ sơ). FE chỉ ẩn/hiện menu theo `/me.permissions`; ẩn nút không phải là kiểm soát.
- Đổi vai trò (`PUT /api/v1/users/{id}/role`) **thu hồi mọi phiên** của tài khoản đó → quyền mới có hiệu lực ngay từ lần đăng nhập sau; không ai tự đổi vai trò của chính mình; không thể “gán” SELLER (chỉ có qua đăng ký bán hàng + duyệt); cơ chế chống admin cuối cùng (`guard_last_admin`) và chống tự duyệt/xung đột lợi ích được giữ.

## Đăng ký

| Luồng | Kết quả |
|---|---|
| `#/register` (công khai) | tạo **BUYER**; chỉ `accountType` ∈ {BUYER, SELLER} được chấp nhận, từ chối mọi khoá `role/roles/status` |
| `#/register?type=seller` | tạo **một tài khoản SELLER** kèm hồ sơ đăng ký; `seller_approved=false` |
| Duyệt hồ sơ (SUPPORT/ADMIN) | đặt `seller_approved_at`; **không** thêm vai trò BUYER; từ chối giữ nguyên tài khoản để sửa hồ sơ |

Tài khoản chỉ được tạo **sau khi nhập đúng mã 6 số gửi tới email** (và đăng nhập cũng qua bước mã, trừ tài khoản mẫu); người dùng cũng có thể "Tiếp tục với Google", khi đó chỉ tạo/mở tài khoản **BUYER**. Chi tiết và cấu hình: [auth-otp-google.md](auth-otp-google.md).

SELLER chưa duyệt chỉ có: `PROFILE.*`, `SELLER_APPLICATION.SUBMIT`; đăng nhập xong được chuyển tới trang hồ sơ bán hàng. SELLER/SUPPORT/ADMIN **không** mua, đấu giá hay dùng ví (`CART.*`, `CHECKOUT.*`, `AUCTION.BID`, `WALLET.*` chỉ thuộc BUYER). Mọi vai trò xem được catalog/đấu giá công khai.

## Tài khoản fixture & ánh xạ nâng cấp

Xem [database/account-role-mapping.md](database/account-role-mapping.md) (xuất từ DB đang chạy, không có mật khẩu/hash). Bản nền có `seller-a/b` = BUYER+SELLER; V17 ánh xạ **tường minh theo email** (admin→ADMIN, support→SUPPORT, seller-a/b→SELLER, buyer-a/b→BUYER). Tài khoản **khác** có 0 hoặc nhiều vai trò **không bị chọn thay**: V17 dừng và liệt kê id. Bằng chứng bất biến nằm ở bảng `account_role_migration` (vai trò trước/sau + quy tắc). UUID lịch sử không đổi.

Trước khi nâng cấp một DB thật: chạy `BE/scripts/pre-v17-role-check.sql`, tự quyết định từng tài khoản đa vai trò, rồi migrate. Chạy thử đường nâng cấp bằng `scripts/upgrade-check.ps1`.

## Ma trận quyền

[database/permission-matrix.md](database/permission-matrix.md) (sinh từ `role_permissions`; `S` = chỉ khi SELLER đã được duyệt).

## Giao diện

Một form đăng nhập; không còn dropdown “Tư cách”. Mỗi vai trò có một bộ menu cố định: BUYER (giỏ, đơn, ví, địa chỉ…), SELLER (sản phẩm, kho, đơn bán, đấu giá…), SUPPORT (hàng đợi vận hành, khiếu nại, kiểm duyệt), ADMIN (quản trị + các nhóm vận hành mà vai trò này có quyền). Trang quản trị người dùng: một ô chọn vai trò (không gồm SELLER), cảnh báo đổi vai trò sẽ đăng xuất tài khoản đó.
