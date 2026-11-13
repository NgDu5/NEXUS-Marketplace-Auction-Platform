import type { Workspace } from '../../features/identity/workspaces';
export interface NavItem { label: string; icon: string; to: string; need?: string[]; match?: string[] }
export interface NavGroup { title: string; items: NavItem[] }

const BRAND = 'Midnight Auction';

const buyerAccount: NavGroup = { title: 'Tài khoản', items: [
  { label: 'Hồ sơ nhà sưu tập', icon: 'badge', to: 'profile', match: ['profile'] },
  { label: 'Sổ địa chỉ', icon: 'home_pin', to: 'addresses', need: ['ADDRESS.MANAGE'], match: ['addresses'] },
  { label: 'Thông báo', icon: 'notifications', to: 'notifications', match: ['notifications'] },
  { label: 'Phiên đăng nhập & bảo mật', icon: 'shield_lock', to: 'security' },
] };

const staffAccount: NavGroup = { title: 'Tài khoản', items: [
  { label: 'Hồ sơ', icon: 'badge', to: 'profile', match: ['profile'] },
  { label: 'Thông báo', icon: 'notifications', to: 'notifications', match: ['notifications'] },
  { label: 'Phiên đăng nhập & bảo mật', icon: 'shield_lock', to: 'security' },
] };

const supportGroups: NavGroup[] = [
  { title: 'Vận hành đơn hàng', items: [
    { label: 'Hàng đợi ngoại lệ', icon: 'inbox', to: 'operations', need: ['EVENT_LOG.VIEW'], match: ['operations'] },
    { label: 'Tất cả đơn hàng', icon: 'receipt_long', to: 'operations/orders', need: ['ORDER.VIEW_ALL'], match: ['operations/orders'] },
  ] },
  { title: 'Hậu mãi', items: [
    { label: 'Hồ sơ khiếu nại & hủy', icon: 'support_agent', to: 'operations/cases', need: ['CASE.HANDLE', 'CASE.MANAGE_ALL'] },
  ] },
  { title: 'Kiểm duyệt', items: [
    { label: 'Duyệt hồ sơ bán hàng', icon: 'how_to_reg', to: 'operations/seller-applications', need: ['SELLER_APPLICATION.REVIEW'] },
    { label: 'Cấp tin cậy người bán', icon: 'verified_user', to: 'operations/sellers', need: ['SELLER.VERIFY'], match: ['operations/sellers'] },
    { label: 'Giữ tiền & duyệt giải ngân', icon: 'lock_clock', to: 'operations/payout-holds', need: ['PAYABLE.HOLD'], match: ['operations/payout-holds'] },
    { label: 'Kiểm duyệt sản phẩm', icon: 'fact_check', to: 'operations/moderation', need: ['PRODUCT.MODERATE'] },
  ] },
];

