/* GENERATED from designs/stitch/source/cat_001_danh_s_ch_s_n_ph_m_ki_m_duy_t/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 91212a801d1041de */
/* eslint-disable */
export const meta = {"id":"cat_001_danh_s_ch_s_n_ph_m_ki_m_duy_t","label":"Quản Lý Sản Phẩm & Kiểm Duyệt Niêm Yết","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface-container-lowest font-body-md text-on-surface" data-screen="cat_001_danh_s_ch_s_n_ph_m_ki_m_duy_t">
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
          <div className="flex flex-col w-full px-space-xl py-space-xl space-y-space-xl">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg">
              <div className="space-y-space-xs max-w-3xl">
                <div className="flex items-center gap-space-sm font-label-sm text-label-sm text-outline uppercase tracking-widest">
                  <span>{"Người Bán"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-[12px] text-outline-variant">{"chevron_right"}</span>
                  {" "}
                  <span>{"Sản phẩm"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-[12px] text-outline-variant">{"chevron_right"}</span>
                  {" "}
                  <span className="text-primary font-medium">{"Danh sách tác phẩm & hiện vật"}</span>
                </div>
                <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">{" Quản Lý Sản Phẩm & Kiểm Duyệt Niêm Yết "}</h1>
                <p className="font-body-md text-body-md text-on-surface-variant">{" Kiểm soát trạng thái xuất bản (Publication) độc lập với trạng thái kiểm duyệt nội dung (Moderation) theo tiêu chuẩn hợp đồng SRS v2.0. "}</p>
              </div>
              <div className="flex items-center gap-space-md shrink-0">
                <a className="group flex items-center gap-space-sm px-space-lg py-space-sm rounded-lg bg-surface-container-high text-on-surface hover:bg-surface-bright transition-all shadow-sm" data-path="cat-003-lich-su-phien-ban-han-ngach-duyet" href="#">
                  <span className="material-symbols-outlined text-[18px] text-secondary">{"history_edu"}</span>
                  {" "}
                  <span className="font-label-lg text-label-lg font-semibold">{"Xem Lịch Sử Phiên Bản"}</span>
                  {" "}
                  <span className="font-label-sm text-label-sm text-outline group-hover:text-primary transition-colors">{"(CAT-003)"}</span>
                </a>
                {" "}
                <a className="flex items-center gap-space-sm px-space-xl py-space-sm rounded-lg bg-primary-container text-on-primary-container hover:bg-primary transition-all shadow-md" data-path="cat-002-tao-sua-san-pham-da-sku" href="#">
                  <span className="material-symbols-outlined text-[20px] font-bold">{"add"}</span>
                  {" "}
                  <span className="font-label-lg text-label-lg font-bold tracking-wide">{"+ Tạo Sản Phẩm Mới"}</span>
                  {" "}
                  <span className="font-label-sm text-label-sm opacity-80">{"(CAT-002)"}</span>
                </a>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md bg-surface-container-low rounded-xl p-space-lg shadow-sm">
              <div className="flex items-center gap-space-md bg-surface-container rounded-lg p-space-md">
                <div className="w-10 h-10 rounded-lg bg-secondary-container/40 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-secondary text-[22px]">{"pending_actions"}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Đang Chờ Duyệt"}</span>
                    {" "}
                    <span className="font-label-md text-label-md font-semibold text-primary">{"1 / 20 bài"}</span>
                  </div>
                  <div className="w-full bg-surface-container-highest rounded-full h-1.5 mt-space-xs overflow-hidden">
                    <div className="bg-primary h-full rounded-full" style={{"width":"5%"}}></div>
                  </div>
                  <div className="font-body-sm text-body-sm text-on-surface-variant mt-1 text-[11px] truncate">{"Hạn ngạch song song khả dụng: 19 slot"}</div>
                </div>
              </div>
              <div className="flex items-center gap-space-md bg-surface-container rounded-lg p-space-md">
                <div className="w-10 h-10 rounded-lg bg-tertiary-container/30 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-tertiary text-[22px]">{"send_time_extension"}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Hôm Nay Đã Nộp"}</span>
                    {" "}
                    <span className="font-label-md text-label-md font-semibold text-tertiary">{"4 / 50 lượt"}</span>
                  </div>
                  <div className="w-full bg-surface-container-highest rounded-full h-1.5 mt-space-xs overflow-hidden">
                    <div className="bg-tertiary h-full rounded-full" style={{"width":"8%"}}></div>
                  </div>
                  <div className="font-body-sm text-body-sm text-on-surface-variant mt-1 text-[11px] truncate">{"Đặt lại hạn ngạch vào 00:00 GMT+7"}</div>
                </div>
              </div>
              <div className="flex items-center gap-space-md bg-surface-container rounded-lg p-space-md">
                <div className="w-10 h-10 rounded-lg bg-surface-variant flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-on-surface-variant text-[22px]">{"speed"}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Tần Suất Nộp"}</span>
                    {" "}
                    <span className="font-label-md text-label-md font-semibold text-on-surface">{"Tối đa 5 / phút"}</span>
                  </div>
                  <div className="font-body-sm text-body-sm text-secondary-fixed-dim mt-1.5 flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-[14px]">{"format_image_left"}</span>
                    {" "}
                    <span>{"Bản nháp (DRAFT) không cấn trừ hạn ngạch"}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-space-md bg-surface rounded-xl p-space-lg shadow-sm">
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-space-md">
                <div className="relative flex-1 max-w-xl">
                  <span className="material-symbols-outlined absolute left-space-md top-1/2 -translate-y-1/2 text-outline text-[20px]">{"search"}</span>
                  {" "}
                  <input className="w-full bg-surface-container-low text-on-surface placeholder:text-outline pl-11 pr-space-md py-space-sm rounded-lg font-body-md text-body-md focus:outline-none focus:bg-surface-container transition-all" placeholder="Tìm theo mã SKU, tên tác phẩm, nhãn hiệu..." type="text"/>
                </div>
                <div className="flex items-center gap-space-sm shrink-0">
                  <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider shrink-0">{"Lọc Kiểm Duyệt:"}</span>
                  <div className="relative inline-block text-left">
                    <button className="flex items-center justify-between gap-space-md px-space-md py-space-sm bg-surface-container-high rounded-lg text-on-surface font-body-sm text-body-sm hover:bg-surface-bright transition-all" type="button">
                      <span className="flex items-center gap-space-xs">
                        <span className="w-2 h-2 rounded-full bg-tertiary"></span>
                        {" "}
                        <span>{"Tất cả trạng thái kiểm duyệt (6)"}</span>
                      </span>
                      {" "}
                      <span className="material-symbols-outlined text-[16px] text-outline">{"expand_more"}</span>
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-space-xs overflow-x-auto pt-space-xs bg-surface-container-lowest/50 p-1 rounded-lg">
                <button className="px-space-md py-space-xs rounded-md font-label-md text-label-md font-semibold bg-surface-container-high text-primary shadow-sm flex items-center gap-space-xs whitespace-nowrap" type="button">
                  <span>{"Tất cả"}</span>
                  {" "}
                  <span className="px-1.5 py-0.2 rounded-full bg-surface-container text-primary font-mono text-[10px]">{"6"}</span>
                </button>
                {" "}
                <button className="px-space-md py-space-xs rounded-md font-label-md text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all flex items-center gap-space-xs whitespace-nowrap" type="button">
                  <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                  {" "}
                  <span>{"ĐANG HOẠT ĐỘNG (ACTIVE)"}</span>
                  {" "}
                  <span className="px-1.5 py-0.2 rounded-full bg-surface-container-low text-outline font-mono text-[10px]">{"4"}</span>
                </button>
                {" "}
                <button className="px-space-md py-space-xs rounded-md font-label-md text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all flex items-center gap-space-xs whitespace-nowrap" type="button">
                  <span className="w-1.5 h-1.5 rounded-full bg-outline"></span>
                  {" "}
                  <span>{"TẠM ẨN (INACTIVE)"}</span>
                  {" "}
                  <span className="px-1.5 py-0.2 rounded-full bg-surface-container-low text-outline font-mono text-[10px]">{"1"}</span>
                </button>
                {" "}
                <button className="px-space-md py-space-xs rounded-md font-label-md text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all flex items-center gap-space-xs whitespace-nowrap" type="button">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  {" "}
                  <span>{"BẢN NHÁP (DRAFT)"}</span>
                  {" "}
                  <span className="px-1.5 py-0.2 rounded-full bg-surface-container-low text-outline font-mono text-[10px]">{"1"}</span>
                </button>
              </div>
            </div>
            <div className="w-full bg-surface rounded-xl overflow-hidden shadow-lg">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-high/60 text-outline font-label-sm text-label-sm uppercase tracking-wider">
                      <th className="py-space-md px-space-lg font-semibold">{"Mã SKU & Tác Phẩm"}</th>
                      <th className="py-space-md px-space-md font-semibold">{"Phân Cấp Ngành Hàng"}</th>
                      <th className="py-space-md px-space-md font-semibold">{"Xuất Bản (Publication)"}</th>
                      <th className="py-space-md px-space-md font-semibold">{"Kiểm Duyệt (Moderation)"}</th>
                      <th className="py-space-md px-space-md font-semibold text-right">{"Tồn Khả Dụng"}</th>
                      <th className="py-space-md px-space-md font-semibold text-right">{"Giá Niêm Yết"}</th>
                      <th className="py-space-md px-space-lg font-semibold text-right">{"Thao Tác"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-container-high font-body-sm text-body-sm">
                    <tr className="bg-surface hover:bg-surface-container-low/80 transition-colors">
                      <td className="py-space-lg px-space-lg">
                        <div className="flex items-center gap-space-md">
                          <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-surface-container-high shrink-0">
                            <img alt="Chén gốm Chawan" className="w-full h-full object-cover" src="/assets/stitch/bowl.webp" loading="lazy"/>
                          </div>
                          <div className="space-y-0.5">
                            <div className="font-headline-sm text-headline-sm text-primary font-medium tracking-tight">{"CER-001"}</div>
                            <div className="font-body-md text-body-md text-on-surface font-semibold line-clamp-1">{"Chén gốm Chawan men ngọc"}</div>
                            <div className="font-label-sm text-label-sm text-outline">{"Atelier Mộc • Tác phẩm thủ công độc bản"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-on-surface">{"Gốm nghệ thuật"}</span>
                          {" "}
                          <span className="text-outline text-xs">{"Trà cụ › Chén Chawan"}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-tertiary-container/20 text-tertiary font-label-sm text-label-sm font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span>
                          {" "}
                          <span>{"ACTIVE (Công khai)"}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high text-tertiary font-label-sm text-label-sm font-semibold">
                          <span className="material-symbols-outlined text-[14px]">{"verified"}</span>
                          {" "}
                          <span>{"APPROVED (Đã duyệt)"}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md text-right">
                        <div className="flex flex-col items-end">
                          <span className="font-headline-sm text-headline-sm font-semibold text-error">{"0 chiếc"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-secondary bg-secondary-container/30 px-1.5 py-0.5 rounded mt-0.5">{" Giữ chỗ: ORD-001 (An) "}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md text-right">
                        <div className="flex flex-col items-end">
                          <span className="font-headline-sm text-headline-sm font-semibold text-primary">{"1.200.000 ₫"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-tertiary font-medium mt-0.5">{"Voucher MOC100 (-100k)"}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-lg text-right">
                        <div className="flex items-center justify-end gap-space-xs">
                          <a className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded transition-colors" data-path="cat-002-tao-sua-san-pham-da-sku" href="#" title="Sửa (CAT-002)">
                            <span className="material-symbols-outlined text-[18px]">{"edit_note"}</span>
                          </a>
                          {" "}
                          <a className="p-1.5 text-on-surface-variant hover:text-secondary hover:bg-surface-container rounded transition-colors" data-path="cat-003-lich-su-phien-ban-han-ngach-duyet" href="#" title="Lịch sử duyệt">
                            <span className="material-symbols-outlined text-[18px]">{"history"}</span>
                          </a>
                          {" "}
                          <button className="p-1.5 text-on-surface-variant hover:text-error hover:bg-surface-container rounded transition-colors" title="Khóa tạm thời" type="button">
                            <span className="material-symbols-outlined text-[18px]">{"lock"}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                    <tr className="bg-surface hover:bg-surface-container-low/80 transition-colors">
                      <td className="py-space-lg px-space-lg">
                        <div className="flex items-center gap-space-md">
                          <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-surface-container-high shrink-0 flex items-center justify-center">
                            <img className="w-full h-full object-cover" data-alt="Close up shot of antique handcrafted chrysanthemum crackle glaze tea cup, dark celadon texture, studio dramatic lighting with deep obsidian shadows" src="/assets/stitch/remote/6545f1f0b147aaa9.webp" alt="Close up shot of antique handcrafted chrysanthemum crackle glaze tea cup, dark celadon texture, studio dramatic lighting with deep obsidian shadows" loading="lazy"/>
                          </div>
                          <div className="space-y-0.5">
                            <div className="font-headline-sm text-headline-sm text-primary font-medium tracking-tight">{"CER-002"}</div>
                            <div className="font-body-md text-body-md text-on-surface font-semibold line-clamp-1">{"Tách trà men rạn hoa cúc cổ"}</div>
                            <div className="font-label-sm text-label-sm text-outline">{"Atelier Mộc • Hỏa biến tự nhiên"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-on-surface">{"Gốm nghệ thuật"}</span>
                          {" "}
                          <span className="text-outline text-xs">{"Trà cụ › Tách chén lẻ"}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-tertiary-container/20 text-tertiary font-label-sm text-label-sm font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                          {" "}
                          <span>{"ACTIVE (Công khai)"}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high text-tertiary font-label-sm text-label-sm font-semibold">
                          <span className="material-symbols-outlined text-[14px]">{"verified"}</span>
                          {" "}
                          <span>{"APPROVED (Đã duyệt)"}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md text-right">
                        <span className="font-headline-sm text-headline-sm font-semibold text-on-surface">{"1 chiếc"}</span>
                      </td>
                      <td className="py-space-lg px-space-md text-right">
                        <span className="font-headline-sm text-headline-sm font-semibold text-primary">{"850.000 ₫"}</span>
                      </td>
                      <td className="py-space-lg px-space-lg text-right">
                        <div className="flex items-center justify-end gap-space-xs">
                          <a className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded transition-colors" data-path="cat-002-tao-sua-san-pham-da-sku" href="#" title="Sửa">
                            <span className="material-symbols-outlined text-[18px]">{"edit_note"}</span>
                          </a>
                          {" "}
                          <a className="p-1.5 text-on-surface-variant hover:text-secondary hover:bg-surface-container rounded transition-colors" data-path="cat-003-lich-su-phien-ban-han-ngach-duyet" href="#" title="Xem lịch sử">
                            <span className="material-symbols-outlined text-[18px]">{"history"}</span>
                          </a>
                        </div>
                      </td>
                    </tr>
                    <tr className="bg-surface hover:bg-surface-container-low/80 transition-colors">
                      <td className="py-space-lg px-space-lg">
                        <div className="flex items-center gap-space-md">
                          <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-surface-container-high shrink-0 flex items-center justify-center">
                            <img className="w-full h-full object-cover" data-alt="Artisanal hand-thrown natural rustic ceramic plate placed on raw dark slate, organic imperfections, burnished clay tones, studio lighting" src="/assets/stitch/remote/79dd6198493811dc.webp" alt="Artisanal hand-thrown natural rustic ceramic plate placed on raw dark slate, organic imperfections, burnished clay tones, studio lighting" loading="lazy"/>
                          </div>
                          <div className="space-y-0.5">
                            <div className="font-headline-sm text-headline-sm text-primary font-medium tracking-tight">{"CER-003"}</div>
                            <div className="font-body-md text-body-md text-on-surface font-semibold line-clamp-1">{"Đĩa gốm mộc vuốt tay tự nhiên"}</div>
                            <div className="font-label-sm text-label-sm text-outline">{"Atelier Mộc • Đất sét sông Hồng"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-on-surface">{"Gốm nghệ thuật"}</span>
                          {" "}
                          <span className="text-outline text-xs">{"Vật dụng bàn ăn › Đĩa trưng bày"}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-tertiary-container/20 text-tertiary font-label-sm text-label-sm font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                          {" "}
                          <span>{"ACTIVE (Công khai)"}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high text-tertiary font-label-sm text-label-sm font-semibold">
                          <span className="material-symbols-outlined text-[14px]">{"verified"}</span>
                          {" "}
                          <span>{"APPROVED (Đã duyệt)"}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md text-right">
                        <span className="font-headline-sm text-headline-sm font-semibold text-on-surface">{"1 chiếc"}</span>
                      </td>
                      <td className="py-space-lg px-space-md text-right">
                        <span className="font-headline-sm text-headline-sm font-semibold text-primary">{"1.650.000 ₫"}</span>
                      </td>
                      <td className="py-space-lg px-space-lg text-right">
                        <div className="flex items-center justify-end gap-space-xs">
                          <a className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded transition-colors" data-path="cat-002-tao-sua-san-pham-da-sku" href="#" title="Sửa">
                            <span className="material-symbols-outlined text-[18px]">{"edit_note"}</span>
                          </a>
                          {" "}
                          <a className="p-1.5 text-on-surface-variant hover:text-secondary hover:bg-surface-container rounded transition-colors" data-path="cat-003-lich-su-phien-ban-han-ngach-duyet" href="#" title="Xem lịch sử">
                            <span className="material-symbols-outlined text-[18px]">{"history"}</span>
                          </a>
                        </div>
                      </td>
                    </tr>
                    <tr className="bg-surface hover:bg-surface-container-low/80 transition-colors opacity-80">
                      <td className="py-space-lg px-space-lg">
                        <div className="flex items-center gap-space-md">
                          <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-surface-container-high shrink-0 flex items-center justify-center">
                            <img className="w-full h-full object-cover" data-alt="Traditional Vietnamese lute shaped ceramic vase with ash glaze transformation, rich bronze and deep amber crystallization, dark museum backdrop" src="/assets/stitch/remote/db95ba452a0c1cc8.webp" alt="Traditional Vietnamese lute shaped ceramic vase with ash glaze transformation, rich bronze and deep amber crystallization, dark museum backdrop" loading="lazy"/>
                          </div>
                          <div className="space-y-0.5">
                            <div className="font-headline-sm text-headline-sm text-primary font-medium tracking-tight">{"CER-004"}</div>
                            <div className="font-body-md text-body-md text-on-surface font-semibold line-clamp-1">{"Bình gốm Hỏa Biến Men Tro Dáng Tỳ Bà"}</div>
                            <div className="font-label-sm text-label-sm text-outline">{"Atelier Mộc • Men tro củi gỗ ngọc am"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-on-surface">{"Gốm nghệ thuật"}</span>
                          {" "}
                          <span className="text-outline text-xs">{"Bình hoa & Decor › Dáng Cổ Điển"}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-variant text-on-surface-variant font-label-sm text-label-sm font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-outline"></span>
                          {" "}
                          <span>{"INACTIVE (Tạm ẩn)"}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high text-tertiary font-label-sm text-label-sm font-semibold">
                          <span className="material-symbols-outlined text-[14px]">{"verified"}</span>
                          {" "}
                          <span>{"APPROVED (Đã duyệt)"}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md text-right">
                        <span className="font-headline-sm text-headline-sm font-semibold text-on-surface">{"1 chiếc"}</span>
                      </td>
                      <td className="py-space-lg px-space-md text-right">
                        <span className="font-headline-sm text-headline-sm font-semibold text-primary">{"2.450.000 ₫"}</span>
                      </td>
                      <td className="py-space-lg px-space-lg text-right">
                        <div className="flex items-center justify-end gap-space-xs">
                          <button className="px-2.5 py-1 text-xs font-semibold rounded bg-surface-container-high text-primary hover:bg-primary-container hover:text-on-primary-container transition-colors" type="button">{" Kích hoạt bán "}</button>
                          {" "}
                          <a className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded transition-colors" data-path="cat-002-tao-sua-san-pham-da-sku" href="#" title="Sửa">
                            <span className="material-symbols-outlined text-[18px]">{"edit_note"}</span>
                          </a>
                        </div>
                      </td>
                    </tr>
                    <tr className="bg-surface-container-low/40 hover:bg-surface-container-low transition-colors">
                      <td className="py-space-lg px-space-lg">
                        <div className="flex items-center gap-space-md">
                          <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-surface-container-high shrink-0 flex items-center justify-center">
                            <img className="w-full h-full object-cover" data-alt="Handcrafted metallic black ceramic tea caddy jar with hand carved wooden lid, metallic iron sheen glaze, dark dramatic chiaroscuro aesthetic" src="/assets/stitch/remote/c7da99865fe0ef02.webp" alt="Handcrafted metallic black ceramic tea caddy jar with hand carved wooden lid, metallic iron sheen glaze, dark dramatic chiaroscuro aesthetic" loading="lazy"/>
                          </div>
                          <div className="space-y-0.5">
                            <div className="font-headline-sm text-headline-sm text-primary font-medium tracking-tight">{"CER-009"}</div>
                            <div className="font-body-md text-body-md text-on-surface font-semibold line-clamp-1">{"Hũ trà men thiết thao đen ánh kim"}</div>
                            <div className="flex items-center gap-space-xs text-secondary text-xs">
                              <span className="material-symbols-outlined text-[14px]">{"info"}</span>
                              {" "}
                              <span>{"Sửa đổi trọng yếu đang chờ thẩm định viên"}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-on-surface">{"Gốm nghệ thuật"}</span>
                          {" "}
                          <span className="text-outline text-xs">{"Trà cụ › Hũ chứa trà"}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary-container/30 text-secondary font-label-sm text-label-sm font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                          {" "}
                          <span>{"DRAFT (Bản nháp)"}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary font-label-sm text-label-sm font-semibold">
                          <span className="material-symbols-outlined text-[14px] animate-spin">{"progress_activity"}</span>
                          {" "}
                          <span>{"PENDING_REVIEW (SLA 24h)"}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md text-right">
                        <span className="font-headline-sm text-headline-sm font-semibold text-on-surface">{"1 chiếc"}</span>
                      </td>
                      <td className="py-space-lg px-space-md text-right">
                        <span className="font-headline-sm text-headline-sm font-semibold text-primary">{"1.680.000 ₫"}</span>
                      </td>
                      <td className="py-space-lg px-space-lg text-right">
                        <div className="flex items-center justify-end gap-space-xs">
                          <a className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded transition-colors" data-path="cat-002-tao-sua-san-pham-da-sku" href="#" title="Tiếp tục chỉnh sửa">
                            <span className="material-symbols-outlined text-[18px]">{"edit"}</span>
                          </a>
                          {" "}
                          <a className="p-1.5 text-on-surface-variant hover:text-secondary hover:bg-surface-container rounded transition-colors" data-path="cat-003-lich-su-phien-ban-han-ngach-duyet" href="#" title="Nhật ký gửi">
                            <span className="material-symbols-outlined text-[18px]">{"history"}</span>
                          </a>
                        </div>
                      </td>
                    </tr>
                    <tr className="bg-surface-container-low/60 hover:bg-surface-container-low transition-colors">
                      <td className="py-space-lg px-space-lg">
                        <div className="flex items-center gap-space-md">
                          <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-surface-container-high shrink-0 flex items-center justify-center">
                            <img className="w-full h-full object-cover" data-alt="Set of 3 rustic stoneware sake drinking cups with raw clay bottoms and rough glaze, arranged on dark dark wood board with warm candlelight" src="/assets/stitch/remote/086a9bb97c3dce11.webp" alt="Set of 3 rustic stoneware sake drinking cups with raw clay bottoms and rough glaze, arranged on dark dark wood board with warm candlelight" loading="lazy"/>
                          </div>
                          <div className="space-y-0.5">
                            <div className="font-headline-sm text-headline-sm text-primary font-medium tracking-tight">{"CER-012"}</div>
                            <div className="font-body-md text-body-md text-on-surface font-semibold line-clamp-1">{"Bộ 3 Chén Rượu Gốm Mộc Tiêu Dao"}</div>
                            <div className="text-error text-xs flex items-center gap-1 font-medium">
                              <span className="material-symbols-outlined text-[14px]">{"warning"}</span>
                              {" "}
                              <span>{"Cần bổ sung: Ảnh triện ký nghệ nhân"}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-on-surface">{"Gốm nghệ thuật"}</span>
                          {" "}
                          <span className="text-outline text-xs">{"Rượu cụ › Bộ chén tiêu dao"}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-variant text-on-surface-variant font-label-sm text-label-sm font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-outline"></span>
                          {" "}
                          <span>{"INACTIVE (Chưa công khai)"}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md">
                        <div className="flex flex-col items-start gap-1">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-error-container/30 text-error font-label-sm text-label-sm font-semibold">
                            <span className="material-symbols-outlined text-[14px]">{"report"}</span>
                            {" "}
                            <span>{"NEEDS_INFORMATION"}</span>
                          </div>
                          <span className="text-[11px] text-error font-label-sm">{"Còn 5 / 7 ngày lịch phản hồi"}</span>
                        </div>
                      </td>
                      <td className="py-space-lg px-space-md text-right">
                        <span className="font-headline-sm text-headline-sm font-semibold text-on-surface">{"1 bộ"}</span>
                      </td>
                      <td className="py-space-lg px-space-md text-right">
                        <span className="font-headline-sm text-headline-sm font-semibold text-primary">{"850.000 ₫"}</span>
                      </td>
                      <td className="py-space-lg px-space-lg text-right">
                        <div className="flex items-center justify-end gap-space-xs">
                          <a className="px-2.5 py-1 text-xs font-bold rounded bg-error-container text-on-error-container hover:bg-error transition-colors flex items-center gap-1" data-path="cat-002-tao-sua-san-pham-da-sku" href="#">
                            <span className="material-symbols-outlined text-[14px]">{"upload_file"}</span>
                            {" "}
                            <span>{"Bổ sung ảnh"}</span>
                          </a>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="p-space-md bg-surface-container-high/40 flex flex-col sm:flex-row items-center justify-between gap-space-sm text-on-surface-variant font-body-sm text-body-sm">
                <div className="flex items-center gap-space-sm">
                  <span>{"Hiển thị 6 / 6 tác phẩm"}</span>
                  {" "}
                  <span className="text-outline-variant">{"•"}</span>
                  {" "}
                  <span className="font-label-sm text-label-sm text-outline">{"Kho cơ sở: Atelier Mộc (Kho chính)"}</span>
                </div>
                <div className="flex items-center gap-space-xs">
                  <button className="w-8 h-8 rounded-lg flex items-center justify-center bg-surface-container text-outline hover:text-on-surface transition-colors disabled:opacity-30" disabled type="button">
                    <span className="material-symbols-outlined text-[18px]">{"chevron_left"}</span>
                  </button>
                  {" "}
                  <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary-container text-on-primary-container font-semibold font-label-sm text-label-sm">{" 1 "}</span>
                  {" "}
                  <button className="w-8 h-8 rounded-lg flex items-center justify-center bg-surface-container text-outline hover:text-on-surface transition-colors disabled:opacity-30" disabled type="button">
                    <span className="material-symbols-outlined text-[18px]">{"chevron_right"}</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="p-space-lg rounded-xl bg-surface-container-low shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-space-lg">
              <div className="flex items-start gap-space-md max-w-4xl">
                <div className="w-10 h-10 rounded-full bg-secondary-container/50 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-secondary text-[22px]">{"auto_awesome"}</span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-space-sm">
                    <span className="font-label-lg text-label-lg font-bold text-on-surface">{"Đặc quyền Kiểm duyệt Tự động (Auto-approve Rules)"}</span>
                    {" "}
                    <span className="bg-tertiary-container/30 text-tertiary font-label-sm text-label-sm px-2 py-0.5 rounded-full font-semibold">{"Đủ Điều Kiện: Atelier Mộc (82.00)"}</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {" Người bán đạt điểm uy tín "}
                    <strong className="text-on-surface">{"≥ 80"}</strong>
                    {" và sở hữu tối thiểu "}
                    <strong className="text-on-surface">{"3 bài duyệt thủ công"}</strong>
                    {" + "}
                    <strong className="text-on-surface">{"3 đơn hàng hoàn tất"}</strong>
                    {" sẽ được hệ thống tự động duyệt ngay các chỉnh sửa không trọng yếu (mô tả, cập nhật ảnh phụ, điều chỉnh giá không quá 20%). "}
                  </p>
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-space-md">
                <a className="font-label-sm text-label-sm text-primary hover:underline flex items-center gap-1 uppercase tracking-wider font-semibold" data-path="cat-003-lich-su-phien-ban-han-ngach-duyet" href="#">
                  <span>{"Chi tiết quy tắc SRS"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-[14px]">{"arrow_forward"}</span>
                </a>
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
