import { isHiddenPage } from '../../shared/lib/hiddenPages';
import type { Workspace } from '../../features/identity/workspaces';

export interface NavItem {
  label: string;
  icon: string;
  to: string;
  need?: string[];
  match?: string[];
  /** Only while the Seller is not approved yet: an approved Seller has nothing to do there. */
  pendingOnly?: boolean;
}

export interface NavGroup {
  title: string;
  icon: string;
  /** When true, clicking opens the single item directly without an accordion toggle. */
  direct?: boolean;
  items: NavItem[];
}

const BRAND = 'Living Vault';

const staffAccount: NavGroup = {
  title: 'Tài khoản',
  icon: 'manage_accounts',
  items: [
    { label: 'Hồ sơ', icon: 'badge', to: 'profile', match: ['profile'] },
    { label: 'Thông báo', icon: 'notifications', to: 'notifications', match: ['notifications'] },
    { label: 'Phiên đăng nhập & bảo mật', icon: 'shield_lock', to: 'security' },
    { label: 'Chính sách và quy định', icon: 'policy', to: 'policies' },
  ],
};

const supportGroups: NavGroup[] = [
  {
    title: 'Vận hành đơn hàng',
    icon: 'inventory_2',
    items: [
      { label: 'Hàng đợi đối soát', icon: 'inbox', to: 'operations', need: ['EVENT_LOG.VIEW'], match: ['operations'] },
      { label: 'Tất cả đơn hàng', icon: 'receipt_long', to: 'operations/orders', need: ['ORDER.VIEW_ALL'], match: ['operations/orders'] },
    ],
  },
  {
    title: 'Hậu mãi',
    icon: 'support_agent',
    items: [
      { label: 'Hồ sơ khiếu nại & hủy', icon: 'support_agent', to: 'operations/cases', need: ['CASE.HANDLE', 'CASE.MANAGE_ALL'] },
      { label: 'Hộp thư hỗ trợ', icon: 'forum', to: 'operations/conversations', need: ['CASE.HANDLE', 'CASE.MANAGE_ALL'], match: ['operations/conversations'] },
    ],
  },
  {
    title: 'Kiểm duyệt',
    icon: 'fact_check',
    items: [
      { label: 'Duyệt hồ sơ bán hàng', icon: 'how_to_reg', to: 'operations/seller-applications', need: ['SELLER_APPLICATION.REVIEW'] },
      { label: 'Cấp tin cậy người bán', icon: 'verified_user', to: 'operations/sellers', need: ['SELLER.VERIFY'], match: ['operations/sellers'] },
      { label: 'Giữ tiền & duyệt giải ngân', icon: 'lock_clock', to: 'operations/payout-holds', need: ['PAYABLE.HOLD'], match: ['operations/payout-holds'] },
      { label: 'Kiểm duyệt sản phẩm', icon: 'fact_check', to: 'operations/moderation', need: ['PRODUCT.MODERATE'] },
      { label: 'Giám định hồ sơ hiện vật', icon: 'description', to: 'operations/dossier-appraisals', need: ['PRODUCT.MODERATE'] },
      { label: 'Kiểm duyệt đánh giá', icon: 'rate_review', to: 'operations/review-moderation', need: ['PRODUCT.MODERATE'] },
    ],
  },
];

