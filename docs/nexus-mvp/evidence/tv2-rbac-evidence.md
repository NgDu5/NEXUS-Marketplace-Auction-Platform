# Bằng chứng kiểm thử & Migration TV2 (DB và RBAC: Một tài khoản có đúng một role)

> **Mã nhiệm vụ**: TV2
> **Người thực hiện**: Phương (Phuong Bui)
> **Nhánh**: `feat/phuong-db-rbac-single-role`
> **Mục tiêu**:
> 1. Migration bảng tài khoản và role (một tài khoản có đúng một vai trò, không có bảng nối `user_roles`).
> 2. Permissions, role_permissions và dữ liệu quyền ban đầu (data-driven RBAC, session thu hồi được, lịch sử audit tối thiểu).
> 3. Cơ chế kiểm tra quyền, giới hạn Seller chưa duyệt (`seller_gated`, `seller_approved_at`).
> 4. Kiểm thử ràng buộc role FK, quyền và cơ chế bảo vệ admin cuối cùng (`guard_last_admin` concurrency test).

---

## 1. Bằng chứng Flyway Migration (PostgreSQL 18.4)

```
2026-10-20T23:16:51.918+07:00  INFO org.flywaydb.core.FlywayExecutor : Database: jdbc:postgresql://127.0.0.1:55432/nexus_private_test (PostgreSQL 18.4)
2026-10-20T23:16:52.013+07:00  INFO o.f.core.internal.database.base.Schema : Creating schema "platform" ...
2026-10-20T23:16:52.032+07:00  INFO o.f.c.i.s.JdbcTableSchemaHistory : Creating Schema History table "platform"."flyway_schema_history" ...
2026-10-20T23:16:52.141+07:00  INFO o.f.core.internal.command.DbMigrate : Current version of schema "platform": null
2026-10-20T23:16:52.151+07:00  INFO o.f.core.internal.command.DbMigrate : Migrating schema "platform" to version "1 - nexus module schemas"
2026-10-20T23:16:52.175+07:00  INFO o.f.core.internal.command.DbMigrate : Migrating schema "platform" to version "20261020150000 - identity account users and roles"
2026-10-20T23:18:59.011+07:00  INFO o.f.core.internal.command.DbMigrate : Migrating schema "platform" to version "20261020160000 - identity permissions sessions and audit"
2026-10-20T23:18:59.268+07:00  INFO o.f.core.internal.command.DbMigrate : Successfully applied 1 migration to schema "platform", now at version v20261020160000 (execution time 00:00.221s)
```

### Kiểm tra Schema & Bảng trong PostgreSQL:
- `identity.roles`: Có 4 vai trò chuẩn (`BUYER`, `SELLER`, `SUPPORT`, `ADMIN`).
- `identity.users`: Có trường `role_id UUID NOT NULL REFERENCES identity.roles (id) ON DELETE RESTRICT`. Nhiều tài khoản cùng giữ 1 role (`role_id` không unique). Index `lower(email)` đảm bảo email duy nhất không phân biệt hoa thường.
- `identity.permissions`: Chứa 52 quyền chuẩn với cờ `seller_gated`.
- `identity.role_permissions`: Ánh xạ quyền theo từng vai trò.
- `identity.auth_sessions`: Quản lý phiên và hỗ trợ thu hồi tức thì (`revoked_at`).
- `identity.account_audit_logs`: Nhật ký kiểm toán tối thiểu cho các thao tác tài khoản.

---

## 2. Bằng chứng kiểm thử Unit & Concurrency (`mvn test`)

```
[INFO] -------------------------------------------------------
[INFO]  T E S T S
[INFO] -------------------------------------------------------
[INFO] Running com.group04.platform.ArchitectureTest
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 7.732 s -- in com.group04.platform.ArchitectureTest
[INFO] Running com.group04.platform.identity.AccessAndRbacSecurityTest
[INFO] Tests run: 6, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 10.83 s -- in com.group04.platform.identity.AccessAndRbacSecurityTest
[INFO] Running com.group04.platform.ScaffoldSmokeTest
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 3.221 s -- in com.group04.platform.ScaffoldSmokeTest
[INFO] 
[INFO] Results:
[INFO] 
[INFO] Tests run: 8, Failures: 0, Errors: 0, Skipped: 0
[INFO] 
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
```

### Các kịch bản kiểm thử trong `AccessAndRbacSecurityTest`:
1. `roleFkConstraintAndMultiUserPerRole`:
   - Xác minh nhiều user cùng mang vai trò `BUYER` -> Thành công.
   - Chặn insert với `role_id` không tồn tại -> Lỗi `DataIntegrityViolationException`.
   - Chặn xoá role đang được gán cho user (`ON DELETE RESTRICT`) -> Lỗi `DataIntegrityViolationException`.
2. `caseInsensitiveUniqueEmail`:
   - Insert `user@nexus.local`, sau đó insert `USER@NEXUS.LOCAL` -> Bị chặn bởi unique index `lower(email)`.
3. `permissionsAndSellerGating`:
   - `BUYER`: Có quyền `CART.MANAGE`, `AUCTION.BID`; không có `PRODUCT.CREATE`.
   - `Pending Seller` (`seller_approved_at == null`): Được nộp đơn `SELLER_APPLICATION.SUBMIT`, nhưng bị chặn toàn bộ các quyền bán hàng `PRODUCT.CREATE`, `AUCTION.CREATE`, `ORDER.PREPARE`.
   - `Approved Seller` (`seller_approved_at != null`): Mở khoá toàn bộ quyền bán hàng; không được phép mua hàng/đấu giá (`AUCTION.BID = false`, `CART.MANAGE = false`).
4. `revokeAllSessionsPrimitive`:
   - Tạo các phiên hoạt động -> `isSessionActive` trả về `true`.
   - Gọi `userSessions.revokeAllSessions(userId)` -> Toàn bộ phiên bị thu hồi (`revoked_at IS NOT NULL`), `isSessionActive` trả về `false`.
5. `lastActiveAdminSafetyPrimitive`:
   - Cố gắng vô hiệu hoá hoặc đổi vai trò của admin hoạt động duy nhất -> Trigger `guard_last_admin` kích hoạt và huỷ bỏ giao dịch với thông báo `"Must retain an active administrator with RBAC management rights"`.
6. `lastAdminConcurrencySafety`:
   - Chạy 2 luồng song song cùng lúc cố gắng hạ quyền 2 admin khi chỉ còn đúng 2 admin -> Nhờ khoá `FOR UPDATE` trên `roles`, các giao dịch được tuần tự hoá: chính xác 1 luồng thành công và 1 luồng thất bại. Số lượng admin hoạt động luôn >= 1.
