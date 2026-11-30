# Danh sách endpoint (`/api/v1`)

Sinh từ OpenAPI của backend đang chạy (247 thao tác) bằng `scripts/gen-api-docs.mjs`; tài liệu tương tác ở `/swagger-ui.html`, JSON ở `/v3/api-docs` (bản chụp: `../docs/api/openapi.json`).
Một tài khoản có đúng một vai trò; quyền cụ thể do service kiểm tra từ RBAC trong DB ở mọi request. Lỗi trả `application/problem+json` với `code` và `requestId`. Tiền là số nguyên VND dạng chuỗi.

### auction-watch-controller

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| DELETE | `/api/v1/me/auction-watch/{id}` |  |
| GET | `/api/v1/me/auction-watch/{id}` |  |
| GET | `/api/v1/me/auction-watch` |  |
| PUT | `/api/v1/me/auction-watch/{id}` |  |

### Báo cáo bán hàng của người bán

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/seller/reports/sales/export` |  |
| GET | `/api/v1/seller/reports/sales` |  |

### Chuẩn bị, vận đơn mô phỏng và hàng đợi ngoại lệ

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/operations/audit` |  |
| GET | `/api/v1/operations/exceptions` |  |
| GET | `/api/v1/operations/orders/{id}/events` |  |
| GET | `/api/v1/operations/reconciliation` |  |
| GET | `/api/v1/orders/{id}/shipment` |  |
| POST | `/api/v1/demo/shipments/{id}/events` | có |
| POST | `/api/v1/integrations/carrier/GHN/webhook` |  |
| POST | `/api/v1/integrations/carrier/{carrier}/events` |  |
| POST | `/api/v1/operations/orders/{id}/shipment` | có |
| POST | `/api/v1/operations/shipments/{id}/reconcile` | có |
| POST | `/api/v1/seller/orders/{id}/prepare` |  |
| POST | `/api/v1/seller/orders/{id}/shipment` | có |

### Chương trình người bán: cấp tin cậy, gói VIP/Pro, xác minh

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/operations/sellers/{id}/program` |  |
| GET | `/api/v1/operations/sellers` |  |
| GET | `/api/v1/seller/program` |  |
| POST | `/api/v1/operations/sellers/{id}/verification` |  |
| POST | `/api/v1/seller/program/description-draft` |  |
| POST | `/api/v1/seller/program/packages/vnpay` | có |
| POST | `/api/v1/seller/program/packages` | có |

### Danh mục và sản phẩm

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| DELETE | `/api/v1/shop-follows/{seller}` |  |
| GET | `/api/v1/admin/categories` |  |
| GET | `/api/v1/categories` |  |
| GET | `/api/v1/operations/moderation/products` |  |
| GET | `/api/v1/products/count` |  |
| GET | `/api/v1/products/recently-viewed` |  |
| GET | `/api/v1/products/{id}` |  |
| GET | `/api/v1/products` |  |
| GET | `/api/v1/seller/products` |  |
| GET | `/api/v1/shop-follows` |  |
| GET | `/api/v1/shops/{id}` |  |
| PATCH | `/api/v1/admin/categories/{id}` |  |
| PATCH | `/api/v1/seller/products/{id}` |  |
| POST | `/api/v1/admin/categories` |  |
| POST | `/api/v1/operations/moderation/products/{id}/approve` |  |
| POST | `/api/v1/operations/moderation/products/{id}/reject` |  |
| POST | `/api/v1/seller/products/{id}/submit` |  |
| POST | `/api/v1/seller/products` | có |
| PUT | `/api/v1/shop-follows/{seller}` |  |

### dossier-controller

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/dossier-evidence/{productId}/{mediaId}` |  |
| GET | `/api/v1/operations/moderation/dossier-appraisals` |  |
| GET | `/api/v1/operations/moderation/products/{id}/dossier` |  |
| GET | `/api/v1/products/{id}/dossier` |  |
| GET | `/api/v1/seller/products/{id}/dossier/appraisals` |  |
| GET | `/api/v1/seller/products/{id}/dossier` |  |
| POST | `/api/v1/operations/moderation/dossier-appraisals/{id}/claim` |  |
| POST | `/api/v1/operations/moderation/dossier-appraisals/{id}/complete` |  |
| POST | `/api/v1/operations/moderation/products/{id}/dossier/check` |  |
| POST | `/api/v1/seller/products/{id}/dossier/appraisals` |  |
| POST | `/api/v1/seller/products/{id}/dossier/evidence` |  |
| PUT | `/api/v1/seller/products/{id}/dossier` |  |

