# Permission matrix (role x permission)

Read from `role_permissions` of the running database. One account = one role. `S` = granted only to a SELLER whose application staff have approved (`permissions.seller_gated`); `x` = granted.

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
| `CHAT.SUPPORT` | x | x |  |  |
| `CHECKOUT.START` | x |  |  |  |
| `COUPON.MANAGE` |  |  |  | x |
| `COUPON.SHOP` |  | x |  |  |
| `EVENT_LOG.VIEW` |  |  | x | x |
| `INVENTORY.ADJUST` |  | S |  | x |
| `INVOICE.VIEW` | x | S | x | x |
| `MEDIA.UPLOAD` |  | S |  | x |
| `ORDER.CANCEL` | x |  | x | x |
| `ORDER.EVIDENCE` | x | x |  |  |
| `ORDER.LIST` | x | S | x | x |
| `ORDER.PREPARE` |  | S |  | x |
| `ORDER.VIEW` | x | S | x | x |
| `ORDER.VIEW_ALL` |  |  |  | x |
| `PAYABLE.HOLD` |  |  | x | x |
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
| `REPUTATION.REVERSE` |  |  |  | x |
| `REPUTATION.STAFF_VIEW` |  |  | x | x |
| `REPUTATION.VIEW` | x |  |  |  |
| `ROLE.CREATE` |  |  |  | x |
| `ROLE.DELETE` |  |  |  | x |
| `ROLE.LIST` |  |  | x | x |
| `ROLE.UPDATE` |  |  |  | x |
| `ROLE.VIEW` |  |  | x | x |
| `SELLER.PACKAGE.BUY` |  | x |  |  |
| `SELLER.PROGRAM.VIEW` |  | x |  |  |
| `SELLER.VERIFY` |  |  | x | x |
| `SELLER.VERIFY.REQUEST` |  | x |  |  |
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
| `WALLET.PAY` | x |  |  |  |
| `WALLET.TOPUP` | x |  |  |  |
| `WALLET.VIEW` | x |  |  |  |
| `WALLET.WITHDRAW` | x |  |  |  |
| `WITHDRAWAL.CREATE` |  | S |  |  |
