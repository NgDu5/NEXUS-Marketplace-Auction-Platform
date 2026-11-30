export const labels: Record<string, string> = {
  ACTIVE: 'Đang mở', DRAFT: 'Nháp', INACTIVE: 'Ngừng bán', ARCHIVED: 'Lưu trữ', NEW: 'Mới', USED: 'Đã sử dụng',
  AWAITING_PAYMENT: 'Chờ thanh toán', PAID: 'Đang chuẩn bị', PREPARING: 'Đang chuẩn bị', IN_DELIVERY: 'Đang giao', COMPLETED: 'Hoàn tất', CANCELLED: 'Đã hủy',
  INITIATED: 'Đã tạo yêu cầu', PENDING: 'Đang xác minh', UNKNOWN: 'Chờ đối soát', SUCCEEDED: 'Thành công', FAILED: 'Thất bại xác định',
  SCHEDULED: 'Đã lên lịch', WON: 'Đã chốt người thắng', NO_BIDS: 'Không có lượt đặt giá', RESERVE_NOT_MET: 'Chưa đạt giá sàn', PAYMENT_EXPIRED: 'Hết hạn thanh toán',
  AWAITING_HANDOFF: 'Chờ bàn giao', HANDED_OVER: 'Đã bàn giao', IN_TRANSIT: 'Đang vận chuyển', DELIVERED: 'Đã giao', DELIVERY_FAILED: 'Giao thất bại',
  BUYER: 'Người mua', SELLER: 'Người bán', SUPPORT: 'Hỗ trợ', ADMIN: 'Quản trị', DISABLED: 'Bị khóa', REQUIRED: 'Cần đối soát', NONE: 'Không có',
  EXPIRED: 'Hết hạn', REVOKED: 'Đã thu hồi', CURRENT: 'Phiên này', FIXED_PRICE: 'Mua ngay', AUCTION: 'Đấu giá',
  INTAKE: 'Nhập ban đầu', ADJUST: 'Điều chỉnh', RESERVE: 'Giữ hàng', TRANSFER: 'Chuyển giữ hàng', RELEASE: 'Nhả giữ hàng', SHIP: 'Xuất bàn giao',
  OPERATIONS: 'Vận hành', SYSTEM: 'Hệ thống',
  OPEN: 'Mở', IN_REVIEW: 'Đang xem xét', AWAITING_RETURN: 'Chờ trả hàng', RESOLVED: 'Đã xử lý', HELD: 'Đang giữ', RELEASED: 'Đã gỡ giữ',
  REFUNDED: 'Đã hoàn tiền', APPROVED: 'Đã duyệt', REJECTED: 'Bị từ chối', INDIVIDUAL: 'Cá nhân', HOUSEHOLD: 'Hộ kinh doanh', BUSINESS: 'Doanh nghiệp', BOTH: 'Cả hai',
};
export const actionLabels: Record<string, string> = {
  'ORDER.CREATED': 'Tạo đơn & giữ hàng', 'ORDER.CANCELLED': 'Hủy đơn', 'ORDER.PREPARING': 'Bắt đầu chuẩn bị', 'PAYMENT.START': 'Tạo lần thanh toán',
  'PAYMENT.VERIFIED_CALLBACK': 'Kết quả thanh toán đã xác minh', 'PAYMENT.QUERY_UNKNOWN': 'Truy vấn chưa có kết quả', 'PAYMENT.REVIEW_REQUIRED': 'Mở đối soát tài chính',
  'SHIPMENT.REQUESTED': 'Yêu cầu vận đơn', 'SHIPMENT.VERIFIED_LABEL': 'Kết quả vận đơn', 'SHIPMENT.CARRIER_EVENT': 'Sự kiện vận chuyển',
  'AUCTION.SCHEDULED': 'Lên lịch phiên', 'AUCTION.SETTLED': 'Chốt người thắng', 'AUCTION.NO_BIDS': 'Phiên không có lượt đặt', 'AUCTION.PAYMENT_EXPIRED': 'Hết hạn thanh toán người thắng',
  'DEMO.SETUP': 'Dữ liệu khởi tạo',
  'ORDER.COMPLETED': 'Hoàn tất đơn', 'ORDER.EVIDENCE_ADDED': 'Thêm ảnh bằng chứng của đơn', 'ORDER.REFUNDED': 'Hoàn tiền đơn',
  'PAYMENT.CALLBACK_REJECTED': 'Từ chối thông báo thanh toán không hợp lệ', 'PAYMENT.EXTRA_CAPTURE': 'Thu thừa, chuyển sang đối soát', 'PAYMENT.REVIEW_RESOLVED': 'Đã xử lý đối soát tài chính',
  'PAYMENT.SIMULATION_RETIRED': 'Đóng lần thanh toán cũ', 'PAYMENT.WALLET_PAID': 'Thanh toán bằng ví',
  'AUCTION.BOUGHT_NOW': 'Mua ngay trong phiên', 'AUCTION.CANCELLED': 'Dừng phiên đấu giá', 'AUCTION.RELISTED': 'Tự đăng lại sản phẩm', 'AUCTION.RELIST_STOPPED': 'Dừng tự đăng lại', 'AUCTION.RESERVE_NOT_MET': 'Phiên kết thúc chưa đạt giá sàn',
  'AUCTION_EVENT.DEMO_CREATED': 'Admin mở phiên tùy chỉnh', 'AUCTION_EVENT.MONTH_OPENED': 'Admin mở lịch phiên theo tháng', 'AUCTION_EVENT.MOVED': 'Admin dời ngày phiên',
  'PRODUCT.CREATE': 'Đăng sản phẩm', 'PRODUCT.UPDATE': 'Sửa sản phẩm', 'PRODUCT.SUBMITTED': 'Gửi duyệt sản phẩm', 'PRODUCT.APPROVED': 'Duyệt sản phẩm', 'PRODUCT.REJECTED': 'Từ chối sản phẩm',
  'PRODUCT.DOSSIER_UPDATED': 'Lưu hồ sơ hiện vật', 'PRODUCT.DOSSIER_CHECKED': 'Đối chiếu tài liệu hiện vật',
  'PRODUCT.DOSSIER_APPRAISAL_REQUESTED': 'Gửi yêu cầu giám định hồ sơ',
  'PRODUCT.DOSSIER_APPRAISAL_CLAIMED': 'Tiếp nhận giám định hồ sơ',
  'PRODUCT.DOSSIER_APPRAISAL_COMPLETED': 'Ghi kết luận giám định hồ sơ',
  'REVIEW.HIDDEN': 'Ẩn đánh giá',
  'INVENTORY.ADJUSTED': 'Điều chỉnh tồn kho',
  'CHAT.CLAIMED': 'Tiếp nhận hội thoại hỗ trợ', 'CHAT.CLOSED': 'Đóng hội thoại hỗ trợ',
  'COUPON.CREATED': 'Tạo chiến dịch giảm giá', 'COUPON.UPDATED': 'Cập nhật chiến dịch giảm giá', 'COUPON.PUBLISHED': 'Phát hành chiến dịch giảm giá',
  'COUPON.DRAFT_EDITED': 'Sửa chiến dịch giảm giá nháp', 'COUPON.DRAFT_DELETED': 'Xóa chiến dịch giảm giá nháp', 'COUPON.STATUS_ROLLED': 'Hệ thống cập nhật trạng thái chiến dịch theo lịch',
  'SELLER.VERIFICATION_APPROVE': 'Duyệt xác minh người bán', 'SELLER.VERIFICATION_REJECT': 'Từ chối xác minh người bán',
  'SELLER.VERIFICATION_REVOKE': 'Thu hồi xác minh người bán',
  'CATEGORY.CREATED': 'Tạo danh mục', 'CATEGORY.UPDATED': 'Sửa danh mục',
  'CASE.OPENED': 'Mở hồ sơ khiếu nại hoặc hủy đơn', 'CASE.SELLER_RESPONDED': 'Người bán phản hồi hồ sơ', 'CASE.CLAIMED': 'Nhân viên nhận hồ sơ', 'CASE.DECISION': 'Quyết định hồ sơ',
  'REFUND.APPROVED': 'Duyệt hoàn tiền', 'REFUND.SUCCEEDED': 'Hoàn tiền thành công', 'REFUND.FAILED': 'Hoàn tiền thất bại', 'REFUND.PROVIDER_PENDING': 'Hoàn tiền chờ cổng thanh toán', 'REFUND.UNKNOWN': 'Hoàn tiền chưa rõ kết quả',
  'PAYOUT.HELD': 'Giữ khoản thanh toán của người bán', 'PAYOUT.HOLD_RELEASED': 'Mở giữ khoản thanh toán', 'PAYOUT.REVIEW_OPENED': 'Mở duyệt đơn giá trị cao', 'SELLER_FUNDS.RELEASED': 'Giải ngân cho người bán',
  'SELLER_FUNDS.PAYABLE_RECOVERED': 'Khôi phục khoản phải trả của đơn đã hoàn tất',
  'WALLET.TOPUP_STARTED': 'Bắt đầu nạp ví', 'WALLET.TOPUP_CREDITED': 'Nạp ví thành công', 'WITHDRAWAL.REQUESTED': 'Yêu cầu rút tiền', 'WITHDRAWAL.SUCCEEDED': 'Rút tiền thành công', 'WITHDRAWAL.FAILED': 'Rút tiền thất bại', 'WITHDRAWAL.UNKNOWN': 'Rút tiền chưa rõ kết quả',
  'USER.REGISTER': 'Đăng ký tài khoản', 'USER.STATUS': 'Khóa hoặc mở khóa tài khoản', 'USER.ASSIGN_ROLE': 'Gán vai trò cho tài khoản', 'USER.GOOGLE_LINKED': 'Liên kết đăng nhập Google',
  'USER.PASSWORD_CHANGED': 'Đổi mật khẩu', 'USER.PASSWORD_RESET_REQUESTED': 'Yêu cầu đặt lại mật khẩu', 'USER.PASSWORD_RESET': 'Đặt lại mật khẩu', 'AUTH.REFRESH_REUSED': 'Phát hiện dùng lại mã làm mới, thu hồi phiên đăng nhập',
  'ROLE.CREATE': 'Tạo vai trò', 'ROLE.GRANTS': 'Đổi quyền của vai trò',
  'SELLER_APPLICATION.SUBMITTED': 'Gửi hồ sơ bán hàng', 'SELLER_APPLICATION.APPROVED': 'Duyệt hồ sơ bán hàng', 'SELLER_APPLICATION.REJECTED': 'Từ chối hồ sơ bán hàng', 'SELLER.PACKAGE_BOUGHT': 'Mua gói người bán',
  'REPUTATION.PENALTY': 'Trừ điểm uy tín', 'REPUTATION.REVERSAL': 'Hoàn điểm uy tín', 'REPUTATION.BID_SUSPENDED': 'Khóa quyền đặt giá', 'REPUTATION.BID_SUSPENSION_LIFTED': 'Mở lại quyền đặt giá',
};

