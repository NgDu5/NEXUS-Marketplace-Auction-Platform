/* GENERATED from designs/stitch/source/fin_002_tr_nh_gi_l_p_chi_tr_payout_simulator/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 95771240be333a82 */
/* eslint-disable */
export const meta = {"id":"fin_002_tr_nh_gi_l_p_chi_tr_payout_simulator","label":"Trình Giả Lập Chi Trả & Đối Soát Payout","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-background font-body-md text-body-md text-on-surface antialiased" data-screen="fin_002_tr_nh_gi_l_p_chi_tr_payout_simulator">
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
          <div className="flex flex-col w-full pb-16 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-2">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary">{"Tài chính & Quyết toán"}</span>
                  {" "}
                  <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
                  {" "}
                  <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary">{"FIN-002 Sandbox Audit"}</span>
                </div>
                <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">{"Trình Giả Lập Chi Trả & Đối Soát Payout"}</h1>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl mt-1">{" Mô phỏng quy trình kiểm toán dòng tiền giải ngân định kỳ từ tài khoản ký quỹ trung gian sang tài khoản thụ hưởng của Người Bán (Vietcombank Tân Định). "}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-surface-container-high px-4 py-2.5 rounded-xl flex items-center gap-3 shadow-sm">
                  <div className="w-9 h-9 rounded-lg bg-surface-container-highest flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-primary text-[20px]">{"account_balance"}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">{"Tài khoản thụ hưởng đích"}</span>
                    {" "}
                    <span className="font-label-lg text-label-lg text-on-surface font-semibold tracking-wide">{"VCB •••• 8829 (Tân Định)"}</span>
                  </div>
                </div>
                <div className="bg-surface-container-high px-3 py-2.5 rounded-xl flex items-center gap-2 shadow-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-tertiary animate-pulse"></span>
                  {" "}
                  <span className="font-label-md text-label-md text-tertiary font-medium">{"SRS v2.0 Khóa Bất Biến"}</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-surface-container rounded-xl p-5 shadow-sm relative overflow-hidden group hover:bg-surface-container-high transition-all">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">{"Tổng ký quỹ tích lũy"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-outline text-[20px]">{"lock_clock"}</span>
                </div>
                <div className="font-headline-md text-headline-md text-on-surface tracking-tight font-semibold">{"3.495.000 ₫"}</div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="font-label-sm text-label-sm text-secondary">{"2 giao dịch phát sinh tuần này"}</span>
                </div>
                <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-secondary/5 rounded-full pointer-events-none"></div>
              </div>
              <div className="bg-surface-container rounded-xl p-5 shadow-sm relative overflow-hidden group hover:bg-surface-container-high transition-all">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-label-md text-label-md text-tertiary uppercase tracking-wider">{"Khả dụng giải ngân (Eligible)"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-tertiary text-[20px]">{"verified"}</span>
                </div>
                <div className="font-headline-md text-headline-md text-primary tracking-tight font-semibold" id="val-eligible-amount">{"2.450.000 ₫"}</div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                  {" "}
                  <span className="font-label-sm text-label-sm text-on-surface-variant">{"Đã vượt qua ma trận kiểm tra"}</span>
                </div>
                <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-primary/5 rounded-full pointer-events-none"></div>
              </div>
              <div className="bg-surface-container rounded-xl p-5 shadow-sm relative overflow-hidden group hover:bg-surface-container-high transition-all">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-label-md text-label-md text-secondary uppercase tracking-wider">{"Tạm giữ bảo lưu 7 ngày"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-secondary text-[20px]">{"hourglass_top"}</span>
                </div>
                <div className="font-headline-md text-headline-md text-secondary tracking-tight font-semibold" id="val-held-amount">{"1.045.000 ₫"}</div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="material-symbols-outlined text-[14px] text-error">{"timer"}</span>
                  {" "}
                  <span className="font-label-sm text-label-sm text-on-surface-variant">{"Đơn ORD-001 (Còn 6 ngày 21h)"}</span>
                </div>
                <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-secondary/5 rounded-full pointer-events-none"></div>
              </div>
              <div className="bg-surface-container rounded-xl p-5 shadow-sm relative overflow-hidden group hover:bg-surface-container-high transition-all">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">{"Khoản phải thu hồi (SRS)"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-outline text-[20px]">{"sync_problem"}</span>
                </div>
                <div className="font-headline-md text-headline-md text-on-surface tracking-tight font-semibold">{"0 ₫"}</div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="material-symbols-outlined text-[14px] text-tertiary">{"check_circle"}</span>
                  {" "}
                  <span className="font-label-sm text-label-sm text-on-surface-variant">{"Không có nợ hồi tố kỳ trước"}</span>
                </div>
                <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-outline/5 rounded-full pointer-events-none"></div>
              </div>
            </div>
            <div className="bg-surface-container rounded-xl p-6 shadow-md relative">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-highest flex items-center justify-center">
                    <span className="material-symbols-outlined text-primary text-[22px]">{"security"}</span>
                  </div>
                  <div>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface">{"1. Bảng Kiểm Tra Điều Kiện Chặn Giải Ngân (Payout Guard Matrix)"}</h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{"Hệ thống bảo vệ đa tầng tự động đánh giá từng giao dịch trước khi cấp quyền chi trả."}</p>
                  </div>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-container-highest text-secondary text-label-sm font-label-sm tracking-wider uppercase">
                  <span className="material-symbols-outlined text-[16px]">{"rule"}</span>
                  {" Đánh giá tự động: CÓ ĐIỀU KIỆN CHẶN "}
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
                <div className="bg-surface-container-high rounded-xl p-4 flex flex-col justify-between relative overflow-hidden transition-all duration-300" id="guard-card-1">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="font-label-sm text-label-sm text-secondary font-semibold uppercase">{"Điều Kiện 01"}</span>
                    {" "}
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-error/15 text-error flex items-center gap-1" id="guard-badge-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-error"></span>
                      {" CHẶN PAYOUT "}
                    </span>
                  </div>
                  <div>
                    <div className="font-label-lg text-label-lg text-on-surface font-semibold mb-1">{"Bảo vệ Người mua 7 Ngày"}</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mb-3 leading-relaxed" id="guard-desc-1">
                      {" Đơn "}
                      <span className="text-primary font-medium">{"ORD-001"}</span>
                      {" còn "}
                      <strong className="text-error">{"6 ngày 21 giờ"}</strong>
                      {" trong thời hạn khiếu nại chất lượng hiện vật. "}
                    </p>
                  </div>
                  <div className="pt-3 bg-surface-container-highest/40 -mx-4 -mb-4 px-4 py-2.5 flex items-center justify-between text-label-sm font-label-sm">
                    <span className="text-on-surface-variant">{"Khoản bảo lưu:"}</span>
                    {" "}
                    <span className="text-error font-semibold" id="guard-amt-1">{"1.045.000 ₫"}</span>
                  </div>
                </div>
                <div className="bg-surface-container-high rounded-xl p-4 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="font-label-sm text-label-sm text-secondary font-semibold uppercase">{"Điều Kiện 02"}</span>
                    {" "}
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-tertiary/15 text-tertiary flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                      {" HỢP LỆ "}
                    </span>
                  </div>
                  <div>
                    <div className="font-label-lg text-label-lg text-on-surface font-semibold mb-1">{"Tranh Chấp Mở (Disputes)"}</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mb-3 leading-relaxed">{" 0 phiên trọng tài đang diễn ra. Hồ sơ gian hàng Atelier Mộc đạt mức tín nhiệm 82.00 điểm. "}</p>
                  </div>
                  <div className="pt-3 bg-surface-container-highest/40 -mx-4 -mb-4 px-4 py-2.5 flex items-center justify-between text-label-sm font-label-sm">
                    <span className="text-on-surface-variant">{"Vụ việc đang mở:"}</span>
                    {" "}
                    <span className="text-tertiary font-semibold">{"0 Tranh chấp"}</span>
                  </div>
                </div>
                <div className="bg-surface-container-high rounded-xl p-4 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="font-label-sm text-label-sm text-secondary font-semibold uppercase">{"Điều Kiện 03"}</span>
                    {" "}
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-tertiary/15 text-tertiary flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                      {" HỢP LỆ "}
                    </span>
                  </div>
                  <div>
                    <div className="font-label-lg text-label-lg text-on-surface font-semibold mb-1">{"Hoàn Tiền Đang Xử Lý"}</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mb-3 leading-relaxed">{" Không có lệnh hoàn tiền RMA hoặc yêu cầu bồi thường bảo hiểm vận chuyển tồn đọng. "}</p>
                  </div>
                  <div className="pt-3 bg-surface-container-highest/40 -mx-4 -mb-4 px-4 py-2.5 flex items-center justify-between text-label-sm font-label-sm">
                    <span className="text-on-surface-variant">{"Yêu cầu hoàn trả:"}</span>
                    {" "}
                    <span className="text-tertiary font-semibold">{"0 Yêu cầu"}</span>
                  </div>
                </div>
                <div className="bg-surface-container-high rounded-xl p-4 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="font-label-sm text-label-sm text-secondary font-semibold uppercase">{"Điều Kiện 04"}</span>
                    {" "}
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-tertiary/15 text-tertiary flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                      {" AN TOÀN "}
                    </span>
                  </div>
                  <div>
                    <div className="font-label-lg text-label-lg text-on-surface font-semibold mb-1">{"Cảnh Báo Gian Lận & Rủi Ro"}</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mb-3 leading-relaxed">{" Chỉ số tuân thủ giao dịch danh mục Đồ cổ & Gốm sứ đạt chuẩn. Không có dấu hiệu rửa tiền (AML pass). "}</p>
                  </div>
                  <div className="pt-3 bg-surface-container-highest/40 -mx-4 -mb-4 px-4 py-2.5 flex items-center justify-between text-label-sm font-label-sm">
                    <span className="text-on-surface-variant">{"Mức độ rủi ro:"}</span>
                    {" "}
                    <span className="text-tertiary font-semibold">{"LOW (Thấp)"}</span>
                  </div>
                </div>
                <div className="bg-surface-container-high rounded-xl p-4 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="font-label-sm text-label-sm text-secondary font-semibold uppercase">{"Điều Kiện 05"}</span>
                    {" "}
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-tertiary/15 text-tertiary flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                      {" SUCCEEDED "}
                    </span>
                  </div>
                  <div>
                    <div className="font-label-lg text-label-lg text-on-surface font-semibold mb-1">{"Đối Soát Cổng VNPAY"}</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mb-3 leading-relaxed">{" Dòng tiền người mua chuyển vào tài khoản trung gian đã hạch toán thành công vào sổ phụ. "}</p>
                  </div>
                  <div className="pt-3 bg-surface-container-highest/40 -mx-4 -mb-4 px-4 py-2.5 flex items-center justify-between text-label-sm font-label-sm">
                    <span className="text-on-surface-variant">{"Mã đối soát IPN:"}</span>
                    {" "}
                    <span className="text-primary font-mono text-[11px] font-semibold">{"VPY-884920"}</span>
                  </div>
                </div>
              </div>
              <div className="mt-4 p-4 rounded-lg bg-surface-container-lowest flex flex-col sm:flex-row sm:items-center justify-between gap-3" id="conclusion-box">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary text-[22px] shrink-0">{"fact_check"}</span>
                  <div className="text-body-sm font-body-sm text-on-surface leading-normal">
                    <strong>{"Kết luận bộ lọc bảo vệ:"}</strong>
                    {" Lô chi trả kỳ này chỉ phê duyệt đơn đã hết hạn 7 ngày bảo vệ ("}
                    <span className="text-primary font-semibold">{"ELIGIBLE: 2.450.000 ₫"}</span>
                    {"). Khoản "}
                    <span className="text-secondary font-semibold" id="txt-held-ref">{"1.045.000 ₫"}</span>
                    {" của đơn "}
                    <code className="text-primary">{"ORD-001"}</code>
                    {" tiếp tục giữ tại "}
                    <strong className="text-secondary">{"Escrow Hold"}</strong>
                    {". "}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-label-sm text-label-sm text-secondary uppercase tracking-widest px-2.5 py-1 rounded bg-surface-container font-mono">{"SPLIT-PAYOUT-ACTIVE"}</span>
                </div>
              </div>
            </div>
            <div className="bg-surface-container rounded-xl p-6 shadow-md">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-highest flex items-center justify-center">
                    <span className="material-symbols-outlined text-secondary text-[22px]">{"alt_route"}</span>
                  </div>
                  <div>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface">{"2. Vòng Đời Trạng Thái Chi Trả (Payout Lifecycle Pipeline)"}</h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{"Luồng chuyển dịch trạng thái theo tiêu chuẩn kỹ thuật thanh toán NEXUS SRS v2.0."}</p>
                  </div>
                </div>
                <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider hidden sm:inline-block">{"Deterministic State Machine"}</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3" id="pipeline-nodes">
                <div className="bg-surface-container-high rounded-xl p-3.5 flex flex-col items-center text-center relative overflow-hidden transition-all duration-300" id="step-node-blocked">
                  <div className="w-8 h-8 rounded-full bg-error/20 text-error flex items-center justify-center mb-2">
                    <span className="material-symbols-outlined text-[18px]">{"block"}</span>
                  </div>
                  <span className="font-label-md text-label-md text-error font-semibold">{"BLOCKED"}</span>
                  {" "}
                  <span className="font-body-sm text-[11px] text-on-surface-variant mt-0.5 leading-tight">{"Chặn giải ngân do vi phạm guard"}</span>
                </div>
                <div className="bg-surface-container-high rounded-xl p-3.5 flex flex-col items-center text-center relative overflow-hidden transition-all duration-300" id="step-node-held">
                  <div className="w-8 h-8 rounded-full bg-secondary-container text-secondary flex items-center justify-center mb-2">
                    <span className="material-symbols-outlined text-[18px]">{"lock"}</span>
                  </div>
                  <span className="font-label-md text-label-md text-secondary font-semibold">{"HELD"}</span>
                  {" "}
                  <span className="font-body-sm text-[11px] text-on-surface-variant mt-0.5 leading-tight">{"Bảo lưu 7 ngày ký quỹ người mua"}</span>
                </div>
                <div className="bg-surface-container-high rounded-xl p-3.5 flex flex-col items-center text-center relative overflow-hidden transition-all duration-300 shadow-sm" id="step-node-eligible">
                  <div className="w-8 h-8 rounded-full bg-tertiary-container/30 text-tertiary flex items-center justify-center mb-2">
                    <span className="material-symbols-outlined text-[18px]">{"verified"}</span>
                  </div>
                  <span className="font-label-md text-label-md text-tertiary font-semibold">{"ELIGIBLE"}</span>
                  {" "}
                  <span className="font-body-sm text-[11px] text-on-surface-variant mt-0.5 leading-tight">{"Hết hạn khiếu nại, đủ điều kiện"}</span>
                </div>
                <div className="bg-surface-container-high rounded-xl p-3.5 flex flex-col items-center text-center relative overflow-hidden transition-all duration-300" id="step-node-processing">
                  <div className="w-8 h-8 rounded-full bg-surface-container text-outline flex items-center justify-center mb-2" id="icon-container-processing">
                    <span className="material-symbols-outlined text-[18px]" id="icon-proc">{"sync"}</span>
                  </div>
                  <span className="font-label-md text-label-md text-on-surface font-semibold" id="txt-proc">{"PROCESSING"}</span>
                  {" "}
                  <span className="font-body-sm text-[11px] text-on-surface-variant mt-0.5 leading-tight">{"Gửi lệnh API Napas247 tới VCB"}</span>
                </div>
                <div className="bg-surface-container-high rounded-xl p-3.5 flex flex-col items-center text-center relative overflow-hidden transition-all duration-300" id="step-node-paid">
                  <div className="w-8 h-8 rounded-full bg-surface-container text-outline flex items-center justify-center mb-2" id="icon-container-paid">
                    <span className="material-symbols-outlined text-[18px]" id="icon-paid">{"payments"}</span>
                  </div>
                  <span className="font-label-md text-label-md text-on-surface font-semibold" id="txt-paid">{"PAID"}</span>
                  {" "}
                  <span className="font-body-sm text-[11px] text-on-surface-variant mt-0.5 leading-tight">{"Hoàn tất (Trạng thái BẤT BIẾN)"}</span>
                </div>
                <div className="bg-surface-container-high rounded-xl p-3.5 flex flex-col items-center text-center opacity-60">
                  <div className="w-8 h-8 rounded-full bg-surface-container text-outline flex items-center justify-center mb-2">
                    <span className="material-symbols-outlined text-[18px]">{"error"}</span>
                  </div>
                  <span className="font-label-md text-label-md text-on-surface font-semibold">{"FAILED"}</span>
                  {" "}
                  <span className="font-body-sm text-[11px] text-on-surface-variant mt-0.5 leading-tight">{"Sai số tài khoản / Lỗi ngân hàng"}</span>
                </div>
                <div className="bg-surface-container-high rounded-xl p-3.5 flex flex-col items-center text-center opacity-60">
                  <div className="w-8 h-8 rounded-full bg-surface-container text-outline flex items-center justify-center mb-2">
                    <span className="material-symbols-outlined text-[18px]">{"help"}</span>
                  </div>
                  <span className="font-label-md text-label-md text-on-surface font-semibold">{"UNKNOWN"}</span>
                  {" "}
                  <span className="font-body-sm text-[11px] text-on-surface-variant mt-0.5 leading-tight">{"Timeout mạng, cần tra soát thủ công"}</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 bg-surface-container rounded-xl p-6 shadow-md flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-surface-container-highest flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary text-[22px]">{"gavel"}</span>
                    </div>
                    <div>
                      <h2 className="font-headline-sm text-headline-sm text-on-surface">{"3. Nguyên Tắc SRS v2.0 Bất Biến"}</h2>
                      <span className="font-label-sm text-label-sm text-secondary uppercase tracking-widest font-mono">{"Immutable Payout Protocol"}</span>
                    </div>
                  </div>
                  <div className="p-4 rounded-lg bg-surface-container-high space-y-3">
                    <div className="flex items-start gap-3">
                      <span className="material-symbols-outlined text-tertiary text-[20px] shrink-0 mt-0.5">{"verified_user"}</span>
                      <div>
                        <span className="font-label-md text-label-md text-tertiary font-semibold uppercase tracking-wider block">{"Tính Bất Biến Tuyệt Đối (PAID is Immutable)"}</span>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 leading-relaxed">
                          {" Khi trạng thái chi trả đã chạm mốc "}
                          <code className="text-on-surface font-semibold px-1 rounded bg-surface-container-lowest">{"PAID"}</code>
                          {" (Tiền đã ghi có vào Vietcombank của Atelier Mộc), hệ thống tài chính không bao giờ tự ý đảo ngược hoặc can thiệp trực tiếp vào tài khoản ngân hàng của Người Bán. "}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 rounded-lg bg-surface-container-high space-y-3">
                    <div className="flex items-start gap-3">
                      <span className="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">{"account_balance_wallet"}</span>
                      <div>
                        <span className="font-label-md text-label-md text-primary font-semibold uppercase tracking-wider block">{"Xử Lý Hoàn Tiền Hồi Tố (Recovery Receivable)"}</span>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 leading-relaxed">
                          {" Nếu phát sinh khiếu nại trọng tài được duyệt sau khi đã giải ngân: Hệ thống tự động ghi sổ một khoản "}
                          <strong className="text-on-surface">{"\"Phải thu hồi từ Người Bán\""}</strong>
                          {" vào chu kỳ Payout kế tiếp. "}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-surface-container-lowest flex items-center gap-3">
                    <span className="material-symbols-outlined text-secondary text-[20px] shrink-0">{"handshake"}</span>
                    <p className="font-body-sm text-body-sm text-secondary leading-tight">
                      <strong>{"Bảo vệ quỹ tập thể:"}</strong>
                      {" Tuyệt đối không dùng dòng tiền hay ký quỹ của người bán khác để bù đắp thâm hụt rủi ro. "}
                    </p>
                  </div>
                </div>
                <div className="bg-surface-container-lowest rounded-lg p-4 space-y-2">
                  <div className="flex items-center justify-between text-label-sm font-label-sm text-outline uppercase tracking-wider">
                    <span>{"Chu Kỳ T (Hiện tại)"}</span>
                    {" "}
                    <span>{"Chu Kỳ T+1 (Kế tiếp)"}</span>
                  </div>
                  <div className="flex items-center gap-2 py-1">
                    <div className="flex-1 bg-surface-container px-2.5 py-1.5 rounded text-center">
                      <span className="font-label-sm text-label-sm text-on-surface">{"Giải ngân: 2.450.000 ₫"}</span>
                    </div>
                    <span className="material-symbols-outlined text-secondary text-[16px]">{"arrow_forward"}</span>
                    <div className="flex-1 bg-surface-container px-2.5 py-1.5 rounded text-center">
                      <span className="font-label-sm text-label-sm text-on-surface-variant">{"Khấu trừ hồi tố (nếu có)"}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-7 bg-surface-container rounded-xl p-6 shadow-md space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-surface-container-highest flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary text-[22px]">{"terminal"}</span>
                    </div>
                    <div>
                      <h2 className="font-headline-sm text-headline-sm text-on-surface">{"4. Bảng Điều Khiển Giả Lập (Sandbox Actions)"}</h2>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">{"Kích hoạt các kịch bản kiểm thử luân chuyển dòng tiền và tạo chữ ký băm đối soát."}</p>
                    </div>
                  </div>
                  <button className="px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface-variant hover:text-on-surface transition-colors font-label-sm text-label-sm flex items-center gap-1" type="button">
                    <span className="material-symbols-outlined text-[16px]">{"restart_alt"}</span>
                    {" Đặt lại ban đầu "}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button className="p-3.5 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-left flex flex-col justify-between transition-all group shadow-sm" id="btn-release-escrow" type="button">
                    <div className="flex items-center justify-between w-full mb-2">
                      <span className="w-8 h-8 rounded-lg bg-secondary/10 text-secondary flex items-center justify-center">
                        <span className="material-symbols-outlined text-[18px]">{"lock_open"}</span>
                      </span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-secondary uppercase font-mono">{"Action 01"}</span>
                    </div>
                    <div>
                      <div className="font-label-lg text-label-lg text-on-surface font-semibold group-hover:text-primary transition-colors">{"Giải Phóng Sau 7 Ngày"}</div>
                      <p className="font-body-sm text-[11px] text-on-surface-variant mt-1 leading-tight">{"Mô phỏng đơn ORD-001 hết thời hạn bảo lưu của người mua."}</p>
                    </div>
                  </button>
                  <button className="p-3.5 rounded-xl bg-primary hover:bg-primary-fixed-dim text-on-primary text-left flex flex-col justify-between transition-all shadow-sm" id="btn-run-payout" type="button">
                    <div className="flex items-center justify-between w-full mb-2">
                      <span className="w-8 h-8 rounded-lg bg-on-primary/10 text-on-primary flex items-center justify-center">
                        <span className="material-symbols-outlined text-[18px]">{"send_money"}</span>
                      </span>
                      {" "}
                      <span className="font-label-sm text-label-sm uppercase font-mono text-on-primary/70">{"Action 02"}</span>
                    </div>
                    <div>
                      <div className="font-label-lg text-label-lg font-bold">{"Khởi Tạo Lệnh Payout"}</div>
                      <p className="font-body-sm text-[11px] text-on-primary/80 mt-1 leading-tight">{"Thực thi giải ngân số dư khả dụng về VCB Tân Định."}</p>
                    </div>
                  </button>
                  <button className="p-3.5 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-left flex flex-col justify-between transition-all group shadow-sm" id="btn-bank-recon" type="button">
                    <div className="flex items-center justify-between w-full mb-2">
                      <span className="w-8 h-8 rounded-lg bg-tertiary/10 text-tertiary flex items-center justify-center">
                        <span className="material-symbols-outlined text-[18px]">{"receipt_long"}</span>
                      </span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-tertiary uppercase font-mono">{"Action 03"}</span>
                    </div>
                    <div>
                      <div className="font-label-lg text-label-lg text-on-surface font-semibold group-hover:text-tertiary transition-colors">{"Đối Soát Với Ngân Hàng"}</div>
                      <p className="font-body-sm text-[11px] text-on-surface-variant mt-1 leading-tight">{"Khớp lệnh sổ phụ Vietcombank và sinh băm SHA-256."}</p>
                    </div>
                  </button>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-label-md text-label-md text-on-surface font-semibold uppercase tracking-wider">{"Chi Tiết Lô Đơn Hàng Kỳ Này"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-secondary font-mono">{"Batch ID: #PAY-202505-09A"}</span>
                  </div>
                  <div className="bg-surface-container-lowest rounded-xl overflow-hidden shadow-inner">
                    <div className="grid grid-cols-12 px-4 py-2.5 bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                      <div className="col-span-3">{"Mã đơn"}</div>
                      <div className="col-span-4">{"Hiện vật"}</div>
                      <div className="col-span-2 text-right">{"Giá trị ròng"}</div>
                      <div className="col-span-3 text-right">{"Trạng thái Payout"}</div>
                    </div>
                    <div className="grid grid-cols-12 px-4 py-3 items-center bg-surface-container-lowest hover:bg-surface-container/50 transition-colors" id="row-ord-001">
                      <div className="col-span-3 flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px] text-secondary">{"inventory_2"}</span>
                        {" "}
                        <span className="font-label-md text-label-md font-mono text-on-surface font-medium">{"ORD-001"}</span>
                      </div>
                      <div className="col-span-4 truncate text-body-sm font-body-sm text-on-surface-variant">{"Bình gốm Chu Đậu thế kỷ XV"}</div>
                      <div className="col-span-2 text-right font-label-md text-label-md font-mono text-on-surface">{"1.045.000 ₫"}</div>
                      <div className="col-span-3 text-right" id="badge-container-ord-001">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-secondary-container text-secondary">
                          <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                          {" HELD (6d 21h) "}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-12 px-4 py-3 items-center bg-surface-container-low hover:bg-surface-container/50 transition-colors" id="row-ord-004">
                      <div className="col-span-3 flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px] text-tertiary">{"inventory_2"}</span>
                        {" "}
                        <span className="font-label-md text-label-md font-mono text-on-surface font-medium">{"ORD-004"}</span>
                      </div>
                      <div className="col-span-4 truncate text-body-sm font-body-sm text-on-surface-variant">{"Hộp sơn mài cẩn xà cừ cổ"}</div>
                      <div className="col-span-2 text-right font-label-md text-label-md font-mono text-on-surface">{"1.450.000 ₫"}</div>
                      <div className="col-span-3 text-right" id="badge-container-ord-004">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-tertiary-container/20 text-tertiary">
                          <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                          {" ELIGIBLE "}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-12 px-4 py-3 items-center bg-surface-container-lowest hover:bg-surface-container/50 transition-colors" id="row-ord-007">
                      <div className="col-span-3 flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px] text-tertiary">{"inventory_2"}</span>
                        {" "}
                        <span className="font-label-md text-label-md font-mono text-on-surface font-medium">{"ORD-007"}</span>
                      </div>
                      <div className="col-span-4 truncate text-body-sm font-body-sm text-on-surface-variant">{"Ấm trà tử sa Nghi Hưng"}</div>
                      <div className="col-span-2 text-right font-label-md text-label-md font-mono text-on-surface">{"1.000.000 ₫"}</div>
                      <div className="col-span-3 text-right" id="badge-container-ord-007">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-tertiary-container/20 text-tertiary">
                          <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                          {" ELIGIBLE "}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-outline text-[16px]">{"data_object"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Nhật Ký Băm Đối Soát (SHA-256 Cryptographic Audit Ledger)"}</span>
                    </div>
                    <span className="font-label-sm text-[11px] text-secondary font-mono">{"Live Telemetry"}</span>
                  </div>
                  <div className="bg-surface-container-lowest p-3.5 rounded-xl font-mono text-body-sm text-[12px] space-y-2 max-h-48 overflow-y-auto" id="audit-log-stream">
                    <div className="text-on-surface-variant flex items-start gap-2">
                      <span className="text-outline shrink-0">{"[14:32:01.102]"}</span>
                      {" "}
                      <span>
                        <strong className="text-secondary">{"INIT_LEDGER:"}</strong>
                        {" Nạp phiên kiểm toán Atelier Mộc (TK 00710008829-VCB). Guard 1: Đang chặn ORD-001 (1.045.000 ₫)."}
                      </span>
                    </div>
                    <div className="text-on-surface-variant flex items-start gap-2">
                      <span className="text-outline shrink-0">{"[14:32:01.189]"}</span>
                      {" "}
                      <span className="truncate">
                        <strong className="text-primary">{"SNAPSHOT_HASH:"}</strong>
                        {" sha256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069"}
                      </span>
                    </div>
                    <div className="text-tertiary flex items-start gap-2">
                      <span className="text-outline shrink-0">{"[14:32:02.014]"}</span>
                      {" "}
                      <span>
                        <strong className="text-tertiary">{"GUARD_CHECK:"}</strong>
                        {" 4/5 Hợp Lệ. 1 Khóa Bảo Lưu 7 Ngày. Lô giải ngân tối đa: 2.450.000 ₫. Sẵn sàng khởi tạo lệnh."}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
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
