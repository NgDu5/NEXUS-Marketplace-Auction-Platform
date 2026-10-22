# Kiến trúc Nexus

Baseline tổ chức theo SRS-Nexus-v2.0, đặc biệt mục 12. SRS v1 dùng đối chiếu; khi khác nhau, v2 là căn cứ triển khai. Module Identity (tài khoản một vai trò, đăng nhập, RBAC, hồ sơ Seller, quản trị tài khoản) đã chạy thật; các module còn lại mới có ranh giới.

Backend là một Spring Boot modular monolith, một PostgreSQL database nexus với schema identity, catalog, commerce, auction, fulfillment, notification, platform. Không tách microservice, không yêu cầu RabbitMQ/Kafka. Web và worker sau này có thể cùng codebase/release.

## Cấu trúc package backend

Mỗi module có package API công khai ở gốc (chỉ chứa contract module khác cần, ví dụ `identity.UserSessions`) và implementation trong `internal/`:

```text
<module>/
  package-info.java            @ApplicationModule + allowlist phụ thuộc
  <contract công khai>         chỉ khi module khác cần
  internal/
    controller/   *Controller  Định tuyến và bind HTTP, không SQL, không quyết định quyền
    service/      *Service     Use case, quyền, transaction, audit; không JdbcTemplate/SQL
    repository/   *Repository  SQL/JdbcTemplate và row mapping; không quyết định quyền use case
    dto/                       Request/response có kiểu và validation
    model/                     Record nội bộ, chỉ khi cần model thật
    adapter/                   Tích hợp bên ngoài, chỉ khi tồn tại
```

Không tạo package rỗng và không thêm facade/interface/Impl/Base chỉ để có hình. Module `platform` dùng gói theo trách nhiệm: `security` (Access, Actor, SessionFilter), `exception` (Failure, ApiExceptionHandler), `validation` (Required, Messages, RequestValidator, Text), `jdbc` (Sql), `web` (ClientAddress, Payload, RequestIdFilter), `util` (Hashing, Canonical), `config` (SecurityConfiguration, nội bộ). Các gói trừ `config` là `@NamedInterface`; module nghiệp vụ khai `allowedDependencies = {"platform :: *"}`.

`ArchitectureTest` kiểm: Spring Modulith `verify()` (phụ thuộc, vòng gọi, không dùng internal của module khác); mọi lớp trong `internal` nằm đúng `controller|service|repository|dto|model|adapter`; tên `*Controller|*Service|*Repository`; controller không phụ thuộc repository/JDBC; service không phụ thuộc JDBC/`platform.jdbc`; repository không gọi service/controller và không dùng `Access`/`Actor`; DTO không phụ thuộc tầng khác; controller/DTO không dùng `Access`.

Transaction ghi dữ liệu bắt đầu ở service và gọi `Access.writing(permission)` đầu tiên (khóa user, kiểm lại phiên, kiểm quyền) — thứ tự khóa và kiểm tra này không được đổi khi refactor. Request thô có chủ đích (`POST /auth/register` nhận `Map` để từ chối `role`/`status` do client tự gửi) vẫn dùng `Payload`; không đổi thành DTO bind âm thầm bỏ qua trường cấm.

Module khác chỉ gọi contract công khai hoặc event được review. Không import repository/entity internal của module khác. Platform không phụ thuộc module nghiệp vụ.

## Cấu trúc frontend

`src/app` (bootstrap, providers, route), `src/layouts` (layout dùng chung), `src/features/<module>/{pages,components,hooks}` cùng `api.ts`, `queries.ts`, `types.ts`, `model.ts`, `index.ts`, và `src/shared/{api,components,hooks,utils}`. Chi tiết và quy ước trong tài liệu kiến trúc của repository FE.

## Bản đồ đường dẫn cũ → mới (BE)

