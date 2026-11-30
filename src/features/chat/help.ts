// Nội dung diễn giải từ NGHIEP-VU-LUAT-SAN.md và hướng dẫn hiện hành của Nexus.
export const helpTopics = [
  {
    id: 'delivery',
    title: 'Vận chuyển và nhận hàng',
    answer: 'Mở Đơn hàng của tôi để xem trạng thái và vận đơn. Một số đơn chỉ có thông tin vận chuyển sau khi người bán tạo vận đơn.',
    details: [
      'Khi đặt hàng, Nexus hiển thị phí vận chuyển theo địa chỉ bạn chọn. Xem tổng tiền trước khi xác nhận.',
      'Khi nhận được hàng, hãy kiểm tra sản phẩm trước khi xác nhận đã nhận. Nếu hàng có vấn đề, hãy mở hồ sơ từ trang chi tiết đơn.',
    ],
    keywords: ['van chuyen', 'phi giao hang', 'phi ship', 'nhan hang', 'giao hang', 'ship', 'hang gui'],
    link: { to: 'orders', label: 'Mở Đơn hàng của tôi' },
  },
  {
    id: 'complaint',
    title: 'Khiếu nại, hủy đơn và hoàn tiền',
    answer: 'Mở chi tiết đơn để xem thao tác hủy hoặc khiếu nại phù hợp với trạng thái đơn. Với khiếu nại, bạn có thể mô tả vấn đề và đính kèm tối đa 5 ảnh.',
    details: [
      'Khi hàng đã được bàn giao cho đơn vị vận chuyển, vấn đề được xử lý qua hồ sơ khiếu nại. Hãy lưu ảnh hàng và bao bì để làm bằng chứng.',
      'Bạn có thể xem phản hồi của người bán và kết quả xử lý ngay trong hồ sơ của đơn.',
      'Khoản hoàn được duyệt qua hồ sơ và thực hiện theo phương thức thanh toán của đơn.',
    ],
    keywords: ['khieu nai', 'doi tra', 'tra hang', 'doi hang', 'hoan tien', 'huy don', 'hang hong', 'hang vo', 'bi hong', 'bi vo', 'be vo', 'thieu hang', 'khong dung mo ta', 'chua nhan duoc hang', 'khong nhan duoc hang'],
    link: { to: 'orders', label: 'Chọn đơn cần hỗ trợ' },
  },
  {
    id: 'payment',
    title: 'Thanh toán và ví',
    answer: 'Mở chi tiết đơn và chọn Thanh toán để xem phương thức áp dụng. Nếu giao dịch đang xác minh, hãy xem lại kết quả trên đơn trước khi thanh toán tiếp.',
    details: [
      'Nexus hỗ trợ VNPAY và thanh toán bằng số dư ví cho các đơn đủ điều kiện.',
      'Nếu đã bị trừ tiền mà đơn vẫn chờ thanh toán, hãy liên hệ hỗ trợ từ đơn đó để nhân viên đối soát.',
      'Chỉ nhập thông tin thanh toán ở màn hình thanh toán. Không gửi mật khẩu, mã OTP hoặc số thẻ trong tin nhắn.',
    ],
    keywords: ['thanh toan', 'chuyen khoan', 'nap vi', 'nap tien', 'so du', 'tru tien', 'vnpay', 'vi nexus', 'dung vi'],
    link: { to: 'orders', label: 'Mở Đơn hàng của tôi' },
  },
  {
    id: 'coupons',
    title: 'Mã giảm giá và miễn phí vận chuyển',
    answer: 'Nhập mã ở bước đặt hàng để Nexus kiểm tra điều kiện và hiển thị số tiền giảm trước khi xác nhận.',
    details: [
      'Một đơn mua ngay có thể áp dụng tối đa một mã giảm tiền hàng của sàn, một mã giảm tiền hàng của cửa hàng và một mã giảm phí vận chuyển.',
      'Mã của cửa hàng chỉ áp dụng cho sản phẩm của cửa hàng đó. Mã có thể giới hạn lượt dùng, thời hạn, giá trị đơn hoặc danh mục.',
      'Mã giảm tiền hàng áp dụng trên tiền hàng. Mã miễn phí vận chuyển áp dụng trên phí vận chuyển, trong mức giảm của mã.',
    ],
    keywords: ['ma giam', 'giam gia', 'khuyen mai', 'uudai', 'uu dai', 'coupon', 'voucher', 'mien phi van chuyen', 'freeship'],
    link: { to: 'cart', label: 'Mở giỏ hàng' },
  },
  {
    id: 'auction',
    title: 'Đấu giá và thanh toán phiên thắng',
    answer: 'Mở phiên đấu giá để xem thời gian kết thúc, giá hiện tại và số tiền tối thiểu cho lượt trả giá tiếp theo.',
    details: [
      'Với phiên có cơ chế gia hạn, lượt trả giá vào cuối phiên có thể kéo dài thời gian kết thúc. Hãy theo dõi đồng hồ trên phiên.',
      'Sau khi thắng, mở Phiên đấu giá đã thắng để kiểm tra đơn và hạn thanh toán áp dụng cho phiên đó.',
      'Một số phiên có giá mua ngay. Khi thao tác này còn khả dụng, nút mua ngay xuất hiện trên trang phiên.',
    ],
    keywords: ['dau gia', 'tra gia', 'dat gia', 'thang phien', 'thang lo', 'lo thang', 'gia san', 'phien dau'],
    link: { to: 'auctions', label: 'Xem các phiên đấu giá' },
  },
  {
    id: 'seller-funds',
    title: 'Tiền của người bán và rút tiền',
    answer: 'Mở Số dư & rút tiền để xem khoản khả dụng. Khoản còn chờ giao nhận, đối soát hoặc giải ngân sẽ chuyển sang khả dụng khi đủ điều kiện.',
    details: [
      'Khoản đang giữ có thể liên quan đến hồ sơ đang xử lý, hoàn tiền, đối soát thanh toán hoặc quyết định giữ của nhân viên.',
      'Khi gửi yêu cầu rút, Nexus giữ số tiền đã yêu cầu cho đến khi có kết quả. Chế độ thử mô phỏng việc rút tiền.',
    ],
    keywords: ['rut tien', 'so du nguoi ban', 'giai ngan', 'tien dang giu', 'tien kha dung', 'khoan phai tra'],
    link: { to: 'seller/funds', label: 'Mở Số dư & rút tiền' },
  },
] as const;