### Đánh giá đơn hàng

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/operations/review-moderation` |  |
| GET | `/api/v1/orders/{id}/reviews` |  |
| GET | `/api/v1/products/{id}/reviews` |  |
| GET | `/api/v1/shops/{id}/reviews` |  |
| PATCH | `/api/v1/orders/{id}/reviews/{reviewId}` |  |
| POST | `/api/v1/operations/review-moderation/{id}/hide` |  |
| POST | `/api/v1/orders/{id}/reviews/{reviewId}/reply` |  |
| POST | `/api/v1/orders/{id}/reviews` |  |

### Đấu giá

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/auctions/{id}/dossier` |  |
| GET | `/api/v1/auctions/{id}` |  |
| GET | `/api/v1/auctions` |  |
| GET | `/api/v1/seller/auction-candidates` |  |
| GET | `/api/v1/seller/auctions` |  |
| PATCH | `/api/v1/seller/auctions/{id}` |  |
| POST | `/api/v1/auctions/{id}/bids` | có |
| POST | `/api/v1/auctions/{id}/buy-now` | có |
| POST | `/api/v1/operations/auctions/{id}/suspend` |  |
| POST | `/api/v1/seller/auctions/{id}/cancel` |  |
| POST | `/api/v1/seller/auctions/{id}/schedule` |  |
| POST | `/api/v1/seller/auctions` | có |

### Điều khoản và chính sách

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/me/consents` |  |
| POST | `/api/v1/me/consents` |  |

### Đơn hàng

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| DELETE | `/api/v1/me/cart/items/{id}` |  |
| GET | `/api/v1/me/cart` |  |
| GET | `/api/v1/orders/{id}/dossiers` |  |
| GET | `/api/v1/orders/{id}/invoice` |  |
| GET | `/api/v1/orders/{id}` |  |
| GET | `/api/v1/orders` |  |
| POST | `/api/v1/checkout/quote` |  |
| POST | `/api/v1/checkout` | có |
| POST | `/api/v1/orders/{id}/cancel` |  |
| POST | `/api/v1/orders/{id}/confirm-receipt` |  |
| PUT | `/api/v1/me/cart` |  |

### Hồ sơ đăng ký bán hàng

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/me/seller-application` |  |
| GET | `/api/v1/operations/seller-applications/{id}/documents/{document}` |  |
| GET | `/api/v1/operations/seller-applications` |  |
| POST | `/api/v1/me/seller-application` |  |
| POST | `/api/v1/operations/seller-applications/{id}/approve` |  |
| POST | `/api/v1/operations/seller-applications/{id}/reject` |  |

### Khiếu nại, hủy đơn và trả hàng

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/cases/{id}` |  |
| GET | `/api/v1/cases` |  |
| GET | `/api/v1/operations/cases/{id}` |  |
| GET | `/api/v1/operations/cases` |  |
| GET | `/api/v1/orders/{id}/cases` |  |
| GET | `/api/v1/seller/cases` |  |
| POST | `/api/v1/cases/{id}/return/shipped` |  |
| POST | `/api/v1/operations/cases/{id}/claim` |  |
| POST | `/api/v1/operations/cases/{id}/decide` |  |
| POST | `/api/v1/operations/cases/{id}/notes` |  |
| POST | `/api/v1/orders/{id}/cancel-request` |  |
| POST | `/api/v1/orders/{id}/complaint-evidence` |  |
| POST | `/api/v1/orders/{id}/complaints` |  |
| POST | `/api/v1/seller/cases/{id}/accept-cancel` |  |
| POST | `/api/v1/seller/cases/{id}/evidence` |  |
| POST | `/api/v1/seller/cases/{id}/respond` |  |
| POST | `/api/v1/seller/cases/{id}/return/received` |  |

### Khoản thanh toán cho người bán

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/admin/payables` |  |
| GET | `/api/v1/seller/payables` |  |

