# Identity & RBAC API Contract

> **Scope**: TV2 - Một tài khoản có đúng một vai trò (Single-Role Accounts)
> **Consumers**: Frontend Web Client, TV3 Login & Session Management, Admin Backoffice

## 1. Types & Data Structures

### Role
```typescript
export type Role = 'BUYER' | 'SELLER' | 'SUPPORT' | 'ADMIN';
```

### Account User Profile
```typescript
export interface UserProfile {
  id: string; // UUID
  email: string;
  fullName: string;
  phone: string;
  deliveryAddress?: string | null;
  role: Role;
  status: 'ACTIVE' | 'DISABLED' | 'DELETED';
  sellerApprovedAt?: string | null; // ISO-8601 string, null if pending/unapproved
  createdAt: string;
  updatedAt: string;
}
```

### Auth Session
```typescript
export interface AuthSession {
  sessionId: string; // UUID
  userId: string;    // UUID
  issuedAt: string;
  expiresAt: string;
}
```

### Identity API Requests & Responses

#### `GET /api/v1/users/me`
Response:
```json
{
  "id": "10000000-0000-0000-0000-000000000005",
  "email": "buyer@nexus.local",
  "fullName": "Nexus Standard Buyer",
  "phone": "0900000005",
  "deliveryAddress": "321 Residential Way, Binh Thanh, HCMC",
  "role": "BUYER",
  "status": "ACTIVE",
  "sellerApprovedAt": null,
  "permissions": [
    "ADDRESS.MANAGE",
    "AUCTION.BID",
    "AUCTION.LIST",
    "AUCTION.VIEW",
    "AUCTION.VIEW_BID_HISTORY",
    "CART.MANAGE",
    "CASE.OPEN",
    "CHECKOUT.START",
    "INVOICE.VIEW",
    "ORDER.CANCEL",
    "ORDER.LIST",
    "ORDER.VIEW",
    "PAYMENT.START",
    "PRODUCT.LIST",
    "PRODUCT.VIEW",
    "PROFILE.UPDATE",
    "PROFILE.VIEW",
    "SHIPPING.QUOTE",
    "SHIPPING.VIEW_SHIPMENT"
  ]
}
```

#### `PUT /api/v1/users/{id}/role` (Admin Only)
Request:
```json
{
  "role": "SUPPORT"
}
```
Effects:
- Cập nhật `role_id` của user sang vai trò mới.
- Gọi `userSessions.revokeAllSessions(userId)` để thu hồi tức thì toàn bộ phiên đăng nhập của tài khoản đó.
- Người dùng được yêu cầu đăng nhập lại để nhận token và quyền mới.
- Nghiêm cấm gán trực tiếp vai trò `SELLER` (phải qua luồng đăng ký bán hàng và xét duyệt).
- Kích hoạt trigger `guard_last_admin` để ngăn ngừa de-admin quản trị viên cuối cùng.
