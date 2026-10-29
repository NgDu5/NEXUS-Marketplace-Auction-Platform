# API

- **Swagger UI**: `http://127.0.0.1:18080/swagger-ui.html` (chỉ khi `NEXUS_DOCS_ENABLED=true`, mặc định bật ở chạy demo/local; **tắt** ở profile `dev` và `prod`). Mô tả API, không chứa dữ liệu hay bí mật. Bấm *Authorize*, dán token từ `POST /api/v1/auth/login` (không gõ tiền tố `Bearer `).
- **OpenAPI JSON**: `/v3/api-docs`; bản chụp: [api/openapi.json](api/openapi.json); danh sách endpoint theo nhóm: [api-endpoints.md](api-endpoints.md) (sinh bằng `BE/scripts/gen-api-docs.mjs`).
- Test `OpenApiTest` so khớp **mọi route `/api/v1` đang chạy** với tài liệu và kiểm: Bearer, `Idempotency-Key`, lỗi `Problem`, ví/nạp/đổi vai trò/picker đấu giá, không lộ bí mật.

## Quy ước

| Chủ đề | Quy ước |
|---|---|
| Xác thực | token phiên đục (opaque) trong `Authorization: Bearer …`; đổi vai trò/khoá tài khoản thu hồi phiên |
| Quyền | một tài khoản một vai trò; mỗi request BE kiểm `user_has_permission`; 401 chưa đăng nhập, 403 thiếu quyền |
| Tiền | số nguyên VND; JSON là **chuỗi** (`"200000"`); không dùng số thực |
| Idempotency | lệnh tạo/tiêu tiền nhận `Idempotency-Key`; cùng key + cùng nội dung → trả kết quả đầu; khác nội dung → `409 IDEMPOTENCY_CONFLICT` |
| Lỗi | `application/problem+json`: `status`, `code`, `detail`, `requestId` |

## Endpoint chính của đăng ký, ví và sản phẩm

| Method | Path | Ghi chú |
|---|---|---|
| POST | `/auth/register` | `accountType` = `BUYER` (mặc định) hoặc `SELLER` (kèm `application`); từ chối `role/roles/status` |
| PUT | `/users/{id}/role` | `{role}`; thay cho `PUT /users/{id}/roles`; không đổi vai trò mình, không gán SELLER; thu hồi phiên |
| GET | `/me` | `role`, `seller_approved`, `permissions` (không còn `roles`) |
| POST | `/seller/products` | **bắt buộc** `Idempotency-Key`; không nhận `sku`; `initialQuantity` (mặc định 0); trả SKU 9 chữ số |
| GET | `/seller/products`, `/seller/inventory` | thêm `ever_stocked` (“Chưa nhập tồn” ≠ “Hết hàng”) |
| GET | `/seller/auction-candidates` | picker: `eligible` + `reasons[{code,message,next_step}]` (cùng luật với tạo phiên) |
| GET | `/wallet`, `/wallet/ledger`, `/wallet/topups`, `/wallet/topups/{id}` | ví Buyer; `provider_mode` = `SANDBOX` \| `SIMULATED` (thay cho `topup_provider`); lần nạp có `expires_at`, `resumable` (SANDBOX) và không bao giờ mang `payment_url` trong danh sách |
| POST | `/payments/{id}/resume` | tiếp tục lần thanh toán VNPAY SANDBOX còn `PENDING` của đơn mình theo id: cùng tham chiếu/hạn gốc, trả `payment_url` mới ký; `409 PAYMENT_WINDOW_CLOSED / PAYMENT_UNDER_RECONCILIATION / PAYMENT_FINAL` |
| POST | `/operations/refunds/{id}/query` | Admin: hỏi VNPAY (`querydr`) về khoản hoàn `PROCESSING/UNKNOWN`; chỉ chốt khi trả lời đúng loại, số tiền và mã giao dịch hoàn của chính khoản này |
| POST | `/wallet/topups/{id}/resume` | tiếp tục lần nạp SANDBOX còn hạn: cùng tham chiếu/hạn, trả `payment_url`; `409 TOPUP_EXPIRED / TOPUP_FINAL / TOPUP_UNDER_RECONCILIATION / TOPUP_NOT_RESUMABLE` |
| POST | `/wallet/topups` | `Idempotency-Key`, `{amount}`; không cộng tiền, chỉ tạo lần nạp |
| POST | `/orders/{id}/payments` | `Idempotency-Key`, `{method: WALLET\|VNPAY}`; thiếu số dư → `409 INSUFFICIENT_WALLET_BALANCE`; **cùng khoá khác phương thức → `409 IDEMPOTENCY_CONFLICT`**; còn lần thanh toán đang mở → `409 PAYMENT_UNKNOWN` |
| POST | `/demo/wallet-topups/{id}/events` | chỉ chế độ simulator, quyền `PAYMENT.REVIEW`; sự kiện `UNKNOWN` đến sau trạng thái cuối trả trạng thái cuối + `REPLAY_OR_TERMINAL` |
| GET | `/integrations/payment/VNPAY/ipn`, `/return` | định tuyến theo tiền tố `NXW` (nạp ví) / `NXP` (thanh toán đơn); `return` có thêm `flow`, `topup_id` |
