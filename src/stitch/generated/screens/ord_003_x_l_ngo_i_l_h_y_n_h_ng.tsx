/* GENERATED from designs/stitch/source/ord_003_x_l_ngo_i_l_h_y_n_h_ng/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 a5522fc442007873 */
/* eslint-disable */
export const meta = {"id":"ord_003_x_l_ngo_i_l_h_y_n_h_ng","label":"Quy trình Hủy Đơn & Quản trị Trạng thái Hoàn trả","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-background font-body-md text-on-surface antialiased selection:bg-primary-container selection:text-on-primary-container" data-screen="ord_003_x_l_ngo_i_l_h_y_n_h_ng">
      <aside className="fixed left-0 top-0 h-full w-72 bg-surface-container-lowest/95 backdrop-blur-2xl z-50 flex flex-col justify-between py-space-xl px-space-lg shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
        <div className="flex flex-col gap-space-xl">
          <div className="flex items-center gap-space-md px-space-xs">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-surface-container-high shadow-[0_0_20px_rgba(243,207,144,0.25)]">
              <span className="material-symbols-outlined text-primary text-[24px]">{"hotel_class"}</span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm tracking-wide text-primary uppercase">{"NEXUS"}</span>
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">{"Midnight Auction"}</span>
            </div>
          </div>
          <div className="flex flex-col gap-space-xs">
            <span className="px-space-xs font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Hệ thống Mua hàng"}</span>
            <nav className="flex flex-col gap-space-xs" data-active-classes="bg-surface-container text-primary font-label-lg shadow-[inset_2px_0_0_0_#f3cf90]">
              <a className="flex items-center justify-between px-space-md py-space-sm rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-high hover:text-on-surface transition-all group" data-path="tong-quan" href="#">
                <div className="flex items-center gap-space-md">
                  <span className="material-symbols-outlined text-[20px] text-outline group-hover:text-primary transition-colors">{"space_dashboard"}</span>
                  <span>{"Tổng quan"}</span>
                </div>
                <span className="font-label-sm text-label-sm text-outline-variant group-hover:text-on-surface-variant">{"BUY-001"}</span>
              </a>
              <a className="flex items-center justify-between px-space-md py-space-sm rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-high hover:text-on-surface transition-all group" data-path="gio-hang-va-dat-hang" href="#">
                <div className="flex items-center gap-space-md">
                  <span className="material-symbols-outlined text-[20px] text-outline group-hover:text-primary transition-colors">{"shopping_cart"}</span>
                  <span>{"Giỏ hàng & Đặt hàng"}</span>
                </div>
                <span className="font-label-sm text-label-sm text-outline-variant group-hover:text-on-surface-variant">{"BUY-002"}</span>
              </a>
              <a aria-current="page" className="flex items-center justify-between px-space-md py-space-sm rounded-lg transition-all group bg-surface-container text-primary font-label-lg shadow-[inset_2px_0_0_0_#f3cf90]" data-path="don-hang-cua-toi" href="#">
                <div className="flex items-center gap-space-md">
                  <span className="material-symbols-outlined text-[20px] text-outline group-hover:text-primary transition-colors">{"receipt_long"}</span>
                  <span>{"Đơn hàng của tôi"}</span>
                </div>
                <span className="font-label-sm text-label-sm text-outline-variant group-hover:text-on-surface-variant">{"ORD-001"}</span>
              </a>
              <a className="flex items-center justify-between px-space-md py-space-sm rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-high hover:text-on-surface transition-all group" data-path="thanh-toan-vnpay" href="#">
                <div className="flex items-center gap-space-md">
                  <span className="material-symbols-outlined text-[20px] text-outline group-hover:text-primary transition-colors">{"account_balance_wallet"}</span>
                  <span>{"Thanh toán VNPAY"}</span>
                </div>
                <span className="font-label-sm text-label-sm text-outline-variant group-hover:text-on-surface-variant">{"PAY-001"}</span>
              </a>
              <a className="flex items-center justify-between px-space-md py-space-sm rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-high hover:text-on-surface transition-all group" data-path="lo-dau-gia-da-thang" href="#">
                <div className="flex items-center gap-space-md">
                  <span className="material-symbols-outlined text-[20px] text-outline group-hover:text-primary transition-colors">{"trophy"}</span>
                  <span>{"Lô đấu giá đã thắng"}</span>
                </div>
                <span className="font-label-sm text-label-sm text-outline-variant group-hover:text-on-surface-variant">{"AUC-003"}</span>
              </a>
              <a className="flex items-center justify-between px-space-md py-space-sm rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-high hover:text-on-surface transition-all group" data-path="hop-thu-thong-bao" href="#">
                <div className="flex items-center gap-space-md">
                  <span className="material-symbols-outlined text-[20px] text-outline group-hover:text-primary transition-colors">{"mail"}</span>
                  <span>{"Hộp thư thông báo"}</span>
                </div>
                <span className="font-label-sm text-label-sm text-outline-variant group-hover:text-on-surface-variant">{"ACC-006"}</span>
              </a>
            </nav>
          </div>
        </div>
        <div className="flex flex-col gap-space-md p-space-md rounded-xl bg-surface-container-low/80">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm uppercase text-outline tracking-wider">{"Uy tín người mua"}</span>
            <span className="font-label-sm text-label-sm text-tertiary font-bold">{"60.00 / 100"}</span>
          </div>
          <div className="w-full h-1 bg-surface-container-highest rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-tertiary to-primary-container rounded-full w-[60%]"></div>
          </div>
          <div className="flex items-center justify-between text-outline">
            <span className="font-body-sm text-body-sm">{"Hạng mức: Thân thiết"}</span>
            <span className="font-label-sm text-label-sm text-primary uppercase">{"Cấp B+"}</span>
          </div>
        </div>
      </aside>
      <div className="pl-72 flex flex-col min-h-screen">
        <header className="fixed top-0 left-72 right-0 h-20 bg-surface-container-lowest/80 backdrop-blur-xl z-40 flex items-center justify-between px-gutter shadow-[0_1px_16px_rgba(0,0,0,0.3)]">
          <div className="flex items-center flex-1 max-w-lg">
            <div className="w-full flex items-center gap-space-sm px-space-md py-space-xs rounded-lg bg-surface-container-low focus-within:bg-surface-container-high transition-all">
              <span className="material-symbols-outlined text-outline text-[20px]">{"search"}</span>
              <input className="w-full bg-transparent border-none outline-none text-on-surface placeholder:text-outline font-body-sm text-body-sm" placeholder="Tìm kiếm phiên đấu giá, mã lô, bảo chứng..." type="search"/>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-surface-container-highest text-outline text-[10px] font-label-sm">{"⌘K"}</kbd>
            </div>
          </div>
          <div className="flex items-center gap-space-xl">
            <div className="relative flex items-center">
              <button aria-label="Thông báo phiên đấu giá" className="p-space-sm rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-all" type="button">
                <span className="material-symbols-outlined text-[22px]">{"notifications"}</span>
              </button>
              <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-error opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-error"></span>
              </span>
            </div>
            <div className="flex items-center gap-space-md">
              <div className="flex flex-col text-right">
                <span className="font-label-lg text-label-lg text-on-surface font-semibold leading-tight">{"Nguyễn Hoàng An"}</span>
                <div className="flex items-center justify-end gap-space-xs">
                  <span className="font-label-sm text-label-sm text-tertiary">{"Uy tín: 60.00"}</span>
                  <span className="text-outline text-[10px]">{"•"}</span>
                  <span className="font-label-sm text-label-sm text-primary uppercase">{"Người Mua"}</span>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-[0_0_12px_rgba(243,207,144,0.3)]">
                <span className="material-symbols-outlined text-on-primary text-[18px]">{"person"}</span>
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1 w-full pt-20 px-gutter pb-space-xl bg-background">
          <div className="flex flex-col w-full">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-xl">
              <div className="flex flex-col gap-space-xs">
                <div className="flex items-center gap-space-sm">
                  <span className="px-space-sm py-0.5 rounded-full bg-surface-container-highest text-primary font-label-sm text-label-sm tracking-widest uppercase">{"SRS v2.0 • ORD-003"}</span>
                  {" "}
                  <span className="w-1.5 h-1.5 rounded-full bg-outline-variant"></span>
                  {" "}
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"State Machine Xử Lý Ngoại Lệ & Hủy Đơn"}</span>
                </div>
                <h1 className="font-headline-lg text-headline-lg-v2 text-on-surface tracking-tight">{"Quy trình Hủy Đơn & Quản trị Trạng thái Hoàn trả"}</h1>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-3xl">{" Cơ chế kiểm soát giao dịch nguyên tử theo chuẩn Midnight Protocol. Nghiêm cấm hủy đơn khi chưa hoàn tất đối soát ngân hàng và tự động cô lập vận đơn GHN khi phát sinh lệnh hoàn tiền. "}</p>
              </div>
              <div className="flex items-center gap-space-sm self-start md:self-auto bg-surface-container-low px-space-md py-space-sm rounded-xl">
                <span className="material-symbols-outlined text-primary text-[20px]">{"policy"}</span>
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Hiệu lực vận hành"}</span>
                  {" "}
                  <span className="font-label-md text-label-md text-on-surface font-semibold">{"Chế độ Nghiêm ngặt (Strict Enforcement)"}</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl mb-space-xl">
              <div className="lg:col-span-12 flex flex-col gap-space-md bg-surface-container rounded-xl p-space-xl relative overflow-hidden shadow-xl">
                <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-error/5 blur-3xl pointer-events-none"></div>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md relative z-10">
                  <div className="flex items-center gap-space-md">
                    <div className="w-10 h-10 rounded-xl bg-surface-container-highest flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[24px]">{"hourglass_empty"}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-space-sm">
                        <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary">{"Kịch Bản 01"}</span>
                        {" "}
                        <span className="text-outline">{"•"}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm text-outline uppercase">{"Mã tham chiếu: PAY-002"}</span>
                      </div>
                      <h2 className="font-headline-md text-headline-md text-on-surface">{"Hủy Đơn Khi Trạng Thái Thanh Toán Bất Định (UNKNOWN)"}</h2>
                    </div>
                  </div>
                  <div className="flex items-center gap-space-sm bg-surface-container-highest/60 px-space-md py-space-xs rounded-lg self-start">
                    <span className="w-2.5 h-2.5 rounded-full bg-error animate-pulse"></span>
                    {" "}
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-error font-semibold">{"Giao dịch Chưa Đối Soát"}</span>
                  </div>
                </div>
                <div className="bg-error-container/25 rounded-xl p-space-lg flex flex-col md:flex-row items-start gap-space-lg relative z-10">
                  <div className="p-space-sm rounded-lg bg-error-container text-on-error-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[28px]" style={{"fontVariationSettings":"'FILL' 1"}}>{"gpp_maybe"}</span>
                  </div>
                  <div className="flex-1 flex flex-col gap-space-xs">
                    <div className="flex items-center gap-space-sm flex-wrap">
                      <span className="font-label-lg text-label-lg text-error uppercase font-bold tracking-wider">{"CHẶN HỦY ĐƠN: UNPAID CANCEL BLOCKED BY UNKNOWN"}</span>
                      {" "}
                      <span className="px-space-xs py-0.5 rounded bg-surface-container-lowest text-on-surface-variant font-label-sm text-label-sm">{"QueryDR Lock"}</span>
                    </div>
                    <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">{" Hệ thống phát hiện lệnh cổng thanh toán VNPAY/Ngân hàng đang xử lý dở dang hoặc chưa trả mã IPN. Nhằm ngăn chặn nguy cơ người mua bị trừ tiền nhưng đơn hàng đã bị hủy, giao dịch tạm thời bị phong tỏa nút hủy thủ công. Hệ thống đang thực thi cơ chế tự động gửi truy vấn đối soát (QueryDR) lặp lại sau mỗi chu kỳ. "}</p>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-md pt-space-xs">
                      <div className="flex items-center gap-space-md bg-surface-container-lowest/80 px-space-md py-space-xs rounded-lg">
                        <span className="material-symbols-outlined text-primary text-[18px]">{"sync"}</span>
                        <div className="flex items-center gap-space-xs">
                          <span className="font-body-sm text-body-sm text-outline">{"Thời gian chờ phản hồi QueryDR:"}</span>
                          {" "}
                          <span className="font-label-md text-label-md text-primary font-mono tracking-wider" id="querydr-timer">{"06:42"}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-space-xs text-outline font-label-sm text-label-sm">
                        <span className="material-symbols-outlined text-[16px]">{"info"}</span>
                        {" "}
                        <span>{"Đơn sẽ tự giải phóng sau 10 phút nếu ngân hàng xác nhận giao dịch thất bại."}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-space-md bg-surface-container-low p-space-md rounded-xl text-on-surface-variant relative z-10">
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm text-outline uppercase">{"Mã Đơn Hàng"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface font-semibold">{"ORD-009-MIDNIGHT"}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm text-outline uppercase">{"Giá trị bảo chứng"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-primary font-semibold tabular-nums">{"4.850.000 ₫"}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm text-outline uppercase">{"Cổng thanh toán"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface">{"VNPAY QR-PAY (Mã: #992811)"}</span>
                  </div>
                  <div className="flex items-center justify-end">
                    <button className="w-full md:w-auto px-space-md py-space-sm rounded-lg bg-surface-container-highest text-outline cursor-not-allowed opacity-60 font-label-md text-label-md flex items-center justify-center gap-space-xs" disabled type="button">
                      <span className="material-symbols-outlined text-[18px]">{"lock"}</span>
                      {" "}
                      <span>{"Hủy Đơn Bị Khóa"}</span>
                    </button>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-8 flex flex-col gap-space-xl bg-surface-container rounded-xl p-space-xl shadow-xl relative overflow-hidden">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md">
                  <div className="flex items-center gap-space-md">
                    <div className="w-10 h-10 rounded-xl bg-surface-container-highest flex items-center justify-center text-tertiary">
                      <span className="material-symbols-outlined text-[24px]">{"cached"}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-space-sm">
                        <span className="font-label-sm text-label-sm uppercase tracking-widest text-tertiary">{"Kịch Bản 02"}</span>
                        {" "}
                        <span className="text-outline">{"•"}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm text-outline uppercase">{"Áp dụng: ORD-001"}</span>
                      </div>
                      <h2 className="font-headline-md text-headline-md text-on-surface">{"Hủy Đơn Đã Thanh Toán Trước Khi Bàn Giao (Pre-Handoff)"}</h2>
                    </div>
                  </div>
                  <span className="px-space-md py-space-xs rounded-full bg-tertiary/10 text-tertiary font-label-sm text-label-sm tracking-wider uppercase font-semibold">{" Atomic State Machine "}</span>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-space-lg bg-surface-container-low p-space-md rounded-xl">
                  <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 relative bg-surface-container-highest">
                    <img className="w-full h-full object-cover" data-alt="Chén trà gốm mộc cổ điển men tro rạn nhẹ nhàng đặt trên tấm lụa tối màu ánh sáng studio tinh tế chuẩn mực mỹ thuật" src="/assets/stitch/remote/7abf5ba3951ba845.webp" alt="Chén trà gốm mộc cổ điển men tro rạn nhẹ nhàng đặt trên tấm lụa tối màu ánh sáng studio tinh tế chuẩn mực mỹ thuật" loading="lazy"/>
                  </div>
                  <div className="flex-1 flex flex-col gap-space-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Đơn vị chế tác: Atelier Mộc"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-primary font-semibold">{"Mã Lô #419"}</span>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Tác phẩm Gốm Lò Rạn Tro Cổ Trầm Hỏa"}</h3>
                    <div className="flex items-center gap-space-lg text-outline">
                      <span className="font-body-sm text-body-sm">
                        {"Tổng thanh toán: "}
                        <strong className="text-primary tabular-nums">{"1.115.000 ₫"}</strong>
                        {" (Đã ghi nhận thanh khoản)"}
                      </span>
                      {" "}
                      <span className="font-body-sm text-body-sm">{"• Trạng thái: Đang chuẩn bị xuất xưởng"}</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-space-md">
                  <span className="font-label-sm text-label-sm uppercase tracking-widest text-outline">{"Chuỗi Sự Kiện Bất Biến (Atomic Transactions)"}</span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md relative">
                    <div className="bg-surface-container-high p-space-md rounded-xl flex flex-col justify-between gap-space-md relative">
                      <div className="flex items-center justify-between">
                        <span className="w-6 h-6 rounded-full bg-primary text-on-primary font-label-sm text-label-sm flex items-center justify-center font-bold">{"1"}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm uppercase text-tertiary font-semibold">{"Hoàn tất"}</span>
                      </div>
                      <div>
                        <h4 className="font-label-lg text-label-lg text-on-surface font-semibold mb-space-xs">{"Khởi Tạo Yêu Cầu"}</h4>
                        <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{" Người mua gửi lệnh hủy đơn trên hệ thống (Cancellation Request). Ghi nhận timestamp đồng bộ vào sổ cái phân tán. "}</p>
                      </div>
                      <div className="pt-space-xs flex items-center gap-space-xs text-tertiary font-label-sm text-label-sm">
                        <span className="material-symbols-outlined text-[16px]">{"check_circle"}</span>
                        {" "}
                        <span>{"Đã xác thực chữ ký"}</span>
                      </div>
                    </div>
                    <div className="bg-surface-container-high p-space-md rounded-xl flex flex-col justify-between gap-space-md relative shadow-[inset_0_0_0_1px_rgba(243,207,144,0.3)]">
                      <div className="flex items-center justify-between">
                        <span className="w-6 h-6 rounded-full bg-primary text-on-primary font-label-sm text-label-sm flex items-center justify-center font-bold">{"2"}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm uppercase text-primary font-semibold">{"Đang khóa dừng"}</span>
                      </div>
                      <div>
                        <h4 className="font-label-lg text-label-lg text-on-surface font-semibold mb-space-xs">{"Vô Hiệu Hóa Vận Đơn GHN"}</h4>
                        <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                          {" Tự động ngắt API giao hàng GHN, vô hiệu hóa mã tem vận chuyển "}
                          <code className="text-primary font-mono text-[11px]">{"GHN-VN-8839210"}</code>
                          {", đóng băng đóng gói. "}
                        </p>
                      </div>
                      <div className="pt-space-xs flex items-center gap-space-xs text-error font-label-sm text-label-sm">
                        <span className="material-symbols-outlined text-[16px]">{"block"}</span>
                        {" "}
                        <span>{"Tem vận đơn đã hủy"}</span>
                      </div>
                    </div>
                    <div className="bg-surface-container-high p-space-md rounded-xl flex flex-col justify-between gap-space-md relative">
                      <div className="flex items-center justify-between">
                        <span className="w-6 h-6 rounded-full bg-surface-container-highest text-outline font-label-sm text-label-sm flex items-center justify-center font-bold">{"3"}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm uppercase text-outline font-semibold">{"Chờ xác nhận"}</span>
                      </div>
                      <div>
                        <h4 className="font-label-lg text-label-lg text-on-surface font-semibold mb-space-xs">{"Unpick & Hoàn Tiền 100%"}</h4>
                        <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                          {" Atelier Mộc xác nhận giải phóng kho vật lý (Unpick Release) -> Kích hoạt hoàn tự động "}
                          <strong>{"1.115.000 ₫"}</strong>
                          {" về tài khoản người mua. "}
                        </p>
                      </div>
                      <div className="pt-space-xs flex items-center gap-space-xs text-primary font-label-sm text-label-sm">
                        <span className="material-symbols-outlined text-[16px]">{"autorenew"}</span>
                        {" "}
                        <span>{"Sẵn sàng hoàn tiền"}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-surface-container-low p-space-lg rounded-xl flex flex-col sm:flex-row items-center justify-between gap-space-lg">
                  <div className="flex flex-col gap-space-xs">
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Giả lập quy trình hoàn vốn (Simulator Sandbox)"}</span>
                    {" "}
                    <span className="font-body-md text-body-md text-on-surface">{"Hoàn trả trực tiếp về tài khoản nguồn mà không qua cổng trung gian phát sinh chi phí."}</span>
                  </div>
                  <button className="w-full sm:w-auto px-space-xl py-space-sm rounded-lg bg-primary text-on-primary font-label-lg text-label-lg uppercase tracking-wider font-semibold hover:bg-primary-fixed transition-colors flex items-center justify-center gap-space-sm shadow-md" id="trigger-refund-btn" type="button">
                    <span className="material-symbols-outlined text-[20px]">{"currency_exchange"}</span>
                    {" "}
                    <span>{"Kích Hoạt Hoàn Tiền 1.115.000 ₫"}</span>
                  </button>
                </div>
                <div className="hidden bg-tertiary/15 text-tertiary-fixed rounded-xl p-space-md flex items-center gap-space-md" id="refund-success-alert">
                  <span className="material-symbols-outlined text-tertiary text-[24px]">{"verified"}</span>
                  <div className="flex-1 text-on-surface">
                    <p className="font-label-md text-label-md font-semibold text-tertiary">{"Lệnh hoàn tất thành công (REFUND_BATCH_EXEC_OK)"}</p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{"Kho hàng ORD-001 đã mở khóa. 1.115.000 ₫ đã điều chuyển qua VNPAY Reverse API tới Nguyễn Hoàng An."}</p>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-4 flex flex-col justify-between gap-space-xl bg-surface-container rounded-xl p-space-xl shadow-xl">
                <div className="flex flex-col gap-space-md">
                  <div className="flex items-center gap-space-md">
                    <div className="w-10 h-10 rounded-xl bg-surface-container-highest flex items-center justify-center text-secondary">
                      <span className="material-symbols-outlined text-[24px]">{"local_shipping"}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-space-sm">
                        <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary">{"Kịch Bản 03"}</span>
                      </div>
                      <h2 className="font-headline-md text-headline-md text-on-surface">{"Sau Khi Bàn Giao (Post-Handoff)"}</h2>
                    </div>
                  </div>
                  <div className="bg-surface-container-high p-space-md rounded-xl flex flex-col gap-space-sm">
                    <div className="flex items-center gap-space-xs text-error">
                      <span className="material-symbols-outlined text-[20px]">{"lock_clock"}</span>
                      {" "}
                      <span className="font-label-md text-label-md font-semibold uppercase">{"Nút Hủy Thông Thường Bị Khóa"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                      {" Kiện hàng đã rời trung tâm lưu trữ Atelier Mộc và giao phó cho đơn vị chuyển phát. Trạng thái vận đơn: "}
                      <span className="text-tertiary font-semibold">{"ĐANG TRÊN ĐƯỜNG VẬN CHUYỂN"}</span>
                      {". Không thể can thiệp thu hồi qua kênh số. "}
                    </p>
                  </div>
                  <div className="flex flex-col gap-space-xs">
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Hướng Dẫn Xử Lý Đúng Thẩm Quyền"}</span>
                    <div className="p-space-md bg-surface-container-low rounded-xl flex flex-col gap-space-sm">
                      <div className="flex items-start gap-space-sm">
                        <span className="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">{"inventory"}</span>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">{" 1. Người mua nhận kiện hàng, tiến hành quay video đồng kiểm bóc niêm phong số. "}</p>
                      </div>
                      <div className="flex items-start gap-space-sm">
                        <span className="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">{"assignment_return"}</span>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                          {" 2. Nộp đơn khiếu nại hoàn trả chính thức theo hồ sơ chuẩn hóa "}
                          <strong>{"CASE-001"}</strong>
                          {" trong vòng 48 giờ. "}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-space-xs">
                  <a className="w-full py-space-sm px-space-md rounded-lg bg-surface-container-highest hover:bg-secondary-container hover:text-on-secondary-container text-on-surface transition-colors flex items-center justify-between group" href="#">
                    <div className="flex items-center gap-space-sm">
                      <span className="material-symbols-outlined text-[20px] text-secondary group-hover:text-on-secondary-container">{"balance"}</span>
                      {" "}
                      <span className="font-label-md text-label-md font-semibold">{"Khởi Tạo Hồ Sơ CASE-001"}</span>
                    </div>
                    <span className="material-symbols-outlined text-[18px]">{"arrow_forward"}</span>
                  </a>
                  {" "}
                  <span className="font-label-sm text-label-sm text-outline text-center">{"Bảo đảm theo Quy chế Tranh chấp SRS v2.0 Mục 7.4"}</span>
                </div>
              </div>
            </div>
            <div className="bg-surface-container rounded-xl p-space-xl shadow-xl flex flex-col gap-space-lg mb-space-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
                <div className="flex items-center gap-space-md">
                  <span className="material-symbols-outlined text-primary text-[24px]">{"history_edu"}</span>
                  <div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Nhật Ký Chuyển Đổi Trạng Thái Ngoại Lệ (Exception Audit Logs)"}</h3>
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Cơ sở dữ liệu bất biến • Synchronized Midnight Ledger"}</span>
                  </div>
                </div>
                <div className="flex items-center gap-space-sm">
                  <span className="px-space-sm py-1 rounded bg-surface-container-high text-outline font-label-sm text-label-sm font-mono">{"HASH: 0x9b3f...218a"}</span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left font-body-sm text-body-sm">
                  <thead>
                    <tr className="bg-surface-container-low text-outline uppercase font-label-sm text-label-sm">
                      <th className="py-space-sm px-space-md">{"Thời gian"}</th>
                      <th className="py-space-sm px-space-md">{"Mã Đơn / Đối tượng"}</th>
                      <th className="py-space-sm px-space-md">{"Trạng thái Nguồn"}</th>
                      <th className="py-space-sm px-space-md">{"Trạng thái Đích"}</th>
                      <th className="py-space-sm px-space-md">{"Cơ chế Kiểm soát"}</th>
                      <th className="py-space-sm px-space-md text-right">{"Mã Kết quả"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-0 text-on-surface-variant">
                    <tr className="hover:bg-surface-container-high/40 transition-colors">
                      <td className="py-space-md px-space-md font-mono text-outline">{"00:14:02"}</td>
                      <td className="py-space-md px-space-md font-semibold text-on-surface">{"ORD-009-MIDNIGHT"}</td>
                      <td className="py-space-md px-space-md">
                        <span className="px-space-xs py-0.5 rounded bg-surface-container-highest text-outline font-mono">{"PAY_UNKNOWN"}</span>
                      </td>
                      <td className="py-space-md px-space-md">
                        <span className="px-space-xs py-0.5 rounded bg-error-container/40 text-error font-mono">{"BLOCKED_HOLD"}</span>
                      </td>
                      <td className="py-space-md px-space-md">{"Chặn Hủy: Đợi QueryDR (10 Phút)"}</td>
                      <td className="py-space-md px-space-md text-right font-mono text-primary">{"WAIT_QUERYDR"}</td>
                    </tr>
                    <tr className="hover:bg-surface-container-high/40 transition-colors">
                      <td className="py-space-md px-space-md font-mono text-outline">{"23:58:19"}</td>
                      <td className="py-space-md px-space-md font-semibold text-on-surface">{"ORD-001 (Atelier Mộc)"}</td>
                      <td className="py-space-md px-space-md">
                        <span className="px-space-xs py-0.5 rounded bg-surface-container-highest text-outline font-mono">{"PREP_PACKING"}</span>
                      </td>
                      <td className="py-space-md px-space-md">
                        <span className="px-space-xs py-0.5 rounded bg-surface-container-highest text-primary font-mono">{"LABEL_REVOKED"}</span>
                      </td>
                      <td className="py-space-md px-space-md">{"Hủy mã vận đơn GHN tự động"}</td>
                      <td className="py-space-md px-space-md text-right font-mono text-tertiary">{"SUCCESS_ATOMIC"}</td>
                    </tr>
                    <tr className="hover:bg-surface-container-high/40 transition-colors">
                      <td className="py-space-md px-space-md font-mono text-outline">{"23:45:00"}</td>
                      <td className="py-space-md px-space-md font-semibold text-on-surface">{"ORD-004-ANTIQUE"}</td>
                      <td className="py-space-md px-space-md">
                        <span className="px-space-xs py-0.5 rounded bg-surface-container-highest text-outline font-mono">{"IN_TRANSIT"}</span>
                      </td>
                      <td className="py-space-md px-space-md">
                        <span className="px-space-xs py-0.5 rounded bg-surface-container-highest text-secondary font-mono">{"CASE_PENDING"}</span>
                      </td>
                      <td className="py-space-md px-space-md">{"Khóa nút hủy, hướng dẫn CASE-001"}</td>
                      <td className="py-space-md px-space-md text-right font-mono text-outline">{"ROUTED_CASE"}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div className="flex items-center justify-between p-space-md rounded-xl bg-surface-container-low text-outline font-label-sm text-label-sm">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-[18px] text-primary">{"verified"}</span>
                {" "}
                <span>
                  {"Quy chuẩn tuân thủ: "}
                  <strong>{"SRS v2.0 Compliant"}</strong>
                  {" • Hệ thống giao dịch phân tán đảm bảo toàn vẹn tài chính."}
                </span>
              </div>
              <span className="hidden sm:inline font-mono">{"Midnight Kernel Engine: v2.14-RELEASE"}</span>
            </div>
          </div>
        </main>
        <footer className="w-full bg-surface-container-lowest/90 py-space-lg px-gutter">
          <div className="w-full flex flex-col md:flex-row items-center justify-between gap-space-sm font-label-sm text-label-sm text-outline">
            <div className="flex items-center gap-space-xs text-center md:text-left">
              <span className="material-symbols-outlined text-outline text-[16px]">{"verified_user"}</span>
              <span>{"Chứng từ demo - không phải hoá đơn điện tử hợp pháp • Thuế chưa tính trong demo"}</span>
            </div>
            <div className="flex items-center gap-space-md">
              <span className="text-on-surface-variant">{"Phiên bản: SRS v2.0"}</span>
              <span className="text-primary">{"NEXUS Midnight Protocol"}</span>
            </div>
          </div>
        </footer>
      </div>
    </div>);
}