export const NAV: Record<Workspace, { brand: string; groups: NavGroup[] }> = {
  buyer: {
    brand: BRAND,
    groups: [
      {
        title: 'Tổng quan',
        icon: 'dashboard',
        direct: true,
        items: [
          { label: 'Tổng quan', icon: 'dashboard', to: 'dashboard', need: ['ORDER.LIST'], match: ['dashboard'] },
        ],
      },
      {
        title: 'Mua sắm & Đơn hàng',
        icon: 'shopping_bag',
        items: [
          { label: 'Giỏ hàng & Đặt hàng', icon: 'shopping_bag', to: 'cart', need: ['CART.MANAGE'], match: ['cart', 'checkout'] },
          { label: 'Đơn hàng của tôi', icon: 'receipt_long', to: 'orders', need: ['ORDER.LIST'], match: ['orders'] },
          { label: 'Khiếu nại, hủy & hoàn tiền', icon: 'support_agent', to: 'cases', need: ['CASE.OPEN'] },
          { label: 'Cửa hàng đã theo dõi', icon: 'storefront', to: 'followed-shops', need: ['CART.MANAGE'] },
        ],
      },
      {
        title: 'Đấu giá & Tài chính',
        icon: 'gavel',
        items: [
          { label: 'Phiên đang theo dõi', icon: 'bookmarks', to: 'auction-watch', need: ['AUCTION.BID'] },
          { label: 'Phiên đấu giá đã thắng', icon: 'gavel', to: 'auction-wins', need: ['AUCTION.BID'] },
          { label: 'Ví của tôi', icon: 'account_balance_wallet', to: 'wallet', need: ['WALLET.VIEW'], match: ['wallet'] },
          { label: 'Uy tín của tôi', icon: 'verified_user', to: 'reputation', need: ['REPUTATION.VIEW'], match: ['reputation'] },
        ],
      },
      {
        title: 'Tài khoản & Tiện ích',
        icon: 'manage_accounts',
        items: [
          { label: 'Hồ sơ nhà sưu tầm', icon: 'badge', to: 'profile', match: ['profile'] },
          { label: 'Sổ địa chỉ', icon: 'home_pin', to: 'addresses', need: ['ADDRESS.MANAGE'], match: ['addresses'] },
          { label: 'Tìm kiếm đã lưu', icon: 'bookmark', to: 'saved-searches', need: ['CART.MANAGE'] },
          { label: 'Tin nhắn', icon: 'chat', to: 'messages', need: ['CART.MANAGE'], match: ['messages'] },
          { label: 'Thông báo', icon: 'notifications', to: 'notifications', match: ['notifications'] },
          { label: 'Phiên đăng nhập & bảo mật', icon: 'shield_lock', to: 'security' },
          { label: 'Chính sách và quy định', icon: 'policy', to: 'policies' },
        ],
      },
    ],
  },
  seller: {
    brand: BRAND,
    groups: [
      {
        title: 'Tổng quan',
        icon: 'dashboard',
        direct: true,
        items: [
          { label: 'Tổng quan', icon: 'dashboard', to: 'seller/dashboard', need: ['PRODUCT.CREATE'], match: ['seller/dashboard'] },
        ],
      },
      {
        title: 'Đăng ký bán hàng',
        icon: 'storefront',
        items: [
          { label: 'Hồ sơ đăng ký bán hàng', icon: 'storefront', to: 'seller-application', need: ['SELLER_APPLICATION.SUBMIT'], match: ['seller-application'], pendingOnly: true },
        ],
      },
      {
        title: 'Quản lý sản phẩm',
        icon: 'inventory_2',
        items: [
          { label: 'Danh sách sản phẩm', icon: 'inventory_2', to: 'seller/products', need: ['PRODUCT.CREATE'], match: ['seller/products'] },
          { label: 'Chiến dịch giảm giá', icon: 'sell', to: 'seller/coupons', need: ['COUPON.SHOP'], match: ['seller/coupons'] },
          { label: 'Đăng bán (giá cố định)', icon: 'library_add', to: 'seller/products/new?mode=sale', need: ['PRODUCT.CREATE'] },
          { label: 'Đăng đấu giá (độc bản)', icon: 'gavel', to: 'seller/products/new?mode=auction', need: ['PRODUCT.CREATE'] },
        ],
      },
      {
        title: 'Quản lý kho hàng',
        icon: 'warehouse',
        items: [
          { label: 'Tồn kho', icon: 'warehouse', to: 'seller/inventory', need: ['INVENTORY.ADJUST'], match: ['seller/inventory'] },
          { label: 'Điều chỉnh tồn', icon: 'tune', to: 'seller/inventory/adjust', need: ['INVENTORY.ADJUST'] },
          { label: 'Lịch sử tồn kho', icon: 'lock_clock', to: 'seller/inventory/ledger', need: ['INVENTORY.ADJUST'] },
          { label: 'Địa điểm lấy hàng', icon: 'pin_drop', to: 'seller/pickup', need: ['PRODUCT.CREATE'] },
        ],
      },
      {
        title: 'Xử lý đơn hàng',
        icon: 'local_shipping',
        items: [
          { label: 'Chờ chuẩn bị & giao', icon: 'schedule', to: 'seller/fulfillment', need: ['ORDER.LIST'], match: ['seller/fulfillment', 'seller/orders'] },
          { label: 'Vận đơn', icon: 'local_shipping', to: 'seller/shipments', need: ['ORDER.LIST'] },
          { label: 'Khiếu nại & hủy đơn', icon: 'support_agent', to: 'seller/cases', need: ['CASE.RESPOND'] },
          { label: 'Tin nhắn', icon: 'chat', to: 'messages', need: ['CASE.RESPOND'], match: ['messages'] },
          { label: 'Khoản thanh toán', icon: 'account_balance', to: 'seller/payables', need: ['PAYABLE.VIEW'] },
          { label: 'Số dư & rút tiền', icon: 'account_balance_wallet', to: 'seller/funds', need: ['PAYABLE.VIEW'], match: ['seller/funds'] },
          { label: 'Cấp tin cậy & gói', icon: 'workspace_premium', to: 'seller/program', need: ['SELLER.PROGRAM.VIEW'], match: ['seller/program'] },
          { label: 'Báo cáo bán hàng', icon: 'monitoring', to: 'seller/reports', need: ['PAYABLE.VIEW'], match: ['seller/reports'] },
        ],
      },
      {
        title: 'Phiên đấu giá',
        icon: 'gavel',
        items: [
          { label: 'Quản lý phiên', icon: 'gavel', to: 'seller/auctions', need: ['AUCTION.CREATE'], match: ['seller/auctions'] },
          { label: 'Tạo phiên đấu giá', icon: 'add_circle', to: 'seller/auctions/new', need: ['AUCTION.CREATE'] },
        ],
      },
      {
        title: 'Tài khoản',
        icon: 'manage_accounts',
        items: [
          { label: 'Hồ sơ', icon: 'badge', to: 'profile', match: ['profile'] },
          { label: 'Sổ địa chỉ', icon: 'home_pin', to: 'addresses', need: ['ADDRESS.MANAGE'], match: ['addresses'] },
          { label: 'Thông báo', icon: 'notifications', to: 'notifications', match: ['notifications'] },
          { label: 'Phiên đăng nhập & bảo mật', icon: 'shield_lock', to: 'security' },
          { label: 'Chính sách và quy định', icon: 'policy', to: 'policies' },
        ],
      },
    ],
  },
  operations: {
    brand: BRAND,
    groups: [
      {
        title: 'Tổng quan',
        icon: 'dashboard',
        direct: true,
        items: [
          { label: 'Tổng quan', icon: 'dashboard', to: 'operations/dashboard', need: ['EVENT_LOG.VIEW'], match: ['operations/dashboard'] },
        ],
      },
      ...supportGroups,
      staffAccount,
    ],
  },
  admin: {
    brand: BRAND,
    groups: [
      {
        title: 'Tổng quan',
        icon: 'dashboard',
        direct: true,
        items: [
          { label: 'Tổng quan', icon: 'dashboard', to: 'admin/dashboard', need: ['USER.LIST'], match: ['admin/dashboard'] },
        ],
      },
      {
        title: 'Quản trị hệ thống',
        icon: 'admin_panel_settings',
        items: [
          { label: 'Quản lý người dùng', icon: 'group', to: 'admin/users', need: ['USER.LIST'] },
          { label: 'Phân quyền & vai trò', icon: 'admin_panel_settings', to: 'admin/roles', need: ['ROLE.LIST'] },
          { label: 'Danh mục sản phẩm', icon: 'category', to: 'admin/categories', need: ['CATEGORY.MANAGE'] },
          { label: 'Duyệt hoàn tiền', icon: 'currency_exchange', to: 'admin/refunds', need: ['REFUND.APPROVE'] },
          { label: 'Chiến dịch giảm giá', icon: 'sell', to: 'admin/coupons', need: ['COUPON.MANAGE'], match: ['admin/coupons'] },
          { label: 'Lịch phiên đấu giá', icon: 'calendar_month', to: 'admin/auction-calendar', need: ['AUCTION.SUSPEND'], match: ['admin/auction-calendar'] },
          { label: 'Mở phiên đấu giá chung', icon: 'event', to: 'admin/auction-events', need: ['AUCTION.SUSPEND'], match: ['admin/auction-events'] },
          { label: 'Công nợ người bán (xem)', icon: 'payments', to: 'admin/payables', need: ['PAYOUT.APPROVE'] },
          { label: 'Nhật ký kiểm toán', icon: 'history', to: 'admin/audit', need: ['AUDIT_LOG.VIEW'] },
        ],
      },
      ...supportGroups,
      staffAccount,
    ],
  },
};

