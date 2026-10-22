# Identity và Reputation

Tài khoản một vai trò, đăng nhập, hồ sơ Seller, duyệt Seller và quản trị tài khoản. Màn hình dùng hash URL: `#/login`, `#/register[?type=seller]`, `#/profile`, `#/seller-application`, `#/operations/seller-applications`, `#/admin/users`.

```text
identity/
  pages/        LoginPage, RegisterPage, ProfilePage, SellerApplicationPage, SupportReviewPage, AdminUsersPage
  components/   ApplicationFields, AccountTable, RoleChangeConfirmation
  hooks/        useSession (context), useSessionController, useAdminUsers, useRegisterAccount,
                useSellerApplications, useSellerReview
  api.ts        hàm gọi endpoint /api/v1 có kiểu
  queries.ts    identityKeys + queryOptions
  types.ts      kiểu request/response
  model.ts      điều hướng/quyền theo vai trò, dựng body, nhãn (hàm thuần)
  index.ts      public export (pages, session contract, can/landing/routeCapability)
  identity.css  style của khung tài khoản
```

- Session/route ghép ở `src/app` (providers, routes) và `src/layouts/AccountLayout.tsx`; trang không import `app/App`.
- Dữ liệu server là TanStack Query; form/hộp thoại/lựa chọn là state cục bộ. Sau khi ghi chỉ invalidate nhóm key liên quan; khi đổi/đăng xuất/401, toàn bộ cache bị xóa.
- Mỗi tài khoản một vai trò cố định, không có bộ chọn persona. Quyền ở UI chỉ để điều hướng; backend luôn kiểm tra lại.
- Không import trực tiếp file bên trong feature này từ nơi khác; dùng `index.ts`.