| Cũ | Mới |
| --- | --- |
| `identity/internal/{AccountService,AdminAccountService,SellerApplicationService,AuthThrottle,DemoAccounts}` | `identity/internal/service/` |
| `identity/internal/application/UserSessionService` | `identity/internal/service/UserSessionService` (SQL chuyển sang `AuthSessionRepository`) |
| `identity/internal/web/*Controller` | `identity/internal/controller/*Controller` |
| `{auction,catalog,commerce,fulfillment,notification,identity}/internal/{application,domain,infrastructure,web}/package-info.java` | Xóa (package rỗng, không có vai trò) |
| `platform/{Access,Actor}`, `platform/internal/AccessRepository`, `platform/auth/{SessionFilter,SessionRepository}` | `platform/security/` (`platform/auth/Access` facade không ai dùng đã xóa) |
| `platform/{Failure}`, `platform/internal/ApiExceptionHandler` | `platform/exception/` |
| `platform/{Messages,Required,RequestValidator,Text}` | `platform/validation/` |
| `platform/Sql` | `platform/jdbc/` |
| `platform/{ClientAddress,Payload}`, `platform/internal/RequestIdFilter` | `platform/web/` |
| `platform/{Hashing,Canonical}` | `platform/util/` |
| `platform/internal/SecurityConfiguration` | `platform/config/` |
| `test/.../identity/internal/AdminAccountServiceTest` | `test/.../identity/internal/service/` |
| `test/.../platform/{RequestValidatorTest}`, `platform/internal/ApiFailureTest` | `test/.../platform/validation/`, `platform/exception/` |

Mới thêm: `identity/internal/dto/RejectApplicationRequest` (thay `Map<String,String>` ở `POST /operations/seller-applications/{id}/reject`; JSON `{ "reason": ... }` giữ nguyên) và `AuthSessionRepository.isActive`.

## Hướng dẫn đóng góp (BE)

1. Thêm endpoint: DTO trong `dto/`, route trong `controller/` (chỉ gọi một service), use case trong `service/` (quyền → validate → ghi), SQL trong `repository/`.
2. Thêm module: tạo package-info, rồi chỉ các package `internal/*` có code; chạy `mvn -B verify`.
3. Lỗi nghiệp vụ ném `Failure` (status + code ổn định); không bắt `Exception` để nuốt lỗi.
4. Không sửa migration đã merge; không đổi HTTP method/path/JSON/status/error code khi chỉ refactor.

## Quy ước nghiệp vụ khi bổ sung code

- API version /api/v1; DTO tách persistence; validate input và trả lỗi tiếng Việt với request ID.
- Tiền số nguyên VND; không float/double; thời điểm lưu UTC, hiển thị Asia/Ho_Chi_Minh.
- Backend kiểm tra quyền, ownership, assignment và xung đột lợi ích; route guard frontend chỉ phục vụ UX.
- Giao dịch tiền/tồn cần idempotency, transaction/locking phù hợp và test cạnh tranh.
- Snapshot đơn/chính sách bất biến. Migrations append-only; không đổi migration đã chạy ở database chung.
- Outbox cùng transaction nghiệp vụ; job bền vững, lease/retry/dedup/DLQ; không giả thành công nếu chỉ ghi event.
- VNPAY Sandbox phải được triển khai và nghiệm thu riêng; carrier, refund/payout demo có nhãn mô phỏng theo SRS.

## Trạng thái hiện tại

Identity đã có: đăng ký Buyer/Seller, đăng nhập bằng bearer session, phiên của tôi, hồ sơ, hồ sơ bán hàng và duyệt/từ chối, danh sách tài khoản, đổi một vai trò (thu hồi phiên, audit), RBAC theo dữ liệu. Mọi endpoint ngoài login/register/health cần phiên còn hiệu lực; mọi đường khác bị deny. Catalog, commerce, auction, fulfillment, notification chưa có nghiệp vụ, bảng riêng hay provider adapter. CI và test xác minh cấu trúc và Identity; không chứng minh hoàn thành SRS hoặc sẵn sàng production.
