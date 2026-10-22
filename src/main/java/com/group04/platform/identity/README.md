# Identity và Reputation

Tài khoản một vai trò, phiên đăng nhập, quyền (RBAC), hồ sơ Seller và quản trị tài khoản.

Schema sở hữu: `identity`. Tham chiếu SRS v2 mục 4.

```text
identity/
  UserSessions.java            contract công khai: thu hồi / kiểm tra phiên (module khác chỉ dùng cái này)
  internal/
    controller/   AuthController, SellerApplicationController, AdminAccountController (chỉ HTTP)
    service/      AccountService, SellerApplicationService, AdminAccountService, AuthThrottle,
                  UserSessionService (impl UserSessions), DemoAccounts (profile identity-demo)
    repository/   UserRepository, AuthSessionRepository, AuthThrottleRepository,
                  SellerApplicationRepository, AdminAccountRepository, AccountAuditRepository (SQL)
    dto/          request/response và validation (AuthResponses, RegisterRequest, ...)
```

- Controller chỉ định tuyến/bind; service giữ use case, quyền (`Access.require/writing`), transaction và audit; repository giữ SQL và row mapping, không quyết định quyền.
- Ghi dữ liệu: gọi `Access.writing(...)` đầu tiên trong transaction (khóa user, kiểm lại phiên, kiểm quyền) — giữ nguyên thứ tự khóa.
- `POST /auth/register` nhận `Map` thô có chủ đích để từ chối `role`/`status` do client tự gửi; không đổi thành DTO bind âm thầm bỏ qua trường cấm.
- Chỉ ghi schema của mình; module khác dùng `UserSessions`, không import `identity.internal`.
- Test: `src/test/java/.../identity` (HTTP + PostgreSQL) và `ArchitectureTest` (tên layer, controller→repository/JDBC, service→JDBC).
