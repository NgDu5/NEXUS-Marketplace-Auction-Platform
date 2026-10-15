# Hợp đồng API

Chưa có endpoint nghiệp vụ trên main. /api/v1 là prefix dự kiến; mọi request nghiệp vụ hiện bị từ chối bởi SecurityConfiguration. Health/readiness được phục vụ ở cổng quản trị local 8081 qua /actuator/health và /actuator/health/readiness.

Trước khi implement một feature, MR phải thống nhất: mã SRS, method/path, request/response, validation, mã lỗi, role và ownership, pagination, idempotency và các trạng thái được chuyển. Đặt contract versioned trong docs/contracts/ cùng MR, dùng tên <module>-<feature>.md hoặc OpenAPI YAML khi có API thật. Thêm test cả success, invalid input, access denied và trường hợp cạnh tranh quan trọng.

Không copy endpoint từ demo thành contract chính thức khi chưa đối chiếu SRS v2. Không khai báo endpoint rỗng trả 200 để FE tưởng nghiệp vụ đã hoàn tất.
