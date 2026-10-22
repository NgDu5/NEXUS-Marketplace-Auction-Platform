# Kiến trúc Nexus

Baseline tổ chức theo SRS-Nexus-v2.0, đặc biệt mục 12. SRS v1 dùng đối chiếu; khi khác nhau, v2 là căn cứ triển khai. Module Identity (đăng nhập/đăng ký, hồ sơ Seller, duyệt Seller, quản trị tài khoản một vai trò) đã chạy thật; các feature còn lại mới có ranh giới.

Backend là một Spring Boot modular monolith (xem tài liệu kiến trúc của repository BE). Frontend là React + TypeScript + Vite + TanStack Query, URL dạng hash.

## Cấu trúc frontend

```text
src/
  app/                    Bootstrap, route và providers (không chứa nghiệp vụ)
    App.tsx               Ghép AppProviders + AppRoutes + trang chủ công khai
    routes.tsx            Định tuyến hash, bảo vệ theo phiên/quyền
    providers/            AppProviders, SessionProvider, queryClient
  layouts/                Layout dùng chung thật sự (AccountLayout)
  features/<module>/
    pages/                *Page.tsx: ghép component + hook, không gọi API trực tiếp
    components/           UI tái sử dụng của feature (form, bảng, khung xác nhận)
    hooks/                useXxx.ts: state/orchestration, query, mutation
    api.ts                Hàm gọi endpoint có kiểu (không React, không cache)
    queries.ts            Query keys + queryOptions của TanStack Query
    types.ts              Kiểu request/response
    model.ts              Hàm thuần (điều hướng/quyền, dựng body, nhãn)
    index.ts              Public export hẹp của feature
  shared/
    api/                  client (transport, ApiError), sessionToken (ranh giới token)
    components/           UI dùng chung thật sự (AccessDenied)
    hooks/                useHashLocation
  test/                   Vitest setup, renderWithQuery
```

Quy ước: trang không import `app/App`; ngoài feature chỉ import qua `features/<x>/index.ts` (không import `pages/`, `hooks/`, `api.ts`... của feature khác); không tạo lớp controller/repository giả ở FE; chỉ tạo thư mục khi có code thật. Component/page là PascalCase `.tsx`, hook là `useSomething.ts`, file nhỏ của feature là `api.ts`, `queries.ts`, `types.ts`, `model.ts`.

Dữ liệu từ server đi qua TanStack Query (`queries.ts` + `hooks/`); state cục bộ chỉ dành cho form, hộp thoại, lựa chọn. Sau khi ghi, invalidate đúng nhóm key (đổi vai trò → `identityKeys.users()`; duyệt hồ sơ → `sellerApplications()` và `users()`). Token phiên nằm ở `shared/api/sessionToken`; khi đăng nhập, đăng xuất, nhận 401 hoặc tab khác đổi tài khoản, `useSessionController` hủy và xóa toàn bộ cache query nên dữ liệu của tài khoản này không hiện cho tài khoản khác. Request dùng `AbortSignal` của query nên bị hủy khi màn hình đóng. Quyền ở UI chỉ phục vụ trải nghiệm; backend luôn kiểm tra lại.

## Bản đồ đường dẫn cũ → mới (FE)

