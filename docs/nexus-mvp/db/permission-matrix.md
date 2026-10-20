# Ma trận quyền (Role x Permission Matrix)

> Đọc từ `identity.role_permissions` trong cơ sở dữ liệu Nexus.
> Một tài khoản = Đúng một vai trò.
> `S` = Quyền chỉ có hiệu lực khi SELLER đã được duyệt hồ sơ (`permissions.seller_gated = true` và `users.seller_approved_at IS NOT NULL`).
> `x` = Được cấp quyền.

| Permission | BUYER | SELLER | SUPPORT | ADMIN |
|---|---|---|---|---|
| `ADDRESS.MANAGE` | x | S |  |  |
| `AUCTION.BID` | x |  |  |  |
| `AUCTION.CREATE` |  | S |  | x |
| `AUCTION.LIST` | x | S | x | x |
| `AUCTION.SUSPEND` |  |  |  | x |
| `AUCTION.UPDATE` |  | S |  | x |
| `AUCTION.VIEW` | x | S | x | x |
| `AUCTION.VIEW_BID_HISTORY` | x | S | x | x |
| `AUDIT_LOG.VIEW` |  |  |  | x |
| `CART.MANAGE` | x |  |  |  |
| `CASE.HANDLE` |  |  | x | x |
| `CASE.MANAGE_ALL` |  |  |  | x |
| `CASE.OPEN` | x |  |  |  |
| `CASE.RESPOND` |  | S |  |  |
| `CATEGORY.MANAGE` |  |  |  | x |
| `CHECKOUT.START` | x |  |  |  |
| `EVENT_LOG.VIEW` |  |  | x | x |
| `INVENTORY.ADJUST` |  | S |  | x |
| `INVOICE.VIEW` | x | S | x | x |
| `MEDIA.UPLOAD` |  | S |  | x |
| `ORDER.CANCEL` | x |  | x | x |
| `ORDER.LIST` | x | S | x | x |
| `ORDER.PREPARE` |  | S |  | x |
| `ORDER.VIEW` | x | S | x | x |
| `ORDER.VIEW_ALL` |  |  |  | x |
| `PAYABLE.VIEW` |  | S |  |  |
| `PAYMENT.REVIEW` |  |  | x | x |
| `PAYMENT.START` | x |  |  |  |
| `PAYOUT.APPROVE` |  |  |  | x |
| `PRODUCT.CREATE` |  | S |  | x |
| `PRODUCT.LIST` | x | S | x | x |
| `PRODUCT.MODERATE` |  |  | x | x |
| `PRODUCT.UPDATE` |  | S |  | x |
| `PRODUCT.VIEW` | x | S | x | x |
| `PROFILE.UPDATE` | x | x | x | x |
| `PROFILE.VIEW` | x | x | x | x |
| `REFUND.APPROVE` |  |  |  | x |
| `REFUND.REQUEST` |  |  | x | x |
| `ROLE.CREATE` |  |  |  | x |
| `ROLE.DELETE` |  |  |  | x |
| `ROLE.LIST` |  |  | x | x |
| `ROLE.UPDATE` |  |  |  | x |
| `ROLE.VIEW` |  |  | x | x |
| `SELLER_APPLICATION.REVIEW` |  |  | x | x |
| `SELLER_APPLICATION.SUBMIT` |  | x |  |  |
| `SHIPPING.CREATE_SHIPMENT` |  | S | x | x |
| `SHIPPING.QUOTE` | x | S | x | x |
| `SHIPPING.UPDATE_STATUS` |  |  | x | x |
| `SHIPPING.VIEW_SHIPMENT` | x | S | x | x |
| `USER.ASSIGN_ROLE` |  |  |  | x |
| `USER.LIST` |  |  | x | x |
| `USER.UPDATE` |  |  | x | x |
| `USER.VIEW` |  |  | x | x |