### Kiểm soát dòng tiền: giữ tiền, duyệt giải ngân, bằng chứng

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/operations/payout-holds/order` |  |
| GET | `/api/v1/operations/payout-holds` |  |
| GET | `/api/v1/orders/{id}/evidence` |  |
| GET | `/api/v1/seller/payout-holds` |  |
| POST | `/api/v1/operations/orders/{id}/payout-hold` |  |
| POST | `/api/v1/operations/payout-holds/{id}/release` |  |
| POST | `/api/v1/orders/{id}/evidence/photos` |  |
| POST | `/api/v1/orders/{id}/evidence` |  |

### Mã giảm giá

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| DELETE | `/api/v1/admin/coupons/{id}` |  |
| DELETE | `/api/v1/seller/coupons/{id}` |  |
| GET | `/api/v1/admin/coupons/report` |  |
| GET | `/api/v1/admin/coupons/suggest-code` |  |
| GET | `/api/v1/admin/coupons` |  |
| GET | `/api/v1/coupons/available` |  |
| GET | `/api/v1/seller/coupons/report` |  |
| GET | `/api/v1/seller/coupons/suggest-code` |  |
| GET | `/api/v1/seller/coupons` |  |
| PATCH | `/api/v1/admin/coupons/{id}` |  |
| PATCH | `/api/v1/seller/coupons/{id}` |  |
| POST | `/api/v1/admin/coupons/preview` |  |
| POST | `/api/v1/admin/coupons/{id}/publish` |  |
| POST | `/api/v1/admin/coupons` |  |
| POST | `/api/v1/seller/coupons/preview` |  |
| POST | `/api/v1/seller/coupons/{id}/publish` |  |
| POST | `/api/v1/seller/coupons` |  |
| PUT | `/api/v1/admin/coupons/{id}` |  |
| PUT | `/api/v1/seller/coupons/{id}` |  |

### Phiên đấu giá chung

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/auction-events` |  |
| GET | `/api/v1/seller/auction-quota` |  |
| POST | `/api/v1/operations/auction-events/demo` |  |
| POST | `/api/v1/operations/auction-events/month` |  |
| POST | `/api/v1/operations/auction-events/{id}/move` |  |

### Quản trị người dùng và phân quyền (một tài khoản một vai trò)

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/operations/users` |  |
| GET | `/api/v1/permissions` |  |
| GET | `/api/v1/roles` |  |
| PATCH | `/api/v1/users/{id}/status` |  |
| POST | `/api/v1/roles` |  |
| PUT | `/api/v1/roles/{id}/permissions` |  |
| PUT | `/api/v1/users/{id}/role` |  |

### Rút tiền người bán (mô phỏng)

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/seller/withdrawals` |  |
| POST | `/api/v1/demo/withdrawals/{id}/resolve` |  |
| POST | `/api/v1/seller/withdrawals` | có |
| PUT | `/api/v1/demo/payout-simulator` |  |

### Số dư người bán

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/seller/funds` |  |

### Sổ địa chỉ

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/geo/provinces/{code}/wards` |  |
| GET | `/api/v1/geo/provinces` |  |
| GET | `/api/v1/me/addresses` |  |
| PATCH | `/api/v1/me/addresses/{id}` |  |
| POST | `/api/v1/me/addresses/{id}/deactivate` |  |
| POST | `/api/v1/me/addresses` |  |
| PUT | `/api/v1/me/addresses/{id}/default` |  |

### Tài khoản, phiên và hồ sơ

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/auth/providers` |  |
| GET | `/api/v1/auth/sessions` |  |
| GET | `/api/v1/me` |  |
| PATCH | `/api/v1/me` |  |
| POST | `/api/v1/auth/change-password` |  |
| POST | `/api/v1/auth/forgot-password/verify` |  |
| POST | `/api/v1/auth/forgot-password` |  |
| POST | `/api/v1/auth/google` |  |
| POST | `/api/v1/auth/login/verify` |  |
| POST | `/api/v1/auth/login` |  |
| POST | `/api/v1/auth/logout` |  |
| POST | `/api/v1/auth/otp/resend` |  |
| POST | `/api/v1/auth/refresh` |  |
| POST | `/api/v1/auth/register/verify` |  |
| POST | `/api/v1/auth/register` |  |
| POST | `/api/v1/auth/reset-password` |  |
| POST | `/api/v1/auth/sessions/{id}/revoke` |  |

### Tải lên ảnh

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/media/{id}` |  |
| POST | `/api/v1/seller/media` |  |