| Cũ (`src/`) | Mới |
| --- | --- |
| `features/identity/IdentityGate.tsx` (+ `ExtraAccountRoutes.tsx`) | `app/routes.tsx` (`AppRoutes`); `LoginPage` → `features/identity/pages/LoginPage.tsx`; khung tài khoản → `layouts/AccountLayout.tsx`; hồ sơ → `pages/ProfilePage.tsx` |
| `features/identity/SessionProvider.tsx` | `app/providers/SessionProvider.tsx` (logic ở `features/identity/hooks/useSessionController.ts`) |
| `features/identity/{sessionContext,useSession}.ts` | `features/identity/hooks/useSession.ts` |
| `main.tsx` (QueryClientProvider) | `app/providers/{AppProviders.tsx,queryClient.ts}` |
| `features/identity/{AdminUsersPage,RegisterPage,SellerApplicationPage,SupportReviewPage}.tsx` | `features/identity/pages/` (+ hooks `useAdminUsers`, `useRegisterAccount`, `useSellerApplications`, `useSellerReview`; components `AccountTable`, `RoleChangeConfirmation`) |
| `features/identity/ApplicationFields.tsx` | `features/identity/components/ApplicationFields.tsx` |
| `features/identity/{navigation,application}.ts` | `features/identity/model.ts` |
| gọi `api()` trong trang | `features/identity/api.ts` + `queries.ts` |
| `app/routes.ts` (mảng `moduleRoutes` chỉ là kế hoạch, không ai import) | Xóa; kế hoạch route theo module ghi ở bảng bên dưới |
| `features/identity/types.ts` | giữ; thêm kiểu request/response thật; bỏ các kiểu không dùng và sai hình dạng (`UserProfile`, `AuthSession`, `LoginRequest`, `LoginResponse`, `SellerApplicationSummary`, `AssignRoleRequest` cũ) |
| `shared/{lib,ui}/.gitkeep`, `features/*/{components,hooks,pages}/.gitkeep` | Xóa (thư mục rỗng); `shared/hooks`, `shared/components` có code thật |
| `*.test.tsx` cùng thư mục trang | `pages/*.test.tsx`; `IdentityGate.test.tsx` → `app/routes.test.tsx`; `application.test.ts` + `navigation.test.ts` → `model.test.ts` |

## Kế hoạch route theo module (chưa triển khai, trừ Identity)

| Module | Tên | Đường dẫn dự kiến |
| --- | --- | --- |
| identity | Tài khoản và uy tín | `/account` (đang dùng các hash route `#/login`, `#/register`, `#/profile`, `#/seller-application`, `#/operations/seller-applications`, `#/admin/users`) |
| catalog | Hàng hóa và kiểm duyệt | `/catalog` |
| commerce | Mua hàng và giao dịch | `/commerce` |
| auction | Đấu giá | `/auctions` |
| fulfillment | Tồn kho và vận chuyển | `/fulfillment` |
| notification | Thông báo | `/notifications` |

Route mới được thêm trực tiếp vào `app/routes.tsx` khi đã có màn hình và kiểm tra quyền.

## Hướng dẫn đóng góp (FE)

1. Thêm màn hình: kiểu trong `types.ts`, hàm endpoint trong `api.ts`, key/options trong `queries.ts`, state/mutation trong `hooks/`, UI trong `components/` và `pages/`, export qua `index.ts`, đăng ký route trong `app/routes.tsx`.
2. Sau mutation, invalidate nhóm key hẹp nhất; không tự giữ bản sao dữ liệu server trong `useState`.
3. Test trang dùng `renderWithQuery` (cache không retry); không giảm assertion khi đổi đường dẫn.
4. Không thêm thư viện state/router/form hoặc nâng dependency trong thay đổi cấu trúc.

## Quy ước nghiệp vụ khi bổ sung code

- API version /api/v1; DTO tách persistence; validate input và trả lỗi tiếng Việt với request ID.
- Tiền số nguyên VND; không float/double; thời điểm lưu UTC, hiển thị Asia/Ho_Chi_Minh.
- Backend kiểm tra quyền, ownership, assignment và xung đột lợi ích; route guard frontend chỉ phục vụ UX.
- Giao dịch tiền/tồn cần idempotency, transaction/locking phù hợp và test cạnh tranh.
- Snapshot đơn/chính sách bất biến. Migrations append-only; không đổi migration đã chạy ở database chung.
- Outbox cùng transaction nghiệp vụ; job bền vững, lease/retry/dedup/DLQ; không giả thành công nếu chỉ ghi event.
- VNPAY Sandbox phải được triển khai và nghiệm thu riêng; carrier, refund/payout demo có nhãn mô phỏng theo SRS.

## Trạng thái hiện tại

Identity chạy thật qua API `/api/v1` (phiên bearer, đăng ký, hồ sơ Seller, duyệt, quản trị tài khoản). Catalog, commerce, auction, fulfillment, notification chưa có màn hình. Kiểm tra tự động: lint, typecheck, Vitest, build; chưa có E2E trên trình duyệt và CI GitLab chưa được ghi nhận. Không chứng minh hoàn thành SRS hoặc sẵn sàng production.