/** The part of the business an audit action belongs to, for filtering the log. */
export const AUDIT_AREAS: [string, string, string[]][] = [
  ['orders', 'Đơn hàng & thanh toán', ['ORDER', 'PAYMENT', 'SHIPMENT']],
  ['auctions', 'Đấu giá', ['AUCTION', 'AUCTION_EVENT']],
  ['products', 'Sản phẩm & danh mục', ['PRODUCT', 'CATEGORY', 'REVIEW']],
  ['inventory', 'Tồn kho', ['INVENTORY']],
  ['cases', 'Khiếu nại & hoàn tiền', ['CASE', 'REFUND']],
  ['support', 'Hỗ trợ', ['CHAT']],
  ['coupons', 'Chiến dịch giảm giá', ['COUPON']],
  ['money', 'Tiền & ví', ['PAYOUT', 'SELLER_FUNDS', 'WALLET', 'WITHDRAWAL']],
  ['accounts', 'Tài khoản & quyền', ['USER', 'ROLE', 'AUTH', 'SELLER_APPLICATION', 'SELLER', 'REPUTATION']],
];
export const auditAreaOf = (action: string) => AUDIT_AREAS.find(([, , prefixes]) => prefixes.includes(action.split('.')[0]))?.[0] ?? 'other';
type Tone = 'gold' | 'mint' | 'violet' | 'error' | 'muted';
const TONE: Record<string, Tone> = {
  ACTIVE: 'mint', APPROVED: 'mint', REJECTED: 'error', SUCCEEDED: 'mint', COMPLETED: 'mint', DELIVERED: 'mint', CURRENT: 'mint', WON: 'gold',
  AWAITING_PAYMENT: 'gold', PAID: 'violet', PREPARING: 'violet', IN_DELIVERY: 'violet', IN_TRANSIT: 'violet', HANDED_OVER: 'violet', SCHEDULED: 'violet', PENDING: 'violet', INITIATED: 'violet', AWAITING_HANDOFF: 'gold',
  UNKNOWN: 'error', REQUIRED: 'error', FAILED: 'error', DELIVERY_FAILED: 'error', PAYMENT_EXPIRED: 'error', DISABLED: 'error',
  REFUNDED: 'violet', CANCELLED: 'muted', DRAFT: 'muted', INACTIVE: 'muted', ARCHIVED: 'muted', NO_BIDS: 'muted', RESERVE_NOT_MET: 'muted', EXPIRED: 'muted', REVOKED: 'muted', NONE: 'muted',
};
export const toneOf = (value: string): Tone => TONE[value] ?? 'muted';
export const toneClass: Record<Tone, string> = {
  gold: 'bg-primary/15 text-primary border border-primary/30',
  mint: 'bg-tertiary/10 text-tertiary border border-tertiary/30',
  violet: 'bg-secondary-container/40 text-secondary border border-secondary/30',
  error: 'bg-error-container/30 text-error border border-error/40',
  muted: 'bg-surface-container-highest text-on-surface-variant border border-outline-variant/40',
};