export type HelpTopic = (typeof helpTopics)[number];
export type HelpResult = { kind: 'answer'; topic: HelpTopic } | { kind: 'clarify'; topics: readonly HelpTopic[] } | { kind: 'order' };

const orderKeywords = ['tra cuu don', 'trang thai don', 'tinh trang don', 'don o dau', 'don hang o dau', 'don cua toi o dau', 'don hang cua toi o dau', 'giao toi dau', 'bao gio giao', 'khi nao giao', 'theo doi don', 'ma van don'];

export const orderNumberIn = (question: string) => question.match(/\bNX-[0-9a-f]{8}-[0-9a-f]{3}\b/i)?.[0].toUpperCase() ?? '';

function normalize(question: string) {
  return ' ' + question.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
}

function matchScore(question: string, keywords: readonly string[]) {
  return Math.max(0, ...keywords.filter((keyword) => question.includes(' ' + keyword + ' ')).map((keyword) => keyword.split(' ').length));
}

export function answerHelp(question: string): HelpResult {
  const text = normalize(question);
  const ranked = helpTopics.map((topic) => ({ topic, score: matchScore(text, topic.keywords) }))
    .filter(({ score }) => score > 0)
    .sort((left, right) => right.score - left.score);
  if (matchScore(text, orderKeywords)) return { kind: 'order' };
  if (!ranked.length) return { kind: 'clarify', topics: helpTopics };
  const best = ranked.filter(({ score }) => score === ranked[0].score).map(({ topic }) => topic);
  if (best.length === 1) return { kind: 'answer', topic: best[0] };
  return { kind: 'clarify', topics: best };
}
