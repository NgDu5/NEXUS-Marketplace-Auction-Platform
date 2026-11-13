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
  REFUNDED: 'Đã hoàn tiền', APPROVED: 'Đã duyệt', REJECTED: 'Bị từ chối', INDIVIDUAL: 'Cá nhân', HOUSEHOLD: 'Hộ kinh doanh', BUSINESS: 'Doanh nghiệp', BOTH: 'Cả hai',
};
export const actionLabels: Record<string, string> = {
  'ORDER.CREATED': 'Tạo đơn & giữ hàng', 'ORDER.CANCELLED': 'Hủy đơn', 'ORDER.PREPARING': 'Bắt đầu chuẩn bị', 'PAYMENT.START': 'Tạo lần thanh toán',
  'PAYMENT.VERIFIED_CALLBACK': 'Kết quả thanh toán đã xác minh', 'PAYMENT.QUERY_UNKNOWN': 'Truy vấn chưa có kết quả', 'PAYMENT.REVIEW_REQUIRED': 'Mở đối soát tài chính',
  'SHIPMENT.REQUESTED': 'Yêu cầu vận đơn', 'SHIPMENT.VERIFIED_LABEL': 'Kết quả vận đơn', 'SHIPMENT.CARRIER_EVENT': 'Sự kiện vận chuyển',
  'AUCTION.SCHEDULED': 'Lên lịch phiên', 'AUCTION.SETTLED': 'Chốt người thắng', 'AUCTION.NO_BIDS': 'Phiên không có lượt đặt', 'AUCTION.PAYMENT_EXPIRED': 'Hết hạn thanh toán người thắng',
  'DEMO.SETUP': 'Dữ liệu khởi tạo',
};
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
