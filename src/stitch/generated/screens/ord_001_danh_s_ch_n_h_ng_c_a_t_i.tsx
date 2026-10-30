/* GENERATED from designs/stitch/source/ord_001_danh_s_ch_n_h_ng_c_a_t_i/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 5bd6da3401dc4595 */
/* eslint-disable */
export const meta = {"id":"ord_001_danh_s_ch_n_h_ng_c_a_t_i","label":"Sổ Bộ Giao Dịch & Đơn Hàng","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-background font-body-md text-on-surface antialiased selection:bg-primary-container selection:text-on-primary-container" data-screen="ord_001_danh_s_ch_n_h_ng_c_a_t_i">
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
            <div className="relative w-full overflow-hidden rounded-xl bg-surface-container-low p-space-xl mb-space-xl shadow-xl">
              <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-primary/5 blur-3xl pointer-events-none"></div>
              <div className="absolute right-1/3 -bottom-24 w-60 h-60 rounded-full bg-secondary/5 blur-2xl pointer-events-none"></div>
              <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg">
                <div className="flex flex-col gap-space-xs max-w-2xl">
                  <div className="flex items-center gap-space-sm">
                    <span className="px-space-sm py-0.5 rounded bg-primary/10 text-primary font-label-sm text-label-sm uppercase tracking-widest">{"Giao dịch Bảo chứng"}</span>
                    {" "}
                    <span className="text-outline text-label-sm">{"•"}</span>
                    {" "}
                    <span className="text-outline font-label-sm text-label-sm uppercase tracking-wider">{"Mã chứng thư ORD-SRS"}</span>
                  </div>
                  <h1 className="font-headline-lg text-headline-lg-v2 text-on-surface tracking-tight">{"Sổ Bộ Giao Dịch & Đơn Hàng"}</h1>
                  <p className="font-body-md text-body-md text-on-surface-variant">{"Quản trị các giao dịch vật phẩm mỹ nghệ, cơ khí lưu trữ và hiện vật đấu giá trúng thầu thuộc giao thức bảo trợ Nexus Midnight."}</p>
                </div>
                <div className="grid grid-cols-3 gap-space-md p-space-md rounded-xl bg-surface-container-lowest/80 backdrop-blur-md shrink-0">
                  <div className="flex flex-col pr-space-md">
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Tổng giá trị đơn"}</span>
                    {" "}
                    <span className="font-headline-sm text-headline-sm text-primary">{"19.560.000 ₫"}</span>
                  </div>
                  <div className="flex flex-col px-space-md">
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Cần quyết toán"}</span>
                    {" "}
                    <span className="font-headline-sm text-headline-sm text-error">{"1 đơn khẩn"}</span>
                  </div>
                  <div className="flex flex-col pl-space-md">
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Điểm tín nhiệm"}</span>
                    {" "}
                    <span className="font-headline-sm text-headline-sm text-tertiary">
                      {"60.00 "}
                      <span className="text-label-sm font-label-sm text-outline">{"/ 100"}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-space-md mb-space-xl">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md bg-surface-container-low p-space-sm rounded-xl">
                <div className="flex items-center gap-space-xs overflow-x-auto py-space-xs px-space-xs" id="status-tab-group">
                  <button className="px-space-md py-space-xs rounded-lg font-label-md text-label-md bg-surface-container-high text-primary shadow-sm transition-all whitespace-nowrap" data-tab="all" type="button">{"Tất cả đơn hàng (3)"}</button>
                  {" "}
                  <button className="px-space-md py-space-xs rounded-lg font-label-md text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all whitespace-nowrap flex items-center gap-1.5" data-tab="pending" type="button">
                    <span>{"Chờ thanh toán"}</span>
                    {" "}
                    <span className="w-2 h-2 rounded-full bg-error"></span>
                  </button>
                  {" "}
                  <button className="px-space-md py-space-xs rounded-lg font-label-md text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all whitespace-nowrap" data-tab="processing" type="button">{"Đang xử lý / Chuẩn bị (1)"}</button>
                  {" "}
                  <button className="px-space-md py-space-xs rounded-lg font-label-md text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all whitespace-nowrap" data-tab="shipping" type="button">{"Đang vận chuyển (1)"}</button>
                  {" "}
                  <button className="px-space-md py-space-xs rounded-lg font-label-md text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all whitespace-nowrap" data-tab="delivered" type="button">{"Đã giao hàng (0)"}</button>
                  {" "}
                  <button className="px-space-md py-space-xs rounded-lg font-label-md text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all whitespace-nowrap" data-tab="completed" type="button">{"Đã hoàn tất (0)"}</button>
                  {" "}
                  <button className="px-space-md py-space-xs rounded-lg font-label-md text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all whitespace-nowrap" data-tab="dispute" type="button">{"Khiếu nại / Đổi trả (0)"}</button>
                </div>
                <div className="flex items-center gap-space-sm px-space-md py-space-xs rounded-lg bg-surface-container-lowest min-w-[280px]">
                  <span className="material-symbols-outlined text-outline text-[18px]">{"filter_alt"}</span>
                  {" "}
                  <input className="w-full bg-transparent border-none outline-none text-on-surface placeholder:text-outline font-body-sm text-body-sm" id="order-search-input" placeholder="Mã đơn (ORD-001...), tên hiện vật..." type="search"/>
                  {" "}
                  <span className="font-label-sm text-label-sm text-outline px-1 rounded bg-surface-container-high">{"ESC"}</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-space-xl" id="order-list-container">
              <article className="relative rounded-xl bg-surface-container-low overflow-hidden shadow-xl transition-all duration-300 hover:shadow-2xl" data-order-code="ORD-003" data-status="pending">
                <div className="h-1.5 w-full bg-gradient-to-r from-error via-primary to-error-container"></div>
                <div className="p-space-lg lg:p-space-xl flex flex-col gap-space-lg">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm pb-space-md bg-surface-container/30 px-space-md py-space-sm rounded-lg">
                    <div className="flex flex-wrap items-center gap-space-md">
                      <span className="font-label-lg text-label-lg text-primary tracking-wider font-semibold">{"ORD-003"}</span>
                      {" "}
                      <span className="text-outline text-label-sm">{"•"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-secondary-container/60 text-secondary font-medium tracking-wide">{"PHIÊN AUC-001 • LÔ CAM-001"}</span>
                      {" "}
                      <span className="text-outline text-label-sm">{"•"}</span>
                      <div className="flex items-center gap-1.5 text-on-surface-variant font-label-md text-label-md">
                        <span className="material-symbols-outlined text-[16px] text-primary">{"storefront"}</span>
                        {" "}
                        <span className="text-on-surface font-medium">{"Analog House"}</span>
                        {" "}
                        <span className="text-outline text-label-sm">{"(Uy tín: 76.00)"}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-space-sm">
                      <span className="flex h-2.5 w-2.5 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-error opacity-75"></span>
                        {" "}
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-error"></span>
                      </span>
                      {" "}
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-error font-bold">{"Chờ thanh toán khẩn cấp"}</span>
                    </div>
                  </div>
                  <div className="p-space-md rounded-lg bg-error-container/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md">
                    <div className="flex items-start gap-space-md">
                      <span className="material-symbols-outlined text-error text-[24px] mt-0.5">{"timer_off"}</span>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-space-sm">
                          <span className="font-label-md text-label-md text-error font-semibold uppercase tracking-wider">{"Hạn định ký quỹ & quyết toán:"}</span>
                          {" "}
                          <span className="font-label-md text-label-md text-on-error-container font-mono bg-error-container/40 px-2 py-0.5 rounded">{"Còn 18 giờ 42 phút (Khung 24 giờ)"}</span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                          {"Quá hạn sẽ đơn phương huỷ kết quả trúng thầu, tịch thu cọc đấu giá và chế tài "}
                          <strong className="text-error font-semibold">{"-10.00 điểm uy tín"}</strong>
                          {" người mua duy nhất 1 lần."}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 flex items-center gap-space-sm w-full md:w-auto">
                      <a className="w-full md:w-auto px-space-lg py-space-sm rounded-lg bg-primary text-on-primary font-label-lg text-label-lg uppercase tracking-wider hover:bg-primary-container transition-all flex items-center justify-center gap-space-xs shadow-md" data-path="thanh-toan-vnpay" href="#">
                        <span className="material-symbols-outlined text-[18px]">{"account_balance_wallet"}</span>
                        {" "}
                        <span>{"Thanh toán ngay VNPAY"}</span>
                      </a>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center">
                    <div className="lg:col-span-8 flex flex-col sm:flex-row items-start sm:items-center gap-space-lg">
                      <div className="relative w-32 h-32 rounded-xl overflow-hidden bg-surface-container-highest shrink-0 shadow-inner">
                        <img className="w-full h-full object-cover" data-alt="A museum-grade vintage Leica M6 Classic Panda 35mm rangefinder camera resting on a dark velvet surface with warm studio rim light reflecting off its dual-tone chrome and black magnesium body in an auction catalog style" src="/assets/stitch/remote/2b81eb5fdf0506a6.webp" alt="A museum-grade vintage Leica M6 Classic Panda 35mm rangefinder camera resting on a dark velvet surface with warm studio rim light reflecting off its dual-tone chrome and black magnesium body in an auction catalog style" loading="lazy"/>
                        <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[9px] font-label-sm bg-surface-container-lowest/90 text-primary">{"ĐẤU GIÁ"}</span>
                      </div>
                      <div className="flex flex-col gap-space-xs min-w-0">
                        <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Mã hiện vật: CAM-001 • Serial: 1944820"}</span>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Máy ảnh Leica M6 Classic Panda (Tình trạng Mint- 98%)"}</h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">{"Kính ngắm viễn trắc 0.72x sáng rõ, kèm bao da nguyên bản Wetzlar, thẻ bảo hành lịch sử lưu trữ Nhật Bản và biên bản giám định chuyên sâu."}</p>
                        <div className="flex flex-wrap items-center gap-space-sm mt-space-xs">
                          <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant">{"Thước đo cơ chuẩn"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant">{"Hộp & Giấy tờ gốc"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-tertiary/10 text-tertiary">{"Đã niêm phong giám định"}</span>
                        </div>
                      </div>
                    </div>
                    <div className="lg:col-span-4 flex flex-col justify-end p-space-md rounded-xl bg-surface-container">
                      <div className="flex flex-col gap-space-xs text-body-sm font-body-sm">
                        <div className="flex justify-between text-on-surface-variant">
                          <span>{"Giá gõ búa trúng thầu:"}</span>
                          {" "}
                          <span className="font-mono text-on-surface">{"18.100.000 ₫"}</span>
                        </div>
                        <div className="flex justify-between text-on-surface-variant">
                          <span>{"Cước vận chuyển đồng kiểm:"}</span>
                          {" "}
                          <span className="font-mono text-on-surface">{"50.000 ₫"}</span>
                        </div>
                        <div className="flex justify-between text-tertiary">
                          <span>{"Trợ giá vận chuyển sàn Nexus:"}</span>
                          {" "}
                          <span className="font-mono">{"-30.000 ₫"}</span>
                        </div>
                        <div className="w-full h-px bg-surface-container-highest my-space-xs"></div>
                        <div className="flex justify-between items-baseline">
                          <span className="font-label-md text-label-md uppercase tracking-wider text-outline">{"Tổng thanh toán:"}</span>
                          {" "}
                          <span className="font-headline-md text-headline-md text-primary font-bold">{"18.120.000 ₫"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-space-md pt-space-md bg-surface-container-lowest/40 px-space-md py-space-sm rounded-lg">
                    <div className="flex items-center gap-space-xs text-outline font-label-sm text-label-sm">
                      <span className="material-symbols-outlined text-[16px]">{"info"}</span>
                      {" "}
                      <span>{"Phương thức chỉ định: Cổng thanh toán quốc nội VNPAY QR / Thẻ ATM"}</span>
                    </div>
                    <div className="flex items-center gap-space-sm">
                      <button className="px-space-md py-space-xs rounded-lg font-label-md text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" type="button">{"Báo cáo sự cố lô"}</button>
                      {" "}
                      <button className="px-space-md py-space-xs rounded-lg font-label-md text-label-md bg-surface-container-high text-on-surface hover:text-primary transition-all flex items-center gap-1" type="button">
                        <span>{"Xem chi tiết hồ sơ đấu giá"}</span>
                        {" "}
                        <span className="material-symbols-outlined text-[16px]">{"north_east"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
              <article className="relative rounded-xl bg-surface-container-low overflow-hidden shadow-xl transition-all duration-300 hover:shadow-2xl" data-order-code="ORD-001" data-status="processing">
                <div className="p-space-lg lg:p-space-xl flex flex-col gap-space-lg">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm pb-space-md bg-surface-container/30 px-space-md py-space-sm rounded-lg">
                    <div className="flex flex-wrap items-center gap-space-md">
                      <span className="font-label-lg text-label-lg text-primary tracking-wider font-semibold">{"ORD-001"}</span>
                      {" "}
                      <span className="text-outline text-label-sm">{"•"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-surface-container-highest text-on-surface-variant">{"NHÓM VNPAY: PG-001"}</span>
                      {" "}
                      <span className="text-outline text-label-sm">{"•"}</span>
                      <div className="flex items-center gap-1.5 text-on-surface-variant font-label-md text-label-md">
                        <span className="material-symbols-outlined text-[16px] text-tertiary">{"workspace_premium"}</span>
                        {" "}
                        <span className="text-on-surface font-medium">{"Atelier Mộc"}</span>
                        {" "}
                        <span className="text-tertiary font-label-sm">{"(Uy tín: 82.00 • Xuất sắc)"}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-space-sm">
                      <span className="px-space-sm py-0.5 rounded-full bg-tertiary/10 text-tertiary font-label-sm text-label-sm uppercase tracking-wider font-semibold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">{"check_circle"}</span>
                        {" "}
                        <span>{"Đã thanh toán"}</span>
                      </span>
                      {" "}
                      <span className="text-outline text-label-sm">{"•"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider font-medium">{"Đang chuẩn bị hàng"}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center">
                    <div className="lg:col-span-8 flex flex-col sm:flex-row items-start sm:items-center gap-space-lg">
                      <div className="relative w-32 h-32 rounded-xl overflow-hidden bg-surface-container-highest shrink-0 shadow-inner">
                        <img className="w-full h-full object-cover" data-alt="Exquisite handmade ceramic Matcha Chawan bowl with natural celadon crackle glaze sitting on a dark charred cedar wooden plinth with dramatic moody side lighting" src="/assets/stitch/remote/cde4622a6b98d86b.webp" alt="Exquisite handmade ceramic Matcha Chawan bowl with natural celadon crackle glaze sitting on a dark charred cedar wooden plinth with dramatic moody side lighting" loading="lazy"/>
                        <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[9px] font-label-sm bg-surface-container-lowest/90 text-on-surface">{"THỦ CÔNG"}</span>
                      </div>
                      <div className="flex flex-col gap-space-xs min-w-0">
                        <div className="flex items-center gap-space-xs">
                          <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Mã hiện vật: CER-001"}</span>
                          {" "}
                          <span className="px-1.5 py-0.2 rounded bg-primary/10 text-primary text-[10px] font-label-sm">{"Nung củi Anagama"}</span>
                        </div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Chén gốm Chawan men ngọc rạn tro củi tự nhiên"}</h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">{"Sản phẩm độc bản chế tác thủ công bởi nghệ nhân Mộc Lan. Hộp gỗ paulownia kiribako khắc triện riêng kèm chứng thư xuất xưởng."}</p>
                        <div className="flex items-center gap-space-md mt-space-xs">
                          <span className="text-outline font-label-sm text-label-sm">
                            {"Đơn giá niêm yết: "}
                            <span className="font-mono text-on-surface">{"1.200.000 ₫"}</span>
                          </span>
                          {" "}
                          <span className="text-outline font-label-sm text-label-sm">
                            {"Số lượng: "}
                            <span className="text-on-surface font-semibold">{"01"}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="lg:col-span-4 flex flex-col justify-end p-space-md rounded-xl bg-surface-container">
                      <div className="flex flex-col gap-space-xs text-body-sm font-body-sm">
                        <div className="flex justify-between text-on-surface-variant">
                          <span>{"Tiền hàng:"}</span>
                          {" "}
                          <span className="font-mono text-on-surface">{"1.200.000 ₫"}</span>
                        </div>
                        <div className="flex justify-between text-secondary">
                          <span>{"Voucher nhà bán (MOC100):"}</span>
                          {" "}
                          <span className="font-mono">{"-100.000 ₫"}</span>
                        </div>
                        <div className="flex justify-between text-on-surface-variant">
                          <span>{"Vận chuyển mô phỏng GHN:"}</span>
                          {" "}
                          <span className="font-mono text-on-surface">{"45.000 ₫"}</span>
                        </div>
                        <div className="flex justify-between text-tertiary">
                          <span>{"Trợ giá sàn Nexus:"}</span>
                          {" "}
                          <span className="font-mono">{"-30.000 ₫"}</span>
                        </div>
                        <div className="w-full h-px bg-surface-container-highest my-space-xs"></div>
                        <div className="flex justify-between items-baseline">
                          <span className="font-label-md text-label-md uppercase tracking-wider text-outline">{"Đã thanh toán:"}</span>
                          {" "}
                          <span className="font-headline-md text-headline-md text-on-surface font-bold">{"1.115.000 ₫"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md p-space-md rounded-xl bg-surface-container-highest/40">
                    <div className="flex items-center gap-space-md">
                      <div className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-primary shrink-0">
                        <span className="material-symbols-outlined text-[20px]">{"package_2"}</span>
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-space-sm">
                          <span className="font-label-md text-label-md text-on-surface font-medium">{"Cam kết chuẩn bị hàng (SLA):"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-tertiary bg-tertiary/10 px-2 py-0.5 rounded font-mono font-bold">{"Còn 28 giờ"}</span>
                        </div>
                        <span className="font-body-sm text-body-sm text-outline">{"Nhà bán đang hoàn tất niêm phong hộp gỗ và chèn bọt chống va đập đa lớp."}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-space-sm self-end sm:self-center">
                      <button className="px-space-md py-space-xs rounded-lg font-label-md text-label-md bg-surface-container text-on-surface-variant hover:text-on-surface transition-all" type="button">{"Nhắn tin nhà bán"}</button>
                      {" "}
                      <button className="px-space-md py-space-xs rounded-lg font-label-md text-label-md bg-surface-container-high text-primary hover:bg-surface-bright transition-all flex items-center gap-1" type="button">
                        <span>{"Xem chi tiết đơn"}</span>
                        {" "}
                        <span className="material-symbols-outlined text-[16px]">{"chevron_right"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
              <article className="relative rounded-xl bg-surface-container-low overflow-hidden shadow-xl transition-all duration-300 hover:shadow-2xl" data-order-code="ORD-002" data-status="shipping">
                <div className="p-space-lg lg:p-space-xl flex flex-col gap-space-lg">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm pb-space-md bg-surface-container/30 px-space-md py-space-sm rounded-lg">
                    <div className="flex flex-wrap items-center gap-space-md">
                      <span className="font-label-lg text-label-lg text-primary tracking-wider font-semibold">{"ORD-002"}</span>
                      {" "}
                      <span className="text-outline text-label-sm">{"•"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-surface-container-highest text-on-surface-variant">{"NHÓM VNPAY: PG-001"}</span>
                      {" "}
                      <span className="text-outline text-label-sm">{"•"}</span>
                      <div className="flex items-center gap-1.5 text-on-surface-variant font-label-md text-label-md">
                        <span className="material-symbols-outlined text-[16px] text-primary">{"storefront"}</span>
                        {" "}
                        <span className="text-on-surface font-medium">{"Analog House"}</span>
                        {" "}
                        <span className="text-outline text-label-sm">{"(Uy tín: 76.00)"}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-space-sm">
                      <span className="px-space-sm py-0.5 rounded-full bg-tertiary/10 text-tertiary font-label-sm text-label-sm uppercase tracking-wider font-semibold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">{"check_circle"}</span>
                        {" "}
                        <span>{"Đã thanh toán"}</span>
                      </span>
                      {" "}
                      <span className="text-outline text-label-sm">{"•"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-secondary uppercase tracking-wider font-semibold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">{"local_shipping"}</span>
                        {" "}
                        <span>{"Đang vận chuyển"}</span>
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center">
                    <div className="lg:col-span-8 flex flex-col sm:flex-row items-start sm:items-center gap-space-lg">
                      <div className="relative w-32 h-32 rounded-xl overflow-hidden bg-surface-container-highest shrink-0 shadow-inner">
                        <img className="w-full h-full object-cover" data-alt="Rich vintage brown saddle leather camera strap with hand-stitched wax threading and aged brass split rings laid out on an antique wooden desk under directional warm light" src="/assets/stitch/remote/16bbcde607f33b57.webp" alt="Rich vintage brown saddle leather camera strap with hand-stitched wax threading and aged brass split rings laid out on an antique wooden desk under directional warm light" loading="lazy"/>
                        <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[9px] font-label-sm bg-surface-container-lowest/90 text-on-surface">{"PHỤ KIỆN"}</span>
                      </div>
                      <div className="flex flex-col gap-space-xs min-w-0">
                        <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Mã hiện vật: STR-001"}</span>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Dây đeo máy ảnh da bò Saddle khâu tay thủ công"}</h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">{"Chất da sáp Pullup nhuộm thảo mộc tự nhiên, kèm đệm vai chống mỏi và khâu viền chỉ dù quân đội chịu lực 45kg."}</p>
                        <div className="flex items-center gap-space-md mt-space-xs">
                          <span className="text-outline font-label-sm text-label-sm">
                            {"Đơn giá: "}
                            <span className="font-mono text-on-surface">{"300.000 ₫"}</span>
                          </span>
                          {" "}
                          <span className="text-outline font-label-sm text-label-sm">
                            {"Số lượng: "}
                            <span className="text-on-surface font-semibold">{"01"}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="lg:col-span-4 flex flex-col justify-end p-space-md rounded-xl bg-surface-container">
                      <div className="flex flex-col gap-space-xs text-body-sm font-body-sm">
                        <div className="flex justify-between text-on-surface-variant">
                          <span>{"Tiền hàng:"}</span>
                          {" "}
                          <span className="font-mono text-on-surface">{"300.000 ₫"}</span>
                        </div>
                        <div className="flex justify-between text-on-surface-variant">
                          <span>{"Vận chuyển tiêu chuẩn:"}</span>
                          {" "}
                          <span className="font-mono text-on-surface">{"25.000 ₫"}</span>
                        </div>
                        <div className="w-full h-px bg-surface-container-highest my-space-xs"></div>
                        <div className="flex justify-between items-baseline">
                          <span className="font-label-md text-label-md uppercase tracking-wider text-outline">{"Tổng thanh toán:"}</span>
                          {" "}
                          <span className="font-headline-md text-headline-md text-on-surface font-bold">{"325.000 ₫"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-space-md rounded-xl bg-surface-container flex flex-col gap-space-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm">
                      <div className="flex items-center gap-space-sm">
                        <span className="material-symbols-outlined text-secondary text-[20px]">{"near_me"}</span>
                        <div className="flex items-center gap-space-xs">
                          <span className="font-label-md text-label-md text-on-surface font-medium">{"Đối tác vận chuyển GHN:"}</span>
                          {" "}
                          <span className="font-mono font-bold text-primary font-label-md text-label-md">{"GHN-SIM-992140"}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-space-xs text-outline font-label-sm text-label-sm">
                        <span className="material-symbols-outlined text-[14px]">{"schedule"}</span>
                        {" "}
                        <span>{"Cập nhật 45 phút trước: Rời kho chuyển tiếp Tân Bình"}</span>
                      </div>
                    </div>
                    <div className="w-full bg-surface-container-lowest h-2 rounded-full overflow-hidden my-space-xs">
                      <div className="bg-gradient-to-r from-secondary to-tertiary h-full rounded-full w-2/3"></div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-space-sm pt-space-xs">
                      <span className="font-body-sm text-body-sm text-on-surface-variant">{"Dự kiến tiếp cận địa chỉ giao: Ngày mai, trước 17:00"}</span>
                      <div className="flex items-center gap-space-sm">
                        <button className="px-space-md py-space-xs rounded-lg font-label-md text-label-md bg-surface-container-high text-on-surface hover:text-primary transition-all flex items-center gap-1" type="button">
                          <span className="material-symbols-outlined text-[16px]">{"location_on"}</span>
                          {" "}
                          <span>{"Theo dõi vận đơn"}</span>
                        </button>
                        {" "}
                        <button className="px-space-md py-space-xs rounded-lg font-label-md text-label-md bg-tertiary/20 text-tertiary hover:bg-tertiary hover:text-on-tertiary transition-all flex items-center gap-1 font-semibold" type="button">
                          <span className="material-symbols-outlined text-[16px]">{"done_all"}</span>
                          {" "}
                          <span>{"Xác nhận nhận hàng"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            </div>
            <div className="mt-space-xl p-space-md rounded-xl bg-surface-container-lowest/60 flex flex-col sm:flex-row items-center justify-between gap-space-sm text-center sm:text-left">
              <div className="flex items-center gap-space-xs text-outline font-label-sm text-label-sm">
                <span className="material-symbols-outlined text-outline text-[16px]">{"verified"}</span>
                {" "}
                <span>{"Hệ thống ký thác và bảo chứng tài chính Nexus Escrow Protocol hoạt động liên tục."}</span>
              </div>
              <div className="font-label-sm text-label-sm text-outline">
                {" Đang hiển thị "}
                <span className="text-primary font-bold">{"3/3"}</span>
                {" đơn hàng tham chiếu "}
              </div>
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