for (const workspace of Object.values(NAV)) {
  workspace.groups = workspace.groups.map((group) => ({
    ...group,
    items: group.items.filter((item) => !isHiddenPage(item.to)),
  }));
}

/**
 * The one menu entry that stands for the current page. Several entries may point into the same area (a list, its "new" form, its ledger),
 * so a prefix match alone would light them all: every candidate scores by how much of the path it matches and the best one wins.
 * An entry whose link carries a query (`?mode=auction`) only wins while the page has that query; a page without it falls back to the first such entry.
 */
export function activeNavItem(groups: readonly NavGroup[], path: string, query: URLSearchParams): NavItem | null {
  let best: NavItem | null = null;
  let bestScore = 0;
  for (const g of groups) {
    for (const item of g.items) {
      const [base, qs = ''] = item.to.split('?');
      const wanted = [...new URLSearchParams(qs).entries()];
      let score = 0;
      for (const p of [base, ...(item.match ?? [])]) {
        if (path === p) score = Math.max(score, 1000 + p.length);
        else if (path.startsWith(p + '/')) score = Math.max(score, p.length);
      }
      if (score === 0) continue;
      if (wanted.length && path === base) {
        if (wanted.every(([k, v]) => query.get(k) === v)) score += 500;
        else if (wanted.some(([k]) => query.has(k))) continue;
        else score -= 1;
      }
      if (score > bestScore) {
        best = item;
        bestScore = score;
      }
    }
  }
  return best;
}
