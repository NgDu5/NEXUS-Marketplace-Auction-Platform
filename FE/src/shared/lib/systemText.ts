import { time, vnd } from './format';
import { labels } from './labels';

/*
 * The server writes some audit, stock and money notes in English (and old rows can never be rewritten: the log is append-only).
 * They are put into Vietnamese here, on the way to the screen. Every rule is anchored to a whole sentence the server writes,
 * so a sentence a person typed is never touched.
 */

const WORDS: Record<string, string> = {
  COMPLAINT: 'Khiếu nại', CANCEL_REQUEST: 'Yêu cầu hủy đơn', SELLER_UNAVAILABLE: 'Người bán không còn bán', DELIVERY_FAILED: 'Giao hàng thất bại',
  NOT_RECEIVED: 'chưa nhận được hàng', NOT_AS_DESCRIBED: 'không đúng mô tả', DAMAGED: 'hàng hư hỏng', COUNTERFEIT: 'nghi hàng giả', MISSING_ITEMS: 'thiếu hàng', WRONG_ITEM: 'giao sai hàng', OTHER: 'lý do khác',
  APPROVE: 'Chấp nhận', REJECT: 'Từ chối', APPROVED: 'đã duyệt', REJECTED: 'bị từ chối', REFUND: 'Hoàn tiền', RETURN: 'Trả hàng', RETURN_REQUIRED: 'Yêu cầu trả hàng',
  ACCEPT: 'Đồng ý', CANCEL_ORDER: 'Hủy đơn', SUCCEEDED: 'thành công', FAILED: 'thất bại', UNKNOWN: 'chưa rõ', PENDING: 'đang chờ', PROCESSING: 'đang xử lý',
  ACTIVE: 'đang hoạt động', INACTIVE: 'ngừng hoạt động', SUSPENDED: 'tạm khóa', LOCKED: 'bị khóa', DISABLED: 'đã tắt',
  INDIVIDUAL: 'Hồ sơ cá nhân', BUSINESS: 'Hồ sơ doanh nghiệp', HOUSEHOLD: 'Hồ sơ hộ kinh doanh',
  BUYER: 'Người mua', SELLER: 'Người bán', SUPPORT: 'Hỗ trợ', ADMIN: 'Quản trị',
};
const word = (code: string) => WORDS[code] ?? labels[code] ?? code;
const short = (id: string) => 'mã …' + id.slice(-8);
const money = (n: string) => vnd(n);
const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';

