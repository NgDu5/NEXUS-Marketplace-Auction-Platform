/* GENERATED from designs/stitch/source/acc_006_h_p_th_th_ng_b_o_c_i_t_k_nh/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 0ed983d2fa5cefa9 */
/* eslint-disable */
export const meta = {"id":"acc_006_h_p_th_th_ng_b_o_c_i_t_k_nh","label":"Hộp Thư Thông Báo Hệ Thống","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-body-md text-on-surface selection:bg-primary-container selection:text-on-primary-container" data-screen="acc_006_h_p_th_th_ng_b_o_c_i_t_k_nh">
      <aside className="fixed left-0 top-0 h-full w-72 bg-surface-container-lowest z-50 flex flex-col justify-between shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col">
          <div className="h-16 px-space-xl flex items-center gap-space-md">
            <div className="w-8 h-8 rounded bg-surface-container flex items-center justify-center">
              <span className="font-headline-sm text-headline-sm text-primary font-semibold">{"N"}</span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm text-on-surface leading-tight tracking-tight">{"NEXUS"}</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant tracking-widest uppercase">{"MIDNIGHT SALON"}</span>
            </div>
          </div>
          <div className="px-space-xl py-space-md">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">{"Cổng tài khoản cá nhân"}</span>
          </div>
          <nav className="flex flex-col gap-space-xs px-space-md" data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg">
            <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="ho-so-xac-thuc" href="#">
              <span className="material-symbols-outlined text-[20px]">{"verified_user"}</span>
              <span className="font-body-md text-body-md">{"Hồ sơ & Xác thực"}</span>
            </a>
            <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="so-dia-chi-nhan-hang" href="#">
              <span className="material-symbols-outlined text-[20px]">{"markunread_mailbox"}</span>
              <span className="font-body-md text-body-md">{"Sổ địa chỉ nhận hàng"}</span>
            </a>
            <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="phien-dang-nhap-bao-mat" href="#">
              <span className="material-symbols-outlined text-[20px]">{"lock_reset"}</span>
              <span className="font-body-md text-body-md">{"Phiên đăng nhập & Bảo mật"}</span>
            </a>
            <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="don-dang-ky-nguoi-ban" href="#">
              <span className="material-symbols-outlined text-[20px]">{"storefront"}</span>
              <span className="font-body-md text-body-md">{"Đơn đăng ký người bán"}</span>
            </a>
            <a aria-current="page" className="flex items-center gap-space-md px-space-md py-space-sm transition-all bg-primary-container text-on-primary-container font-semibold rounded-lg" data-path="hop-thu-thong-bao-he-thong" href="#">
              <span className="material-symbols-outlined text-[20px]">{"notifications_active"}</span>
              <span className="font-body-md text-body-md">{"Hộp thư thông báo hệ thống"}</span>
            </a>
            <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="lich-su-diem-uy-tin" href="#">
              <span className="material-symbols-outlined text-[20px]">{"history_edu"}</span>
              <span className="font-body-md text-body-md">{"Lịch sử & Điểm uy tín"}</span>
            </a>
          </nav>
        </div>
        <div className="p-space-lg m-space-md rounded-xl bg-surface-container-low">
          <div className="flex items-center justify-between mb-space-xs">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{"Cơ chế bảo mật SRS"}</span>
            <span className="w-2 h-2 rounded-full bg-tertiary"></span>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant">{"Xác thực khóa công khai & Lưu ký an toàn 24/7"}</p>
        </div>
      </aside>
      <div className="pl-72">
        <header className="fixed top-0 left-72 right-0 h-16 bg-surface/85 backdrop-blur-xl z-40 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
          <div className="h-full w-full px-space-xl flex items-center justify-between gap-space-xl">
            <div className="flex-1 max-w-md">
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-[18px]">{"search"}</span>
                <input className="w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant font-body-sm text-body-sm pl-10 pr-4 py-2 rounded-lg outline-none focus:bg-surface-container-high transition-colors" placeholder="Tìm kiếm các lô đấu giá hiện hành..." type="text"/>
              </div>
            </div>
            <div className="flex items-center gap-space-xl">
              <div className="relative cursor-pointer">
                <span className="material-symbols-outlined text-on-surface-variant hover:text-on-surface text-[22px] transition-colors">{"notifications"}</span>
                <span className="absolute -top-1 -right-1.5 w-4 h-4 rounded-full bg-primary-container text-on-primary-container font-label-sm text-label-sm flex items-center justify-center font-bold">{"3"}</span>
              </div>
              <div className="flex items-center gap-space-md pl-space-md">
                <div className="flex flex-col items-end">
                  <div className="flex items-center gap-space-xs">
                    <span className="font-label-lg text-label-lg text-on-surface">{"An"}</span>
                    <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-primary font-label-sm text-label-sm uppercase tracking-wider">{"Người mua"}</span>
                  </div>
                  <span className="font-body-sm text-body-sm text-tertiary">{"Điểm uy tín: 60.00"}</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-on-primary text-[18px]">{"person"}</span>
                </div>
              </div>
            </div>
          </div>
        </header>
        <main className="w-full pt-16 bg-surface min-h-[calc(100vh-64px)]">
          <div className="w-full px-space-xl py-space-xl">
            <div className="flex flex-col w-full">
              <div className="relative w-full">
                <div className="absolute -top-12 left-1/3 w-96 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
                <div className="flex flex-col gap-space-xs mb-space-xl">
                  <nav className="flex items-center gap-space-xs text-on-surface-variant font-label-md text-label-md">
                    <a className="hover:text-primary transition-colors" href="#">{"Tài khoản"}</a>
                    {" "}
                    <span className="material-symbols-outlined text-[14px]">{"chevron_right"}</span>
                    {" "}
                    <span className="text-on-surface">{"Hộp thư thông báo"}</span>
                  </nav>
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md pt-space-xs">
                    <div>
                      <div className="flex items-center gap-space-sm mb-space-xs">
                        <span className="px-2 py-0.5 rounded bg-surface-container-high text-primary font-label-sm text-label-sm uppercase tracking-widest">{"Giao thức SRS v2.0"}</span>
                        {" "}
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-tertiary-container/15 text-tertiary font-label-sm text-label-sm">
                          <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span>
                          {" Đồng bộ thời gian thực "}
                        </span>
                      </div>
                      <h1 className="font-headline-xl text-headline-xl text-on-surface">{"Hộp Thư Thông Báo Hệ Thống"}</h1>
                      <p className="font-body-md text-body-md text-on-surface-variant mt-1">{"Thông báo giao dịch bền vững (Durable In-App) và cấu hình kênh nhận tin bảo mật"}</p>
                    </div>
                    <div className="flex items-center gap-space-md bg-surface-container-low p-space-sm rounded-xl">
                      <div className="px-space-md py-space-xs">
                        <span className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{"Chưa đọc"}</span>
                        {" "}
                        <span className="font-headline-sm text-headline-sm text-primary tabular-nums" id="unread-counter">{"02"}</span>
                      </div>
                      <div className="w-px h-8 bg-surface-container-highest"></div>
                      <div className="px-space-md py-space-xs">
                        <span className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{"Lưu trữ SRS"}</span>
                        {" "}
                        <span className="font-headline-sm text-headline-sm text-tertiary">{"Bền vững"}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-surface-container-lowest p-space-xs rounded-xl flex items-center gap-space-xs mb-space-xl max-w-xl">
                  <button className="flex-1 flex items-center justify-center gap-space-sm py-2.5 px-space-md rounded-lg font-label-lg text-label-lg bg-surface-container text-primary shadow-sm transition-all" id="btn-tab-inbox" type="button">
                    <span className="material-symbols-outlined text-[18px]">{"inbox"}</span>
                    {" "}
                    <span>{"Hộp thư thông báo"}</span>
                    {" "}
                    <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-primary text-on-primary">{"3"}</span>
                  </button>
                  {" "}
                  <button className="flex-1 flex items-center justify-center gap-space-sm py-2.5 px-space-md rounded-lg font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-all" id="btn-tab-settings" type="button">
                    <span className="material-symbols-outlined text-[18px]">{"tune"}</span>
                    {" "}
                    <span>{"Cài đặt kênh thông báo"}</span>
                  </button>
                </div>
                <section className="flex flex-col gap-space-lg" id="panel-inbox">
                  <div className="flex flex-wrap items-center justify-between gap-space-md">
                    <div className="flex flex-wrap items-center gap-space-xs">
                      <button className="filter-chip px-3.5 py-1.5 rounded-lg font-label-md text-label-md bg-primary-container text-on-primary-container transition-all" type="button">{" Tất cả (3) "}</button>
                      {" "}
                      <button className="filter-chip px-3.5 py-1.5 rounded-lg font-label-md text-label-md bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" type="button">{" Chưa đọc (2) "}</button>
                      {" "}
                      <button className="filter-chip px-3.5 py-1.5 rounded-lg font-label-md text-label-md bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" type="button">{" Giao dịch & Đơn hàng "}</button>
                      {" "}
                      <button className="filter-chip px-3.5 py-1.5 rounded-lg font-label-md text-label-md bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" type="button">{" Phiên đấu giá "}</button>
                      {" "}
                      <button className="filter-chip px-3.5 py-1.5 rounded-lg font-label-md text-label-md bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" type="button">{" Bảo mật tài khoản "}</button>
                    </div>
                    <div className="flex items-center gap-space-sm">
                      <button className="flex items-center gap-space-xs px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container text-on-surface font-label-md text-label-md transition-all" type="button">
                        <span className="material-symbols-outlined text-[16px]">{"done_all"}</span>
                        {" "}
                        <span>{"Đánh dấu đã đọc tất cả"}</span>
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-space-md">
                    <article className="group relative rounded-xl bg-surface-container-low p-space-lg transition-all duration-300 shadow-md hover:bg-surface-container" data-cat="order unread">
                      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary rounded-l-xl"></div>
                      <div className="flex flex-col lg:flex-row gap-space-lg items-start justify-between pl-space-xs">
                        <div className="flex items-start gap-space-md max-w-3xl">
                          <div className="relative shrink-0 w-20 h-20 rounded-lg overflow-hidden bg-surface-container-highest shadow-inner">
                            <img className="w-full h-full object-cover" data-alt="A macro studio shot of an antique Patek Philippe Calatrava platinum luxury wrist watch resting on dark midnight velvet with delicate golden rim reflections and horological craftsmanship details" src="/assets/stitch/remote/646448ac35dcac21.webp" alt="A macro studio shot of an antique Patek Philippe Calatrava platinum luxury wrist watch resting on dark midnight velvet with delicate golden rim reflections and horological craftsmanship details" loading="lazy"/>
                            <span className="absolute bottom-1 right-1 bg-surface-container-lowest/90 text-primary font-label-sm text-[9px] px-1 py-0.5 rounded uppercase">{"ORD-003"}</span>
                          </div>
                          <div className="flex flex-col gap-1">
                            <div className="flex flex-wrap items-center gap-space-xs">
                              <span className="px-2 py-0.5 rounded bg-primary/10 text-primary font-label-sm text-label-sm uppercase tracking-wide">{"Giao dịch bền vững"}</span>
                              {" "}
                              <span className="px-2 py-0.5 rounded bg-error-container/40 text-error font-label-sm text-label-sm uppercase tracking-wide flex items-center gap-1">
                                <span className="material-symbols-outlined text-[13px]">{"timer"}</span>
                                {" Hạn 24 giờ "}
                              </span>
                              {" "}
                              <span className="text-on-surface-variant font-body-sm text-body-sm">{"• Hôm nay 14:15 (08 phút trước)"}</span>
                            </div>
                            <h2 className="font-headline-sm text-headline-sm text-primary font-medium mt-0.5">{" Đơn hàng ORD-003 đã sẵn sàng thanh toán! "}</h2>
                            <p className="font-body-md text-body-md text-on-surface leading-relaxed">
                              {" Thời hạn thanh toán 24h của người thắng bắt đầu từ: "}
                              <strong className="text-primary font-medium">{"14:15 hôm nay"}</strong>
                              {" đến "}
                              <strong className="text-primary font-medium">{"14:15 ngày mai"}</strong>
                              {". Sau hạn nếu không hoàn tất ký quỹ bổ sung, đơn sẽ hủy và tài khoản bị trừ "}
                              <span className="text-error font-semibold">{"-10 điểm uy tín SRS"}</span>
                              {". "}
                            </p>
                            <div className="mt-space-xs bg-surface-container-lowest p-space-md rounded-lg flex flex-wrap items-center gap-space-xl text-on-surface-variant font-body-sm text-body-sm">
                              <div>
                                <span className="text-on-surface-variant/80 block text-label-sm uppercase">{"Hiện vật trúng đấu giá"}</span>
                                {" "}
                                <span className="text-on-surface font-medium">{"Patek Philippe Calatrava Ref. 5196P"}</span>
                              </div>
                              <div>
                                <span className="text-on-surface-variant/80 block text-label-sm uppercase">{"Số tiền cần thanh toán"}</span>
                                {" "}
                                <span className="text-primary font-semibold tabular-nums">{"840.000.000 ₫"}</span>
                              </div>
                              <div>
                                <span className="text-on-surface-variant/80 block text-label-sm uppercase">{"Trạng thái bảo chứng SRS"}</span>
                                {" "}
                                <span className="text-tertiary flex items-center gap-1">
                                  <span className="material-symbols-outlined text-[15px]">{"verified"}</span>
                                  {" Khóa ký quỹ an toàn "}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-row lg:flex-col items-end gap-space-sm w-full lg:w-auto shrink-0 pt-2 lg:pt-0">
                          <button className="w-full lg:w-auto px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-fixed-dim text-on-primary font-label-lg text-label-lg uppercase tracking-wider shadow transition-all" type="button">{" Thanh toán ngay "}</button>
                          {" "}
                          <button className="w-full lg:w-auto px-4 py-2 rounded-lg bg-surface-container-high hover:bg-surface-variant text-on-surface font-label-md text-label-md transition-all flex items-center justify-center gap-1" type="button">
                            <span className="material-symbols-outlined text-[16px]">{"description"}</span>
                            {" Xem chi tiết đơn "}
                          </button>
                        </div>
                      </div>
                    </article>
                    <article className="group relative rounded-xl bg-surface-container-low p-space-lg transition-all duration-300 shadow-md hover:bg-surface-container" data-cat="order unread">
                      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-tertiary rounded-l-xl"></div>
                      <div className="flex flex-col lg:flex-row gap-space-lg items-start justify-between pl-space-xs">
                        <div className="flex items-start gap-space-md max-w-3xl">
                          <div className="relative shrink-0 w-20 h-20 rounded-lg overflow-hidden bg-surface-container-highest shadow-inner">
                            <img className="w-full h-full object-cover" data-alt="A dramatic high-contrast photograph of an ancient imperial Vietnamese celadon ceramic tea bowl from the 15th century, glowing gently against pure obsidian darkness" src="/assets/stitch/remote/7f7faa3692e3d38f.webp" alt="A dramatic high-contrast photograph of an ancient imperial Vietnamese celadon ceramic tea bowl from the 15th century, glowing gently against pure obsidian darkness" loading="lazy"/>
                            <span className="absolute bottom-1 right-1 bg-surface-container-lowest/90 text-tertiary font-label-sm text-[9px] px-1 py-0.5 rounded uppercase">{"CER-001"}</span>
                          </div>
                          <div className="flex flex-col gap-1">
                            <div className="flex flex-wrap items-center gap-space-xs">
                              <span className="px-2 py-0.5 rounded bg-tertiary-container/20 text-tertiary font-label-sm text-label-sm uppercase tracking-wide">{"Vận chuyển & Lưu ký"}</span>
                              {" "}
                              <span className="text-on-surface-variant font-body-sm text-body-sm">{"• Hôm qua 09:30"}</span>
                            </div>
                            <h2 className="font-headline-sm text-headline-sm text-on-surface font-medium mt-0.5">{" Hiện vật CER-001 đã bàn giao cho GHN (Mô phỏng vận tải) "}</h2>
                            <p className="font-body-md text-body-md text-on-surface leading-relaxed">
                              {" Hiện vật CER-001 đã được bàn giao cho đơn vị vận chuyển mô phỏng GHN. "}
                              <strong className="text-tertiary font-medium">{"Thời hạn khiếu nại bảo vệ 7 ngày"}</strong>
                              {" bắt đầu tính từ mốc nhận hàng ghi nhận trên hệ thống lưu ký. "}
                            </p>
                            <div className="mt-space-xs bg-surface-container-lowest p-space-md rounded-lg flex flex-wrap items-center gap-space-xl text-on-surface-variant font-body-sm text-body-sm">
                              <div>
                                <span className="text-on-surface-variant/80 block text-label-sm uppercase">{"Mã vận đơn"}</span>
                                {" "}
                                <span className="text-on-surface font-mono">{"GHN-VN-984420119X"}</span>
                              </div>
                              <div>
                                <span className="text-on-surface-variant/80 block text-label-sm uppercase">{"Đơn vị vận chuyển"}</span>
                                {" "}
                                <span className="text-on-surface">{"Giao Hàng Nhanh Express (Phòng mẫu)"}</span>
                              </div>
                              <div>
                                <span className="text-on-surface-variant/80 block text-label-sm uppercase">{"Hạn mở khiếu nại"}</span>
                                {" "}
                                <span className="text-on-surface-variant">{"7 ngày kể từ biên bản giao nhận"}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-row lg:flex-col items-end gap-space-sm w-full lg:w-auto shrink-0 pt-2 lg:pt-0">
                          <button className="w-full lg:w-auto px-5 py-2.5 rounded-lg bg-surface-container-high hover:bg-surface-variant text-on-surface font-label-lg text-label-lg transition-all flex items-center justify-center gap-1.5" type="button">
                            <span className="material-symbols-outlined text-[18px]">{"local_shipping"}</span>
                            {" Tra cứu lộ trình "}
                          </button>
                          {" "}
                          <button className="w-full lg:w-auto px-4 py-2 rounded-lg bg-transparent hover:bg-surface-container text-on-surface-variant hover:text-on-surface font-label-md text-label-md transition-all" type="button">{" Quy trình khiếu nại SRS "}</button>
                        </div>
                      </div>
                    </article>
                    <article className="group relative rounded-xl bg-surface-container-low/70 p-space-lg transition-all duration-300 shadow-sm hover:bg-surface-container-low opacity-90" data-cat="security read">
                      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-secondary-container rounded-l-xl"></div>
                      <div className="flex flex-col lg:flex-row gap-space-lg items-start justify-between pl-space-xs">
                        <div className="flex items-start gap-space-md max-w-3xl">
                          <div className="relative shrink-0 w-20 h-20 rounded-lg bg-surface-container-highest flex items-center justify-center shadow-inner">
                            <span className="material-symbols-outlined text-[36px] text-secondary">{"security_update_good"}</span>
                          </div>
                          <div className="flex flex-col gap-1">
                            <div className="flex flex-wrap items-center gap-space-xs">
                              <span className="px-2 py-0.5 rounded bg-surface-container-highest text-secondary font-label-sm text-label-sm uppercase tracking-wide">{"An ninh tài khoản"}</span>
                              {" "}
                              <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-label-sm text-label-sm">{"Đã đọc"}</span>
                              {" "}
                              <span className="text-on-surface-variant font-body-sm text-body-sm">{"• 3 ngày trước"}</span>
                            </div>
                            <h2 className="font-headline-sm text-headline-sm text-on-surface font-medium mt-0.5">{" Phát hiện phiên đăng nhập mới từ Chrome trên macOS "}</h2>
                            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                              {" Phát hiện đăng nhập mới từ Chrome trên macOS tại "}
                              <span className="text-on-surface">{"TP. Hồ Chí Minh (IP 118.69.xxx.xxx)"}</span>
                              {". Nếu không phải bạn thực hiện thao tác này, hãy thu hồi phiên ngay lập tức tại màn hình cấu hình an ninh ACC-003. "}
                            </p>
                            <div className="mt-space-xs flex items-center gap-space-md text-label-sm text-label-sm text-on-surface-variant">
                              <span>{"Khóa xác thực: SHA-256 e8f4...912a"}</span>
                              {" "}
                              <span>{"•"}</span>
                              {" "}
                              <span>{"Thời điểm: 2024-03-22 21:04:18 GMT+7"}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-row lg:flex-col items-end gap-space-sm w-full lg:w-auto shrink-0 pt-2 lg:pt-0">
                          <a className="w-full lg:w-auto px-5 py-2.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-secondary font-label-lg text-label-lg transition-all flex items-center justify-center gap-1.5" data-path="phien-dang-nhap-bao-mat" href="#">
                            <span className="material-symbols-outlined text-[18px]">{"lock_reset"}</span>
                            {" Quản lý phiên ACC-003 "}
                          </a>
                        </div>
                      </div>
                    </article>
                  </div>
                </section>
                <section className="hidden flex-col gap-space-lg" id="panel-settings">
                  <div className="bg-surface-container-low p-space-lg rounded-xl flex items-start gap-space-md shadow-sm">
                    <span className="material-symbols-outlined text-primary text-[28px] shrink-0 mt-0.5">{"gavel"}</span>
                    <div className="flex flex-col gap-1">
                      <h2 className="font-headline-sm text-headline-sm text-primary">{"Hiệp ước phân phối thông báo chuẩn SRS v2.0"}</h2>
                      <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">{" Nhằm đảm bảo tính minh bạch pháp lý và bảo chứng quyền khiếu nại trong các phiên đấu giá cao cấp, các thông báo giao dịch, thời hạn nộp tiền và vận chuyển được bảo lưu vĩnh viễn trên cơ sở dữ liệu in-app của hệ thống. "}</p>
                    </div>
                  </div>
                  <div className="bg-surface-container-lowest rounded-xl overflow-hidden shadow-md">
                    <div className="p-space-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-space-lg bg-surface-container-low/50">
                      <div className="flex items-start gap-space-md max-w-2xl">
                        <div className="w-10 h-10 rounded-lg bg-primary-container/20 text-primary flex items-center justify-center shrink-0 mt-1 md:mt-0">
                          <span className="material-symbols-outlined text-[22px]">{"database"}</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-space-sm">
                            <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Thông báo trong ứng dụng (In-app Durable)"}</h3>
                            <span className="px-2 py-0.5 rounded bg-surface-container-highest text-primary font-label-sm text-label-sm uppercase tracking-wider font-semibold">{"Bắt buộc"}</span>
                          </div>
                          <p className="font-body-md text-body-md text-on-surface-variant">{" Mọi thông báo giao dịch, thời hạn khiếu nại và cam kết tài chính bắt buộc lưu trữ bền vững trong ứng dụng theo chuẩn SRS v2.0. Không thể vô hiệu hóa. "}</p>
                          <span className="text-tertiary font-label-sm text-label-sm flex items-center gap-1 mt-1">
                            <span className="material-symbols-outlined text-[14px]">{"lock"}</span>
                            {" Khóa cấu hình cấp hệ thống • Không có nguy cơ bỏ sót hạn nộp tiền "}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-space-md shrink-0">
                        <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">{"Luôn bật"}</span>
                        <div className="w-12 h-6 bg-primary-container rounded-full p-1 cursor-not-allowed opacity-80 flex items-center justify-end" title="Kênh thông báo bắt buộc theo hợp đồng giao dịch">
                          <div className="w-4 h-4 rounded-full bg-on-primary-container shadow-sm"></div>
                        </div>
                      </div>
                    </div>
                    <div className="w-full h-px bg-surface-container-high"></div>
                    <div className="p-space-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-space-lg">
                      <div className="flex items-start gap-space-md max-w-2xl">
                        <div className="w-10 h-10 rounded-lg bg-surface-container text-on-surface flex items-center justify-center shrink-0 mt-1 md:mt-0">
                          <span className="material-symbols-outlined text-[22px]">{"mark_email_read"}</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-space-sm">
                            <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Thư điện tử (Email)"}</h3>
                            <span className="px-2 py-0.5 rounded bg-tertiary-container/20 text-tertiary font-label-sm text-label-sm uppercase tracking-wide">{"Đang hoạt động"}</span>
                          </div>
                          <p className="font-body-md text-body-md text-on-surface-variant">
                            {" Gửi bản sao chứng từ hóa đơn tạm tính, sao kê kết quả đấu giá lô và liên kết kích hoạt bảo mật tới hộp thư "}
                            <strong className="text-on-surface">{"an.collector@nexus-midnight.vn"}</strong>
                            {". "}
                          </p>
                          <div className="flex items-center gap-space-md mt-space-xs">
                            <button className="px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-variant text-primary font-label-md text-label-md flex items-center gap-1.5 transition-all" id="btn-email-test" type="button">
                              <span className="material-symbols-outlined text-[16px]">{"send"}</span>
                              {" Gửi thử nghiệm Email (Email Test) "}
                            </button>
                            {" "}
                            <span className="font-body-sm text-body-sm text-tertiary hidden flex items-center gap-1" id="email-test-toast">
                              <span className="material-symbols-outlined text-[14px]">{"check_circle"}</span>
                              {" Đã gửi bản tin thử nghiệm! "}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-space-md shrink-0">
                        <button aria-checked="true" className="w-12 h-6 bg-primary rounded-full p-1 transition-colors flex items-center justify-end focus:outline-none" role="switch" type="button">
                          <div className="w-4 h-4 rounded-full bg-on-primary transition-transform"></div>
                        </button>
                      </div>
                    </div>
                    <div className="w-full h-px bg-surface-container-high"></div>
                    <div className="p-space-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-space-lg">
                      <div className="flex items-start gap-space-md max-w-2xl">
                        <div className="w-10 h-10 rounded-lg bg-surface-container text-on-surface flex items-center justify-center shrink-0 mt-1 md:mt-0">
                          <span className="material-symbols-outlined text-[22px]">{"notifications_active"}</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-space-sm">
                            <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Web Push Notification"}</h3>
                            <span className="px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm uppercase">{"Kênh dự phòng"}</span>
                          </div>
                          <p className="font-body-md text-body-md text-on-surface-variant">{" Cảnh báo tức thời trên màn hình khi bị trả giá vượt (Outbid Alert) hoặc khi chỉ còn 5 phút cuối cùng của phiên đấu giá mà bạn tham gia. "}</p>
                          <span className="text-on-surface-variant/70 font-label-sm text-label-sm">{" Quyền thông báo trình duyệt: Đã cấp phép cho Chrome / macOS "}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-space-md shrink-0">
                        <button aria-checked="true" className="w-12 h-6 bg-primary rounded-full p-1 transition-colors flex items-center justify-end focus:outline-none" role="switch" type="button">
                          <div className="w-4 h-4 rounded-full bg-on-primary transition-transform"></div>
                        </button>
                      </div>
                    </div>
                    <div className="w-full h-px bg-surface-container-high"></div>
                    <div className="p-space-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-space-lg bg-surface-container-low/30">
                      <div className="flex items-start gap-space-md max-w-2xl">
                        <div className="w-10 h-10 rounded-lg bg-surface-container-high text-on-surface-variant/40 flex items-center justify-center shrink-0 mt-1 md:mt-0">
                          <span className="material-symbols-outlined text-[22px]">{"sms"}</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-space-sm">
                            <h3 className="font-headline-sm text-headline-sm text-on-surface-variant">{"Tin nhắn SMS Viễn Thông"}</h3>
                            <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">{"Đã tắt hệ thống"}</span>
                          </div>
                          <p className="font-body-md text-body-md text-on-surface-variant/80">{" Hệ thống MVP không gửi tin nhắn SMS thương mại nhằm tiết kiệm chi phí vận hành. Toàn bộ mã xác thực OTP được đồng bộ thông qua ứng dụng hoặc Email. "}</p>
                          <span className="text-on-surface-variant/60 font-label-sm text-label-sm">{" Tuân thủ quy định SRS v2.0 - Section 4.3: Tối ưu chi phí hạ tầng viễn thông "}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-space-md shrink-0">
                        <span className="font-label-sm text-label-sm text-on-surface-variant/60 uppercase">{"Khóa OFF"}</span>
                        <div className="w-12 h-6 bg-surface-container-high rounded-full p-1 cursor-not-allowed flex items-center justify-start" title="Hệ thống MVP vô hiệu hóa SMS theo SRS v2.0">
                          <div className="w-4 h-4 rounded-full bg-outline-variant"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-space-md rounded-xl bg-surface-container-low">
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{" Các thay đổi đối với kênh thông báo Email và Web Push sẽ có hiệu lực tức thời. "}</span>
                    {" "}
                    <button className="px-6 py-2.5 rounded-lg bg-primary hover:bg-primary-fixed-dim text-on-primary font-label-lg text-label-lg uppercase tracking-wider shadow transition-all" type="button">{" Lưu cấu hình nhận tin "}</button>
                  </div>
                </section>
                <div className="mt-space-xl pt-space-lg flex flex-col md:flex-row items-center justify-between gap-space-md text-on-surface-variant font-label-sm text-label-sm">
                  <div className="flex items-center gap-space-sm">
                    <span className="material-symbols-outlined text-primary text-[18px]">{"verified_user"}</span>
                    {" "}
                    <span>{"Hệ thống sổ cái sự kiện thông báo đạt chuẩn Audit ISO/IEC 27001 & SRS Midnight Engine v2.0"}</span>
                  </div>
                  <div className="flex items-center gap-space-md">
                    <span>{"Khóa băm: 0x9AF4...33C1"}</span>
                    {" "}
                    <span>{"•"}</span>
                    {" "}
                    <span>{"Thời gian phản hồi TB: 140ms"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
        <footer className="w-full bg-surface-container-lowest py-space-lg">
          <div className="w-full px-space-xl text-center text-on-surface-variant font-label-sm text-label-sm tracking-wide">
            <p>{"Chứng từ demo - không phải hóa đơn điện tử hợp pháp • Thuế chưa tính trong demo • SRS v2.0"}</p>
          </div>
        </footer>
      </div>
    </div>);
}
