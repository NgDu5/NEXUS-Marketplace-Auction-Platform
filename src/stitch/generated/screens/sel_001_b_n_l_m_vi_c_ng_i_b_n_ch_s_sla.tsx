/* GENERATED from designs/stitch/source/sel_001_b_n_l_m_vi_c_ng_i_b_n_ch_s_sla/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 1ff65a898e602610 */
/* eslint-disable */
export const meta = {"id":"sel_001_b_n_l_m_vi_c_ng_i_b_n_ch_s_sla","label":"Bàn Làm Việc Đối Tác & Kiểm Soát SLA","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface-container-lowest font-body-md text-on-surface" data-screen="sel_001_b_n_l_m_vi_c_ng_i_b_n_ch_s_sla">
      <aside className="fixed left-0 top-0 h-full w-72 bg-surface z-50 flex flex-col justify-between shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col h-full overflow-hidden">
          <div className="h-16 px-space-xl flex items-center gap-space-md bg-surface shrink-0">
            <span className="material-symbols-outlined text-primary text-[22px]">{"nightlight_badge"}</span>
            <div>
              <div className="font-headline-sm text-headline-sm text-primary tracking-tight">{"NEXUS"}</div>
              <div className="font-label-sm text-label-sm text-secondary tracking-widest uppercase">{"Midnight Auction"}</div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-space-md py-space-md space-y-space-lg">
            <nav data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg">
              <div className="px-space-md py-space-xs font-label-sm text-label-sm uppercase text-outline tracking-wider">{"Tổng Quan"}</div>
              <div className="space-y-space-xs">
                <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="sel-001-ban-lam-viec-chi-so-sla" href="#">
                  <span className="material-symbols-outlined text-[18px]">{"dashboard"}</span>
                  <span>{"Bàn làm việc & Chỉ số SLA"}</span>
                </a>
              </div>
            </nav>
            <nav data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg">
              <div className="px-space-md py-space-xs font-label-sm text-label-sm uppercase text-outline tracking-wider">{"Quản Lý Sản Phẩm"}</div>
              <div className="space-y-space-xs">
                <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="cat-001-danh-sach-san-pham-duyet-kiem" href="#">
                  <span className="material-symbols-outlined text-[18px]">{"inventory_2"}</span>
                  <span>{"Danh sách & Duyệt kiểm"}</span>
                </a>
                <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="cat-002-tao-sua-san-pham-da-sku" href="#">
                  <span className="material-symbols-outlined text-[18px]">{"library_add"}</span>
                  <span>{"Tạo & Sửa đa SKU"}</span>
                </a>
                <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="cat-003-lich-su-phien-ban-han-ngach-duyet" href="#">
                  <span className="material-symbols-outlined text-[18px]">{"history_edu"}</span>
                  <span>{"Lịch sử phiên bản"}</span>
                </a>
              </div>
            </nav>
            <nav data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg">
              <div className="px-space-md py-space-xs font-label-sm text-label-sm uppercase text-outline tracking-wider">{"Quản Lý Kho Hàng"}</div>
              <div className="space-y-space-xs">
                <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="inv-001-ton-kho-theo-kho-sku" href="#">
                  <span className="material-symbols-outlined text-[18px]">{"warehouse"}</span>
                  <span>{"Tồn kho theo kho & SKU"}</span>
                </a>
                <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="inv-002-dieu-chinh-kho-kiem-soat-cam-ket" href="#">
                  <span className="material-symbols-outlined text-[18px]">{"tune"}</span>
                  <span>{"Điều chỉnh & Cam kết"}</span>
                </a>
                <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="inv-003-so-cai-bat-bien-hang-giu-cho" href="#">
                  <span className="material-symbols-outlined text-[18px]">{"lock_clock"}</span>
                  <span>{"Sổ cái & Hàng giữ chỗ"}</span>
                </a>
              </div>
            </nav>
            <nav data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg">
              <div className="px-space-md py-space-xs font-label-sm text-label-sm uppercase text-outline tracking-wider">{"Xử Lý Đơn Hàng"}</div>
              <div className="space-y-space-xs">
                <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="ful-001-hang-cho-chuan-bi-sla-2-ngay" href="#">
                  <span className="material-symbols-outlined text-[18px]">{"schedule"}</span>
                  <span>{"Chờ chuẩn bị (SLA 2d)"}</span>
                </a>
                <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="ful-002-danh-sach-nhat-hang-pick-unpick" href="#">
                  <span className="material-symbols-outlined text-[18px]">{"checklist_rtl"}</span>
                  <span>{"Danh sách nhặt hàng"}</span>
                </a>
                <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="ful-003-van-don-mo-phong-ghn-ghtk" href="#">
                  <span className="material-symbols-outlined text-[18px]">{"local_shipping"}</span>
                  <span>{"Vận đơn mô phỏng"}</span>
                </a>
              </div>
            </nav>
            <nav data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg">
              <div className="px-space-md py-space-xs font-label-sm text-label-sm uppercase text-outline tracking-wider">{"Phiên Đấu Giá"}</div>
              <div className="space-y-space-xs">
                <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="sauc-001-quan-ly-phien-dau-gia" href="#">
                  <span className="material-symbols-outlined text-[18px]">{"gavel"}</span>
                  <span>{"Quản lý phiên đấu giá"}</span>
                </a>
                <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="sauc-002-tao-phien-dau-gia" href="#">
                  <span className="material-symbols-outlined text-[18px]">{"add_circle"}</span>
                  <span>{"Tạo phiên đấu giá"}</span>
                </a>
                <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="sauc-003-ket-qua-chuyen-giao-don-thang" href="#">
                  <span className="material-symbols-outlined text-[18px]">{"workspace_premium"}</span>
                  <span>{"Kết quả & Đơn thắng"}</span>
                </a>
              </div>
            </nav>
            <nav data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg">
              <div className="px-space-md py-space-xs font-label-sm text-label-sm uppercase text-outline tracking-wider">{"Khuyến Mãi & Tài Chính"}</div>
              <div className="space-y-space-xs">
                <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="pro-001-quan-ly-ma-giam-gia" href="#">
                  <span className="material-symbols-outlined text-[18px]">{"confirmation_number"}</span>
                  <span>{"Mã giảm giá (MOC100)"}</span>
                </a>
                <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="fin-001-bang-ke-tai-chinh" href="#">
                  <span className="material-symbols-outlined text-[18px]">{"account_balance"}</span>
                  <span>{"Bảng kê (Hoa hồng 5%)"}</span>
                </a>
                <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="fin-002-trang-thai-giai-ngan-mo-phong" href="#">
                  <span className="material-symbols-outlined text-[18px]">{"payments"}</span>
                  <span>{"Giải ngân mô phỏng"}</span>
                </a>
              </div>
            </nav>
          </div>
        </div>
        <div className="p-space-md bg-surface-container-low shrink-0">
          <div className="px-space-sm py-space-xs text-center font-label-sm text-label-sm text-outline">{"SRS v2.0 • Midnight Auction"}</div>
        </div>
      </aside>
      <div className="pl-72">
        <header className="fixed top-0 left-72 right-0 h-16 bg-surface/85 backdrop-blur-xl z-40 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
          <div className="w-full h-16 px-space-xl flex items-center justify-between">
            <div className="flex items-center gap-space-md">
              <span className="font-label-sm text-label-sm bg-secondary-container text-on-secondary-container px-space-sm py-space-xs rounded font-semibold tracking-wider uppercase">{"Cổng Người Bán (Seller Workspace)"}</span>
              <div className="relative">
                <button className="flex items-center gap-space-sm px-space-md py-space-xs bg-surface-container-low rounded-lg text-on-surface-variant hover:text-on-surface font-body-sm text-body-sm transition-colors" type="button">
                  <span className="material-symbols-outlined text-primary text-[16px]">{"sync_alt"}</span>
                  <span>{"Atelier Mộc (82.00) / Analog House (76.00)"}</span>
                  <span className="material-symbols-outlined text-[16px]">{"expand_more"}</span>
                </button>
              </div>
            </div>
            <div className="flex items-center gap-space-lg">
              <a className="font-label-sm text-label-sm text-outline hover:text-primary transition-colors flex items-center gap-space-xs" href="#">
                <span className="material-symbols-outlined text-[16px]">{"switch_account"}</span>
                <span>{"Chuyển vai trò Người mua - An (60.00)"}</span>
              </a>
              <button className="relative p-space-xs text-on-surface-variant hover:text-on-surface rounded-full transition-colors" type="button">
                <span className="material-symbols-outlined text-[20px]">{"notifications"}</span>
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary"></span>
              </button>
              <div className="flex items-center gap-space-md">
                <div className="text-right">
                  <div className="font-label-md text-label-md text-on-surface font-medium">{"Atelier Mộc"}</div>
                  <div className="font-label-sm text-label-sm text-tertiary">{"Đối Tác Uy Tín"}</div>
                </div>
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-on-primary text-[18px]">{"person"}</span>
                </div>
              </div>
            </div>
          </div>
        </header>
        <main className="w-full pt-16 bg-surface-container-lowest min-h-screen">
          <div className="flex flex-col w-full">
            <div className="relative w-full overflow-hidden px-space-xl py-space-xl">
              <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[850px] h-[340px] bg-gradient-to-b from-secondary/10 via-primary/5 to-transparent blur-3xl opacity-60"></div>
              <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg mb-space-xl">
                <div className="space-y-space-xs max-w-3xl">
                  <div className="flex items-center gap-space-xs text-outline font-label-sm text-label-sm uppercase tracking-widest">
                    <span>{"Người Bán"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-[14px]">{"chevron_right"}</span>
                    {" "}
                    <span className="text-primary font-medium">{"Bàn làm việc tổng quan"}</span>
                    {" "}
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-tertiary ml- space-xs"></span>
                    {" "}
                    <span className="text-tertiary">{"SRS v2.0 Phê Chuẩn"}</span>
                  </div>
                  <h1 className="font-headline-xl text-headline-xl text-on-surface tracking-tight">{" Bàn Làm Việc Đối Tác & Kiểm Soát SLA "}</h1>
                  <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">{" Giám sát chỉ số cam kết vận hành, hàng chờ đóng gói 2 ngày làm việc và dòng tiền đối soát theo chuẩn SRS v2.0 của không gian đấu giá nửa đêm. "}</p>
                </div>
                <div className="flex flex-wrap items-center gap-space-md shrink-0">
                  <a className="inline-flex items-center gap-space-sm px-space-lg py-space-sm rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-lg text-label-lg transition-all shadow-sm" data-path="inv-003-so-cai-bat-bien-hang-giu-cho" href="#">
                    <span className="material-symbols-outlined text-primary text-[18px]">{"lock_clock"}</span>
                    {" "}
                    <span>{"Xem Sổ Cái Tồn Kho (INV-003)"}</span>
                  </a>
                  {" "}
                  <a className="inline-flex items-center gap-space-sm px-space-lg py-space-sm rounded-lg bg-primary-container text-on-primary-container hover:bg-primary font-label-lg text-label-lg uppercase tracking-wider transition-all shadow-md" data-path="cat-002-tao-sua-san-pham-da-sku" href="#">
                    <span className="material-symbols-outlined text-[20px]">{"add_circle"}</span>
                    {" "}
                    <span>{"Tạo Sản Phẩm Mới (CAT-002)"}</span>
                  </a>
                </div>
              </div>
              <div className="relative z-10 p-space-md mb-space-xl rounded-xl bg-surface-container-low flex flex-col md:flex-row md:items-center justify-between gap-space-md shadow-sm">
                <div className="flex items-center gap-space-md min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-primary text-[22px]">{"verified"}</span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-space-sm flex-wrap">
                      <span className="font-headline-sm text-headline-sm text-on-surface">{"Atelier Mộc"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm px-space-sm py-0.5 rounded-full bg-primary/15 text-primary font-semibold uppercase tracking-wider">{"Hạng Nhà Bán Nghệ Nhân"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm px-space-sm py-0.5 rounded-full bg-tertiary/15 text-tertiary">{"Uy tín 82.00 / 100"}</span>
                    </div>
                    <div className="font-body-sm text-body-sm text-on-surface-variant truncate">{" Chính sách: Miễn duyệt trước đối với SKU phân loại gốm mộc khi duy trì chỉ số cam kết SLA chuẩn ≥ 98.5%. "}</div>
                  </div>
                </div>
                <div className="flex items-center gap-space-sm shrink-0">
                  <button className="inline-flex items-center gap-space-xs px-space-md py-space-xs rounded-lg bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high text-body-sm font-body-sm transition-colors" id="btnSwitchAnalog" type="button">
                    <span className="material-symbols-outlined text-[16px] text-secondary">{"swap_horiz"}</span>
                    {" "}
                    <span>{"Chuyển: Analog House (76.00)"}</span>
                  </button>
                  {" "}
                  <button className="inline-flex items-center gap-space-xs px-space-md py-space-xs rounded-lg bg-surface-container text-on-surface-variant hover:text-primary hover:bg-surface-container-high text-body-sm font-body-sm transition-colors" id="btnSwitchBuyer" type="button">
                    <span className="material-symbols-outlined text-[16px]">{"person_pin"}</span>
                    {" "}
                    <span>{"Vai trò Người Mua (An 60.00)"}</span>
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-space-lg mb-space-xl">
                <div className="relative p-space-lg rounded-xl bg-surface-container flex flex-col justify-between shadow-md hover:shadow-xl transition-shadow group">
                  <div>
                    <div className="flex items-center justify-between mb-space-sm">
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Đơn Chờ Đóng Gói (SLA 2 ngày)"}</span>
                      {" "}
                      <span className="inline-flex items-center gap-1 font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-tertiary/15 text-tertiary font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span>
                        {" Đúng tiến độ "}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-space-xs mb-space-xs">
                      <span className="font-display-lg-mobile text-display-lg-mobile lg:font-display-lg lg:text-display-lg text-primary tracking-tight">{"02"}</span>
                      {" "}
                      <span className="font-headline-sm text-headline-sm text-on-surface-variant">{"đơn"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      {" ORD-001 (An) còn "}
                      <strong className="text-tertiary font-medium">{"28 giờ"}</strong>
                      {"; ORD-002 còn "}
                      <strong className="text-on-surface font-medium">{"36 giờ"}</strong>
                      {". "}
                    </p>
                  </div>
                  <div className="mt-space-md pt-space-sm flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-outline">{"Chuẩn SLA: 48 giờ làm việc"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-outline group-hover:text-primary transition-colors text-[18px]">{"schedule"}</span>
                  </div>
                </div>
                <div className="relative p-space-lg rounded-xl bg-surface-container flex flex-col justify-between shadow-md hover:shadow-xl transition-shadow group">
                  <div>
                    <div className="flex items-center justify-between mb-space-sm">
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Tồn Kho Khả Dụng (Available)"}</span>
                      {" "}
                      <a className="font-label-sm text-label-sm text-primary hover:underline flex items-center gap-0.5" data-path="inv-001-ton-kho-theo-kho-sku" href="#">
                        <span>{"INV-001"}</span>
                        {" "}
                        <span className="material-symbols-outlined text-[14px]">{"arrow_outward"}</span>
                      </a>
                    </div>
                    <div className="flex items-baseline gap-space-xs mb-space-xs">
                      <span className="font-display-lg-mobile text-display-lg-mobile lg:font-display-lg lg:text-display-lg text-on-surface tracking-tight">{"14"}</span>
                      {" "}
                      <span className="font-headline-sm text-headline-sm text-on-surface-variant">{"SKU"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      {" Tổng vật lý: "}
                      <strong className="text-on-surface">{"18"}</strong>
                      {" • Giữ chỗ: "}
                      <strong className="text-secondary">{"03"}</strong>
                      {" • Tạm khóa: "}
                      <strong className="text-error">{"01"}</strong>
                    </p>
                  </div>
                  <div className="mt-space-md pt-space-sm flex items-center justify-between">
                    <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden flex">
                      <div className="bg-primary h-full" style={{"width":"77.7%"}}></div>
                      <div className="bg-secondary h-full" style={{"width":"16.6%"}}></div>
                      <div className="bg-error h-full" style={{"width":"5.7%"}}></div>
                    </div>
                  </div>
                </div>
                <div className="relative p-space-lg rounded-xl bg-surface-container flex flex-col justify-between shadow-md hover:shadow-xl transition-shadow group">
                  <div>
                    <div className="flex items-center justify-between mb-space-sm">
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Doanh Thu Chờ Đối Soát"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-surface-container-high text-on-surface-variant font-medium">{"SRS Protected"}</span>
                    </div>
                    <div className="flex items-baseline gap-space-xs mb-space-xs">
                      <span className="font-display-lg-mobile text-display-lg-mobile lg:font-display-lg lg:text-display-lg text-primary tracking-tight">{"1.115.000"}</span>
                      {" "}
                      <span className="font-headline-sm text-headline-sm text-primary">{"₫"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      {" Khấu trừ hoa hồng 5% (-55.000 ₫) → Thực nhận dự tính: "}
                      <strong className="text-tertiary">{"1.060.000 ₫"}</strong>
                    </p>
                  </div>
                  <div className="mt-space-md pt-space-sm flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-outline">{"Chi trả sau 7 ngày bảo vệ"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-outline group-hover:text-primary transition-colors text-[18px]">{"account_balance_wallet"}</span>
                  </div>
                </div>
                <div className="relative p-space-lg rounded-xl bg-surface-container flex flex-col justify-between shadow-md hover:shadow-xl transition-shadow group">
                  <div>
                    <div className="flex items-center justify-between mb-space-sm">
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Điểm Uy Tín Nhà Bán"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-tertiary/15 text-tertiary font-semibold">{"Xuất Sắc"}</span>
                    </div>
                    <div className="flex items-baseline gap-space-xs mb-space-xs">
                      <span className="font-display-lg-mobile text-display-lg-mobile lg:font-display-lg lg:text-display-lg text-tertiary tracking-tight">{"82.00"}</span>
                      {" "}
                      <span className="font-headline-sm text-headline-sm text-on-surface-variant">{"/ 100"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{" Đạt điều kiện miễn duyệt bài đăng thường (≥ 3 bài duyệt tay & ≥ 3 đơn thành công). "}</p>
                  </div>
                  <div className="mt-space-md pt-space-sm flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-outline">{"Cập nhật lúc 00:00 hàng ngày"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-tertiary transition-colors text-[18px]">{"workspace_premium"}</span>
                  </div>
                </div>
              </div>
              <div className="mb-space-xl">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-sm mb-space-md">
                  <div>
                    <div className="flex items-center gap-space-sm">
                      <span className="w-2 h-2 rounded-full bg-primary"></span>
                      <h2 className="font-headline-lg text-headline-lg text-on-surface">{" Hàng Chờ Đóng Gói Khẩn (Fulfillment Queue) "}</h2>
                    </div>
                    <p className="font-body-md text-body-md text-on-surface-variant">{" Mục tiêu cam kết SLA: Bàn giao đơn vị vận chuyển mô phỏng trong vòng 2 ngày làm việc (48h) kể từ khi thanh toán xác nhận. "}</p>
                  </div>
                  <div className="flex items-center gap-space-xs">
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Bộ lọc:"}</span>
                    {" "}
                    <span className="px-space-sm py-1 rounded bg-surface-container-high text-primary font-label-sm text-label-sm font-semibold">{"Tất cả (02)"}</span>
                    {" "}
                    <span className="px-space-sm py-1 rounded text-on-surface-variant hover:bg-surface-container font-label-sm text-label-sm cursor-pointer">{"SLA < 24h (0)"}</span>
                  </div>
                </div>
                <div className="p-space-md rounded-xl bg-surface-container-high mb-space-md flex items-start gap-space-md shadow-sm">
                  <span className="material-symbols-outlined text-primary text-[24px] shrink-0 mt-0.5">{"policy"}</span>
                  <div className="font-body-sm text-body-sm text-on-surface">
                    <strong className="text-primary font-medium">{"Quy chuẩn SRS v2.0 Cam kết người bán:"}</strong>
                    {" Nếu quá hạn 2 ngày làm việc mà không giao nhà vận chuyển mô phỏng (GHN/GHTK), người mua được quyền yêu cầu gia hạn tối đa 01 ngày hoặc hủy đơn nhận hoàn tiền toàn bộ. Vi phạm sẽ trừ trực tiếp 5.00 điểm uy tín đối tác. "}
                  </div>
                </div>
                <div className="overflow-x-auto rounded-xl bg-surface-container shadow-md">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-container-high/60 text-outline font-label-sm text-label-sm uppercase tracking-wider">
                        <th className="py-space-md px-space-lg">{"Mã đơn & Người Mua"}</th>
                        <th className="py-space-md px-space-lg">{"Hiện Vật (SKU)"}</th>
                        <th className="py-space-md px-space-lg">{"Giá Trị / Cổng"}</th>
                        <th className="py-space-md px-space-lg">{"Hạn Bàn Giao Vận Đơn"}</th>
                        <th className="py-space-md px-space-lg">{"Trạng Thái"}</th>
                        <th className="py-space-md px-space-lg text-right">{"Thao Tác SLA"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-none font-body-sm text-body-sm">
                      <tr className="bg-surface-container hover:bg-surface-container-high/40 transition-colors">
                        <td className="py-space-lg px-space-lg align-top">
                          <div className="font-headline-sm text-headline-sm text-primary tracking-tight">{"ORD-001"}</div>
                          <div className="text-on-surface font-medium flex items-center gap-1 mt-0.5">
                            <span className="material-symbols-outlined text-[14px] text-outline">{"person"}</span>
                            {" "}
                            <span>{"An (Masked: 0908***456)"}</span>
                          </div>
                          <div className="text-outline font-label-sm text-label-sm mt-0.5">{"Địa chỉ: Q.1, TP. Hồ Chí Minh"}</div>
                        </td>
                        <td className="py-space-lg px-space-lg align-top">
                          <div className="flex items-center gap-space-md">
                            <div className="w-14 h-14 rounded-lg bg-surface-container-lowest overflow-hidden shrink-0">
                              <img className="w-full h-full object-cover" data-alt="Chén gốm Chawan men ngọc celadon mộc mạc phong cách trà đạo Nhật Bản trên nền gỗ tối màu sang trọng trong không gian salon nửa đêm" src="/assets/stitch/remote/425c39ffb1c38cd6.webp" alt="Chén gốm Chawan men ngọc celadon mộc mạc phong cách trà đạo Nhật Bản trên nền gỗ tối màu sang trọng trong không gian salon nửa đêm" loading="lazy"/>
                            </div>
                            <div>
                              <div className="font-headline-sm text-headline-sm text-on-surface">{"Chén gốm Chawan men ngọc"}</div>
                              <div className="text-outline font-label-sm text-label-sm">
                                {"SKU: "}
                                <span className="text-secondary font-mono">{"CER-001"}</span>
                                {" • SL: 01"}
                              </div>
                              <div className="text-tertiary font-label-sm text-label-sm mt-0.5">{"Tình trạng: Nguyên bản xưởng gốm Mộc"}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-space-lg px-space-lg align-top">
                          <div className="font-headline-sm text-headline-sm text-primary">{"1.115.000 ₫"}</div>
                          <div className="inline-flex items-center gap-1 text-tertiary font-label-sm text-label-sm mt-1 px-space-xs py-0.5 rounded bg-tertiary/10">
                            <span className="material-symbols-outlined text-[12px]">{"check_circle"}</span>
                            {" "}
                            <span>{"VNPAY Sandbox (Đã TT)"}</span>
                          </div>
                          <div className="text-outline font-label-sm text-label-sm mt-1">{"Dự thu: 1.060.000 ₫ (Hoa hồng 5%)"}</div>
                        </td>
                        <td className="py-space-lg px-space-lg align-top">
                          <div className="inline-flex items-center gap-1 font-label-md text-label-md text-tertiary px-space-sm py-1 rounded bg-tertiary/15 font-semibold">
                            <span className="material-symbols-outlined text-[16px]">{"hourglass_top"}</span>
                            {" "}
                            <span>{"Còn 28 giờ"}</span>
                          </div>
                          <div className="text-on-surface-variant font-label-sm text-label-sm mt-1">{"Trước 17:00 ngày mai"}</div>
                          <div className="text-outline font-label-sm text-label-sm">{"Đối tác GHN Express mô phỏng"}</div>
                        </td>
                        <td className="py-space-lg px-space-lg align-top">
                          <span className="px-space-sm py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold uppercase tracking-wider inline-block">{" ĐANG CHUẨN BỊ "}</span>
                          <div className="text-outline font-label-sm text-label-sm mt-1">{"Giai đoạn: Chờ nhặt kho"}</div>
                        </td>
                        <td className="py-space-lg px-space-lg align-top text-right">
                          <div className="flex flex-col items-end gap-space-xs">
                            <button className="inline-flex items-center gap-1 px-space-md py-space-xs rounded-lg bg-primary-container text-on-primary-container hover:bg-primary font-label-sm text-label-sm uppercase tracking-wider font-semibold shadow-sm transition-all" type="button">
                              <span className="material-symbols-outlined text-[16px]">{"done_all"}</span>
                              {" "}
                              <span>{"Nhặt hàng (Pick)"}</span>
                            </button>
                            {" "}
                            <a className="inline-flex items-center gap-1 px-space-md py-space-xs rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-sm text-label-sm transition-colors" data-path="ful-003-van-don-mo-phong-ghn-ghtk" href="#">
                              <span className="material-symbols-outlined text-primary text-[16px]">{"print"}</span>
                              {" "}
                              <span>{"In vận đơn (FUL-003)"}</span>
                            </a>
                          </div>
                        </td>
                      </tr>
                      <tr className="bg-surface-container-low hover:bg-surface-container-high/40 transition-colors">
                        <td className="py-space-lg px-space-lg align-top">
                          <div className="font-headline-sm text-headline-sm text-primary tracking-tight">{"ORD-002"}</div>
                          <div className="text-on-surface font-medium flex items-center gap-1 mt-0.5">
                            <span className="material-symbols-outlined text-[14px] text-outline">{"person"}</span>
                            {" "}
                            <span>{"Analog Buyer (0912***889)"}</span>
                          </div>
                          <div className="text-outline font-label-sm text-label-sm mt-0.5">{"Địa chỉ: Ba Đình, Hà Nội"}</div>
                        </td>
                        <td className="py-space-lg px-space-lg align-top">
                          <div className="flex items-center gap-space-md">
                            <div className="w-14 h-14 rounded-lg bg-surface-container-lowest overflow-hidden shrink-0">
                              <img className="w-full h-full object-cover" data-alt="Hũ gốm đựng trà tráng men tro củi phong cách cổ điển Wabi Sabi ánh sáng ấm áp trong phòng trưng bày đấu giá tĩnh mịch" src="/assets/stitch/remote/94ac6f68122aa629.webp" alt="Hũ gốm đựng trà tráng men tro củi phong cách cổ điển Wabi Sabi ánh sáng ấm áp trong phòng trưng bày đấu giá tĩnh mịch" loading="lazy"/>
                            </div>
                            <div>
                              <div className="font-headline-sm text-headline-sm text-on-surface">{"Hũ trà mộc men tro hỏa biến"}</div>
                              <div className="text-outline font-label-sm text-label-sm">
                                {"SKU: "}
                                <span className="text-secondary font-mono">{"CER-008"}</span>
                                {" • SL: 01"}
                              </div>
                              <div className="text-tertiary font-label-sm text-label-sm mt-0.5">{"Kèm hộp gỗ paulownia có triện"}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-space-lg px-space-lg align-top">
                          <div className="font-headline-sm text-headline-sm text-primary">{"850.000 ₫"}</div>
                          <div className="inline-flex items-center gap-1 text-tertiary font-label-sm text-label-sm mt-1 px-space-xs py-0.5 rounded bg-tertiary/10">
                            <span className="material-symbols-outlined text-[12px]">{"check_circle"}</span>
                            {" "}
                            <span>{"Ví Người Mua (Đã giữ)"}</span>
                          </div>
                          <div className="text-outline font-label-sm text-label-sm mt-1">{"Dự thu: 807.500 ₫ (Hoa hồng 5%)"}</div>
                        </td>
                        <td className="py-space-lg px-space-lg align-top">
                          <div className="inline-flex items-center gap-1 font-label-md text-label-md text-tertiary px-space-sm py-1 rounded bg-tertiary/15 font-semibold">
                            <span className="material-symbols-outlined text-[16px]">{"schedule"}</span>
                            {" "}
                            <span>{"Còn 36 giờ"}</span>
                          </div>
                          <div className="text-on-surface-variant font-label-sm text-label-sm mt-1">{"Trước 12:00 ngày kia"}</div>
                          <div className="text-outline font-label-sm text-label-sm">{"Đối tác GHTK mô phỏng"}</div>
                        </td>
                        <td className="py-space-lg px-space-lg align-top">
                          <span className="px-space-sm py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold uppercase tracking-wider inline-block">{" ĐANG CHUẨN BỊ "}</span>
                          <div className="text-outline font-label-sm text-label-sm mt-1">{"Giai đoạn: Kiểm định xuất xưởng"}</div>
                        </td>
                        <td className="py-space-lg px-space-lg align-top text-right">
                          <div className="flex flex-col items-end gap-space-xs">
                            <button className="inline-flex items-center gap-1 px-space-md py-space-xs rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-sm text-label-sm uppercase tracking-wider font-semibold transition-all" type="button">
                              <span className="material-symbols-outlined text-primary text-[16px]">{"done"}</span>
                              {" "}
                              <span>{"Nhặt hàng (Pick)"}</span>
                            </button>
                            {" "}
                            <a className="inline-flex items-center gap-1 px-space-md py-space-xs rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-sm text-label-sm transition-colors" data-path="ful-003-van-don-mo-phong-ghn-ghtk" href="#">
                              <span className="material-symbols-outlined text-primary text-[16px]">{"print"}</span>
                              {" "}
                              <span>{"In vận đơn (FUL-003)"}</span>
                            </a>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl mb-space-xl">
                <div className="lg:col-span-7 flex flex-col justify-between p-space-xl rounded-xl bg-surface-container shadow-md">
                  <div>
                    <div className="flex items-center justify-between mb-space-md">
                      <div className="flex items-center gap-space-sm">
                        <span className="font-label-sm text-label-sm px-space-sm py-0.5 rounded bg-primary/20 text-primary font-semibold uppercase tracking-wider">{" Phiên Đấu Giá Nổi Bật "}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm text-outline">{"Liên kết đối tác"}</span>
                      </div>
                      <a className="text-primary hover:underline font-label-sm text-label-sm flex items-center gap-1" data-path="sauc-001-quan-ly-phien-dau-gia" href="#">
                        <span>{"Chi tiết phòng đấu"}</span>
                        {" "}
                        <span className="material-symbols-outlined text-[14px]">{"arrow_forward"}</span>
                      </a>
                    </div>
                    <div className="flex flex-col md:flex-row gap-space-lg items-start">
                      <div className="w-full md:w-44 h-44 rounded-xl bg-surface-container-lowest overflow-hidden shrink-0 relative">
                        <img className="w-full h-full object-cover" data-alt="Máy ảnh rangefinder Leica M6 cổ điển thân chrome đen đặt trên bàn nhung tối của phòng đấu giá đêm tĩnh lặng với ánh sáng vàng ấm phản chiếu" src="/assets/stitch/remote/2d35121eb7abb33c.webp" alt="Máy ảnh rangefinder Leica M6 cổ điển thân chrome đen đặt trên bàn nhung tối của phòng đấu giá đêm tĩnh lặng với ánh sáng vàng ấm phản chiếu" loading="lazy"/>
                        <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-surface-container-lowest/80 backdrop-blur font-label-sm text-label-sm text-tertiary">{" LIVE AUCTION "}</div>
                      </div>
                      <div className="flex-1 space-y-space-xs">
                        <div className="text-secondary font-label-sm text-label-sm tracking-wider uppercase">{"MÃ PHIÊN: AUC-001 • ĐỐI TÁC: ANALOG HOUSE"}</div>
                        <h3 className="font-headline-md text-headline-md text-on-surface">{"Leica M6 Classic 'Panda' Edition (1984)"}</h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">{" SKU CAM-001. Đi kèm ống kính Summicron 35mm f/2 v4. Đã qua thẩm định cơ học và quang học 12 bước bởi chuyên gia salon. "}</p>
                        <div className="grid grid-cols-3 gap-space-sm pt-space-sm">
                          <div className="p-space-sm rounded-lg bg-surface-container-high">
                            <div className="font-label-sm text-label-sm text-outline">{"Giá Hiện Tại"}</div>
                            <div className="font-headline-sm text-headline-sm text-primary">{"18.000.000 ₫"}</div>
                          </div>
                          <div className="p-space-sm rounded-lg bg-surface-container-high">
                            <div className="font-label-sm text-label-sm text-outline">{"Lượt Trả Giá"}</div>
                            <div className="font-headline-sm text-headline-sm text-on-surface">{"14 lượt"}</div>
                          </div>
                          <div className="p-space-sm rounded-lg bg-surface-container-high">
                            <div className="font-label-sm text-label-sm text-outline">{"Hạn Thanh Toán"}</div>
                            <div className="font-headline-sm text-headline-sm text-tertiary">{"24h sau thắng"}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-space-lg pt-space-md flex flex-wrap items-center justify-between gap-space-md">
                    <div className="flex items-center gap-space-sm text-outline font-body-sm text-body-sm">
                      <span className="material-symbols-outlined text-primary text-[18px]">{"verified_user"}</span>
                      {" "}
                      <span>{"Cọc phòng: Miễn ký quỹ cho tài khoản điểm uy tín ≥ 80.00"}</span>
                    </div>
                    <a className="font-label-sm text-label-sm text-primary hover:text-on-primary-container font-semibold transition-colors" data-path="sauc-003-ket-qua-chuyen-giao-don-thang" href="#">{" Theo dõi chuyển giao đơn thắng (SAUC-003) → "}</a>
                  </div>
                </div>
                <div className="lg:col-span-5 p-space-xl rounded-xl bg-surface-container flex flex-col justify-between shadow-md">
                  <div>
                    <div className="flex items-center justify-between mb-space-md">
                      <div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Hạn Ngạch Duyệt Bài"}</h3>
                        <p className="font-body-sm text-body-sm text-outline">{"Quy chuẩn hạn ngạch nộp kiểm duyệt mỗi ngày"}</p>
                      </div>
                      <span className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-[18px]">{"rule_folder"}</span>
                      </span>
                    </div>
                    <div className="p-space-md rounded-xl bg-surface-container-high mb-space-md">
                      <div className="flex items-center justify-between mb-space-xs font-label-md text-label-md">
                        <span className="text-on-surface">{"Đã sử dụng hôm nay"}</span>
                        {" "}
                        <span className="text-primary font-semibold">{"3 / 50 bài nộp"}</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-surface-container-lowest overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{"width":"6%"}}></div>
                      </div>
                      <div className="mt-space-xs flex justify-between text-outline font-label-sm text-label-sm">
                        <span>{"Còn lại: 47 lượt nộp bài"}</span>
                        {" "}
                        <span>{"Làm mới: 00:00 (GMT+7)"}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-space-sm">
                      <div className="p-space-md rounded-lg bg-surface-container-low flex items-center justify-between">
                        <div>
                          <div className="font-label-sm text-label-sm text-outline">{"Chờ duyệt (Pending)"}</div>
                          <div className="font-headline-sm text-headline-sm text-secondary">{"01 bài"}</div>
                        </div>
                        <span className="material-symbols-outlined text-secondary text-[22px]">{"hourglass_empty"}</span>
                      </div>
                      <div className="p-space-md rounded-lg bg-surface-container-low flex items-center justify-between">
                        <div>
                          <div className="font-label-sm text-label-sm text-outline">{"Cần bổ sung"}</div>
                          <div className="font-headline-sm text-headline-sm text-tertiary">{"00 bài"}</div>
                        </div>
                        <span className="material-symbols-outlined text-tertiary text-[22px]">{"check_circle"}</span>
                      </div>
                    </div>
                    <div className="mt-space-md p-space-sm rounded-lg bg-surface-container-low/70 font-body-sm text-body-sm text-on-surface-variant flex items-start gap-space-sm">
                      <span className="material-symbols-outlined text-primary text-[18px] shrink-0 mt-0.5">{"tips_and_updates"}</span>
                      <div>
                        <strong className="text-on-surface font-medium">{"Lưu ý bản nháp:"}</strong>
                        {" Bạn có thể tạo không giới hạn bản nháp sản phẩm mà không tiêu tốn hạn ngạch xét duyệt hàng ngày. "}
                      </div>
                    </div>
                  </div>
                  <div className="mt-space-lg pt-space-md flex items-center justify-between">
                    <a className="font-label-sm text-label-sm text-outline hover:text-primary transition-colors" data-path="cat-003-lich-su-phien-ban-han-ngach-duyet" href="#">{" Xem lịch sử phiên bản duyệt (CAT-003) "}</a>
                    {" "}
                    <a className="font-label-sm text-label-sm text-primary hover:underline font-semibold" data-path="cat-001-danh-sach-san-pham-duyet-kiem" href="#">{" Danh sách bài đăng → "}</a>
                  </div>
                </div>
              </div>
              <div className="p-space-lg rounded-xl bg-surface-container-high mb-space-xl shadow-sm">
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-space-md">
                  <div className="flex items-start gap-space-md">
                    <div className="w-10 h-10 rounded-lg bg-surface-container-lowest flex items-center justify-center text-primary shrink-0">
                      <span className="material-symbols-outlined text-[24px]">{"verified"}</span>
                    </div>
                    <div className="space-y-0.5">
                      <div className="font-label-lg text-label-lg text-on-surface font-semibold flex items-center gap-space-xs">
                        <span>{"Cam Kết Lưu Kho Vật Lý & Nguyên Tắc Vận Hành Đấu Giá"}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-primary/20 text-primary">{"SRS Non-Custodial"}</span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant max-w-4xl">{" NEXUS vận hành theo mô hình không lưu kho trung tâm (Non-Custodial Escrow). Sàn không thu tiền cọc trước và không giữ hiện vật tại kho của sàn. Đối tác người bán (Atelier Mộc) trực tiếp chịu trách nhiệm bảo quản nguyên trạng, đóng gói chuẩn mỹ thuật và bàn giao cho đơn vị vận chuyển theo đúng hạn SLA 48h. "}</p>
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-space-sm">
                    <a className="px-space-md py-space-sm rounded-lg bg-surface-container text-on-surface-variant hover:text-primary font-label-sm text-label-sm transition-colors" data-path="fin-001-bang-ke-tai-chinh" href="#">{" Biểu phí & Hoa hồng 5% (FIN-001) "}</a>
                    {" "}
                    <a className="px-space-md py-space-sm rounded-lg bg-primary-container text-on-primary-container hover:bg-primary font-label-sm text-label-sm uppercase font-semibold transition-colors" data-path="fin-002-trang-thai-giai-ngan-mo-phong" href="#">{" Đối Soát & Giải Ngân (FIN-002) "}</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
        <footer className="w-full bg-surface-container-lowest py-space-lg">
          <div className="w-full px-space-xl flex flex-col md:flex-row items-center justify-between gap-space-sm text-center md:text-left">
            <div className="font-body-sm text-body-sm text-outline">{"Chứng từ demo — không phải hóa đơn điện tử hợp pháp • Thuế chưa tính trong demo • SRS v2.0"}</div>
            <div className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"NEXUS Midnight Auction Salon © 2024"}</div>
          </div>
        </footer>
      </div>
    </div>);
}
