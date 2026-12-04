/**
 * The platform's documents. Every figure here is one the system applies (see BE docs auction-rules.md and marketplace-rules.md); change both together.
 * LEGAL_VERSION must equal ConsentService.VERSION on the server: raising it asks everyone to agree again.
 */
export const LEGAL_VERSION = '1.0';
export const LEGAL_EFFECTIVE = '27/11/2026';

export interface LegalSection { heading: string; text?: string[]; list?: string[]; table?: { head: string[]; rows: string[][] } }
export interface LegalDocument { slug: string; title: string; icon: string; summary: string; sections: LegalSection[] }

export const LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    slug: 'terms',
    title: 'Điều khoản sử dụng',
    icon: 'gavel',
    summary: 'Quyền và trách nhiệm khi dùng sàn NEXUS để mua bán và đấu giá đồ sưu tập.',
    sections: [
      { heading: '1. Phạm vi', text: [
        'NEXUS là sàn kết nối người mua và người bán đồ sưu tập tại Việt Nam, gồm mua ngay theo giá niêm yết và đấu giá. Người bán là bên đăng hàng, giao hàng và chịu trách nhiệm về hàng; NEXUS vận hành sàn, giữ tiền cho đến khi giao dịch hoàn tất và giải quyết khiếu nại theo các chính sách này.',
        'Phiên bản hiện tại là môi trường thử nghiệm: thanh toán dùng cổng VNPAY Sandbox, vận chuyển dùng Giao Hàng Nhanh Sandbox, không phát sinh tiền thật.',
      ] },
      { heading: '2. Tài khoản', list: [
        'Mỗi tài khoản có một vai trò: người mua, người bán hoặc nhân viên của sàn. Bạn chịu trách nhiệm giữ bí mật mật khẩu và mã xác minh.',
        'Thông tin đăng ký phải đúng và được cập nhật khi thay đổi. Địa chỉ nhận hàng và lấy hàng phải là địa chỉ giao nhận được.',
        'Sàn có thể tạm khóa tài khoản khi phát hiện gian lận, giả mạo hoặc vi phạm chính sách; đơn đang thực hiện vẫn được xử lý đến cùng.',
      ] },
      { heading: '3. Giao dịch trên sàn', list: [
        'Mọi đặt hàng, đặt giá, thanh toán, đổi trả và khiếu nại thực hiện trên sàn. Số điện thoại, email và đường dẫn trong tin nhắn giữa người mua và người bán bị ẩn để giao dịch không bị đưa ra ngoài.',
        'Đơn mua ngay phải được thanh toán trong 30 phút; quá hạn đơn tự hủy và hàng trở lại kho.',
        'Giá, tồn kho và phí vận chuyển được chốt tại thời điểm đặt hàng. Mỗi đơn chỉ gồm hàng của một cửa hàng.',
      ] },
      { heading: '4. Hành vi bị cấm', list: [
        'Đăng hàng giả, hàng không rõ quyền sở hữu, hàng cấm lưu thông hoặc thông tin sai sự thật.',
        'Tự đặt giá cho phiên của mình, thông đồng nâng giá hoặc dìm giá.',
        'Lợi dụng đánh giá, khiếu nại hoặc mã giảm giá để trục lợi; can thiệp trái phép vào hệ thống.',
      ] },
      { heading: '5. Thay đổi điều khoản', text: ['Khi văn bản thay đổi, sàn nâng số phiên bản và đề nghị bạn đọc, đồng ý lại trước khi tiếp tục các thao tác liên quan.'] },
    ],
  },
  {
    slug: 'auction',
    title: 'Quy chế đấu giá',
    icon: 'timer',
    summary: 'Lịch phiên, cách đặt giá, gia hạn, thắng phiên, thanh toán và xử lý khi không thanh toán.',
    sections: [
      { heading: '1. Phiên đấu giá', list: [
        'Hai phiên chung mỗi tuần, bắt đầu 00:00 thứ Tư và thứ Sáu (giờ Việt Nam), thời lượng cơ sở 24 giờ. Quản trị viên có thể dời phiên chưa bắt đầu và thông báo cho người liên quan.',
        'Giờ của hệ thống là giờ quyết định. Đồng hồ trên màn hình đếm theo giờ máy chủ.',
        'Sản phẩm chỉ được đưa vào đấu giá khi người bán đã được duyệt và hàng đã qua kiểm duyệt. Phiên đã công bố không sửa được điều kiện.',
      ] },
      { heading: '2. Giá khởi điểm, bước giá, giá sàn', table: { head: ['Giá khởi điểm', 'Bước giá'], rows: [
        ['Dưới 500.000 ₫', '10.000 ₫'], ['Dưới 5.000.000 ₫', '50.000 ₫'], ['Dưới 50.000.000 ₫', '200.000 ₫'], ['Từ 50.000.000 ₫', '1.000.000 ₫'],
      ] }, list: [
        'Giá khởi điểm thấp nhất 50.000 ₫; bước giá không vượt 20% giá khởi điểm.',
        'Phiên có thể có giá sàn kín: người đấu chỉ thấy “đã đạt” hoặc “chưa đạt”. Hết giờ mà chưa đạt giá sàn thì không bán.',
        'Giá mua đứt (nếu có) tối thiểu bằng 130% giá khởi điểm, dùng được khi chưa có ai đặt hoặc giá cao nhất chưa đạt giá sàn.',
        'Mỗi phiên có trần giá trị theo cấp tin cậy của người bán: 5, 20, 100 hoặc 500 triệu đồng.',
      ] },
      { heading: '3. Đặt giá', list: [
        'Người đặt giá phải đồng ý Quy chế này, có địa chỉ nhận hàng mặc định giao được và không đang bị tạm khóa đặt giá.',
        'Mỗi lượt giá phải cao hơn giá hiện tại ít nhất một bước giá. Người đang dẫn đầu không đặt tiếp lượt kế.',
        'Giá đã được hệ thống ghi nhận thì không rút lại được. Lịch sử đặt giá được lưu, tên người đặt được che.',
        'Chống đặt giá phút chót: lượt giá hợp lệ trong 60 giây cuối làm phiên của sản phẩm đó kéo dài thêm 60 giây, không giới hạn số lần.',
      ] },
      { heading: '4. Thắng phiên và thanh toán', list: [
        'Hết giờ, người trả giá cao nhất (đạt giá sàn) thắng và nhận đơn. Không chuyển quyền thắng cho người về nhì.',
        'Hạn thanh toán là 24 giờ kể từ khi có kết quả (phiên thử nghiệm do quản trị viên mở có thể ngắn hơn và ghi rõ trên đơn).',
        'Người thắng không tự hủy được đơn đấu giá.',
      ] },
      { heading: '5. Không thanh toán', list: [
        'Mỗi đơn thắng quá hạn mà không thanh toán hợp lệ bị trừ 10 điểm uy tín (thang 100).',
        'Đủ 3 lần trong 30 ngày thì bị khóa đặt giá mới 7 ngày; vẫn thanh toán được đơn đã thắng.',
        'Giao dịch đang chờ đối soát với cổng thanh toán không bị tính vi phạm. Quản trị viên có thể gỡ điểm trừ khi có bằng chứng ghi nhận sai.',
      ] },
    ],
  },
  {
    slug: 'buyer-protection',
    title: 'Giao hàng, đổi trả và hoàn tiền',
    icon: 'verified_user',
    summary: 'Thời hạn giao hàng, xác nhận nhận hàng, khiếu nại, trả hàng và nơi nhận tiền hoàn.',
    sections: [
      { heading: '1. Giao hàng', list: [
        'Người bán bàn giao cho đơn vị vận chuyển trong 48 giờ sau khi đơn được thanh toán. Quá hạn, nhân viên có thể gia hạn hoặc hủy đơn và hoàn tiền.',
        'Phí vận chuyển là giá của đơn vị vận chuyển cho đúng điểm lấy và địa chỉ nhận, hiển thị trước khi bạn xác nhận đặt hàng.',
      ] },
      { heading: '2. Nhận hàng', list: [
        'Khi nhận hàng, nên kiểm tra và chụp ảnh lúc mở gói, nhất là hàng giá trị cao.',
        'Bạn bấm “Đã nhận hàng” khi hài lòng. Nếu không phản hồi và không có khiếu nại, đơn tự hoàn tất sau 3 ngày kể từ khi giao.',
      ] },
      { heading: '3. Khiếu nại', list: [
        'Gửi khiếu nại trên đơn khi đơn đang giao hoặc đã giao nhưng chưa hoàn tất: hàng hỏng, sai mô tả, thiếu, không nhận được hoặc lý do khác, kèm ảnh nếu có.',
        'Người bán được đề nghị phản hồi trong 24 giờ; nhân viên xử lý hồ sơ trong hạn 48 giờ. Tiền của người bán được giữ lại trong lúc hồ sơ mở.',
        'Kết quả có thể là từ chối, hoàn tiền không cần trả hàng, hoặc yêu cầu trả hàng rồi hoàn tiền.',
      ] },
      { heading: '4. Hủy đơn và hoàn tiền', list: [
        'Đơn chưa thanh toán: người mua tự hủy được (trừ đơn thắng đấu giá).',
        'Đơn đã thanh toán, chưa bàn giao: gửi yêu cầu hủy; người bán chấp nhận hoặc nhân viên quyết định. Hủy trước bàn giao thì hoàn tiền.',
        'Tiền hoàn được cộng vào Ví NEXUS của người mua; số dư ví dùng để mua tiếp hoặc rút.',
      ] },
    ],
  },
  {
    slug: 'goods',
    title: 'Quy chế hàng hóa và đăng bán',
    icon: 'inventory_2',
    summary: 'Hàng được phép đăng, yêu cầu về mô tả, ảnh, kiểm duyệt và hàng chưa hỗ trợ.',
    sections: [
      { heading: '1. Yêu cầu chung', list: [
        'Hàng phải hợp pháp, người bán có quyền bán; thông tin đăng và hàng giao phải khớp nhau.',
        'Mô tả bằng tiếng Việt, nêu đúng tình trạng, lỗi hoặc sửa chữa (nếu có), phụ kiện đi kèm và nguồn gốc nếu biết.',
        'Hàng đã qua sử dụng hoặc độc bản phải dùng ảnh thật của chính món đó và chỉ rõ khiếm khuyết.',
        'Mỗi sản phẩm được nhân viên kiểm duyệt trước khi công khai; sửa thông tin quan trọng thì duyệt lại.',
      ] },
      { heading: '2. Nghiêm cấm', list: [
        'Hàng giả, nhái nhãn hiệu hoặc chứng từ; hàng trộm cắp; hàng cấm lưu thông; hàng xâm phạm quyền của người khác.',
        'Di vật, cổ vật thuộc diện không được mua bán theo pháp luật về di sản văn hóa; sản phẩm từ động vật hoang dã được bảo vệ.',
      ] },
      { heading: '3. Chưa hỗ trợ trên sàn', text: ['Tài sản tài chính, bất động sản, dịch vụ, hàng số và hàng cần giao nhận, bảo quản hoặc chuyên môn đặc biệt. “Chưa hỗ trợ” không có nghĩa là bị pháp luật cấm.'] },
      { heading: '4. Xử lý vi phạm', text: ['Sàn có quyền từ chối, gỡ sản phẩm, giữ khoản thanh toán của đơn liên quan, thu hồi xác minh hoặc khóa tài khoản người bán.'] },
    ],
  },
  {
    slug: 'fees',
    title: 'Biểu phí',
    icon: 'payments',
    summary: 'Phí sàn người bán trả, gói người bán và những khoản người mua phải trả.',
    sections: [
      { heading: '1. Người mua', list: ['Trả tiền hàng và phí vận chuyển hiển thị trước khi xác nhận, trừ mã giảm giá được áp dụng.', 'Sàn không thu thêm phí từ người mua.'] },
      { heading: '2. Phí sàn người bán trả', table: { head: ['Loại đơn', 'Mức phí', 'Tối thiểu'], rows: [
        ['Mua ngay (giá niêm yết)', '5% tiền hàng', 'Không'], ['Đấu giá (kể cả mua đứt)', '8% tiền hàng', '5.000 ₫'],
      ] }, text: ['Mức phí được chốt vào đơn lúc tạo; thay đổi sau này không áp dụng cho đơn đã có.'] },
      { heading: '3. Gói người bán (30 ngày, trả từ số dư khả dụng)', table: { head: ['Gói', 'Giá', 'Quyền lợi'], rows: [
        ['VIP', '199.000 ₫', 'Tối đa 10 sản phẩm mỗi phiên, tự đăng lại 3 lần'], ['PRO', '499.000 ₫', 'Tối đa 30 sản phẩm mỗi phiên, tự đăng lại 5 lần'],
      ] }, text: ['Số sản phẩm thực tế là mức nhỏ hơn giữa gói và cấp tin cậy. Gói không làm giảm phí sàn.'] },
    ],
  },
  {
    slug: 'seller',
    title: 'Điều khoản người bán',
    icon: 'storefront',
    summary: 'Cấp tin cậy, hạn mức, thời điểm nhận tiền, rút tiền và nghĩa vụ của người bán.',
    sections: [
      { heading: '1. Cấp tin cậy', table: { head: ['Cấp', 'Điều kiện', 'Trần mỗi phiên', 'Rút tối đa/ngày', 'Giữ thêm sau hoàn tất'], rows: [
        ['Đã xác minh', 'Hồ sơ bán hàng được duyệt', '20 triệu', '30 triệu', '2 ngày'],
        ['Tin cậy', '20 đơn, khiếu nại dưới 3%, 30 ngày', '100 triệu', '100 triệu', 'Không'],
        ['Ưu tú', '100 đơn, khiếu nại dưới 1%, xác minh nâng cao', '500 triệu', '300 triệu', 'Không'],
      ] }, text: ['Cấp được tính từ lịch sử bán hàng; tiền không mua được cấp. Người bán bị thu hồi xác minh thì không rút được tiền.'] },
      { heading: '2. Nhận tiền', list: [
        'Tiền của đơn được sàn giữ đến khi đơn hoàn tất, không có khiếu nại, hoàn tiền hoặc đối soát đang mở; sau đó vào số dư khả dụng (cộng thời gian giữ theo cấp).',
        'Người bán tự rút số dư khả dụng trong hạn mức ngày. Đơn giá trị từ 20 triệu hoặc vượt hạn mức bán trong ngày có thể được nhân viên kiểm tra trước khi giải ngân.',
      ] },
      { heading: '3. Nghĩa vụ', list: [
        'Giữ tồn kho đúng, chuẩn bị và bàn giao hàng trong 48 giờ, đóng gói an toàn; đơn giá trị cao cần ảnh đóng gói.',
        'Trả lời khiếu nại trong 24 giờ và chịu chi phí khi lỗi thuộc về người bán (hàng sai mô tả, giả, thiếu, hỏng do đóng gói).',
        'Không đặt giá cho phiên của mình, không yêu cầu người mua giao dịch ngoài sàn.',
      ] },
    ],
  },
  {
    slug: 'privacy',
    title: 'Chính sách quyền riêng tư',
    icon: 'shield_lock',
    summary: 'Dữ liệu sàn thu thập, mục đích, bên nhận, cách bảo vệ và quyền của bạn.',
    sections: [
      { heading: '1. Dữ liệu thu thập', list: [
        'Tài khoản: họ tên, email, số điện thoại, mật khẩu (chỉ lưu dạng băm), vai trò, thông tin đăng nhập Google nếu bạn dùng.',
        'Giao dịch: địa chỉ nhận và lấy hàng, đơn hàng, lượt đặt giá, thanh toán, ví, khiếu nại, đánh giá, tin nhắn, ảnh bạn tải lên và ảnh giấy tờ, cửa hàng gửi kèm hồ sơ đăng ký bán hàng (chỉ nhân viên duyệt hồ sơ xem được).',
        'Hồ sơ người bán: thông tin pháp lý, mã số thuế hoặc định danh và tài khoản nhận tiền theo hồ sơ đăng ký.',
        'Kỹ thuật: phiên đăng nhập, nhật ký thao tác quan trọng để chống gian lận và đối soát.',
      ] },
      { heading: '2. Mục đích sử dụng', text: ['Tạo và bảo vệ tài khoản, thực hiện mua bán và đấu giá, giao hàng, thanh toán, hỗ trợ và giải quyết khiếu nại, phòng chống gian lận, gửi thông báo về giao dịch và lịch phiên. Sàn không bán dữ liệu cá nhân.'] },
      { heading: '3. Chia sẻ với bên cung cấp dịch vụ', table: { head: ['Bên nhận', 'Dữ liệu', 'Mục đích'], rows: [
        ['VNPAY', 'Số tiền, mã tham chiếu giao dịch', 'Thanh toán'],
        ['Giao Hàng Nhanh', 'Tên, số điện thoại, địa chỉ nhận và lấy hàng, mô tả kiện', 'Vận chuyển'],
        ['Google (đăng nhập)', 'Xác nhận danh tính do Google cấp', 'Đăng nhập bằng Google'],
        ['Dịch vụ gửi thư', 'Địa chỉ email và nội dung thư', 'Mã xác minh và thông báo'],
        ['Google Gemini', 'Câu hỏi gửi Trợ lý Nexus và dữ liệu cần tra cứu để trả lời', 'Trợ lý hỗ trợ'],
      ] }, text: ['Trợ lý Nexus dùng dịch vụ trí tuệ nhân tạo Gemini của Google để soạn câu trả lời. Số điện thoại, email và số thẻ trong câu hỏi được che trước khi gửi đi; trợ lý chỉ tra cứu dữ liệu của chính bạn và không tự thực hiện thao tác khi bạn chưa xác nhận. Nếu không muốn, hãy chọn “Nhân viên hỗ trợ”.'] },
      { heading: '4. Bảo vệ và lưu giữ', list: [
        'Mật khẩu được băm; mã phiên ngắn hạn và có thể thu hồi; chỉ người có quyền mới xem được dữ liệu theo vai trò.',
        'Lịch sử đơn, thanh toán, đặt giá và nhật ký được giữ để đối soát và giải quyết tranh chấp, kể cả khi tài khoản ngừng hoạt động.',
      ] },
      { heading: '5. Quyền của bạn', text: ['Xem và sửa hồ sơ, địa chỉ; đăng xuất các thiết bị; yêu cầu hỗ trợ để chỉnh sửa, hạn chế hoặc ngừng tài khoản. Gửi yêu cầu qua mục Hỗ trợ trong ứng dụng.'] },
    ],
  },
];

export const legalDocument = (slug: string) => LEGAL_DOCUMENTS.find((d) => d.slug === slug);