export const NAV: Record<Workspace, { brand: string; groups: NavGroup[] }> = {
  buyer: {
    brand: BRAND,
    groups: [
      { title: 'Hệ thống mua hàng', items: [
        { label: 'Giỏ hàng & Đặt hàng', icon: 'shopping_bag', to: 'cart', need: ['CART.MANAGE'], match: ['cart', 'checkout'] },
        { label: 'Đơn hàng của tôi', icon: 'receipt_long', to: 'orders', need: ['ORDER.LIST'], match: ['orders'] },
        { label: 'Lô đấu giá đã thắng', icon: 'gavel', to: 'auction-wins', need: ['AUCTION.BID'] },
        { label: 'Ví của tôi', icon: 'account_balance_wallet', to: 'wallet', need: ['WALLET.VIEW'], match: ['wallet'] },
        { label: 'Uy tín của tôi', icon: 'verified_user', to: 'reputation', need: ['REPUTATION.VIEW'], match: ['reputation'] },
      ] },
      buyerAccount,
    ],
  },
  seller: {
    brand: BRAND,
    groups: [
      { title: 'Đăng ký bán hàng', items: [
        { label: 'Hồ sơ đăng ký bán hàng', icon: 'storefront', to: 'seller-application', need: ['SELLER_APPLICATION.SUBMIT'], match: ['seller-application'] },
      ] },
      { title: 'Quản lý sản phẩm', items: [
        { label: 'Danh sách sản phẩm', icon: 'inventory_2', to: 'seller/products', need: ['PRODUCT.CREATE'], match: ['seller/products'] },
        { label: 'Đăng bán (giá cố định)', icon: 'library_add', to: 'seller/products/new?mode=sale', need: ['PRODUCT.CREATE'] },
        { label: 'Đăng đấu giá (độc bản)', icon: 'gavel', to: 'seller/products/new?mode=auction', need: ['PRODUCT.CREATE'] },
      ] },
      { title: 'Quản lý kho hàng', items: [
        { label: 'Tồn kho', icon: 'warehouse', to: 'seller/inventory', need: ['INVENTORY.ADJUST'], match: ['seller/inventory'] },
        { label: 'Điều chỉnh tồn', icon: 'tune', to: 'seller/inventory/adjust', need: ['INVENTORY.ADJUST'] },
        { label: 'Sổ cái & hàng giữ chỗ', icon: 'lock_clock', to: 'seller/inventory/ledger', need: ['INVENTORY.ADJUST'] },
        { label: 'Địa điểm lấy hàng', icon: 'pin_drop', to: 'seller/pickup', need: ['PRODUCT.CREATE'] },
      ] },
      { title: 'Xử lý đơn hàng', items: [
        { label: 'Chờ chuẩn bị & giao', icon: 'schedule', to: 'seller/fulfillment', need: ['ORDER.LIST'], match: ['seller/fulfillment', 'seller/orders'] },
        { label: 'Vận đơn mô phỏng', icon: 'local_shipping', to: 'seller/shipments', need: ['ORDER.LIST'] },
        { label: 'Khiếu nại & hủy đơn', icon: 'support_agent', to: 'seller/cases', need: ['CASE.RESPOND'] },
        { label: 'Khoản thanh toán', icon: 'account_balance', to: 'seller/payables', need: ['PAYABLE.VIEW'] },
        { label: 'Số dư & rút tiền', icon: 'account_balance_wallet', to: 'seller/funds', need: ['PAYABLE.VIEW'], match: ['seller/funds'] },
        { label: 'Cấp tin cậy & gói', icon: 'workspace_premium', to: 'seller/program', need: ['SELLER.PROGRAM.VIEW'], match: ['seller/program'] },
        { label: 'Báo cáo bán hàng', icon: 'monitoring', to: 'seller/reports', need: ['PAYABLE.VIEW'], match: ['seller/reports'] },
      ] },
      { title: 'Phiên đấu giá', items: [
        { label: 'Quản lý phiên', icon: 'gavel', to: 'seller/auctions', need: ['AUCTION.CREATE'], match: ['seller/auctions'] },
        { label: 'Tạo phiên đấu giá', icon: 'add_circle', to: 'seller/auctions/new', need: ['AUCTION.CREATE'] },
      ] },
      { title: 'Tài khoản', items: [
        { label: 'Hồ sơ', icon: 'badge', to: 'profile', match: ['profile'] },
        { label: 'Sổ địa chỉ', icon: 'home_pin', to: 'addresses', need: ['ADDRESS.MANAGE'], match: ['addresses'] },
        { label: 'Thông báo', icon: 'notifications', to: 'notifications', match: ['notifications'] },
        { label: 'Phiên đăng nhập & bảo mật', icon: 'shield_lock', to: 'security' },
      ] },
    ],
  },
  operations: { brand: BRAND, groups: [...supportGroups, staffAccount] },
  admin: {
    brand: BRAND,
    groups: [
      { title: 'Quản trị hệ thống', items: [
        { label: 'Quản lý người dùng', icon: 'group', to: 'admin/users', need: ['USER.LIST'] },
        { label: 'Phân quyền & vai trò', icon: 'admin_panel_settings', to: 'admin/roles', need: ['ROLE.LIST'] },
        { label: 'Danh mục sản phẩm', icon: 'category', to: 'admin/categories', need: ['CATEGORY.MANAGE'] },
        { label: 'Duyệt hoàn tiền', icon: 'currency_exchange', to: 'admin/refunds', need: ['REFUND.APPROVE'] },
        { label: 'Mở phiên đấu giá chung', icon: 'event', to: 'admin/auction-events', need: ['AUCTION.SUSPEND'], match: ['admin/auction-events'] },
        { label: 'Công nợ người bán (xem)', icon: 'payments', to: 'admin/payables', need: ['PAYOUT.APPROVE'] },
        { label: 'Nhật ký kiểm toán', icon: 'history', to: 'admin/audit', need: ['AUDIT_LOG.VIEW'] },
      ] },
      ...supportGroups,
      staffAccount,
    ],
  },
};
