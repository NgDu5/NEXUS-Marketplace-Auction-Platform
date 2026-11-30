import type { ReactNode } from 'react';
import { AuctionPage } from '../features/auctions/pages/AuctionPage';
import { AuctionsPage } from '../features/auctions/pages/AuctionsPage';
import { CatalogPage } from '../features/catalog/pages/CatalogPage';
import { HomePage } from '../features/catalog/pages/HomePage';
import { ProductPage } from '../features/catalog/pages/ProductPage';
import { ShopPage } from '../features/catalog/pages/ShopPage';
import { LoginPage } from '../features/identity/pages/LoginPage';
import { ForgotPasswordPage } from '../features/identity/pages/PasswordPages';
import { RegisterPage } from '../features/identity/pages/RegisterPage';
import { Landing } from './Landing';
import * as Lazy from './lazy';
import { isHiddenPage } from '../shared/lib/hiddenPages';

export type PublicSection = 'home' | 'catalog' | 'auctions' | 'policy';

export type RouteDef =
  | { kind: 'preview'; id?: string }
  | { kind: 'bare'; element: ReactNode }
  | { kind: 'public'; section?: PublicSection; element: ReactNode }
  | { kind: 'private'; title: string; need?: readonly string[]; element: ReactNode };

type Params = Record<string, string>;
interface Entry { pattern: string; build: (p: Params) => RouteDef }

const priv = (title: string, element: ReactNode, need?: readonly string[]): RouteDef => ({ kind: 'private', title, element, need });

