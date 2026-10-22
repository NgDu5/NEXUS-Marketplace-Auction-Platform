# Hợp đồng API

Prefix là /api/v1. Main chỉ có endpoint Identity: `POST /auth/register|login|logout`, `GET /auth/sessions`, `POST /auth/sessions/{id}/revoke`, `GET|PATCH /me`, `GET|POST /me/seller-application`, `GET /operations/seller-applications`, `POST /operations/seller-applications/{id}/approve|reject`, `GET /users`, `GET /roles/assignable`, `PUT /users/{id}/role` (xem [contract Identity](contracts/identity-contract.md) và docs/team-integration). Mọi đường khác bị từ chối bởi SecurityConfiguration; login/register/health là công khai, còn lại cần bearer session. Health/readiness được phục vụ ở cổng quản trị local 8081 qua /actuator/health và /actuator/health/readiness.

Trước khi implement một feature, MR phải thống nhất: mã SRS, method/path, request/response, validation, mã lỗi, role và ownership, pagination, idempotency và các trạng thái được chuyển. Đặt contract versioned trong docs/contracts/ cùng MR, dùng tên <module>-<feature>.md hoặc OpenAPI YAML khi có API thật. Thêm test cả success, invalid input, access denied và trường hợp cạnh tranh quan trọng.

Không copy endpoint từ demo thành contract chính thức khi chưa đối chiếu SRS v2. Không khai báo endpoint rỗng trả 200 để FE tưởng nghiệp vụ đã hoàn tất.