### Thanh toán đơn hàng và hoàn tiền

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/integrations/payment/VNPAY/ipn` |  |
| GET | `/api/v1/integrations/payment/VNPAY/return` |  |
| GET | `/api/v1/operations/orders/{id}/payment-review` |  |
| GET | `/api/v1/operations/refunds` |  |
| POST | `/api/v1/demo/payments/{id}/events` |  |
| POST | `/api/v1/demo/payments/{id}/reconcile` |  |
| POST | `/api/v1/integrations/payment/{provider}/callback` |  |
| POST | `/api/v1/operations/orders/{id}/payment-review/resolve` |  |
| POST | `/api/v1/operations/refunds/{id}/approve` |  |
| POST | `/api/v1/operations/refunds/{id}/manual-close` |  |
| POST | `/api/v1/operations/refunds/{id}/query` |  |
| POST | `/api/v1/operations/refunds/{id}/reconcile` |  |
| POST | `/api/v1/orders/{id}/payments` | có |
| POST | `/api/v1/payments/{id}/resume` |  |

### Thông báo

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/announcements` |  |
| GET | `/api/v1/me/notifications/unread-count` |  |
| GET | `/api/v1/me/notifications` |  |
| POST | `/api/v1/me/notifications/read-all` |  |
| POST | `/api/v1/me/notifications/{id}/read` |  |

### Tìm kiếm đã lưu

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| DELETE | `/api/v1/me/saved-searches/{id}` |  |
| GET | `/api/v1/me/saved-searches` |  |
| PATCH | `/api/v1/me/saved-searches/{id}/alerts` |  |
| POST | `/api/v1/me/saved-searches` |  |
| PUT | `/api/v1/me/saved-searches/{id}` |  |

### Tin nhắn

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/conversations/assistant/availability` |  |
| GET | `/api/v1/conversations/assistant/orders` |  |
| GET | `/api/v1/conversations/support` |  |
| GET | `/api/v1/conversations/{id}` |  |
| GET | `/api/v1/conversations` |  |
| GET | `/api/v1/operations/conversations` |  |
| POST | `/api/v1/conversations/assistant/actions/{id}/confirm` |  |
| POST | `/api/v1/conversations/assistant/actions/{id}/dismiss` |  |
| POST | `/api/v1/conversations/assistant/answer` |  |
| POST | `/api/v1/conversations/assistant/chat` |  |
| POST | `/api/v1/conversations/{id}/close` |  |
| POST | `/api/v1/conversations/{id}/messages` |  |
| POST | `/api/v1/conversations` |  |
| POST | `/api/v1/operations/conversations/{id}/claim` |  |

### Tồn kho và địa điểm lấy hàng

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/me/pickup-addresses` |  |
| GET | `/api/v1/seller/inventory` |  |
| GET | `/api/v1/seller/products/{id}/movements` |  |
| GET | `/api/v1/seller/products/{id}/reservations` |  |
| PATCH | `/api/v1/me/pickup-addresses/{id}` |  |
| POST | `/api/v1/me/pickup-addresses` |  |
| POST | `/api/v1/seller/products/{id}/adjustments` | có |
| PUT | `/api/v1/me/pickup-addresses/{id}/default` |  |

### Uy tín Buyer

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| GET | `/api/v1/me/reputation` |  |
| GET | `/api/v1/operations/users/{id}/reputation` |  |
| POST | `/api/v1/operations/reputation/entries/{id}/reverse` |  |

### Ví Buyer (demo)

| Method | Path | Idempotency-Key |
| --- | --- | --- |
| DELETE | `/api/v1/wallet/bank-accounts/{id}` |  |
| GET | `/api/v1/wallet/bank-accounts` |  |
| GET | `/api/v1/wallet/banks` |  |
| GET | `/api/v1/wallet/ledger` |  |
| GET | `/api/v1/wallet/topups/{id}` |  |
| GET | `/api/v1/wallet/topups` |  |
| GET | `/api/v1/wallet/withdrawals/{id}` |  |
| GET | `/api/v1/wallet/withdrawals` |  |
| GET | `/api/v1/wallet` |  |
| POST | `/api/v1/demo/wallet-topups/{id}/events` |  |
| POST | `/api/v1/wallet/bank-accounts` |  |
| POST | `/api/v1/wallet/topups/{id}/resume` |  |
| POST | `/api/v1/wallet/topups` | có |
| POST | `/api/v1/wallet/withdrawals` | có |
