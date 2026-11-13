import type { ReactNode } from 'react';
import { AuctionPage } from '../features/auctions/pages/AuctionPage';
import { AuctionsPage } from '../features/auctions/pages/AuctionsPage';
import { CatalogPage } from '../features/catalog/pages/CatalogPage';
import { HomePage } from '../features/catalog/pages/HomePage';
import { ProductPage } from '../features/catalog/pages/ProductPage';
import { LoginPage } from '../features/identity/pages/LoginPage';
import { ForgotPasswordPage } from '../features/identity/pages/PasswordPages';
import { RegisterPage } from '../features/identity/pages/RegisterPage';
import { Landing } from './Landing';
import * as Lazy from './lazy';

export type PublicSection = 'home' | 'catalog' | 'auctions';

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
  { pattern: 'products/:id/**', build: ({ id }) => ({ kind: 'public', section: 'catalog', element: <ProductPage id={id} /> }) },
  { pattern: 'auctions/:id/**', build: ({ id }) => ({ kind: 'public', section: 'auctions', element: <AuctionPage id={id} /> }) },
  { pattern: 'auctions', build: () => ({ kind: 'public', section: 'auctions', element: <AuctionsPage /> }) },

  { pattern: 'start', build: () => priv('Bắt đầu', <Landing />) },
  { pattern: 'profile/**', build: () => priv('Hồ sơ', <Lazy.ProfilePage />) },
  { pattern: 'notifications/**', build: () => priv('Thông báo', <Lazy.NotificationsPage />) },
  { pattern: 'addresses/**', build: () => priv('Sổ địa chỉ', <Lazy.AddressBookPage />) },
  { pattern: 'seller-application/**', build: () => priv('Đăng ký bán hàng', <Lazy.SellerApplicationPage />, ['SELLER_APPLICATION.SUBMIT']) },
  { pattern: 'security/**', build: () => priv('Phiên đăng nhập & bảo mật', <Lazy.SecurityPage />) },
  { pattern: 'wallet/**', build: () => priv('Ví của tôi', <Lazy.WalletPage />, ['WALLET.VIEW']) },
  { pattern: 'reputation/**', build: () => priv('Uy tín của tôi', <Lazy.ReputationPage />, ['REPUTATION.VIEW']) },
  { pattern: 'cart/**', build: () => priv('Giỏ hàng', <Lazy.CartPage />, ['CART.MANAGE']) },
  { pattern: 'checkout/**', build: () => priv('Xác nhận đặt hàng', <Lazy.CheckoutPage />, ['CHECKOUT.START']) },
  { pattern: 'auction-wins/**', build: () => priv('Lô đấu giá đã thắng', <Lazy.AuctionWinsPage />, ['ORDER.LIST']) },
  { pattern: 'orders', build: () => priv('Đơn hàng', <Lazy.OrdersPage />, ['ORDER.LIST']) },
  { pattern: 'payment-return/**', build: () => ({ kind: 'public', element: <Lazy.PaymentReturnPage /> }) },
  { pattern: 'orders/:id/pay/**', build: ({ id }) => priv('Thanh toán', <Lazy.PaymentPage id={id} />, ['ORDER.VIEW']) },
  { pattern: 'orders/:id/invoice/**', build: ({ id }) => priv('Chứng từ giao dịch', <Lazy.InvoicePage id={id} />, ['INVOICE.VIEW']) },
  { pattern: 'orders/:id/**', build: ({ id }) => priv('Chi tiết đơn', <Lazy.OrderPage id={id} />, ['ORDER.VIEW']) },

  { pattern: 'seller/products/new/**', build: () => priv('Tạo sản phẩm', <Lazy.ProductEditorPage />, ['PRODUCT.CREATE']) },
  { pattern: 'seller/products/:id/edit/**', build: ({ id }) => priv('Sửa sản phẩm', <Lazy.ProductEditorPage id={id} />, ['PRODUCT.UPDATE']) },
  { pattern: 'seller/products/**', build: () => priv('Sản phẩm', <Lazy.SellerProductsPage />, ['PRODUCT.CREATE']) },
  { pattern: 'seller/inventory/adjust/**', build: () => priv('Điều chỉnh tồn', <Lazy.AdjustmentPage />, ['INVENTORY.ADJUST']) },
  { pattern: 'seller/inventory/ledger/**', build: () => priv('Sổ cái tồn', <Lazy.LedgerPage />, ['INVENTORY.ADJUST']) },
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

  { pattern: 'operations/orders/:id/**', build: ({ id }) => priv('Hồ sơ đơn', <Lazy.OrderPage id={id} />, ['ORDER.VIEW']) },
  { pattern: 'operations/orders', build: () => priv('Tất cả đơn', <Lazy.OrdersPage forceView="operations" base="operations/orders" />, ['ORDER.VIEW_ALL']) },
  { pattern: 'operations/cases/**', build: () => priv('Hồ sơ khiếu nại & hoàn tiền', <Lazy.StaffCasesPage />, ['CASE.HANDLE', 'CASE.MANAGE_ALL']) },
  { pattern: 'operations/sellers/**', build: () => priv('Cấp tin cậy người bán', <Lazy.StaffSellersPage />,['SELLER.VERIFY']) },
  { pattern: 'operations/payout-holds/**', build: () => priv('Giữ tiền & duyệt giải ngân', <Lazy.StaffPayoutHoldsPage />, ['PAYABLE.HOLD']) },
  { pattern: 'operations/seller-applications/**', build: () => priv('Duyệt hồ sơ bán hàng', <Lazy.SellerApplicationsPage />, ['SELLER_APPLICATION.REVIEW']) },
  { pattern: 'operations/moderation/**', build: () => priv('Kiểm duyệt sản phẩm', <Lazy.ModerationPage />, ['PRODUCT.MODERATE']) },
  { pattern: 'operations', build: () => priv('Hàng đợi ngoại lệ', <Lazy.OperationsPage />, ['EVENT_LOG.VIEW']) },

  { pattern: 'admin/users/**', build: () => priv('Người dùng', <Lazy.AdminUsersPage />, ['USER.LIST']) },
  { pattern: 'admin/roles/**', build: () => priv('Phân quyền', <Lazy.AdminRolesPage />, ['ROLE.LIST']) },
  { pattern: 'admin/refunds/**', build: () => priv('Duyệt hoàn tiền', <Lazy.RefundsPage />, ['REFUND.APPROVE']) },
  { pattern: 'admin/payables/**', build: () => priv('Công nợ người bán', <Lazy.AdminPayablesPage />, ['PAYOUT.APPROVE']) },
  { pattern: 'admin/categories/**', build: () => priv('Danh mục', <Lazy.AdminCategoriesPage />, ['CATEGORY.MANAGE']) },
  { pattern: 'admin/auction-events/**', build: () => priv('Mở phiên đấu giá chung', <Lazy.AdminEventPage />, ['AUCTION.SUSPEND']) },
  { pattern: 'admin/audit/**', build: () => priv('Audit', <Lazy.AuditPage />, ['AUDIT_LOG.VIEW']) },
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
  for (const entry of TABLE) {
    const params = matchPattern(entry.pattern, parts);
    if (params) return entry.build(params);
  }
  return null;
}

export const allowed = (route: Extract<RouteDef, { kind: 'private' }>, can: (permission: string) => boolean) => !route.need || route.need.some(can);
