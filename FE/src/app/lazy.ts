import { lazy, type ComponentType } from 'react';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const named = <M extends Record<string, any>>(load: () => Promise<M>, name: keyof M) => lazy(() => load().then((m) => ({ default: m[name] as ComponentType<any> })));

const preview = () => import('../stitch/DesignPreview');
export const DesignGalleryPage = named(preview, 'DesignGalleryPage');
export const DesignPreviewPage = named(preview, 'DesignPreviewPage');

const sellerProducts = () => import('../features/catalog/pages/seller');
export const SellerProductsPage = named(sellerProducts, 'SellerProductsPage');
export const ProductEditorPage = named(sellerProducts, 'ProductEditorPage');
export const AdminCategoriesPage = named(sellerProducts, 'AdminCategoriesPage');

const account = () => import('../features/identity/pages/account');
export const ProfilePage = named(account, 'ProfilePage');
export const SecurityPage = named(account, 'SecurityPage');
export const AddressBookPage = named(account, 'AddressBookPage');
export const SellerApplicationPage = named(account, 'SellerApplicationPage');
export const NotificationsPage = named(() => import('../features/notifications/NotificationsPage'), 'NotificationsPage');
const admin = () => import('../features/identity/pages/admin');
export const AdminUsersPage = named(admin, 'AdminUsersPage');
export const AdminRolesPage = named(admin, 'AdminRolesPage');

export const SellerCouponsPage = named(() => import('../features/checkout/pages/AdminCouponsPage'), 'SellerCouponsPage');
export const MessagesPage = named(() => import('../features/chat/pages/MessagesPage'), 'MessagesPage');
export const StaffConversationsPage = named(() => import('../features/chat/pages/MessagesPage'), 'StaffConversationsPage');
export const SupportWidget = named(() => import('../features/chat/components/SupportWidget'), 'SupportWidget');
export const BuyerCasesPage = named(() => import('../features/aftersales/pages/BuyerCasesPage'), 'BuyerCasesPage');
export const AdminCouponsPage = named(() => import('../features/checkout/pages/AdminCouponsPage'), 'AdminCouponsPage');
export const RecentlyViewedPage = named(() => import('../features/catalog/pages/RecentlyViewedPage'), 'RecentlyViewedPage');
export const FollowedShopsPage = named(() => import('../features/catalog/pages/FollowedShopsPage'), 'FollowedShopsPage');
export const SavedSearchesPage = named(() => import('../features/catalog/pages/SavedSearchesPage'), 'SavedSearchesPage');
export const ReviewModerationPage = named(() => import('../features/reputation/pages/ReviewModerationPage'), 'ReviewModerationPage');
export const PoliciesPage = named(() => import('../features/legal/PoliciesPage'), 'PoliciesPage');
export const BuyerDashboardPage = named(() => import('../features/dashboard/pages/BuyerDashboardPage'), 'BuyerDashboardPage');
export const SellerDashboardPage = named(() => import('../features/dashboard/pages/SellerDashboardPage'), 'SellerDashboardPage');
export const SupportDashboardPage = named(() => import('../features/dashboard/pages/SupportDashboardPage'), 'SupportDashboardPage');
export const AdminDashboardPage = named(() => import('../features/dashboard/pages/AdminDashboardPage'), 'AdminDashboardPage');
export const WatchedAuctionsPage = named(() => import('../features/auctions/pages/WatchedAuctionsPage'), 'WatchedAuctionsPage');
export const AdminCalendarPage = named(() => import('../features/auctions/pages/AdminCalendarPage'), 'AdminCalendarPage');
export const AdminEventPage = named(() => import('../features/auctions/pages/AdminEventPage'), 'AdminEventPage');

export const ReputationPage = named(() => import('../features/reputation/pages/account'), 'ReputationPage');
const funds = () => import('../features/funds/pages');
export const SellerFundsPage = named(funds, 'SellerFundsPage');
export const SalesReportPage = named(funds, 'SalesReportPage');
export const WalletPage = named(() => import('../features/wallet/pages/WalletPage'), 'WalletPage');

const checkout = () => import('../features/checkout/pages');
export const CartPage = named(checkout, 'CartPage');
export const CheckoutPage = named(checkout, 'CheckoutPage');

const orders = () => import('../features/orders/pages');
export const OrdersPage = named(orders, 'OrdersPage');
export const OrderPage = named(orders, 'OrderPage');
export const InvoicePage = named(orders, 'InvoicePage');
const payments = () => import('../features/payments/pages');
export const PaymentPage = named(payments, 'PaymentPage');
export const PaymentReturnPage = named(payments, 'PaymentReturnPage');
export const RefundsPage = named(payments, 'RefundsPage');
export const SellerPayablesPage = named(payments, 'SellerPayablesPage');
export const AdminPayablesPage = named(payments, 'AdminPayablesPage');

const fulfillment = () => import('../features/fulfillment/pages');
export const FulfillmentPage = named(fulfillment, 'FulfillmentPage');
export const ShipmentsPage = named(fulfillment, 'ShipmentsPage');

export const AuctionWinsPage = named(() => import('../features/auctions/pages/wins'), 'AuctionWinsPage');
const sellerAuctions = () => import('../features/auctions/pages/seller');
export const SellerAuctionsPage = named(sellerAuctions, 'SellerAuctionsPage');
export const AuctionEditorPage = named(sellerAuctions, 'AuctionEditorPage');

const inventory = () => import('../features/inventory/pages');
export const InventoryPage = named(inventory, 'InventoryPage');
export const AdjustmentPage = named(inventory, 'AdjustmentPage');
export const LedgerPage = named(inventory, 'LedgerPage');
export const PickupPage = named(inventory, 'PickupPage');

const aftersales = () => import('../features/aftersales/pages');
export const SellerCasesPage = named(aftersales, 'SellerCasesPage');
export const StaffCasesPage = named(aftersales, 'StaffCasesPage');

const operations = () => import('../features/operations/pages');
export const OperationsPage = named(operations, 'OperationsPage');
export const AuditPage = named(operations, 'AuditPage');
export const SellerApplicationsPage = named(operations, 'SellerApplicationsPage');
const program = () => import('../features/program/pages/SellerProgramPage');
export const SellerProgramPage = named(program, 'SellerProgramPage');
const staff = () => import('../features/program/pages/StaffPages');
export const StaffSellersPage = named(staff, 'StaffSellersPage');
export const StaffPayoutHoldsPage = named(staff, 'StaffPayoutHoldsPage');
export const ModerationPage = named(operations, 'ModerationPage');
export const DossierAppraisalsPage = named(operations, 'DossierAppraisalsPage');
