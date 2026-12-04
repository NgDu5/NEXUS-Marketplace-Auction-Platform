/* Vietnamese names of the permission matrix. The codes stay as they are (they are what the server checks); only what people read changes. */
export const RESOURCE_LABEL: Record<string, string> = {
  ADDRESS: 'Địa chỉ', AUCTION: 'Đấu giá', AUDIT_LOG: 'Nhật ký kiểm toán', CART: 'Giỏ hàng', CASE: 'Hồ sơ khiếu nại', CATEGORY: 'Danh mục', CHAT: 'Tin nhắn', CHECKOUT: 'Đặt hàng',
  COUPON: 'Chiến dịch giảm giá', EVENT_LOG: 'Hàng đợi đối soát', INVENTORY: 'Tồn kho', INVOICE: 'Chứng từ', MEDIA: 'Ảnh tải lên', ORDER: 'Đơn hàng', PAYABLE: 'Tiền phải trả người bán',
  PAYMENT: 'Thanh toán', PAYOUT: 'Chi trả', PRODUCT: 'Sản phẩm', PROFILE: 'Hồ sơ cá nhân', REFUND: 'Hoàn tiền', REPUTATION: 'Uy tín', ROLE: 'Vai trò', SELLER: 'Người bán',
  SELLER_APPLICATION: 'Hồ sơ đăng ký bán', SHIPPING: 'Vận chuyển', USER: 'Người dùng', WALLET: 'Ví', WITHDRAWAL: 'Rút tiền',
};
export const ACTION_LABEL: Record<string, string> = {
  VIEW: 'Xem', ADJUST: 'Điều chỉnh', APPROVE: 'Duyệt', ASSIGN_ROLE: 'Gán vai trò', BID: 'Đặt giá', CANCEL: 'Hủy', CREATE: 'Tạo', CREATE_SHIPMENT: 'Tạo vận đơn', DELETE: 'Xóa',
  EVIDENCE: 'Bằng chứng', HANDLE: 'Xử lý', HOLD: 'Giữ tiền', LIST: 'Liệt kê', MANAGE: 'Quản lý', MANAGE_ALL: 'Quản lý tất cả', MODERATE: 'Kiểm duyệt', OPEN: 'Mở', PACKAGE: 'Mua gói',
  PAY: 'Trả tiền', PREPARE: 'Chuẩn bị', PROGRAM: 'Cấp và gói', QUOTE: 'Báo giá', REQUEST: 'Yêu cầu', RESPOND: 'Phản hồi', REVERSE: 'Hoàn điểm', REVIEW: 'Xét duyệt', SHOP: 'Cửa hàng',
  STAFF_VIEW: 'Nhân viên xem', START: 'Bắt đầu', SUBMIT: 'Gửi', SUPPORT: 'Hỗ trợ', SUSPEND: 'Tạm dừng', TOPUP: 'Nạp tiền', UPDATE: 'Sửa', UPDATE_STATUS: 'Đổi trạng thái',
  UPLOAD: 'Tải lên', VERIFY: 'Xác minh', VIEW_ALL: 'Xem tất cả', VIEW_BID_HISTORY: 'Xem lịch sử giá', VIEW_SHIPMENT: 'Xem vận đơn', WITHDRAW: 'Rút tiền',
};
const SYSTEM_ROLE: Record<string, string> = { ADMIN: 'Quản trị viên', BUYER: 'Người mua', SELLER: 'Người bán', SUPPORT: 'Nhân viên hỗ trợ' };
/** A system role is shown by its Vietnamese name; a role an administrator created keeps the name they typed. */
export const roleName = (role: { code: string; name: string }) => SYSTEM_ROLE[role.code] ?? role.name;