type Rule = [RegExp, (...m: string[]) => string];
const rule = (pattern: string, to: (...m: string[]) => string): Rule => [new RegExp('^' + pattern + '$'), to];
const fixed = (english: string, vietnamese: string): Rule => [new RegExp('^' + english.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'), () => vietnamese];

const RULES: Rule[] = [
  // cases
  rule('COMPLAINT ([A-Z_]+) · (' + UUID + ')', (kind, id) => `Khiếu nại: ${word(kind)} · ${short(id)}`),
  rule('(CANCEL_REQUEST|COMPLAINT|SELLER_UNAVAILABLE|DELIVERY_FAILED) · (' + UUID + ')', (type, id) => `${word(type)} · ${short(id)}`),
  rule('([A-Z][A-Z_]+) · (' + UUID + ')', (what, id) => `${word(what)} · hồ sơ ${short(id)}`),
  // auctions and events
  rule('(\\d{4}-\\d{2}): (\\d+) new of (\\d+)', (month, fresh, all) => `Tháng ${month.slice(5)}/${month.slice(0, 4)}: mở ${fresh} phiên mới trong ${all} phiên`),
  rule(UUID + ' (\\S+) -> (\\S+) \\((\\d+) lots\\): ([\\s\\S]*)', (from, to, lots, reason) => `Dời phiên từ ${time(from)} sang ${time(to)} (${lots} sản phẩm): ${reason}`),
  rule('(\\d+) minute demo event', (m) => `Phiên tự mở, dài ${m} phút`),
  fixed('Fixed end below the reserve; hold released', 'Hết giờ nhưng chưa đạt giá sàn; hàng được trả về kho'),
  fixed('Fixed end without bids; hold released', 'Hết giờ không có lượt đặt giá; hàng được trả về kho'),
  rule('Bought at the buy-it-now price (\\d+) VND; order (' + UUID + ')', (price, order) => `Mua ngay với giá ${money(price)}; đơn ${short(order)}`),
  fixed('Winner payment deadline passed after verified non-payment; no runner-up', 'Người thắng quá hạn thanh toán (đã xác minh chưa trả); không chuyển cho người đứng sau'),
  fixed('Auction winner order', 'Đơn tạo cho người thắng đấu giá'),
  rule('Relisted as (' + UUID + ') in event (.+)', (id) => `Tự đăng lại thành phiên ${short(id)} ở phiên kế tiếp`),
  // products, categories, orders, shipping
  rule('(' + UUID + ') opening stock (\\d+)', (id, n) => `Sản phẩm ${short(id)}, tồn đầu ${n}`),
  rule(UUID, () => ''),
  fixed('Submitted for moderation', 'Gửi duyệt sản phẩm'),
  fixed('Approved', 'Đã duyệt'),
  fixed('Rejected', 'Bị từ chối'),
  rule('([A-Z0-9_]+) (ACTIVE|INACTIVE) -> (ACTIVE|INACTIVE)', (code, a, b) => `Danh mục ${code}: ${word(a)} sang ${word(b)}`),
  fixed('Seller started preparation', 'Người bán bắt đầu chuẩn bị hàng'),
  fixed('SIMULATED label intent committed before adapter call', 'Ghi nhận yêu cầu vận đơn (mô phỏng) trước khi gọi đơn vị vận chuyển'),
  rule('SIMULATED (SUCCEEDED|FAILED|UNKNOWN)', (s) => `Vận đơn mô phỏng: ${word(s)}`),
  rule('GHN (SUCCEEDED|FAILED|UNKNOWN)( \\S+)?', (s, code = '') => `Giao Hàng Nhanh: ${word(s)}${code}`),
  rule('Accepted return for case (' + UUID + ')', (id) => `Nhận lại hàng trả theo hồ sơ ${short(id)}`),
  rule('Delivery failed, parcel returned \\(case (' + UUID + ')\\)', (id) => `Giao thất bại, hàng trả về (hồ sơ ${short(id)})`),
  rule('(packing|unboxing|PACKING|UNBOXING) photo for order (' + UUID + ')', (kind, id) => `${kind.toLowerCase() === 'packing' ? 'Ảnh đóng gói' : 'Ảnh mở hộp'} của đơn ${short(id)}`),
  rule('Checkout atomic snapshots/reservations(; coupons [\\s\\S]*)?', (coupons = '') => 'Đặt đơn: chụp thông tin và giữ hàng' + (coupons ? '; có dùng mã giảm giá' : '')),
  // accounts
  rule('(BUYER|SELLER) account provisioned(, e-mail verified)?', (role, verified = '') => `Tạo tài khoản ${word(role).toLowerCase()}${verified ? ', đã xác minh email' : ''}`),
  fixed('BUYER account created from a verified Google identity', 'Tạo tài khoản người mua từ tài khoản Google đã xác minh'),
  fixed('Verified Google identity linked to the existing BUYER account', 'Liên kết tài khoản Google đã xác minh với tài khoản người mua'),
  fixed('Other sessions signed out', 'Đã đăng xuất các phiên đăng nhập khác'),
  fixed('All sessions signed out', 'Đã đăng xuất mọi phiên đăng nhập'),
  fixed('Reset code sent', 'Đã gửi mã đặt lại mật khẩu'),
  fixed('A refresh token that was already used was presented again; the session was revoked', 'Mã làm mới đã dùng bị gửi lại; phiên đăng nhập đã bị thu hồi'),
  rule('Target (' + UUID + ') role (\\w+) -> (\\w+)', (id, a, b) => `Đổi vai trò tài khoản ${short(id)}: ${word(a)} sang ${word(b)}`),
  rule('(' + UUID + ') (ACTIVE|LOCKED|SUSPENDED|DISABLED)', (id, s) => `Tài khoản ${short(id)}: ${word(s)}`),
  rule('Role (\\w+) count (\\d+)', (role, n) => `Vai trò ${word(role)}: ${n} quyền`),
  rule('(INDIVIDUAL|BUSINESS|HOUSEHOLD)', (type) => word(type)),
  rule('User (' + UUID + ')', (id) => `Tài khoản ${short(id)}`),
  // seller money, withdrawals
  rule('Net (\\d+) VND released to the available balance \\(gross (\\d+), fee (\\d+), refund (\\d+)\\)', (net, gross, fee, refund) => `Giải ngân ${money(net)} vào số dư khả dụng (tiền hàng ${money(gross)}, phí sàn ${money(fee)}, đã hoàn ${money(refund)})`),
  rule('([A-Z]+) (\\d+) VND until (\\S+)', (pack, price, until) => `Mua gói ${pack}, giá ${money(price)}, dùng đến ${time(until)}`),
  rule('SIMULATED withdrawal of (\\d+) VND reserved', (n) => `Giữ ${money(n)} cho yêu cầu rút (mô phỏng)`),
  rule('SIMULATED payout (\\d+) VND', (n) => `Đã chuyển ${money(n)} (mô phỏng)`),
  rule('SIMULATED payout failed; (\\d+) VND returned to available', (n) => `Rút tiền thất bại (mô phỏng); ${money(n)} trở về số dư khả dụng`),
  rule('No verified answer; (\\d+) VND stays reserved', (n) => `Chưa có kết quả xác minh; vẫn giữ ${money(n)}`),
  fixed('No verified answer', 'Chưa có kết quả xác minh'),
  fixed('No result was recorded for this request; money stays reserved until a verified outcome', 'Chưa ghi nhận kết quả; tiền được giữ đến khi có kết quả xác minh'),
  rule('Simulated bank confirmed (\\d+) VND to (.+) \\((.+)\\)', (n, where, ref) => `Ngân hàng mô phỏng xác nhận chuyển ${money(n)} tới ${where} (${ref})`),
  rule('Simulated bank refused \\((.+)\\); (\\d+) VND returned to the wallet \\(ledger (.+)\\)', (code, n) => `Ngân hàng mô phỏng từ chối (${code}); ${money(n)} đã trả lại ví`),
  fixed('Simulated payout declined', 'Lần rút mô phỏng bị từ chối'),
  // payments and refunds
  fixed('SIMULATED provider intent; no real money', 'Tạo một lần thử bằng bộ mô phỏng, không có tiền thật'),
  fixed('VNPAY sandbox intent; no real money', 'Tạo lần thanh toán VNPAY sandbox, không có tiền thật'),
  fixed('Reconciliation query had no verified final result', 'Truy vấn đối soát chưa có kết quả cuối được xác minh'),
  rule('(\\S+) (SUCCEEDED|FAILED|UNKNOWN|PENDING) (VNPAY-SANDBOX|SIMULATED)', (ref, status, who) => `Kết quả ${who === 'SIMULATED' ? 'mô phỏng' : 'VNPAY sandbox'} cho ${ref}: ${word(status)}`),
  rule('(\\S+) extra (\\d+)', (ref, n) => `Thu thừa ${money(n)} cho ${ref}`),
  rule('Refund of (\\d+) closed by hand as (SUCCEEDED|FAILED) on ([\\s\\S]*)', (n, outcome, basis) => `Đóng thủ công khoản hoàn ${money(n)}: ${outcome === 'SUCCEEDED' ? 'đã hoàn' : 'không hoàn'}, dựa trên ${basis}`),
  rule('VNPAY sandbox refund of (\\d+) requested \\((.+)\\)', (n, request) => `Gửi yêu cầu hoàn ${money(n)} qua VNPAY sandbox (${request})`),
  rule('SIMULATED refund of (\\d+)', (n) => `Hoàn ${money(n)} (mô phỏng)`),
  rule('SIMULATED provider confirmed (\\d+)', (n) => `Cổng mô phỏng xác nhận hoàn ${money(n)}`),
  fixed('SIMULATED provider declined', 'Cổng mô phỏng từ chối'),
  fixed('Simulated provider gave no final answer', 'Cổng mô phỏng chưa trả kết quả cuối'),
  rule('SIMULATED verified query (SUCCEEDED|FAILED|UNKNOWN)', (s) => `Truy vấn mô phỏng: ${word(s)}`),
  rule('VNPAY querydr (SUCCEEDED|FAILED|UNKNOWN|PENDING)', (s) => `Truy vấn VNPAY: ${word(s)}`),
  rule('VNPAY querydr confirmed this refund \\((.+)\\)', (seen) => `VNPAY xác nhận đã hoàn tiền (${seen})`),
  rule('VNPAY querydr reports this refund refused \\((.+)\\)', (seen) => `VNPAY báo khoản hoàn bị từ chối (${seen})`),
  rule('VNPAY refused the refund \\((.+)\\)', (seen) => `VNPAY từ chối hoàn tiền (${seen})`),
  rule('VNPAY is processing the refund \\((.+)\\); not final', (seen) => `VNPAY đang xử lý khoản hoàn, chưa có kết quả cuối (${seen})`),
  rule('Unclear or uncorrelated VNPAY refund answer \\((.+)\\)', (seen) => `Câu trả lời hoàn tiền của VNPAY chưa rõ (${seen})`),
  rule('VNPAY returned a refund transaction number already held by another refund \\((.+)\\)', (seen) => `VNPAY trả mã giao dịch hoàn trùng với khoản khác (${seen})`),
  fixed('No authentic answer of the VNPAY refund API', 'Không nhận được câu trả lời hợp lệ từ VNPAY'),
  rule('A final failure was already recorded and the provider now reports success \\((.+)\\); staff must reconcile, nothing was credited', (tx) => `Đã ghi thất bại trước đó nhưng cổng lại báo thành công (${tx}); nhân viên phải đối soát, chưa cộng tiền`),
  fixed('Open attempt of the old simulator closed in the VNPAY sandbox runtime; history kept, no money involved', 'Đóng lần thử cũ của bộ mô phỏng khi chuyển sang VNPAY; giữ lại lịch sử, không liên quan tiền'),
  fixed('Buyer confirmed receipt', 'Người mua xác nhận đã nhận hàng'),
  fixed('Receipt window elapsed without a complaint', 'Hết thời hạn khiếu nại mà không có khiếu nại'),
  fixed('Full refund of the sale succeeded', 'Đã hoàn toàn bộ tiền đơn'),
  rule('Bid suspension for 7 days after the violation (.+)', () => 'Khóa đặt giá 7 ngày vì vi phạm'),
  rule('Lifted because the violation (.+) was reversed', () => 'Gỡ khóa đặt giá vì vi phạm đã được hoàn điểm'),
  // stock movements
  fixed('Auction cancelled', 'Phiên bị hủy'),
  fixed('Auction has no bids', 'Phiên không có lượt đặt giá'),
  fixed('Auction hold transferred', 'Chuyển hàng đã giữ cho đơn của người thắng'),
  fixed('Opening stock at product creation', 'Tồn đầu khi đăng sản phẩm'),
  fixed('Transaction reservation', 'Giữ hàng cho đơn'),
  fixed('One unit held; fixed end, SIMULATED demo', 'Giữ một sản phẩm cho phiên đấu giá'),
  fixed('Demo opening stock', 'Tồn đầu'),
  fixed('Demo checkout', 'Giữ hàng cho đơn'),
  fixed('Demo auction reserve', 'Giữ hàng cho phiên đấu giá'),
  fixed('Demo settlement transfer, not OUT', 'Chuyển hàng đã giữ cho đơn của người thắng'),
  fixed('Demo open auction', 'Giữ hàng cho phiên đang mở'),
  fixed('Fake data only; payments and shipping SIMULATED, no real funds or carrier', 'Dữ liệu mẫu khởi tạo; thanh toán và vận chuyển đang ở chế độ mô phỏng'),
  fixed('Handoff inferred from verified carrier event; handed_over_at is evidence time, not exact physical handoff time', 'Ghi nhận bàn giao từ sự kiện vận chuyển đã xác minh'),
  fixed('Verified adapter event; exception reason may be recorded separately', 'Sự kiện vận chuyển đã xác minh từ đơn vị giao hàng'),
];

export function systemText(text: string): string {
  if (!/[A-Za-z]/.test(text)) return text;
  for (const [pattern, to] of RULES) {
    const m = pattern.exec(text);
    if (m) return to(...(m.slice(1) as string[]));
  }
  return text;
}

/** The fields of an API answer that may hold a sentence written by the server. */
const KEYS = new Set(['details', 'reason', 'note', 'failure_note', 'release_note', 'review_note']);

export function plainSystemText<T>(value: T): T {
  if (Array.isArray(value)) return value.map(plainSystemText) as T;
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, typeof v === 'string' && KEYS.has(k) ? systemText(v) : plainSystemText(v)])) as T;
  }
  return value;
}
