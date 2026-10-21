# Identity & RBAC API Contract

> **Scope**: TV2 - Một tài khoản có đúng một vai trò (Single-Role Accounts)
> **Frontend Contract**: Shared response/request types for authentication, identity and RBAC.

## 1. Role Model & Constraints
- Mỗi tài khoản thuộc về ĐÚNG MỘT vai trò: `BUYER`, `SELLER`, `SUPPORT`, `ADMIN`.
- Quyền của SELLER có cờ `seller_gated: true` chỉ có hiệu lực khi `sellerApprovedAt` khác null.
- FE ẩn/hiện các phần điều hướng dựa trên danh sách quyền `permissions` trong `UserProfile`.
