/* GENERATED from designs/stitch/source/b_n_l_m_vi_c_ng_i_b_n_ch_s_sla/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 79a23b4b9e3abe0d */
/* eslint-disable */
export const meta = {"id":"b_n_l_m_vi_c_ng_i_b_n_ch_s_sla","label":"Bàn làm việc Người bán","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface-container-lowest font-body-md text-on-surface" data-screen="b_n_l_m_vi_c_ng_i_b_n_ch_s_sla">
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
              <div className="pointer-events-none absolute -top-40 left-1/3 h-96 w-96 rounded-full bg-primary/5 blur-3xl"></div>
              <div className="pointer-events-none absolute top-20 right-10 h-72 w-72 rounded-full bg-secondary-container/20 blur-3xl"></div>
              <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-space-lg mb-space-xl">
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center gap-space-sm font-label-sm text-label-sm uppercase tracking-widest text-outline">
                    <span>{"Không Gian Nghệ Nhân"}</span>
                    {" "}
                    <span className="text-outline-variant">{"•"}</span>
                    {" "}
                    <span className="text-primary font-semibold">{"Atelier Mộc"}</span>
                    {" "}
                    <span className="text-outline-variant">{"•"}</span>
                    {" "}
                    <span className="text-secondary font-mono">{"MOC-8200-VN"}</span>
                  </div>
                  <div className="flex items-baseline gap-space-md mt-space-xs">
                    <h1 className="font-headline-lg text-headline-lg text-on-surface">{"Bàn làm việc Người bán"}</h1>
                    <span className="font-body-sm text-body-sm text-on-surface-variant italic">{"Tổng quan hiệu suất & Giám sát SLA"}</span>
                  </div>
                </div>
                <div className="flex items-center gap-space-md">
                  <div className="flex items-center gap-space-xs px-space-md py-space-xs rounded-lg bg-surface-container-high text-on-surface-variant font-label-md text-label-md shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
                    {" "}
                    <span>
                      {"Hệ thống đồng bộ trực tiếp: "}
                      <span className="text-on-surface font-mono font-medium">{"Hôm nay, 14:32"}</span>
                    </span>
                  </div>
                  <button className="flex items-center gap-space-xs px-space-lg py-space-xs rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg transition-all shadow-md" type="button">
                    <span className="material-symbols-outlined text-[18px]">{"inventory"}</span>
                    {" "}
                    <span>{"Tạo Kiện Hàng Mới"}</span>
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-lg mb-space-xl">
                <div className="relative flex flex-col justify-between p-space-lg rounded-xl bg-surface-container shadow-md hover:bg-surface-container-high transition-all">
                  <div className="flex items-start justify-between mb-space-md">
                    <div>
                      <div className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Dòng Tiền Ký Quỹ"}</div>
                      <div className="font-body-md text-body-md text-on-surface-variant mt-0.5">{"Doanh thu chờ giải ngân"}</div>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[20px]">{"account_balance_wallet"}</span>
                    </div>
                  </div>
                  <div className="mb-space-md">
                    <div className="font-headline-md text-headline-md font-semibold text-primary font-mono tracking-tight">{"1.045.000 ₫"}</div>
                    <div className="flex items-center gap-space-xs mt-space-xs">
                      <span className="material-symbols-outlined text-[14px] text-tertiary">{"verified"}</span>
                      {" "}
                      <span className="font-body-sm text-body-sm text-tertiary font-medium">{"Sau khấu trừ phí sàn 5%"}</span>
                    </div>
                  </div>
                  <div className="pt-space-sm bg-surface-container-lowest/60 rounded-lg p-space-sm mt-space-xs">
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{" Đơn hoàn tất bảo vệ 7 ngày • Giải ngân tự động vào tài khoản đối tác định kỳ thứ Sáu. "}</p>
                  </div>
                </div>
                <div className="relative flex flex-col justify-between p-space-lg rounded-xl bg-surface-container shadow-md hover:bg-surface-container-high transition-all">
                  <div className="flex items-start justify-between mb-space-md">
                    <div>
                      <div className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Nghiệp Vụ Cần Xử Lý"}</div>
                      <div className="font-body-md text-body-md text-on-surface-variant mt-0.5">{"Đơn chờ đóng gói"}</div>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-error-container/30 flex items-center justify-center text-error">
                      <span className="material-symbols-outlined text-[20px]">{"package_2"}</span>
                    </div>
                  </div>
                  <div className="mb-space-md">
                    <div className="flex items-baseline gap-space-sm">
                      <span className="font-headline-md text-headline-md font-semibold text-on-surface font-mono">{"01"}</span>
                      {" "}
                      <span className="font-body-md text-body-md text-on-surface-variant">{"kiện hàng (#ORD-001)"}</span>
                    </div>
                    <div className="flex items-center gap-space-xs mt-space-xs">
                      <span className="w-2 h-2 rounded-full bg-error"></span>
                      {" "}
                      <span className="font-body-sm text-body-sm text-error font-medium">{"Hạn chót còn 1 ngày làm việc"}</span>
                    </div>
                  </div>
                  <div className="pt-space-sm bg-surface-container-lowest/60 rounded-lg p-space-sm mt-space-xs">
                    <div className="flex items-center justify-between font-body-sm text-body-sm">
                      <span className="text-on-surface-variant">{"SLA đóng gói tiêu chuẩn:"}</span>
                      {" "}
                      <span className="text-primary font-medium">{"2 ngày làm việc"}</span>
                    </div>
                  </div>
                </div>
                <div className="relative flex flex-col justify-between p-space-lg rounded-xl bg-surface-container shadow-md hover:bg-surface-container-high transition-all">
                  <div className="flex items-start justify-between mb-space-md">
                    <div>
                      <div className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Kiểm Soát Tồn Kho"}</div>
                      <div className="font-body-md text-body-md text-on-surface-variant mt-0.5">{"Tồn kho khả dụng"}</div>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-secondary-container/30 flex items-center justify-center text-secondary">
                      <span className="material-symbols-outlined text-[20px]">{"shelves"}</span>
                    </div>
                  </div>
                  <div className="mb-space-md">
                    <div className="flex items-baseline gap-space-sm">
                      <span className="font-headline-md text-headline-md font-semibold text-secondary font-mono">{"14"}</span>
                      {" "}
                      <span className="font-body-md text-body-md text-on-surface-variant">{"hiện vật sẵn sàng"}</span>
                    </div>
                    <div className="flex items-center gap-space-xs mt-space-xs">
                      <span className="material-symbols-outlined text-[14px] text-tertiary">{"check_circle"}</span>
                      {" "}
                      <span className="font-body-sm text-body-sm text-on-surface-variant">{"Không có mã cảnh báo cạn kiệt"}</span>
                    </div>
                  </div>
                  <div className="pt-space-sm bg-surface-container-lowest/60 rounded-lg p-space-sm mt-space-xs flex items-center justify-between font-body-sm text-body-sm">
                    <span className="text-on-surface-variant">
                      {"CER-001: "}
                      <span className="text-on-surface font-medium">{"1 chén"}</span>
                    </span>
                    {" "}
                    <span className="text-outline-variant">{"•"}</span>
                    {" "}
                    <span className="text-on-surface-variant">
                      {"STR-001: "}
                      <span className="text-on-surface font-medium">{"3 dây da"}</span>
                    </span>
                    {" "}
                    <span className="text-outline-variant">{"•"}</span>
                    {" "}
                    <span className="text-primary font-medium">{"+10 mã khác"}</span>
                  </div>
                </div>
                <div className="relative flex flex-col justify-between p-space-lg rounded-xl bg-surface-container shadow-md hover:bg-surface-container-high transition-all">
                  <div className="flex items-start justify-between mb-space-md">
                    <div>
                      <div className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Chỉ Số Tín Nhiệm"}</div>
                      <div className="font-body-md text-body-md text-on-surface-variant mt-0.5">{"Điểm uy tín nhà bán"}</div>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-tertiary-container/20 flex items-center justify-center text-tertiary">
                      <span className="material-symbols-outlined text-[20px]">{"military_tech"}</span>
                    </div>
                  </div>
                  <div className="mb-space-md">
                    <div className="flex items-baseline gap-space-xs">
                      <span className="font-headline-md text-headline-md font-semibold text-tertiary font-mono">{"82.00"}</span>
                      {" "}
                      <span className="font-body-md text-body-md text-outline">{"/ 100"}</span>
                    </div>
                    <div className="flex items-center gap-space-xs mt-space-xs">
                      <span className="font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-tertiary-container/30 text-tertiary font-semibold uppercase">{"Đối Tác Uy Tín"}</span>
                      {" "}
                      <span className="font-body-sm text-body-sm text-outline">{"Hạng salon cao cấp"}</span>
                    </div>
                  </div>
                  <div className="pt-space-sm bg-surface-container-lowest/60 rounded-lg p-space-sm mt-space-xs">
                    <div className="w-full bg-surface-container-highest rounded-full h-1.5 overflow-hidden">
                      <div className="bg-tertiary h-1.5 rounded-full" style={{"width":"82%"}}></div>
                    </div>
                    <div className="flex justify-between font-label-sm text-label-sm text-outline mt-1.5">
                      <span>{"Chuẩn mực >75.00"}</span>
                      {" "}
                      <span className="text-tertiary font-medium">{"Đạt điều kiện ưu tiên đấu giá"}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg mb-space-xl">
                <div className="lg:col-span-8 flex flex-col rounded-xl bg-surface-container p-space-lg shadow-md">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-space-md mb-space-md gap-space-sm">
                    <div>
                      <div className="flex items-center gap-space-sm">
                        <span className="material-symbols-outlined text-primary text-[20px]">{"assignment_late"}</span>
                        <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Đơn Hàng Cần Xử Lý Ngay"}</h2>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-xs">{" Yêu cầu in phiếu nhặt hàng, niêm phong tem chống giả và bàn giao đơn vị vận chuyển trước thời hạn. "}</p>
                    </div>
                    <div className="flex items-center gap-space-xs self-start sm:self-auto">
                      <span className="px-space-md py-space-xs rounded-lg bg-surface-container-highest font-label-sm text-label-sm text-on-surface font-semibold uppercase tracking-wider">{" 1 Đơn Yêu Cầu Thao Tác "}</span>
                    </div>
                  </div>
                  <div className="p-space-lg rounded-xl bg-surface-container-low shadow-sm flex flex-col gap-space-md">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md">
                      <div className="flex items-center gap-space-md">
                        <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-surface-container-highest">
                          <img className="w-full h-full object-cover" data-alt="Chén gốm Chawan men ngọc celadon cổ điển của Nhật Bản, vết rạn tinh xảo kintsugi trên nền gốm thủ công thô mộc, ánh sáng studio tĩnh vật sang trọng, góc máy cận cảnh." src="/assets/stitch/remote/96cf71cf3ee1d04f.webp" alt="Chén gốm Chawan men ngọc celadon cổ điển của Nhật Bản, vết rạn tinh xảo kintsugi trên nền gốm thủ công thô mộc, ánh sáng studio tĩnh vật sang trọng, góc máy cận cảnh." loading="lazy"/>
                        </div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-space-sm">
                            <span className="font-label-lg text-label-lg font-mono font-bold text-primary">{"#ORD-001"}</span>
                            {" "}
                            <span className="px-space-sm py-0.5 rounded font-label-sm text-label-sm bg-secondary-container text-on-secondary-container font-medium uppercase">{" ĐÃ XÁC NHẬN - CHỜ ĐÓNG GÓI "}</span>
                          </div>
                          <div className="font-headline-sm text-headline-sm text-on-surface mt-0.5">{" CER-001 • Chén gốm Chawan men ngọc "}</div>
                          <div className="font-body-sm text-body-sm text-outline">
                            {" Người mua: "}
                            <span className="text-on-surface-variant font-medium">{"Nguyễn H. A."}</span>
                            {" • Địa chỉ giao: Quận 1, TP. Hồ Chí Minh "}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col md:items-end bg-surface-container p-space-md rounded-lg shrink-0">
                        <div className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Thời hạn đóng gói (SLA)"}</div>
                        <div className="flex items-center gap-space-xs text-error mt-0.5">
                          <span className="material-symbols-outlined text-[18px]">{"timer"}</span>
                          {" "}
                          <span className="font-headline-sm text-headline-sm font-mono font-bold">{"Còn 28 giờ"}</span>
                        </div>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">{"Trong hạn mức 2 ngày làm việc"}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md pt-space-md bg-surface-container-lowest/80 rounded-lg p-space-md">
                      <div>
                        <div className="font-label-sm text-label-sm text-outline uppercase">{"Giá trúng thầu hiện vật"}</div>
                        <div className="font-body-lg text-body-lg font-mono text-on-surface font-semibold mt-0.5">{"1.200.000 ₫"}</div>
                      </div>
                      <div>
                        <div className="font-label-sm text-label-sm text-outline uppercase">{"Khuyến mãi áp dụng"}</div>
                        <div className="font-body-lg text-body-lg font-mono text-error font-semibold mt-0.5">
                          {"- 100.000 ₫ "}
                          <span className="text-body-sm font-normal text-outline">{"(Voucher MOC100)"}</span>
                        </div>
                      </div>
                      <div>
                        <div className="font-label-sm text-label-sm text-outline uppercase">{"Khách thanh toán thuần"}</div>
                        <div className="font-body-lg text-body-lg font-mono text-primary font-bold mt-0.5">{"1.100.000 ₫"}</div>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-space-md pt-space-xs">
                      <div className="flex items-center gap-space-xs font-body-sm text-body-sm text-on-surface-variant">
                        <span className="material-symbols-outlined text-[16px] text-tertiary">{"inventory_2"}</span>
                        {" "}
                        <span>{"Quy cách: Hộp gỗ Paulownia + Vải lụa vàng bọc chống sốc"}</span>
                      </div>
                      <div className="flex items-center gap-space-sm w-full sm:w-auto">
                        <button className="flex-1 sm:flex-none px-space-md py-space-xs rounded-lg bg-surface-container-highest hover:bg-surface-bright text-on-surface font-label-md text-label-md transition-colors flex items-center justify-center gap-space-xs" type="button">
                          <span className="material-symbols-outlined text-[16px]">{"print"}</span>
                          {" "}
                          <span>{"In Phiếu Nhặt & Tem"}</span>
                        </button>
                        {" "}
                        <button className="flex-1 sm:flex-none px-space-lg py-space-xs rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md font-semibold transition-colors flex items-center justify-center gap-space-xs shadow-md" type="button">
                          <span className="material-symbols-outlined text-[16px]">{"check_circle"}</span>
                          {" "}
                          <span>{"Xác Nhận Đã Đóng Gói"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-space-lg pt-space-md">
                    <div className="flex items-center justify-between mb-space-sm">
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Hiện Vật Trong Bộ Sưu Tập Tiếp Theo"}</span>
                      {" "}
                      <a className="font-label-sm text-label-sm text-primary hover:underline" href="#">{"Quản lý kho chi tiết →"}</a>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                      <div className="flex items-center gap-space-md p-space-sm rounded-lg bg-surface-container-low">
                        <div className="w-10 h-10 rounded bg-surface-container-highest overflow-hidden shrink-0">
                          <img className="w-full h-full object-cover" data-alt="Dây đồng hồ da cá sấu may thủ công tỉ mỉ màu nâu trầm trên nền đá cẩm thạch đen, chi tiết kim chỉ màu vàng nhạt sang trọng." src="/assets/stitch/remote/a4386231af5c8d78.webp" alt="Dây đồng hồ da cá sấu may thủ công tỉ mỉ màu nâu trầm trên nền đá cẩm thạch đen, chi tiết kim chỉ màu vàng nhạt sang trọng." loading="lazy"/>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md text-on-surface">{"STR-001 • Dây da đồng hồ thủ công"}</span>
                          {" "}
                          <span className="font-body-sm text-body-sm text-outline">
                            {"Tồn: "}
                            <span className="text-tertiary font-medium">{"3 chiếc"}</span>
                            {" • Giá khởi điểm: 450.000 ₫"}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-space-md p-space-sm rounded-lg bg-surface-container-low">
                        <div className="w-10 h-10 rounded bg-surface-container-highest overflow-hidden shrink-0">
                          <img className="w-full h-full object-cover" data-alt="Hũ trà gốm mộc tráng men tro củi nung củi truyền thống, màu sắc huyền ảo của ngọn lửa tự nhiên trên gốm, phong cách Wabi-sabi thanh tịnh." src="/assets/stitch/remote/666645a9f3f5d5bc.webp" alt="Hũ trà gốm mộc tráng men tro củi nung củi truyền thống, màu sắc huyền ảo của ngọn lửa tự nhiên trên gốm, phong cách Wabi-sabi thanh tịnh." loading="lazy"/>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md text-on-surface">{"TEA-004 • Hũ trà gốm củi tro mộc"}</span>
                          {" "}
                          <span className="font-body-sm text-body-sm text-outline">
                            {"Tồn: "}
                            <span className="text-tertiary font-medium">{"10 chiếc"}</span>
                            {" • Sẵn sàng chuyển sàn"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-4 flex flex-col gap-space-lg">
                  <div className="p-space-lg rounded-xl bg-surface-container shadow-md flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-space-xs font-label-sm text-label-sm uppercase tracking-wider text-outline mb-space-xs">
                        <span className="material-symbols-outlined text-[16px] text-primary">{"receipt_long"}</span>
                        {" "}
                        <span>{"Bóc Tách Doanh Thu Thực Nhận"}</span>
                      </div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface mb-space-md">{"Quy Chuẩn Hạch Toán"}</h3>
                      <div className="space-y-space-md bg-surface-container-low p-space-md rounded-xl font-body-sm text-body-sm">
                        <div className="flex justify-between items-center pb-space-xs">
                          <span className="text-on-surface-variant">{"Tổng giá trị đơn hàng (#ORD-001)"}</span>
                          {" "}
                          <span className="font-mono text-on-surface font-semibold">{"1.100.000 ₫"}</span>
                        </div>
                        <div className="flex justify-between items-center text-outline">
                          <span>{"Phí dịch vụ vận hành sàn (5%)"}</span>
                          {" "}
                          <span className="font-mono text-error">{"- 55.000 ₫"}</span>
                        </div>
                        <div className="p-space-xs rounded bg-surface-container flex justify-between items-center text-primary font-semibold">
                          <span>{"Tiền hàng thuần người bán:"}</span>
                          {" "}
                          <span className="font-mono text-headline-sm font-bold">{"1.045.000 ₫"}</span>
                        </div>
                        <div className="flex justify-between items-center text-secondary font-medium pt-space-xs">
                          <span>{"Cước vận chuyển thu hộ:"}</span>
                          {" "}
                          <span className="font-mono">{"+ 45.000 ₫"}</span>
                        </div>
                      </div>
                      <div className="mt-space-md p-space-md rounded-lg bg-surface-container-highest/60 flex items-start gap-space-sm">
                        <span className="material-symbols-outlined text-primary text-[18px] shrink-0 mt-0.5">{"info"}</span>
                        <div className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                          <span className="text-primary font-medium">{"Lưu ý nghiệp vụ kế toán:"}</span>
                          {" Tiền hàng thuần "}
                          <span className="text-on-surface font-semibold">{"1.045.000 ₫"}</span>
                          {" sẽ giải ngân sau khi hết 7 ngày bảo vệ. Cước vận chuyển "}
                          <span className="text-on-surface font-semibold">{"45.000 ₫"}</span>
                          {" được đối soát riêng trước khi trừ phí bưu cục thực tế; hệ thống "}
                          <span className="text-error font-medium">{"không tính gộp 1.060.000 ₫"}</span>
                          {" là lợi nhuận cuối cùng. "}
                        </div>
                      </div>
                    </div>
                    <div className="mt-space-lg pt-space-md flex items-center justify-between font-label-sm text-label-sm text-outline">
                      <span>{"Chu kỳ đối soát: Hàng tuần"}</span>
                      {" "}
                      <span className="text-tertiary">{"Trạng thái: Hợp lệ"}</span>
                    </div>
                  </div>
                  <div className="p-space-lg rounded-xl bg-surface-container shadow-md flex flex-col">
                    <div className="flex items-center gap-space-xs text-secondary font-label-sm text-label-sm uppercase tracking-wider mb-space-xs">
                      <span className="material-symbols-outlined text-[16px]">{"verified_user"}</span>
                      {" "}
                      <span>{"Cam Kết Chuẩn Mực SLA"}</span>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface mb-space-sm">{"Chuẩn Bị Hàng 2 Ngày Làm Việc"}</h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md leading-relaxed">{" Mọi hiện vật đấu giá hoặc niêm yết tại salon Atelier Mộc phải được niêm phong hộp bảo an và chuyển giao bưu tá trong vòng 48 giờ làm việc kể từ thời điểm khách thanh toán. "}</p>
                    <div className="space-y-space-sm bg-surface-container-low p-space-md rounded-lg">
                      <div className="flex items-center justify-between font-body-sm text-body-sm">
                        <span className="text-on-surface-variant">{"Tỷ lệ hoàn thành SLA đúng hạn:"}</span>
                        {" "}
                        <span className="font-mono text-tertiary font-bold">{"99.4%"}</span>
                      </div>
                      <div className="w-full bg-surface-container-highest rounded-full h-1.5 overflow-hidden">
                        <div className="bg-tertiary h-1.5 rounded-full" style={{"width":"99.4%"}}></div>
                      </div>
                      <div className="flex items-center justify-between font-label-sm text-label-sm text-outline pt-space-xs">
                        <span>{"Đạt tiêu chuẩn Đối Tác Danh Dự"}</span>
                        {" "}
                        <span className="text-on-surface">{"Kỳ đánh giá tháng này"}</span>
                      </div>
                    </div>
                    <div className="mt-space-md p-space-sm rounded-lg bg-error-container/20 flex items-center gap-space-sm text-error font-body-sm text-body-sm">
                      <span className="material-symbols-outlined text-[18px]">{"alarm_on"}</span>
                      {" "}
                      <span>{"Trễ hạn SLA sẽ trừ 1.50 điểm uy tín cho mỗi 12 giờ trễ."}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-space-lg rounded-xl bg-surface-container flex flex-col md:flex-row items-center justify-between gap-space-md shadow-md">
                <div className="flex items-center gap-space-md">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <span className="material-symbols-outlined text-[20px]">{"workspace_premium"}</span>
                  </div>
                  <div>
                    <div className="font-headline-sm text-headline-sm text-on-surface">{"Chính Sách Bảo Vệ Người Mua & Nghệ Nhân 7 Ngày"}</div>
                    <div className="font-body-sm text-body-sm text-on-surface-variant">{" Khoản thanh toán được phong tỏa trong tài khoản ủy thác bảo an Nexus Escrow nhằm bảo vệ quyền lợi giám định hiện vật của người sưu tầm. "}</div>
                  </div>
                </div>
                <div className="flex items-center gap-space-md shrink-0">
                  <a className="font-label-md text-label-md text-outline hover:text-primary transition-colors" href="#">{"Điều khoản salon"}</a>
                  {" "}
                  <a className="px-space-md py-space-xs rounded-lg bg-surface-container-highest text-on-surface hover:bg-surface-bright font-label-md text-label-md transition-colors" href="#">{" Xem sổ cái chi tiết "}</a>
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
