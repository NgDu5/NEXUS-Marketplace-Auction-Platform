/* GENERATED from designs/stitch/source/pro_001_m_u_i_ng_i_b_n_quy_chu_n_p_d_ng/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 636d8fadffcca46d */
/* eslint-disable */
export const meta = {"id":"pro_001_m_u_i_ng_i_b_n_quy_chu_n_p_d_ng","label":"Quản Lý Mã Ưu Đãi & Chính Sách Chiết Khấu","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-background font-body-md text-body-md text-on-surface antialiased" data-screen="pro_001_m_u_i_ng_i_b_n_quy_chu_n_p_d_ng">
      <aside className="fixed left-0 top-0 h-full w-80 bg-surface-container-lowest z-50 flex flex-col shadow-[0_1px_8px_rgba(0,0,0,0.35)] overflow-hidden">
        <div className="h-20 px-gutter flex items-center gap-space-md bg-surface-container-lowest shrink-0">
          <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center shrink-0 shadow-[inset_0_0_12px_rgba(214,180,119,0.12)]">
            <span className="material-symbols-outlined text-primary text-[24px]">{"token"}</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-headline-sm text-headline-sm text-primary tracking-tight truncate leading-none">{"NEXUS ATELIER"}</span>
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary text-[9px] mt-space-xs truncate">{"Seller Workspace • Quản Trị"}</span>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-space-md py-space-sm space-y-space-lg">
          <nav className="space-y-space-lg" data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg shadow-[0_0_16px_rgba(214,180,119,0.15)]">
            <div className="space-y-space-xs">
              <div className="px-space-md py-space-xs font-label-sm text-label-sm uppercase tracking-widest text-secondary opacity-75">{"Tổng quan"}</div>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="sel-001-ban-lam-viec" href="#">
                <span className="material-symbols-outlined text-[18px] shrink-0">{"space_dashboard"}</span>
                <span className="font-label-lg text-label-lg truncate">{"Bàn làm việc"}</span>
                <span className="ml-auto font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-surface-container text-secondary shrink-0">{"SEL-001"}</span>
              </a>
            </div>
            <div className="space-y-space-xs">
              <div className="px-space-md py-space-xs font-label-sm text-label-sm uppercase tracking-widest text-secondary opacity-75">{"Quản lý hiện vật"}</div>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="cat-001-danh-sach-sp" href="#">
                <span className="material-symbols-outlined text-[18px] shrink-0">{"inventory_2"}</span>
                <span className="font-label-lg text-label-lg truncate">{"Danh sách sản phẩm"}</span>
                <span className="ml-auto font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-surface-container text-secondary shrink-0">{"CAT-001"}</span>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="cat-002-tao-hien-vat-da-sku" href="#">
                <span className="material-symbols-outlined text-[18px] shrink-0">{"add_circle"}</span>
                <span className="font-label-lg text-label-lg truncate">{"Tạo hiện vật đa SKU"}</span>
                <span className="ml-auto font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-surface-container text-secondary shrink-0">{"CAT-002"}</span>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="cat-003-lich-su-phien-ban-kiem-duyet" href="#">
                <span className="material-symbols-outlined text-[18px] shrink-0">{"verified"}</span>
                <span className="font-label-lg text-label-lg truncate">{"Lịch sử & Kiểm duyệt"}</span>
                <span className="ml-auto font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-surface-container text-secondary shrink-0">{"CAT-003"}</span>
              </a>
            </div>
            <div className="space-y-space-xs">
              <div className="px-space-md py-space-xs font-label-sm text-label-sm uppercase tracking-widest text-secondary opacity-75">{"Quản trị kho bảo an"}</div>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="inv-001-ton-kho-vi-the" href="#">
                <span className="material-symbols-outlined text-[18px] shrink-0">{"warehouse"}</span>
                <span className="font-label-lg text-label-lg truncate">{"Tồn kho & Vị thế"}</span>
                <span className="ml-auto font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-surface-container text-secondary shrink-0">{"INV-001"}</span>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="inv-002-nhap-dieu-chinh-kho" href="#">
                <span className="material-symbols-outlined text-[18px] shrink-0">{"sync_alt"}</span>
                <span className="font-label-lg text-label-lg truncate">{"Nhập & Điều chỉnh"}</span>
                <span className="ml-auto font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-surface-container text-secondary shrink-0">{"INV-002"}</span>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="inv-003-so-cai-giu-cho" href="#">
                <span className="material-symbols-outlined text-[18px] shrink-0">{"receipt_long"}</span>
                <span className="font-label-lg text-label-lg truncate">{"Sổ cái & Giữ chỗ"}</span>
                <span className="ml-auto font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-surface-container text-secondary shrink-0">{"INV-003"}</span>
              </a>
            </div>
            <div className="space-y-space-xs">
              <div className="px-space-md py-space-xs font-label-sm text-label-sm uppercase tracking-widest text-secondary opacity-75">{"Xử lý điều phối đơn"}</div>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="ful-001-don-cho-dong-goi" href="#">
                <span className="material-symbols-outlined text-[18px] shrink-0">{"pending_actions"}</span>
                <span className="font-label-lg text-label-lg truncate">{"Đơn chờ SLA 2 ngày"}</span>
                <span className="ml-auto font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-surface-container text-secondary shrink-0">{"FUL-001"}</span>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="ful-002-chuan-bi-nhat-hang" href="#">
                <span className="material-symbols-outlined text-[18px] shrink-0">{"checklist"}</span>
                <span className="font-label-lg text-label-lg truncate">{"Chuẩn bị & Nhặt hàng"}</span>
                <span className="ml-auto font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-surface-container text-secondary shrink-0">{"FUL-002"}</span>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="ful-003-van-don-buu-cuc" href="#">
                <span className="material-symbols-outlined text-[18px] shrink-0">{"local_shipping"}</span>
                <span className="font-label-lg text-label-lg truncate">{"Vận đơn GHN / Bưu cục"}</span>
                <span className="ml-auto font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-surface-container text-secondary shrink-0">{"FUL-003"}</span>
              </a>
            </div>
            <div className="space-y-space-xs">
              <div className="px-space-md py-space-xs font-label-sm text-label-sm uppercase tracking-widest text-secondary opacity-75">{"Đấu giá & Đặc quyền"}</div>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="sauc-001-phien-dau-gia-cua-toi" href="#">
                <span className="material-symbols-outlined text-[18px] shrink-0">{"gavel"}</span>
                <span className="font-label-lg text-label-lg truncate">{"Phiên đấu giá của tôi"}</span>
                <span className="ml-auto font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-surface-container text-secondary shrink-0">{"SAUC-001"}</span>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="sauc-002-thiet-lap-phien-moi" href="#">
                <span className="material-symbols-outlined text-[18px] shrink-0">{"add_alarm"}</span>
                <span className="font-label-lg text-label-lg truncate">{"Thiết lập phiên mới"}</span>
                <span className="ml-auto font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-surface-container text-secondary shrink-0">{"SAUC-002"}</span>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="sauc-003-trong-tai-ngoai-le" href="#">
                <span className="material-symbols-outlined text-[18px] shrink-0">{"balance"}</span>
                <span className="font-label-lg text-label-lg truncate">{"Trọng tài & Ngoại lệ"}</span>
                <span className="ml-auto font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-surface-container text-secondary shrink-0">{"SAUC-003"}</span>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="pro-001-ma-uu-dai-nguoi-ban" href="#">
                <span className="material-symbols-outlined text-[18px] shrink-0">{"loyalty"}</span>
                <span className="font-label-lg text-label-lg truncate">{"Mã ưu đãi người bán"}</span>
                <span className="ml-auto font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-surface-container text-secondary shrink-0">{"PRO-001"}</span>
              </a>
            </div>
            <div className="space-y-space-xs">
              <div className="px-space-md py-space-xs font-label-sm text-label-sm uppercase tracking-widest text-secondary opacity-75">{"Tài chính & Quyết toán"}</div>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="fin-001-bang-ke-doanh-thu-phi" href="#">
                <span className="material-symbols-outlined text-[18px] shrink-0">{"query_stats"}</span>
                <span className="font-label-lg text-label-lg truncate">{"Bảng kê doanh thu (5%)"}</span>
                <span className="ml-auto font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-surface-container text-secondary shrink-0">{"FIN-001"}</span>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="fin-002-gia-lap-chi-tra-payout" href="#">
                <span className="material-symbols-outlined text-[18px] shrink-0">{"calculate"}</span>
                <span className="font-label-lg text-label-lg truncate">{"Trình giả lập Payout"}</span>
                <span className="ml-auto font-label-sm text-label-sm px-space-xs py-0.5 rounded bg-surface-container text-secondary shrink-0">{"FIN-002"}</span>
              </a>
            </div>
          </nav>
        </div>
        <div className="p-space-md bg-surface-container-low shrink-0">
          <div className="p-space-md rounded-lg bg-surface-container flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">{"Khóa lưu ký bảo chứng"}</span>
              <span className="font-label-md text-label-md text-tertiary flex items-center gap-space-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span>
                {"Bảo vệ Non-custodial"}
              </span>
            </div>
            <span className="material-symbols-outlined text-outline text-[20px]">{"security"}</span>
          </div>
        </div>
      </aside>
      <div className="pl-80 flex flex-col min-h-screen">
        <header className="fixed top-0 left-80 right-0 h-20 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.25)] z-40 px-gutter flex items-center justify-between">
          <div className="flex items-center gap-space-lg">
            <div className="flex items-center gap-space-md px-space-lg py-space-xs rounded-full bg-surface-container-high">
              <span className="material-symbols-outlined text-primary text-[18px]">{"verified_user"}</span>
              <div className="flex items-baseline gap-space-xs">
                <span className="font-label-sm text-label-sm uppercase tracking-wide text-on-surface-variant">{"Đại Lý Giám Định Cao Cấp:"}</span>
                <span className="font-label-md text-label-md text-primary">{"Atelier Mộc"}</span>
                <span className="font-label-sm text-label-sm text-tertiary">{"(Uy tín: 82.00)"}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-space-lg">
            <button className="flex items-center gap-space-sm px-space-lg py-space-sm rounded-lg bg-surface-container text-on-surface-variant hover:bg-surface-container-high hover:text-primary transition-colors text-label-md font-label-md" type="button">
              <span className="material-symbols-outlined text-[18px]">{"storefront"}</span>
              <span>{"Chuyển sang Người Mua"}</span>
            </button>
            <div className="h-6 w-px bg-surface-variant"></div>
            <button className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors relative" type="button">
              <span className="material-symbols-outlined text-[20px]">{"notifications"}</span>
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary"></span>
            </button>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-on-primary text-[18px]">{"person"}</span>
            </div>
          </div>
        </header>
        <main className="relative pt-20 bg-surface flex-1 w-full px-gutter">
          <div className="flex flex-col w-full pb-space-xl">
            <div className="relative w-full rounded-xl bg-surface-container-low p-space-xl overflow-hidden shadow-xl mb-space-lg">
              <div className="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-primary/5 blur-3xl pointer-events-none"></div>
              <div className="absolute right-12 bottom-0 w-48 h-48 rounded-full bg-secondary/5 blur-2xl pointer-events-none"></div>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-lg relative z-10">
                <div className="space-y-space-xs max-w-2xl">
                  <div className="flex items-center gap-space-sm flex-wrap">
                    <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary px-space-sm py-0.5 rounded bg-primary/10">{"PRO-001"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary px-space-sm py-0.5 rounded bg-secondary-container/40">{"Gian hàng: Atelier Mộc"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-tertiary flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                      {" SRS v2.0 Chuẩn Khuyến Mãi Bán Lẻ "}
                    </span>
                  </div>
                  <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">{" Quản Lý Mã Ưu Đãi & Chính Sách Chiết Khấu "}</h1>
                  <p className="font-body-md text-body-md text-on-surface-variant">{" Thiết lập ngân sách tự tài trợ, bảo đảm doanh số độc bản và kiểm soát định mức lợi nhuận cho sản phẩm bán trực tiếp (Buy-now). "}</p>
                </div>
                <div className="flex items-center gap-space-md shrink-0 flex-wrap">
                  <button className="flex items-center gap-space-sm px-space-xl py-3 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg uppercase tracking-wider hover:bg-primary-fixed transition-all shadow-md active:scale-[0.99]" id="btn-open-create-modal" type="button">
                    <span className="material-symbols-outlined text-[18px]">{"add_circle"}</span>
                    {" "}
                    <span>{"Tạo mã ưu đãi mới"}</span>
                  </button>
                  {" "}
                  <button className="flex items-center gap-space-sm px-space-lg py-3 rounded-lg bg-surface-container-high text-on-surface font-label-lg text-label-lg hover:bg-surface-variant transition-colors shadow-sm" id="btn-report-analytics" type="button">
                    <span className="material-symbols-outlined text-primary text-[18px]">{"query_stats"}</span>
                    {" "}
                    <span>{"Báo cáo hiệu quả doanh thu"}</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md mb-space-xl">
              <div className="rounded-xl bg-surface-container p-space-lg flex flex-col justify-between shadow-sm relative overflow-hidden group hover:bg-surface-container-high transition-colors">
                <div className="flex items-start justify-between gap-space-sm">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary shrink-0">
                    <span className="material-symbols-outlined text-[20px]">{"filter_1"}</span>
                  </div>
                  <span className="font-label-sm text-label-sm uppercase tracking-wider px-2 py-0.5 rounded bg-surface-container-highest text-secondary">{"Quy tắc 01"}</span>
                </div>
                <div className="mt-space-md">
                  <h2 className="font-headline-sm text-headline-sm text-on-surface mb-space-xs">{"Giới Hạn Đơn Hàng"}</h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    {" Tối đa "}
                    <strong className="text-primary font-medium">{"01 mã ưu đãi hàng hóa"}</strong>
                    {" trên mỗi đơn hàng phát sinh của Atelier Mộc. Không cho phép tách đơn vi phạm SLA. "}
                  </p>
                </div>
                <div className="mt-space-sm pt-space-xs flex items-center gap-1 font-label-sm text-label-sm text-outline">
                  <span className="material-symbols-outlined text-[14px]">{"format_image_left"}</span>
                  {" "}
                  <span>{"One goods coupon per Seller order"}</span>
                </div>
              </div>
              <div className="rounded-xl bg-surface-container p-space-lg flex flex-col justify-between shadow-sm relative overflow-hidden group hover:bg-surface-container-high transition-colors">
                <div className="flex items-start justify-between gap-space-sm">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-highest flex items-center justify-center text-secondary shrink-0">
                    <span className="material-symbols-outlined text-[20px]">{"layers_clear"}</span>
                  </div>
                  <span className="font-label-sm text-label-sm uppercase tracking-wider px-2 py-0.5 rounded bg-surface-container-highest text-secondary">{"Quy tắc 02"}</span>
                </div>
                <div className="mt-space-md">
                  <h2 className="font-headline-sm text-headline-sm text-on-surface mb-space-xs">{"Không Xếp Chồng"}</h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    {" Mã người bán "}
                    <strong className="text-secondary font-medium">{"tuyệt đối không gộp"}</strong>
                    {" cùng mã chiết khấu hàng hóa của Sàn NEXUS. Người mua chọn ưu đãi có lợi nhất. "}
                  </p>
                </div>
                <div className="mt-space-sm pt-space-xs flex items-center gap-1 font-label-sm text-label-sm text-outline">
                  <span className="material-symbols-outlined text-[14px]">{"remove_done"}</span>
                  {" "}
                  <span>{"Seller + Platform coupons not stacked"}</span>
                </div>
              </div>
              <div className="rounded-xl bg-surface-container p-space-lg flex flex-col justify-between shadow-sm relative overflow-hidden group hover:bg-surface-container-high transition-colors">
                <div className="flex items-start justify-between gap-space-sm">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-highest flex items-center justify-center text-error shrink-0">
                    <span className="material-symbols-outlined text-[20px]">{"gavel"}</span>
                  </div>
                  <span className="font-label-sm text-label-sm uppercase tracking-wider px-2 py-0.5 rounded bg-error-container/40 text-error">{"Nghiêm cấm"}</span>
                </div>
                <div className="mt-space-md">
                  <h2 className="font-headline-sm text-headline-sm text-on-surface mb-space-xs">{"Miễn Trừ Đấu Giá"}</h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    <strong className="text-error font-medium">{"Tuyệt đối không áp dụng cho hiện vật đấu giá"}</strong>
                    {". Chỉ áp dụng hợp lệ cho sản phẩm chế tác mở bán trực tiếp (Buy-now). "}
                  </p>
                </div>
                <div className="mt-space-sm pt-space-xs flex items-center gap-1 font-label-sm text-label-sm text-outline">
                  <span className="material-symbols-outlined text-[14px]">{"block"}</span>
                  {" "}
                  <span>{"No auction goods coupon permitted"}</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-lg items-start">
              <div className="xl:col-span-8 space-y-space-lg">
                <div className="rounded-xl bg-surface-container p-space-lg shadow-lg relative overflow-hidden">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md pb-space-md">
                    <div className="flex items-center gap-space-md">
                      <div className="w-12 h-12 rounded-lg bg-surface-container-high flex items-center justify-center text-primary shrink-0 shadow-inner">
                        <span className="material-symbols-outlined text-[28px]">{"loyalty"}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-space-sm">
                          <span className="font-headline-sm text-headline-sm text-primary tracking-wider font-bold">{"MOC100"}</span>
                          {" "}
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tertiary-container/20 text-tertiary font-label-sm text-label-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span>
                            {" Đang kích hoạt "}
                          </span>
                          {" "}
                          <span className="px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">{" Đơn mẫu ORD-001 "}</span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{" Toàn bộ danh mục gốm sứ men hỏa biến & độc bản của Atelier Mộc "}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-space-sm shrink-0">
                      <button className="flex items-center gap-1 px-space-md py-2 rounded-lg bg-surface-container-high text-on-surface-variant hover:text-error hover:bg-surface-variant transition-colors font-label-md text-label-md" id="btn-toggle-moc100" type="button">
                        <span className="material-symbols-outlined text-[18px]">{"pause_circle"}</span>
                        {" "}
                        <span id="txt-toggle-moc100">{"Tạm dừng mã"}</span>
                      </button>
                      {" "}
                      <button className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors" type="button">
                        <span className="material-symbols-outlined text-[18px]">{"content_copy"}</span>
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md py-space-md my-space-xs rounded-lg bg-surface-container-low px-space-md">
                    <div>
                      <div className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Mức giảm"}</div>
                      <div className="font-headline-sm text-headline-sm text-on-surface mt-0.5">{"-100.000 ₫"}</div>
                      <div className="font-body-sm text-body-sm text-on-surface-variant">{"Áp dụng đơn từ 1.000.000 ₫"}</div>
                    </div>
                    <div>
                      <div className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Ngân sách đã dùng"}</div>
                      <div className="font-headline-sm text-headline-sm text-primary mt-0.5">{"1.200.000 ₫"}</div>
                      <div className="font-body-sm text-body-sm text-on-surface-variant">{"12 lượt đặt thành công (24%)"}</div>
                    </div>
                    <div>
                      <div className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Thời hạn hiệu lực"}</div>
                      <div className="font-headline-sm text-headline-sm text-secondary mt-0.5">{"31/10/2024"}</div>
                      <div className="font-body-sm text-body-sm text-on-surface-variant">{"Từ 01/10/2024 (Còn 18 ngày)"}</div>
                    </div>
                  </div>
                  <div className="mt-space-md">
                    <div className="flex justify-between items-center text-label-sm font-label-sm mb-1">
                      <span className="text-on-surface-variant">{"Tiến độ tiêu thụ ngân sách cam kết (5.000.000 ₫)"}</span>
                      {" "}
                      <span className="text-primary font-semibold">{"24.0%"}</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                      <div className="h-full bg-primary rounded-full transition-all duration-500" style={{"width":"24%"}}></div>
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-surface-container p-space-lg shadow-lg">
                  <div className="flex items-center justify-between pb-space-md">
                    <div className="space-y-0.5">
                      <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Danh Sách Mã Ưu Đãi Atelier"}</h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">{"Tổng hợp 03 chương trình khuyến mãi theo trạng thái thực thi"}</p>
                    </div>
                    <div className="flex items-center gap-space-xs bg-surface-container-low p-1 rounded-lg">
                      <button className="px-space-md py-1 rounded text-label-sm font-label-sm bg-surface-container-high text-primary font-semibold" type="button">{"Tất cả (3)"}</button>
                      {" "}
                      <button className="px-space-md py-1 rounded text-label-sm font-label-sm text-on-surface-variant hover:text-on-surface" type="button">{"Đang chạy (1)"}</button>
                      {" "}
                      <button className="px-space-md py-1 rounded text-label-sm font-label-sm text-on-surface-variant hover:text-on-surface" type="button">{"Nháp & Đã dừng (2)"}</button>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-label-sm font-label-sm uppercase tracking-wider text-outline bg-surface-container-low/50">
                          <th className="py-space-md px-space-md rounded-l-lg">{"Mã & Trạng thái"}</th>
                          <th className="py-space-md px-space-md">{"Mức chiết khấu"}</th>
                          <th className="py-space-md px-space-md">{"Đơn tối thiểu"}</th>
                          <th className="py-space-md px-space-md">{"Ngân sách / Đã dùng"}</th>
                          <th className="py-space-md px-space-md">{"Thời hạn"}</th>
                          <th className="py-space-md px-space-md text-right rounded-r-lg">{"Thao tác"}</th>
                        </tr>
                      </thead>
                      <tbody className="font-body-md text-body-md divide-y-0">
                        <tr className="hover:bg-surface-container-high/40 transition-colors">
                          <td className="py-space-md px-space-md">
                            <div className="flex items-center gap-space-sm">
                              <span className="font-label-lg text-label-lg font-bold text-primary tracking-wide">{"MOC100"}</span>
                              {" "}
                              <span className="px-2 py-0.5 rounded-full text-label-sm font-label-sm bg-tertiary-container/20 text-tertiary">{"Hoạt động"}</span>
                            </div>
                            <span className="font-body-sm text-body-sm text-outline">{"Gốm men độc bản (ORD-001)"}</span>
                          </td>
                          <td className="py-space-md px-space-md text-on-surface font-semibold">{"-100.000 ₫"}</td>
                          <td className="py-space-md px-space-md text-on-surface-variant">{"1.000.000 ₫"}</td>
                          <td className="py-space-md px-space-md">
                            <div className="text-on-surface font-medium">
                              {"1.200.000 ₫ "}
                              <span className="text-outline text-body-sm">{"/ 5.000.000 ₫"}</span>
                            </div>
                            <span className="text-tertiary font-label-sm text-label-sm">{"12 lượt dùng"}</span>
                          </td>
                          <td className="py-space-md px-space-md text-on-surface-variant font-body-sm">{"01/10 - 31/10/24"}</td>
                          <td className="py-space-md px-space-md text-right">
                            <button className="px-space-sm py-1 rounded bg-surface-container-high text-on-surface-variant hover:text-primary text-label-sm font-label-sm" type="button">{" Chi tiết "}</button>
                          </td>
                        </tr>
                        <tr className="hover:bg-surface-container-high/40 transition-colors bg-surface-container-low/20">
                          <td className="py-space-md px-space-md">
                            <div className="flex items-center gap-space-sm">
                              <span className="font-label-lg text-label-lg font-bold text-on-surface-variant tracking-wide">{"MOC50"}</span>
                              {" "}
                              <span className="px-2 py-0.5 rounded-full text-label-sm font-label-sm bg-surface-container-highest text-outline">{"Đã hoàn thành"}</span>
                            </div>
                            <span className="font-body-sm text-body-sm text-outline">{"Chiến dịch Trung Thu 2024"}</span>
                          </td>
                          <td className="py-space-md px-space-md text-on-surface-variant">{"-50.000 ₫"}</td>
                          <td className="py-space-md px-space-md text-on-surface-variant">{"500.000 ₫"}</td>
                          <td className="py-space-md px-space-md">
                            <div className="text-on-surface-variant font-medium">
                              {"3.000.000 ₫ "}
                              <span className="text-outline text-body-sm">{"/ 3.000.000 ₫"}</span>
                            </div>
                            <span className="text-error font-label-sm text-label-sm">{"Hết 100% ngân sách"}</span>
                          </td>
                          <td className="py-space-md px-space-md text-outline font-body-sm">{"15/08 - 15/09/24"}</td>
                          <td className="py-space-md px-space-md text-right">
                            <button className="px-space-sm py-1 rounded bg-surface-container-high text-outline hover:text-on-surface text-label-sm font-label-sm" type="button">{" Lịch sử "}</button>
                          </td>
                        </tr>
                        <tr className="hover:bg-surface-container-high/40 transition-colors">
                          <td className="py-space-md px-space-md">
                            <div className="flex items-center gap-space-sm">
                              <span className="font-label-lg text-label-lg font-bold text-secondary tracking-wide">{"MOCNEW"}</span>
                              {" "}
                              <span className="px-2 py-0.5 rounded-full text-label-sm font-label-sm bg-secondary-container/30 text-secondary">{"Bản nháp (Draft)"}</span>
                            </div>
                            <span className="font-body-sm text-body-sm text-outline">{"Khách hàng thưởng lãm mới"}</span>
                          </td>
                          <td className="py-space-md px-space-md text-secondary font-semibold">
                            {"10% "}
                            <span className="text-body-sm font-normal text-outline">{"(tối đa 150k)"}</span>
                          </td>
                          <td className="py-space-md px-space-md text-on-surface-variant">{"800.000 ₫"}</td>
                          <td className="py-space-md px-space-md">
                            <div className="text-on-surface font-medium">
                              {"0 ₫ "}
                              <span className="text-outline text-body-sm">{"/ 2.500.000 ₫"}</span>
                            </div>
                            <span className="text-outline font-label-sm text-label-sm">{"Chưa phát hành"}</span>
                          </td>
                          <td className="py-space-md px-space-md text-on-surface-variant font-body-sm">{"Dự kiến T11/24"}</td>
                          <td className="py-space-md px-space-md text-right">
                            <button className="px-space-sm py-1 rounded bg-primary text-on-primary text-label-sm font-label-sm font-medium hover:bg-primary-fixed" type="button">{" Kích hoạt "}</button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
                <div className="rounded-xl bg-surface-container p-space-lg shadow-sm">
                  <div className="flex items-center justify-between mb-space-md">
                    <div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Hiện Vật Mở Bán Trực Tiếp (Buy-now) Áp Dụng Mã"}</h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">{"Hiện vật đủ điều kiện khấu trừ phiếu ưu đãi người bán (loại trừ đấu giá)"}</p>
                    </div>
                    <span className="font-label-sm text-label-sm px- space-sm py-1 rounded bg-surface-container-high text-tertiary">{"3 hiện vật sẵn sàng"}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
                    <div className="rounded-lg bg-surface-container-low overflow-hidden group">
                      <div className="relative h-36 w-full overflow-hidden">
                        <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" data-alt="Exquisite handmade Vietnamese dark celadon ceramic vase by Atelier Moc, soft warm spotlight, moody studio photography, deep charcoal background with golden reflections" src="/assets/stitch/remote/4c8ac12774fa35db.webp" alt="Exquisite handmade Vietnamese dark celadon ceramic vase by Atelier Moc, soft warm spotlight, moody studio photography, deep charcoal background with golden reflections" loading="lazy"/>
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-label-sm font-label-sm bg-surface-container-lowest/80 text-primary backdrop-blur-md">{"Gốm Men Tro"}</span>
                      </div>
                      <div className="p-space-sm">
                        <div className="font-label-lg text-label-lg text-on-surface truncate">{"Bình Gốm Men Tro Ngũ Hành"}</div>
                        <div className="flex items-baseline justify-between mt-1">
                          <span className="font-body-sm text-body-sm text-outline">{"Niêm yết"}</span>
                          {" "}
                          <span className="font-label-md text-label-md text-primary font-semibold">{"1.850.000 ₫"}</span>
                        </div>
                        <div className="mt-2 text-label-sm font-label-sm text-tertiary">{"Áp dụng MOC100: còn 1.750.000 ₫"}</div>
                      </div>
                    </div>
                    <div className="rounded-lg bg-surface-container-low overflow-hidden group">
                      <div className="relative h-36 w-full overflow-hidden">
                        <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" data-alt="Artisanal Vietnamese carved wood tea tray with bronze accents, dark midnight tone, soft dramatic museum lighting, editorial still life product presentation" src="/assets/stitch/remote/f5d2769aa8f85c5c.webp" alt="Artisanal Vietnamese carved wood tea tray with bronze accents, dark midnight tone, soft dramatic museum lighting, editorial still life product presentation" loading="lazy"/>
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-label-sm font-label-sm bg-surface-container-lowest/80 text-secondary backdrop-blur-md">{"Khay Trà Mộc"}</span>
                      </div>
                      <div className="p-space-sm">
                        <div className="font-label-lg text-label-lg text-on-surface truncate">{"Khay Trà Gỗ Mun Chế Tác"}</div>
                        <div className="flex items-baseline justify-between mt-1">
                          <span className="font-body-sm text-body-sm text-outline">{"Niêm yết"}</span>
                          {" "}
                          <span className="font-label-md text-label-md text-primary font-semibold">{"1.200.000 ₫"}</span>
                        </div>
                        <div className="mt-2 text-label-sm font-label-sm text-tertiary">{"Áp dụng MOC100: còn 1.100.000 ₫"}</div>
                      </div>
                    </div>
                    <div className="rounded-lg bg-surface-container-low overflow-hidden group">
                      <div className="relative h-36 w-full overflow-hidden">
                        <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" data-alt="Handcrafted high-end Vietnamese stoneware tea set, matte obsidian finish with subtle golden glaze lines, placed on dark slate, ambient soft gold illumination" src="/assets/stitch/remote/cc3be502aab2a60a.webp" alt="Handcrafted high-end Vietnamese stoneware tea set, matte obsidian finish with subtle golden glaze lines, placed on dark slate, ambient soft gold illumination" loading="lazy"/>
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-label-sm font-label-sm bg-surface-container-lowest/80 text-primary-fixed backdrop-blur-md">{"Bộ Ấm Chén"}</span>
                      </div>
                      <div className="p-space-sm">
                        <div className="font-label-lg text-label-lg text-on-surface truncate">{"Bộ Trà Sa Thạch Hắc Tinh"}</div>
                        <div className="flex items-baseline justify-between mt-1">
                          <span className="font-body-sm text-body-sm text-outline">{"Niêm yết"}</span>
                          {" "}
                          <span className="font-label-md text-label-md text-primary font-semibold">{"2.400.000 ₫"}</span>
                        </div>
                        <div className="mt-2 text-label-sm font-label-sm text-tertiary">{"Áp dụng MOC100: còn 2.300.000 ₫"}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="xl:col-span-4 space-y-space-lg">
                <div className="rounded-xl bg-surface-container p-space-lg shadow-xl sticky top-24">
                  <div className="flex items-center gap-space-sm pb-space-md">
                    <div className="w-8 h-8 rounded-lg bg-primary-container/20 flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[20px]">{"add_task"}</span>
                    </div>
                    <div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Thiết Lập Mã Mới"}</h3>
                      <span className="font-label-sm text-label-sm text-outline">{"Khoản tài trợ tự nguyện của người bán"}</span>
                    </div>
                  </div>
                  <form className="space-y-space-md" id="form-create-coupon">
                    <div>
                      <label className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1" htmlFor="coupon-code">{" Mã ưu đãi (Ký tự viết hoa) * "}</label>
                      <div className="relative">
                        <input className="w-full bg-surface-container-high rounded-lg px-space-md py-2.5 text-on-surface font-label-lg text-label-lg uppercase tracking-wider placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary" id="coupon-code" maxLength={12} placeholder="VD: MOCWINTER" required type="text"/>
                        {" "}
                        <span className="absolute right-3 top-2.5 text-outline text-[18px] material-symbols-outlined">{"pin"}</span>
                      </div>
                      <p className="font-body-sm text-body-sm text-outline mt-1">{"Hệ thống tự động chuyển đổi thành ký tự in hoa."}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-space-sm">
                      <div>
                        <label className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1" htmlFor="discount-type">{" Loại chiết khấu * "}</label>
                        <select className="w-full bg-surface-container-high rounded-lg px-space-sm py-2.5 text-on-surface font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary" id="discount-type">
                          <option value="fixed">{"Số tiền cố định (₫)"}</option>
                          <option value="percent">{"Phần trăm (%)"}</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1" htmlFor="discount-val">{" Mức giảm * "}</label>
                        {" "}
                        <input className="w-full bg-surface-container-high rounded-lg px-space-md py-2.5 text-on-surface font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary" id="discount-val" min="1000" placeholder="100.000" required step="1000" type="number"/>
                      </div>
                    </div>
                    <div>
                      <label className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1" htmlFor="min-order">{" Giá trị đơn hàng tối thiểu (₫) * "}</label>
                      {" "}
                      <input className="w-full bg-surface-container-high rounded-lg px-space-md py-2.5 text-on-surface font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary" id="min-order" min="0" placeholder="1.000.000" required step="50000" type="number"/>
                    </div>
                    <div>
                      <label className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1" htmlFor="total-budget">{" Tổng ngân sách cam kết (₫) * "}</label>
                      {" "}
                      <input className="w-full bg-surface-container-high rounded-lg px-space-md py-2.5 text-on-surface font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary" id="total-budget" min="500000" placeholder="5.000.000" required step="100000" type="number"/>
                      {" "}
                      <span className="font-body-sm text-body-sm text-outline mt-1 block">{"Tự động kết thúc khi tổng chiết khấu đạt hạn mức."}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-space-sm">
                      <div>
                        <label className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1" htmlFor="start-date">{" Bắt đầu * "}</label>
                        {" "}
                        <input className="w-full bg-surface-container-high rounded-lg px-space-sm py-2 text-on-surface font-body-sm text-body-sm focus:outline-none focus:ring-1 focus:ring-primary" id="start-date" required type="date"/>
                      </div>
                      <div>
                        <label className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1" htmlFor="end-date">{" Kết thúc * "}</label>
                        {" "}
                        <input className="w-full bg-surface-container-high rounded-lg px-space-sm py-2 text-on-surface font-body-sm text-body-sm focus:outline-none focus:ring-1 focus:ring-primary" id="end-date" required type="date"/>
                      </div>
                    </div>
                    <div className="pt-space-xs">
                      <label className="flex items-start gap-space-sm cursor-pointer select-none group">
                        <input className="mt-1 w-4 h-4 rounded bg-surface-container-high accent-primary text-primary focus:ring-0 cursor-pointer" id="chk-commitment" required type="checkbox"/>
                        {" "}
                        <span className="font-body-sm text-body-sm text-on-surface-variant group-hover:text-on-surface transition-colors leading-relaxed">
                          {" Tôi hiểu rằng mã này do người bán tự tài trợ và "}
                          <strong className="text-error font-medium">{"không áp dụng cho bất kỳ hiện vật nào trong phiên đấu giá"}</strong>
                          {". "}
                        </span>
                      </label>
                    </div>
                    <div className="pt-space-sm space-y-space-xs">
                      <button className="w-full py-3 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg uppercase tracking-wider hover:bg-primary-fixed transition-all shadow-md active:scale-[0.99] flex items-center justify-center gap-space-xs" type="submit">
                        <span className="material-symbols-outlined text-[18px]">{"verified"}</span>
                        {" "}
                        <span>{"Xác nhận phát hành mã"}</span>
                      </button>
                      {" "}
                      <button className="w-full py-2 rounded-lg bg-surface-container-high text-on-surface-variant font-label-md text-label-md hover:text-on-surface transition-colors text-center" type="reset">{" Đặt lại biểu mẫu "}</button>
                    </div>
                  </form>
                </div>
                <div className="rounded-xl bg-surface-container-low p-space-md flex items-center justify-between shadow-sm">
                  <div className="flex items-center gap-space-md">
                    <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-tertiary">
                      <span className="material-symbols-outlined text-[20px]">{"account_balance_wallet"}</span>
                    </div>
                    <div>
                      <div className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Ngân sách còn lại tháng 10"}</div>
                      <div className="font-headline-sm text-headline-sm text-on-surface">{"3.800.000 ₫"}</div>
                    </div>
                  </div>
                  <span className="font-label-sm text-label-sm px-2 py-1 rounded bg-tertiary/10 text-tertiary font-medium">{"Khả dụng"}</span>
                </div>
              </div>
            </div>
            <div className="mt-space-xl rounded-xl bg-surface-container p-space-xl shadow-lg" id="analytics-section">
              <div className="flex flex-col md:flex-row md:items-center justify-between pb-space-lg gap-space-md">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[22px]">{"trending_up"}</span>
                    <h2 className="font-headline-md text-headline-md text-on-surface">{"Báo Cáo Hiệu Quả Doanh Thu Sau Khuyến Mãi"}</h2>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant mt-0.5">{" Tỷ trọng gia tăng giỏ hàng (Basket Size Uplift) và ROI trực tiếp từ ngân sách tài trợ của Atelier Mộc "}</p>
                </div>
                <div className="flex items-center gap-space-sm text-body-sm font-body-sm text-on-surface-variant">
                  <span>{"Kỳ đánh giá:"}</span>
                  {" "}
                  <span className="px-space-md py-1 rounded bg-surface-container-high text-primary font-medium">{"01/10/2024 - 15/10/2024"}</span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md mb-space-lg">
                <div className="p-space-md rounded-lg bg-surface-container-low">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Doanh số thúc đẩy"}</span>
                  <div className="font-headline-md text-headline-md text-on-surface mt-1">{"21.800.000 ₫"}</div>
                  <span className="font-body-sm text-body-sm text-tertiary flex items-center gap-1 mt-1">
                    <span className="material-symbols-outlined text-[14px]">{"arrow_upward"}</span>
                    {" +32.4% so với trước áp mã "}
                  </span>
                </div>
                <div className="p-space-md rounded-lg bg-surface-container-low">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Chi phí chiết khấu"}</span>
                  <div className="font-headline-md text-headline-md text-primary mt-1">{"1.200.000 ₫"}</div>
                  <span className="font-body-sm text-body-sm text-outline mt-1">{"Tỷ lệ 5.5% trên tổng doanh thu"}</span>
                </div>
                <div className="p-space-md rounded-lg bg-surface-container-low">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Giá trị giỏ trung bình (AOV)"}</span>
                  <div className="font-headline-md text-headline-md text-secondary mt-1">{"1.816.000 ₫"}</div>
                  <span className="font-body-sm text-body-sm text-tertiary flex items-center gap-1 mt-1">
                    <span className="material-symbols-outlined text-[14px]">{"arrow_upward"}</span>
                    {" Vượt ngưỡng 1.000.000 ₫ "}
                  </span>
                </div>
                <div className="p-space-md rounded-lg bg-surface-container-low">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Hệ số hoàn vốn (ROI)"}</span>
                  <div className="font-headline-md text-headline-md text-tertiary mt-1">{"18.17x"}</div>
                  <span className="font-body-sm text-body-sm text-outline mt-1">{"1 ₫ ngân sách tạo 18.17 ₫ doanh thu"}</span>
                </div>
              </div>
              <div className="rounded-lg bg-surface-container-low p-space-lg">
                <div className="flex items-center justify-between mb-space-md">
                  <div className="font-label-lg text-label-lg text-on-surface font-semibold">{"Tương Quan: Chiết Khấu Tự Tài Trợ vs. Doanh Thu Phát Sinh (12 Lượt Đơn MOC100)"}</div>
                  <div className="flex items-center gap-space-lg text-label-sm font-label-sm">
                    <span className="flex items-center gap-1 text-on-surface-variant">
                      <span className="w-3 h-3 rounded bg-surface-variant"></span>
                      {" Doanh thu thuần"}
                    </span>
                    {" "}
                    <span className="flex items-center gap-1 text-primary">
                      <span className="w-3 h-3 rounded bg-primary"></span>
                      {" Ngân sách tài trợ (100k/đơn)"}
                    </span>
                  </div>
                </div>
                <div className="w-full h-44 flex items-end gap-3 pt-6 px-2">
                  <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <div className="w-full max-w-[48px] bg-surface-variant rounded-t hover:bg-secondary-container transition-colors relative group h-[45%]">
                      <span className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:block bg-surface-container-highest px-1.5 py-0.5 rounded text-[10px] text-on-surface">{"1.2M"}</span>
                      <div className="w-full bg-primary rounded-t h-[20%] absolute bottom-0"></div>
                    </div>
                    <span className="font-label-sm text-label-sm text-outline">{"Đơn 1-3"}</span>
                  </div>
                  <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <div className="w-full max-w-[48px] bg-surface-variant rounded-t hover:bg-secondary-container transition-colors relative group h-[65%]">
                      <span className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:block bg-surface-container-highest px-1.5 py-0.5 rounded text-[10px] text-on-surface">{"1.8M"}</span>
                      <div className="w-full bg-primary rounded-t h-[16%] absolute bottom-0"></div>
                    </div>
                    <span className="font-label-sm text-label-sm text-outline">{"Đơn 4-6"}</span>
                  </div>
                  <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <div className="w-full max-w-[48px] bg-surface-variant rounded-t hover:bg-secondary-container transition-colors relative group h-[85%]">
                      <span className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:block bg-surface-container-highest px-1.5 py-0.5 rounded text-[10px] text-on-surface">{"2.4M"}</span>
                      <div className="w-full bg-primary rounded-t h-[12%] absolute bottom-0"></div>
                    </div>
                    <span className="font-label-sm text-label-sm text-outline">{"Đơn 7-9"}</span>
                  </div>
                  <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <div className="w-full max-w-[48px] bg-surface-variant rounded-t hover:bg-secondary-container transition-colors relative group h-[95%]">
                      <span className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:block bg-surface-container-highest px-1.5 py-0.5 rounded text-[10px] text-on-surface">{"2.8M"}</span>
                      <div className="w-full bg-primary rounded-t h-[11%] absolute bottom-0"></div>
                    </div>
                    <span className="font-label-sm text-label-sm text-outline">{"Đơn 10-12"}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="fixed bottom-8 right-8 z-50 transform translate-y-20 opacity-0 transition-all duration-300 pointer-events-none rounded-lg bg-surface-container-high px-space-lg py-space-md shadow-2xl flex items-center gap-space-sm" id="toast-msg">
              <span className="material-symbols-outlined text-primary text-[20px]" id="toast-icon">{"check_circle"}</span>
              {" "}
              <span className="font-body-md text-body-md text-on-surface" id="toast-text">{"Cập nhật thành công"}</span>
            </div>
          </div>
        </main>
        <footer className="w-full bg-surface-container-lowest py-space-lg px-gutter shrink-0 shadow-[0_-1px_8px_rgba(0,0,0,0.2)]">
          <div className="w-full flex flex-col md:flex-row items-center justify-between gap-space-md text-on-surface-variant">
            <div className="flex items-center gap-space-md flex-wrap">
              <span className="font-label-sm text-label-sm px-space-sm py-0.5 rounded bg-surface-container text-secondary uppercase tracking-wider">{"Chứng từ demo SRS v2.0"}</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">{"Không phải ví điện tử trả trước"}</span>
              <span className="w-1 h-1 rounded-full bg-surface-variant"></span>
              <span className="font-body-sm text-body-sm text-tertiary">{"Non-custodial Escrow Protocol"}</span>
            </div>
            <div className="font-label-sm text-label-sm text-outline">{"© 2025 NEXUS Midnight Auction. All Rights Reserved."}</div>
          </div>
        </footer>
      </div>
    </div>);
}