const TABLE: Entry[] = [
  { pattern: 'design-preview/:id/**', build: ({ id }) => ({ kind: 'preview', id }) },
  { pattern: 'design-preview', build: () => ({ kind: 'preview' }) },
  { pattern: 'login/**', build: () => ({ kind: 'bare', element: <LoginPage /> }) },
  { pattern: 'forgot-password/**', build: () => ({ kind: 'bare', element: <ForgotPasswordPage /> }) },
  { pattern: 'register/**', build: () => ({ kind: 'bare', element: <RegisterPage /> }) },
  { pattern: '', build: () => ({ kind: 'public', section: 'home', element: <HomePage /> }) },
  { pattern: 'catalog/**', build: () => ({ kind: 'public', section: 'catalog', element: <CatalogPage /> }) },
  { pattern: 'policies/:slug/**', build: ({ slug }) => ({ kind: 'public', section: 'policy', element: <Lazy.PoliciesPage slug={slug} /> }) },
  { pattern: 'policies', build: () => ({ kind: 'public', section: 'policy', element: <Lazy.PoliciesPage /> }) },
  { pattern: 'recently-viewed/**', build: () => ({ kind: 'public', section: 'catalog', element: <Lazy.RecentlyViewedPage /> }) },
  { pattern: 'products/:id/**', build: ({ id }) => ({ kind: 'public', section: 'catalog', element: <ProductPage id={id} /> }) },
  { pattern: 'shops/:id/**', build: ({ id }) => ({ kind: 'public', section: 'catalog', element: <ShopPage id={id} /> }) },
  { pattern: 'auctions/:id/**', build: ({ id }) => ({ kind: 'public', section: 'auctions', element: <AuctionPage id={id} /> }) },
  { pattern: 'auctions', build: () => ({ kind: 'public', section: 'auctions', element: <AuctionsPage /> }) },

  { pattern: 'start', build: () => priv('Bắt đầu', <Landing />) },
  { pattern: 'dashboard/**', build: () => priv('Sổ bộ tổng quan', <Lazy.BuyerDashboardPage />, ['ORDER.LIST']) },
  { pattern: 'profile/**', build: () => priv('Hồ sơ', <Lazy.ProfilePage />) },
  { pattern: 'notifications/**', build: () => priv('Thông báo', <Lazy.NotificationsPage />) },
  { pattern: 'addresses/**', build: () => priv('Sổ địa chỉ', <Lazy.AddressBookPage />) },
  { pattern: 'seller-application/**', build: () => priv('Đăng ký bán hàng', <Lazy.SellerApplicationPage />, ['SELLER_APPLICATION.SUBMIT']) },
  { pattern: 'security/**', build: () => priv('Phiên đăng nhập & bảo mật', <Lazy.SecurityPage />) },
  { pattern: 'wallet/**', build: () => priv('Ví của tôi', <Lazy.WalletPage />, ['WALLET.VIEW']) },
  { pattern: 'reputation/**', build: () => priv('Uy tín của tôi', <Lazy.ReputationPage />, ['REPUTATION.VIEW']) },
  { pattern: 'messages/:id/**', build: ({ id }) => priv('Tin nhắn', <Lazy.MessagesPage id={id} />, ['CART.MANAGE', 'CASE.RESPOND']) },
  { pattern: 'messages', build: () => priv('Tin nhắn', <Lazy.MessagesPage />, ['CART.MANAGE', 'CASE.RESPOND']) },
  { pattern: 'operations/conversations/**', build: () => priv('Hộp thư hỗ trợ', <Lazy.StaffConversationsPage />, ['CASE.HANDLE', 'CASE.MANAGE_ALL']) },
  { pattern: 'cases', build: () => priv('Khiếu nại, hủy đơn và hoàn tiền', <Lazy.BuyerCasesPage />, ['CASE.OPEN']) },
  { pattern: 'followed-shops/**', build: () => priv('Cửa hàng đã theo dõi', <Lazy.FollowedShopsPage />, ['CART.MANAGE']) },
  { pattern: 'saved-searches/**', build: () => priv('Tìm kiếm đã lưu', <Lazy.SavedSearchesPage />, ['CART.MANAGE']) },
  { pattern: 'auction-watch/**', build: () => priv('Phiên đang theo dõi', <Lazy.WatchedAuctionsPage />, ['AUCTION.BID']) },
  { pattern: 'cart/**', build: () => priv('Giỏ hàng', <Lazy.CartPage />, ['CART.MANAGE']) },
  { pattern: 'checkout/**', build: () => priv('Xác nhận đặt hàng', <Lazy.CheckoutPage />, ['CHECKOUT.START']) },
  { pattern: 'auction-wins/**', build: () => priv('Phiên đấu giá đã thắng', <Lazy.AuctionWinsPage />, ['ORDER.LIST']) },
  { pattern: 'orders', build: () => priv('Đơn hàng', <Lazy.OrdersPage />, ['ORDER.LIST']) },
  { pattern: 'payment-return/**', build: () => ({ kind: 'public', element: <Lazy.PaymentReturnPage /> }) },
  { pattern: 'orders/:id/pay/**', build: ({ id }) => priv('Thanh toán', <Lazy.PaymentPage id={id} />, ['ORDER.VIEW']) },
  { pattern: 'orders/:id/invoice/**', build: ({ id }) => priv('Chứng từ giao dịch', <Lazy.InvoicePage id={id} />, ['INVOICE.VIEW']) },
  { pattern: 'orders/:id/**', build: ({ id }) => priv('Chi tiết đơn', <Lazy.OrderPage id={id} />, ['ORDER.VIEW']) },

  { pattern: 'seller/dashboard/**', build: () => priv('Tổng quan kinh doanh', <Lazy.SellerDashboardPage />, ['PRODUCT.CREATE']) },
  { pattern: 'seller/products/new/**', build: () => priv('Tạo sản phẩm', <Lazy.ProductEditorPage />, ['PRODUCT.CREATE']) },
  { pattern: 'seller/products/:id/edit/**', build: ({ id }) => priv('Sửa sản phẩm', <Lazy.ProductEditorPage id={id} />, ['PRODUCT.UPDATE']) },
  { pattern: 'seller/products/**', build: () => priv('Sản phẩm', <Lazy.SellerProductsPage />, ['PRODUCT.CREATE']) },
  { pattern: 'seller/inventory/adjust/**', build: () => priv('Điều chỉnh tồn', <Lazy.AdjustmentPage />, ['INVENTORY.ADJUST']) },
  { pattern: 'seller/inventory/ledger/**', build: () => priv('Lịch sử tồn kho', <Lazy.LedgerPage />, ['INVENTORY.ADJUST']) },
  { pattern: 'seller/inventory/**', build: () => priv('Tồn kho', <Lazy.InventoryPage />, ['INVENTORY.ADJUST']) },
  { pattern: 'seller/pickup/**', build: () => priv('Địa điểm lấy hàng', <Lazy.PickupPage />, ['PRODUCT.CREATE']) },
  { pattern: 'seller/auctions/new/**', build: () => priv('Tạo phiên đấu giá', <Lazy.AuctionEditorPage />, ['AUCTION.CREATE']) },
  { pattern: 'seller/auctions/:id/edit/**', build: ({ id }) => priv('Sửa phiên nháp', <Lazy.AuctionEditorPage id={id} />, ['AUCTION.UPDATE']) },
  { pattern: 'seller/auctions/**', build: () => priv('Phiên đấu giá', <Lazy.SellerAuctionsPage />, ['AUCTION.CREATE']) },
  { pattern: 'seller/fulfillment/**', build: () => priv('Hàng chờ chuẩn bị', <Lazy.FulfillmentPage />, ['ORDER.LIST']) },
  { pattern: 'seller/shipments/**', build: () => priv('Vận đơn', <Lazy.ShipmentsPage />, ['ORDER.LIST']) },
  { pattern: 'seller/program/**', build: () => priv('Cấp tin cậy & gói', <Lazy.SellerProgramPage />, ['SELLER.PROGRAM.VIEW']) },
  { pattern: 'seller/funds/**', build: () => priv('Số dư & rút tiền', <Lazy.SellerFundsPage />, ['PAYABLE.VIEW']) },
  { pattern: 'seller/reports/**', build: () => priv('Báo cáo bán hàng', <Lazy.SalesReportPage />, ['PAYABLE.VIEW']) },
  { pattern: 'seller/payables/**', build: () => priv('Khoản thanh toán', <Lazy.SellerPayablesPage />, ['PAYABLE.VIEW']) },
  { pattern: 'seller/cases/**', build: () => priv('Hồ sơ khiếu nại', <Lazy.SellerCasesPage />, ['CASE.RESPOND']) },
  { pattern: 'seller/orders/:id/**', build: ({ id }) => priv('Đơn bán', <Lazy.OrderPage id={id} />, ['ORDER.VIEW']) },
  { pattern: 'seller/orders', build: () => priv('Đơn bán', <Lazy.OrdersPage forceView="sell" base="seller/orders" />, ['ORDER.LIST']) },

  { pattern: 'operations/dashboard/**', build: () => priv('Tổng quan điều phối', <Lazy.SupportDashboardPage />, ['EVENT_LOG.VIEW']) },
  { pattern: 'operations/orders/:id/**', build: ({ id }) => priv('Hồ sơ đơn', <Lazy.OrderPage id={id} />, ['ORDER.VIEW']) },
  { pattern: 'operations/orders', build: () => priv('Tất cả đơn', <Lazy.OrdersPage forceView="operations" base="operations/orders" />, ['ORDER.VIEW_ALL']) },
  { pattern: 'operations/cases/**', build: () => priv('Hồ sơ khiếu nại & hoàn tiền', <Lazy.StaffCasesPage />, ['CASE.HANDLE', 'CASE.MANAGE_ALL']) },
  { pattern: 'operations/sellers/**', build: () => priv('Cấp tin cậy người bán', <Lazy.StaffSellersPage />,['SELLER.VERIFY']) },
  { pattern: 'operations/payout-holds/**', build: () => priv('Giữ tiền & duyệt giải ngân', <Lazy.StaffPayoutHoldsPage />, ['PAYABLE.HOLD']) },
  { pattern: 'operations/seller-applications/**', build: () => priv('Duyệt hồ sơ bán hàng', <Lazy.SellerApplicationsPage />, ['SELLER_APPLICATION.REVIEW']) },
  { pattern: 'operations/moderation/**', build: () => priv('Kiểm duyệt sản phẩm', <Lazy.ModerationPage />, ['PRODUCT.MODERATE']) },
  { pattern: 'operations/dossier-appraisals/**', build: () => priv('Giám định hồ sơ hiện vật', <Lazy.DossierAppraisalsPage />, ['PRODUCT.MODERATE']) },
  { pattern: 'operations/review-moderation/**', build: () => priv('Kiểm duyệt đánh giá', <Lazy.ReviewModerationPage />, ['PRODUCT.MODERATE']) },
  { pattern: 'operations', build: () => priv('Hàng đợi đối soát', <Lazy.OperationsPage />, ['EVENT_LOG.VIEW']) },

  { pattern: 'admin/dashboard/**', build: () => priv('Tổng quan quản trị', <Lazy.AdminDashboardPage />, ['USER.LIST']) },
  { pattern: 'admin/users/**', build: () => priv('Người dùng', <Lazy.AdminUsersPage />, ['USER.LIST']) },
  { pattern: 'admin/roles/**', build: () => priv('Phân quyền', <Lazy.AdminRolesPage />, ['ROLE.LIST']) },
  { pattern: 'admin/refunds/**', build: () => priv('Duyệt hoàn tiền', <Lazy.RefundsPage />, ['REFUND.APPROVE']) },
  { pattern: 'admin/payables/**', build: () => priv('Công nợ người bán', <Lazy.AdminPayablesPage />, ['PAYOUT.APPROVE']) },
  { pattern: 'admin/categories/**', build: () => priv('Danh mục', <Lazy.AdminCategoriesPage />, ['CATEGORY.MANAGE']) },
  { pattern: 'seller/coupons/**', build: () => priv('Chiến dịch giảm giá của cửa hàng', <Lazy.SellerCouponsPage />, ['COUPON.SHOP']) },
  { pattern: 'admin/coupons/**', build: () => priv('Chiến dịch giảm giá', <Lazy.AdminCouponsPage />, ['COUPON.MANAGE']) },
  { pattern: 'admin/auction-calendar/**', build: () => priv('Lịch phiên đấu giá', <Lazy.AdminCalendarPage />, ['AUCTION.SUSPEND']) },
  { pattern: 'admin/auction-events/**', build: () => priv('Mở phiên đấu giá chung', <Lazy.AdminEventPage />, ['AUCTION.SUSPEND']) },
  { pattern: 'admin/audit/**', build: () => priv('Nhật ký kiểm toán', <Lazy.AuditPage />, ['AUDIT_LOG.VIEW']) },
];

export function matchPattern(pattern: string, parts: readonly string[]): Params | null {
  const segs = pattern ? pattern.split('/') : [];
  const open = segs[segs.length - 1] === '**';
  const fixed = open ? segs.slice(0, -1) : segs;
  if (open ? parts.length < fixed.length : parts.length !== fixed.length) return null;
  const params: Params = {};
  for (let i = 0; i < fixed.length; i++) {
    if (fixed[i].startsWith(':')) params[fixed[i].slice(1)] = parts[i];
    else if (fixed[i] !== parts[i]) return null;
  }
  return params;
}

export function resolveRoute(parts: readonly string[]): RouteDef | null {
  if (isHiddenPage(parts.join('/'))) return null;
  for (const entry of TABLE) {
    const params = matchPattern(entry.pattern, parts);
    if (params) return entry.build(params);
  }
  return null;
}

export const allowed = (route: Extract<RouteDef, { kind: 'private' }>, can: (permission: string) => boolean) => !route.need || route.need.some(can);
