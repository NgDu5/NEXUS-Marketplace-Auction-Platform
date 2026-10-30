/* GENERATED from designs/stitch/source/afi_004_b_ng_k_quy_t_to_n_payout_simulator/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 8b9365ec282b1b92 */
/* eslint-disable */
export const meta = {"id":"afi_004_b_ng_k_quy_t_to_n_payout_simulator","label":"AFI-004 • Bảng Kê Quyết Toán Ngày & Trình Giả Lập Chi Trả","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-background font-body-md text-body-md text-on-surface antialiased" data-screen="afi_004_b_ng_k_quy_t_to_n_payout_simulator">
      <aside className="fixed left-0 top-0 h-full w-80 bg-surface-container-low z-50 flex flex-col shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="h-16 flex items-center px-6 gap-3 bg-surface-container-lowest">
          <div className="w-7 h-7 rounded bg-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-on-primary text-[18px]">{"token"}</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-headline-sm text-[13px] leading-tight font-bold tracking-wider text-primary truncate uppercase">{"NEXUS SALON"}</span>
            <span className="font-label-sm text-label-sm text-on-surface-variant tracking-widest uppercase">{"Core System AFI • OPS"}</span>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
          <section>
            <div className="px-2 mb-2 flex items-center justify-between">
              <span className="font-label-sm text-label-sm font-semibold tracking-wider text-outline uppercase">{"1. NGHIỆP VỤ & ĐỐI SOÁT TÀI CHÍNH AFI"}</span>
            </div>
            <nav className="space-y-1" data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg">
              <a className="flex items-center px-3 py-2 rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-high hover:text-on-surface transition-all group" data-path="afi-001-so-cai-but-toan-kep" href="#">
                <span className="material-symbols-outlined text-[18px] mr-2.5 text-outline group-hover:text-primary transition-colors">{"account_balance"}</span>
                {"AFI-001 Sổ Cái Bút Toán Kép"}
              </a>
              <a className="flex items-center px-3 py-2 rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-high hover:text-on-surface transition-all group" data-path="afi-002-doi-soat-cong-pg" href="#">
                <span className="material-symbols-outlined text-[18px] mr-2.5 text-outline group-hover:text-primary transition-colors">{"sync_alt"}</span>
                {"AFI-002 Đối Soát Cổng PG"}
              </a>
              <a className="flex items-center px-3 py-2 rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-high hover:text-on-surface transition-all group" data-path="afi-003-phe-duyet-hoan-tien" href="#">
                <span className="material-symbols-outlined text-[18px] mr-2.5 text-outline group-hover:text-primary transition-colors">{"assignment_return"}</span>
                {"AFI-003 Phê Duyệt Hoàn Tiền"}
              </a>
              <a className="flex items-center px-3 py-2 rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-high hover:text-on-surface transition-all group" data-path="afi-004-bang-ke-payout-simulator" href="#">
                <span className="material-symbols-outlined text-[18px] mr-2.5 text-outline group-hover:text-primary transition-colors">{"payments"}</span>
                {"AFI-004 Bảng Kê & Payout Simulator"}
              </a>
              <a className="flex items-center px-3 py-2 rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-high hover:text-on-surface transition-all group" data-path="afi-005-quy-du-phong-reserve" href="#">
                <span className="material-symbols-outlined text-[18px] mr-2.5 text-outline group-hover:text-primary transition-colors">{"shield"}</span>
                {"AFI-005 Quỹ Dự Phòng Reserve"}
              </a>
              <a className="flex items-center px-3 py-2 rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-high hover:text-on-surface transition-all group" data-path="rpt-001-bao-cao-gmv-dong-tien" href="#">
                <span className="material-symbols-outlined text-[18px] mr-2.5 text-outline group-hover:text-primary transition-colors">{"monitoring"}</span>
                {"RPT-001 Báo Cáo GMV & Dòng Tiền"}
              </a>
            </nav>
          </section>
          <section>
            <div className="px-2 mb-2 flex items-center justify-between">
              <span className="font-label-sm text-label-sm font-semibold tracking-wider text-outline uppercase">{"2. GIÁM SÁT KỸ THUẬT OPS"}</span>
            </div>
            <nav className="space-y-1" data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg">
              <a className="flex items-center px-3 py-2 rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-high hover:text-on-surface transition-all group" data-path="ops-001-ha-tang-outbox-pattern" href="#">
                <span className="material-symbols-outlined text-[18px] mr-2.5 text-outline group-hover:text-primary transition-colors">{"dns"}</span>
                {"OPS-001 Hạ Tầng & Outbox Pattern"}
              </a>
              <a className="flex items-center px-3 py-2 rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-high hover:text-on-surface transition-all group" data-path="ops-002-job-queue-dlq-replay" href="#">
                <span className="material-symbols-outlined text-[18px] mr-2.5 text-outline group-hover:text-primary transition-colors">{"queue"}</span>
                {"OPS-002 Job Queue & DLQ Replay"}
              </a>
              <a className="flex items-center px-3 py-2 rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-high hover:text-on-surface transition-all group" data-path="ops-003-kenh-thong-bao-retry" href="#">
                <span className="material-symbols-outlined text-[18px] mr-2.5 text-outline group-hover:text-primary transition-colors">{"forward_to_inbox"}</span>
                {"OPS-003 Kênh Thông Báo & Retry"}
              </a>
            </nav>
          </section>
          <section>
            <div className="px-2 mb-2 flex items-center justify-between">
              <span className="font-label-sm text-label-sm font-semibold tracking-wider text-outline uppercase">{"3. HỆ THỐNG QUẢN TRỊ ADMIN"}</span>
            </div>
            <nav className="space-y-1" data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg">
              <a className="flex items-center px-3 py-2 rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-high hover:text-on-surface transition-all group" data-path="adm-001-duyet-nguoi-ban" href="#">
                <span className="material-symbols-outlined text-[18px] mr-2.5 text-outline group-hover:text-primary transition-colors">{"verified_user"}</span>
                {"ADM-001 Duyệt Người Bán"}
              </a>
              <a className="flex items-center px-3 py-2 rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-high hover:text-on-surface transition-all group" data-path="adm-002-kiem-duyet-san-pham" href="#">
                <span className="material-symbols-outlined text-[18px] mr-2.5 text-outline group-hover:text-primary transition-colors">{"gavel"}</span>
                {"ADM-002 Kiểm Duyệt Sản Phẩm"}
              </a>
              <a className="flex items-center px-3 py-2 rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-high hover:text-on-surface transition-all group" data-path="adm-009-nhat-ky-kiem-toan-audit" href="#">
                <span className="material-symbols-outlined text-[18px] mr-2.5 text-outline group-hover:text-primary transition-colors">{"history_edu"}</span>
                {"ADM-009 Nhật Ký Kiểm Toán Audit"}
              </a>
            </nav>
          </section>
        </div>
        <div className="p-4 bg-surface-container-lowest flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-tertiary-container animate-pulse"></span>
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Node: VN-PROD-01"}</span>
          </div>
          <span className="font-label-sm text-label-sm text-primary tracking-widest font-mono">{"v4.18.2"}</span>
        </div>
      </aside>
      <div className="pl-80">
        <header className="fixed top-0 left-80 right-0 h-16 bg-surface/85 backdrop-blur-xl z-40 flex items-center justify-between px-8 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex items-center gap-2 shrink-0">
              <span className="material-symbols-outlined text-primary text-[20px]">{"account_balance_wallet"}</span>
              <span className="font-headline-sm text-[15px] font-semibold tracking-wide text-primary uppercase whitespace-nowrap">{"NEXUS MIDNIGHT SALON"}</span>
              <span className="text-outline-variant font-light mx-1">{"•"}</span>
              <span className="font-label-md text-label-md text-on-surface-variant tracking-wider uppercase whitespace-nowrap">{"CORE FINANCE & OPS"}</span>
            </div>
            <div className="hidden xl:flex items-center gap-2 ml-4">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container text-on-surface font-label-sm text-label-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                <span className="font-medium">{"DB: PostgreSQL 16.2"}</span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container text-on-surface font-label-sm text-label-sm">
                <span className="material-symbols-outlined text-[14px] text-primary">{"schedule"}</span>
                <span className="font-medium">{"SIM CLOCK: 23:42:18"}</span>
                <span className="text-outline font-normal">{"(GMT+7)"}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container text-primary font-label-sm text-label-sm">
              <span className="material-symbols-outlined text-[15px] text-tertiary">{"verified"}</span>
              <span className="font-semibold uppercase tracking-wider">{"AUDIT CERTIFIED"}</span>
            </div>
            <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors text-on-surface cursor-pointer">
              <span className="material-symbols-outlined text-[19px]">{"notifications"}</span>
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-error"></span>
            </div>
            <div className="h-6 w-px bg-surface-container-high"></div>
            <div className="flex items-center gap-3">
              <div className="flex flex-col text-right">
                <span className="font-label-md text-label-md font-semibold text-on-surface leading-tight">{"SuperAdmin"}</span>
                <span className="font-label-sm text-label-sm text-primary tracking-wide leading-tight">{"Head of Finance"}</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-on-primary text-[18px]">{"person"}</span>
              </div>
            </div>
          </div>
        </header>
        <main className="w-full pt-16 px-8 bg-surface">
          <div className="flex flex-col w-full pb-16 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pt-6 pb-2 border-b border-outline-variant/30">
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded bg-surface-container-high text-primary font-label-sm uppercase tracking-widest">{" AFI • MODULE 004 "}</span>
                {" "}
                <span className="text-outline">{"/"}</span>
                {" "}
                <span className="font-label-md text-on-surface-variant tracking-wider uppercase">{" Nghiệp Vụ Đối Soát & Chu Kình Dòng Tiền "}</span>
                {" "}
                <span className="text-outline">{"/"}</span>
                {" "}
                <span className="font-label-md text-primary font-medium tracking-wide">{" Bảng Kê Ngày & Payout Engine SRS v2.0 "}</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-container-low shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-tertiary"></span>
                  {" "}
                  <span className="font-label-sm text-on-surface-variant font-mono">{"AUTOMATION: RUNNING (CRON 23:59:00)"}</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-container-low shadow-sm">
                  <span className="material-symbols-outlined text-primary text-[16px]">{"lock"}</span>
                  {" "}
                  <span className="font-label-sm text-primary font-mono">{"LEDGER ID: #LDG-2024-10-24-VN"}</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-2 max-w-3xl">
                <p className="font-label-sm text-primary tracking-widest uppercase">{"Kế Toán Tài Chính & Giải Ngân Chu Kì"}</p>
                <h1 className="font-headline-xl text-primary leading-tight">{" AFI-004 • Bảng Kê Quyết Toán Ngày & Trình Giả Lập Chi Trả "}</h1>
                <p className="font-body-md text-on-surface-variant">{" Hạch toán phân rã doanh thu hàng hóa và cước phí logistics độc lập theo tiêu chuẩn kiểm toán SRS v2.0. Mô phỏng máy trạng thái (Payout State Machine) cho các tài khoản thụ hưởng nhà bán lẻ Midnight Auction. "}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button className="flex items-center gap-2 px-4 py-3 rounded-lg bg-surface-container-high text-on-surface hover:bg-surface-variant transition-colors shadow-sm font-label-lg" type="button">
                  <span className="material-symbols-outlined text-[18px]">{"file_download"}</span>
                  {" "}
                  <span>{"Xuất Sổ Bút Toán (.XLSX)"}</span>
                </button>
                {" "}
                <button className="flex items-center gap-2 px-5 py-3 rounded-lg bg-primary text-on-primary font-label-lg tracking-wider uppercase hover:bg-primary-fixed-dim transition-all shadow-md" id="btnApproveDailyBatch" type="button">
                  <span className="material-symbols-outlined text-[18px]">{"verified"}</span>
                  {" "}
                  <span>{"Admin Phê Duyệt Bảng Kê Ngày"}</span>
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="p-5 rounded-xl bg-surface-container-low shadow-md space-y-3 relative overflow-hidden">
                <div className="absolute right-0 top-0 translate-x-3 -translate-y-3 w-24 h-24 bg-primary/5 rounded-full blur-xl pointer-events-none"></div>
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-on-surface-variant uppercase tracking-wider">{"Tổng Doanh Thu Gộp (Gross)"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-primary text-[20px]">{"account_balance_wallet"}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-headline-lg text-primary tracking-tight font-serif">{"1.100.000"}</span>
                  {" "}
                  <span className="font-label-md text-on-surface-variant">{"₫"}</span>
                </div>
                <div className="flex items-center gap-1.5 text-tertiary font-label-sm">
                  <span className="material-symbols-outlined text-[14px]">{"trending_up"}</span>
                  {" "}
                  <span>{"Phiên giao dịch chốt: 2 đơn hàng"}</span>
                </div>
              </div>
              <div className="p-5 rounded-xl bg-surface-container-low shadow-md space-y-3 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-on-surface-variant uppercase tracking-wider">{"Phí Sàn Khấu Trừ (5%)"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-secondary text-[20px]">{"percent"}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-headline-lg text-secondary tracking-tight font-serif">{"-55.000"}</span>
                  {" "}
                  <span className="font-label-md text-on-surface-variant">{"₫"}</span>
                </div>
                <div className="flex items-center gap-1.5 text-on-surface-variant font-label-sm">
                  <span className="material-symbols-outlined text-[14px]">{"receipt_long"}</span>
                  {" "}
                  <span>{"Thuộc tài khoản nguồn REVENUE_PLATFORM"}</span>
                </div>
              </div>
              <div className="p-5 rounded-xl bg-surface-container-low shadow-md space-y-3 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-on-surface-variant uppercase tracking-wider">{"Tạm Giữ Bảo Hộ (Reserve / Held)"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-tertiary text-[20px]">{"lock_clock"}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-headline-lg text-tertiary tracking-tight font-serif">{"0"}</span>
                  {" "}
                  <span className="font-label-md text-on-surface-variant">{"₫"}</span>
                </div>
                <div className="flex items-center gap-1.5 text-tertiary font-label-sm">
                  <span className="material-symbols-outlined text-[14px]">{"check_circle"}</span>
                  {" "}
                  <span>{"Đã mãn hạn 7 ngày bảo hộ bảo chứng"}</span>
                </div>
              </div>
              <div className="p-5 rounded-xl bg-surface-container-low shadow-md space-y-3 relative overflow-hidden">
                <div className="absolute right-0 bottom-0 w-28 h-28 bg-primary-container/10 rounded-full blur-2xl pointer-events-none"></div>
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-on-surface-variant uppercase tracking-wider">{"Dự Chi Thực Nhận (Net Payout)"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-primary text-[20px]">{"payments"}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-headline-lg text-primary tracking-tight font-serif">{"1.090.000"}</span>
                  {" "}
                  <span className="font-label-md text-on-surface-variant">{"₫"}</span>
                </div>
                <div className="flex items-center gap-1 text-outline font-label-sm">
                  <span>{"Gồm: 1.045k hàng + 45k cước vận chuyển"}</span>
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-surface-container-low shadow-md overflow-hidden space-y-4 p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-label-sm text-primary uppercase tracking-widest font-mono">{"BẢNG KÊ QUYẾT TOÁN CHI TIẾT"}</span>
                    {" "}
                    <span className="px-2 py-0.5 rounded text-on-tertiary-container bg-tertiary-container font-label-sm">{"SRS v2.0 VERIFIED"}</span>
                  </div>
                  <h2 className="font-headline-sm text-on-surface">{"Quyết Toán Hàng Ngày: Atelier Mộc & Analog House"}</h2>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-label-sm text-on-surface-variant">
                    {"Kỳ kết chuyển: "}
                    <strong className="text-on-surface">{"24/10/2024 (23:59:59)"}</strong>
                  </span>
                  <div className="h-4 w-px bg-surface-container-highest"></div>
                  <span className="font-label-sm text-primary font-mono">{"BATCH #BAT-09214-VN"}</span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-surface-container text-on-surface-variant font-label-sm uppercase tracking-wider">
                      <th className="py-3 px-4">{"Nhà Bán Lẻ / Mã Lô"}</th>
                      <th className="py-3 px-4">{"Mã Đơn / Danh Mục"}</th>
                      <th className="py-3 px-4 text-right">{"Doanh Thu Gộp"}</th>
                      <th className="py-3 px-4 text-right">{"Hoàn Tiền"}</th>
                      <th className="py-3 px-4 text-right">{"Phí Sàn (5%)"}</th>
                      <th className="py-3 px-4 text-right">{"Thuần Hàng Hóa"}</th>
                      <th className="py-3 px-4 text-right">{"Quyết Toán Cước"}</th>
                      <th className="py-3 px-4 text-right">{"Thực Nhận Ròng"}</th>
                      <th className="py-3 px-4 text-center">{"Trạng Thái"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-0 text-on-surface font-body-sm">
                    <tr className="hover:bg-surface-container/60 transition-colors bg-surface-container-high/40">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-surface-variant flex items-center justify-center text-primary font-serif font-bold text-sm shrink-0">{" AM "}</div>
                          <div className="min-w-0">
                            <div className="font-label-lg text-primary font-serif">{"Atelier Mộc"}</div>
                            <div className="font-label-sm text-outline font-mono">{"Mã TK: SEL-00812-MOC"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 font-mono">
                        <span className="text-on-surface">{"#ORD-001"}</span>
                        <div className="text-on-surface-variant text-label-sm">{"CER-001 (Bình Gốm Hỏa Biến)"}</div>
                      </td>
                      <td className="py-4 px-4 text-right font-mono font-medium">{"1.100.000 ₫"}</td>
                      <td className="py-4 px-4 text-right font-mono text-outline">{"0 ₫"}</td>
                      <td className="py-4 px-4 text-right font-mono text-secondary">{"-55.000 ₫"}</td>
                      <td className="py-4 px-4 text-right font-mono text-primary font-medium">{"1.045.000 ₫"}</td>
                      <td className="py-4 px-4 text-right font-mono">
                        <div className="text-tertiary">{"+45.000 ₫"}</div>
                        <div className="text-label-sm text-outline">{"(15k khách + 30k trợ giá)"}</div>
                      </td>
                      <td className="py-4 px-4 text-right font-mono font-bold text-primary">{" 1.090.000 ₫ "}</td>
                      <td className="py-4 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-label-sm bg-tertiary/10 text-tertiary font-semibold uppercase">
                          <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                          {" ELIGIBLE "}
                        </span>
                      </td>
                    </tr>
                    <tr className="hover:bg-surface-container/60 transition-colors">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-surface-variant flex items-center justify-center text-secondary font-serif font-bold text-sm shrink-0">{" AH "}</div>
                          <div className="min-w-0">
                            <div className="font-label-lg text-on-surface font-serif">{"Analog House"}</div>
                            <div className="font-label-sm text-outline font-mono">{"Mã TK: SEL-00944-ANA"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 font-mono">
                        <span className="text-on-surface">{"#ORD-002"}</span>
                        <div className="text-on-surface-variant text-label-sm">{"OPT-042 (Ống kính Leica Summicron)"}</div>
                      </td>
                      <td className="py-4 px-4 text-right font-mono font-medium">{"28.500.000 ₫"}</td>
                      <td className="py-4 px-4 text-right font-mono text-outline">{"0 ₫"}</td>
                      <td className="py-4 px-4 text-right font-mono text-secondary">{"-1.425.000 ₫"}</td>
                      <td className="py-4 px-4 text-right font-mono text-primary font-medium">{"27.075.000 ₫"}</td>
                      <td className="py-4 px-4 text-right font-mono">
                        <div className="text-tertiary">{"+55.000 ₫"}</div>
                        <div className="text-label-sm text-outline">{"(25k khách + 30k trợ giá)"}</div>
                      </td>
                      <td className="py-4 px-4 text-right font-mono font-bold text-primary">{" 27.130.000 ₫ "}</td>
                      <td className="py-4 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-label-sm bg-secondary-container/30 text-secondary font-semibold uppercase">
                          <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                          {" HELD (D-2) "}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="p-4 rounded-lg bg-surface-container flex items-start gap-3.5">
                <span className="material-symbols-outlined text-primary text-[22px] shrink-0">{"policy"}</span>
                <div className="space-y-1">
                  <div className="font-label-md text-primary font-semibold tracking-wide uppercase">{" LƯU Ý KIỂM TOÁN TÀI CHÍNH & HẠCH TOÁN LOGISTICS (SRS v2.0 MANDATE) "}</div>
                  <p className="font-body-sm text-on-surface-variant leading-relaxed">
                    {" Khoản tiền cước vận chuyển "}
                    <strong className="text-on-surface">{"45.000 ₫"}</strong>
                    {" (bao gồm 15.000 ₫ do Người mua thanh toán và 30.000 ₫ từ chương trình Trợ giá Sàn Midnight) được hạch toán qua tài khoản quá cảnh trung gian "}
                    <code className="px-1.5 py-0.5 rounded bg-surface-container-high text-primary font-mono text-label-sm">{"LOGISTICS_PASS_THROUGH"}</code>
                    {" trước khi bù trừ chi phí bưu cục thực tế (GHN/GHTK). "}
                    <span className="text-error font-medium">{"Tuyệt đối không hiển thị 1.060.000 ₫ là lợi nhuận bán hàng cuối cùng của Người bán"}</span>
                    {" để ngăn chặn sai lệch nghĩa vụ thuế thu nhập cá nhân/doanh nghiệp. "}
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-surface-container-low shadow-md p-6 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                <div>
                  <span className="font-label-sm text-primary uppercase tracking-widest font-mono">{"QUY TRÌNH HẠCH TOÁN 6 BƯỚC"}</span>
                  <h2 className="font-headline-sm text-on-surface">{"Máy Trạng Thái Giải Ngân (Payout State Machine SRS v2.0)"}</h2>
                </div>
                <div className="font-label-sm text-on-surface-variant flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary"></span>
                  {" Quy tắc đóng băng nghiêm ngặt đối soát tự động "}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
                <div className="p-4 rounded-xl bg-surface-container flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-label-sm font-mono font-bold bg-error-container text-on-error-container">{"1. BLOCKED"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-error text-[18px]">{"gavel"}</span>
                  </div>
                  <div>
                    <div className="font-label-lg text-on-surface font-semibold">{"Khóa Rủi Ro"}</div>
                    <div className="font-body-sm text-on-surface-variant mt-1 text-[11px] leading-relaxed">{" Phát sinh khiếu nại chưa giải quyết, gian lận IP hoặc tranh chấp hàng giả. "}</div>
                  </div>
                  <div className="text-label-sm text-error font-mono">{"Chặn giải ngân tức thì"}</div>
                </div>
                <div className="p-4 rounded-xl bg-surface-container flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-label-sm font-mono font-bold bg-secondary-container/40 text-secondary">{"2. HELD"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-secondary text-[18px]">{"timer"}</span>
                  </div>
                  <div>
                    <div className="font-label-lg text-on-surface font-semibold">{"Tạm Giữ Bảo Hộ"}</div>
                    <div className="font-body-sm text-on-surface-variant mt-1 text-[11px] leading-relaxed">{" Cửa sổ 7 ngày bảo vệ quyền lợi người sưu tầm kiểm định thực tế. "}</div>
                  </div>
                  <div className="text-label-sm text-outline font-mono">{"Holding Balance: T+7"}</div>
                </div>
                <div className="p-4 rounded-xl bg-primary-container/20 flex flex-col justify-between space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-label-sm font-mono font-bold bg-primary text-on-primary">{"3. ELIGIBLE"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-primary text-[18px]">{"verified"}</span>
                  </div>
                  <div>
                    <div className="font-label-lg text-primary font-semibold">{"Đủ Điều Kiện"}</div>
                    <div className="font-body-sm text-on-surface mt-1 text-[11px] leading-relaxed">{" Thỏa mãn 4 tiêu chuẩn khắt khe: Completed, >7 ngày, Không dispute, PG reconciled. "}</div>
                  </div>
                  <div className="text-label-sm text-primary font-mono font-bold">{"Chờ tạo lệnh B2B"}</div>
                </div>
                <div className="p-4 rounded-xl bg-surface-container flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-label-sm font-mono font-bold bg-surface-container-high text-on-surface-variant">{"4. PROCESSING"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-primary text-[18px] animate-spin">{"sync"}</span>
                  </div>
                  <div>
                    <div className="font-label-lg text-on-surface font-semibold">{"Đang Đẩy Lệnh"}</div>
                    <div className="font-body-sm text-on-surface-variant mt-1 text-[11px] leading-relaxed">{" Đang ký payload số và gửi sang hệ thống NAPAS / Ngân hàng thụ hưởng. "}</div>
                  </div>
                  <div className="text-label-sm text-outline font-mono">{"Outbox worker active"}</div>
                </div>
                <div className="p-4 rounded-xl bg-surface-container flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-label-sm font-mono font-bold bg-tertiary-container text-on-tertiary-container">{"5. PAID"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-tertiary text-[18px]">{"done_all"}</span>
                  </div>
                  <div>
                    <div className="font-label-lg text-on-surface font-semibold">{"Đã Giải Ngân"}</div>
                    <div className="font-body-sm text-on-surface-variant mt-1 text-[11px] leading-relaxed">{" Ngân hàng phản hồi HTTP 200 kèm mã bút toán FT-Reference. Ghi sổ hoàn tất. "}</div>
                  </div>
                  <div className="text-label-sm text-tertiary font-mono">{"Final Balance Cleared"}</div>
                </div>
                <div className="p-4 rounded-xl bg-surface-container flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-label-sm font-mono font-bold bg-error/20 text-error">{"6. FAILED / UNK"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-error text-[18px]">{"warning"}</span>
                  </div>
                  <div>
                    <div className="font-label-lg text-on-surface font-semibold">{"Lỗi Kỹ Thuật"}</div>
                    <div className="font-body-sm text-on-surface-variant mt-1 text-[11px] leading-relaxed">{" Timeout API hoặc từ chối do sai số tài khoản. Chuyển vào Job Queue DLQ để Replay. "}</div>
                  </div>
                  <div className="text-label-sm text-error font-mono">{"Cần can thiệp Ops"}</div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 rounded-xl bg-surface-container-low shadow-md p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-[20px]">{"smart_toy"}</span>
                      <h2 className="font-headline-sm text-on-surface">{"Bộ Giả Lập Chu Trình Chi Trả (Simulator Console)"}</h2>
                    </div>
                    <p className="font-body-sm text-on-surface-variant">{"Thực thi kiểm tra kịch bản giải ngân sandbox cho từng lô đấu giá cụ thể."}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-surface-container-high text-primary font-mono text-label-sm">{"SANDBOX ENV"}</span>
                </div>
                <div className="space-y-2">
                  <label className="font-label-md text-on-surface font-semibold">{"Chọn Đơn Hàng Thử Nghiệm:"}</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button className="flex flex-col p-4 rounded-xl text-left transition-all bg-surface-container-high text-on-surface shadow-sm" id="selectOrd001" type="button">
                      <div className="flex items-center justify-between w-full">
                        <span className="font-label-lg font-mono text-primary">{"#ORD-001 (Atelier Mộc)"}</span>
                        {" "}
                        <span className="material-symbols-outlined text-primary text-[18px]">{"check_circle"}</span>
                      </div>
                      <span className="font-body-sm text-on-surface-variant mt-1">{"Lô gốm CER-001 • 1.090.000 ₫"}</span>
                      {" "}
                      <span className="font-label-sm text-tertiary mt-2">{"Trạng thái hiện tại: ELIGIBLE"}</span>
                    </button>
                    {" "}
                    <button className="flex flex-col p-4 rounded-xl text-left transition-all bg-surface-container text-on-surface-variant hover:bg-surface-container-high" id="selectOrd002" type="button">
                      <div className="flex items-center justify-between w-full">
                        <span className="font-label-lg font-mono text-on-surface">{"#ORD-002 (Analog House)"}</span>
                        {" "}
                        <span className="material-symbols-outlined text-outline text-[18px]">{"radio_button_unchecked"}</span>
                      </div>
                      <span className="font-body-sm text-on-surface-variant mt-1">{"Ống kính OPT-042 • 27.130.000 ₫"}</span>
                      {" "}
                      <span className="font-label-sm text-secondary mt-2">{"Trạng thái hiện tại: HELD (Còn 2 ngày)"}</span>
                    </button>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-surface-container space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-outline-variant/30">
                    <span className="font-label-sm text-primary uppercase font-mono tracking-wider">{"THÔNG TIN TÀI KHOẢN THỤ HƯỞNG ĐỐI TÁC"}</span>
                    {" "}
                    <span className="text-label-sm text-outline font-mono">{"VIETCOMBANK / CITAD 01201001"}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-body-sm">
                    <div>
                      <div className="text-outline text-label-sm">{"Đơn vị thụ hưởng:"}</div>
                      <div className="font-label-lg text-on-surface font-semibold" id="simReceiverName">{"TRẦN QUANG MỘC (Atelier Mộc)"}</div>
                      <div className="font-mono text-on-surface-variant mt-0.5" id="simReceiverAcc">{"STK: 0071000928374"}</div>
                    </div>
                    <div>
                      <div className="text-outline text-label-sm">{"Mã Tham Chiếu Lệnh (Reference Code):"}</div>
                      <div className="font-mono text-primary font-bold" id="simRefCode">{"PO-202410-MOC01"}</div>
                      <div className="text-outline text-label-sm mt-0.5">{"Kênh: Fast Transfer 24/7 (NAPAS B2B)"}</div>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-outline-variant/30 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-label-md text-on-surface-variant">{" Tổng định ngạch chuyển khoản: "}</div>
                    <div className="font-mono font-bold text-primary font-headline-sm" id="simTotalAmount">
                      {" 1.090.000 ₫ "}
                      <span className="text-label-sm text-on-surface-variant font-normal">{"(1.045.000 ₫ Hàng + 45.000 ₫ Cước)"}</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="font-label-sm text-outline uppercase tracking-wider">{" ĐIỀU KIỆN TIÊN QUYẾT BẮT BUỘC TRƯỚC KHI BẮT ĐẦU CHUYỂN TIỀN (SRS v2.0): "}</div>
                  <div className="space-y-2" id="criteriaChecklist">
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-container">
                      <span className="material-symbols-outlined text-tertiary text-[20px]">{"check_circle"}</span>
                      <div className="flex-1 text-body-sm text-on-surface">
                        <strong className="font-semibold text-primary">{"1. Trạng thái đơn hàng:"}</strong>
                        {" Đơn hàng đã đạt trạng thái "}
                        <code className="text-tertiary font-mono">{"COMPLETED"}</code>
                        {" (Người mua đã ký nhận niêm phong). "}
                      </div>
                      <span className="font-mono text-label-sm text-tertiary">{"KHỚP"}</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-container">
                      <span className="material-symbols-outlined text-tertiary text-[20px]">{"check_circle"}</span>
                      <div className="flex-1 text-body-sm text-on-surface">
                        <strong className="font-semibold text-primary">{"2. Cửa sổ bảo vệ người mua:"}</strong>
                        {" Quá hạn 7 ngày bảo hộ khiếu nại (T+7 Protection Period kết thúc lúc 18:00 hôm nay). "}
                      </div>
                      <span className="font-mono text-label-sm text-tertiary">{"MÃN HẠN"}</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-container">
                      <span className="material-symbols-outlined text-tertiary text-[20px]">{"check_circle"}</span>
                      <div className="flex-1 text-body-sm text-on-surface">
                        <strong className="font-semibold text-primary">{"3. Khớp sổ PG-001:"}</strong>
                        {" Đối soát thanh toán cổng PG đã khớp 100% chữ ký HMAC-SHA256, không có chênh lệch tiền gửi. "}
                      </div>
                      <span className="font-mono text-label-sm text-tertiary">{"RECONCILED"}</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-container">
                      <span className="material-symbols-outlined text-tertiary text-[20px]">{"check_circle"}</span>
                      <div className="flex-1 text-body-sm text-on-surface">
                        <strong className="font-semibold text-primary">{"4. Rủi ro tranh chấp:"}</strong>
                        {" Không có khiếu nại chất lượng, án chặn tài khoản (Payout Hold) hoặc yêu cầu hoàn tiền đang xử lý. "}
                      </div>
                      <span className="font-mono text-label-sm text-tertiary">{"AN TOÀN"}</span>
                    </div>
                  </div>
                </div>
                <div className="pt-4 border-t border-outline-variant/30 flex flex-wrap items-center gap-3">
                  <button className="flex-1 min-w-[220px] flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-primary text-on-primary font-label-lg uppercase tracking-wider hover:bg-primary-fixed-dim transition-all shadow-md" id="btnRunSuccess" type="button">
                    <span className="material-symbols-outlined text-[18px]">{"play_circle"}</span>
                    {" "}
                    <span>{"Kích Hoạt Payout: ELIGIBLE → PAID"}</span>
                  </button>
                  {" "}
                  <button className="flex items-center gap-2 px-4 py-3 rounded-lg bg-error-container text-on-error-container font-label-lg hover:opacity-90 transition-all" id="btnRunFailed" type="button">
                    <span className="material-symbols-outlined text-[18px]">{"error"}</span>
                    {" "}
                    <span>{"Giả Lập Lỗi (FAILED)"}</span>
                  </button>
                  {" "}
                  <button className="flex items-center gap-2 px-4 py-3 rounded-lg bg-surface-container-high text-on-surface hover:bg-surface-variant transition-all font-label-lg" id="btnRunUnknown" type="button">
                    <span className="material-symbols-outlined text-[18px]">{"help_outline"}</span>
                    {" "}
                    <span>{"Treo Trạng Thái (UNKNOWN)"}</span>
                  </button>
                </div>
              </div>
              <div className="lg:col-span-5 rounded-xl bg-surface-container-low shadow-md p-6 space-y-6 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-3 border-b border-outline-variant/30">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-tertiary animate-pulse"></span>
                      {" "}
                      <span className="font-label-lg text-on-surface font-mono">{"Bảng Nhật Ký Giải Ngân Thời Gian Thực"}</span>
                    </div>
                    <span className="text-label-sm text-outline font-mono" id="currentSimClock">{"23:42:18 GMT+7"}</span>
                  </div>
                  <div className="p-4 rounded-xl bg-surface-container flex items-center justify-between transition-all" id="statusBadgeContainer">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/20 text-primary flex items-center justify-center" id="statusIconBg">
                        <span className="material-symbols-outlined text-[24px]" id="statusIcon">{"verified"}</span>
                      </div>
                      <div>
                        <div className="text-label-sm text-outline uppercase font-mono">{"Trạng thái giải ngân máy"}</div>
                        <div className="font-headline-sm text-primary font-bold" id="statusText">{"ELIGIBLE (SẴN SÀNG)"}</div>
                      </div>
                    </div>
                    <div className="text-right font-mono text-label-sm text-on-surface-variant" id="statusSubtext">{" 4/4 Điều kiện hợp lệ "}</div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-label-sm text-outline">
                      <span>{"TERMINAL I/O • OUTBOX DISPATCHER"}</span>
                      {" "}
                      <button className="hover:text-primary transition-colors" id="btnClearLog" type="button">{"Xóa log"}</button>
                    </div>
                    <div className="w-full h-72 rounded-xl bg-surface-container-lowest p-4 font-mono text-[12px] leading-relaxed text-on-surface-variant overflow-y-auto space-y-2 select-text" id="terminalWindow">
                      <div className="text-outline">{"[23:40:02] [SIMULATOR] Khởi tạo môi trường giả lập AFI-004 Midnight Core."}</div>
                      <div className="text-tertiary">{"[23:40:03] [DISPATCHER] Đơn hàng #ORD-001 thỏa mãn quy định đối soát kép PG-001."}</div>
                      <div className="text-on-surface-variant">{"[23:40:05] [AUDIT] Phí sàn khấu trừ 55.000 ₫ đã kết chuyển vào tài khoản doanh thu sàn REVENUE_PLATFORM."}</div>
                      <div className="text-primary">{"[23:40:08] [STATE_MACHINE] #ORD-001 chuyển trạng thái: HELD -> ELIGIBLE. Đang chờ lệnh kích hoạt chi trả."}</div>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-surface-container space-y-3 mt-4">
                  <span className="font-label-sm text-primary uppercase font-mono tracking-wider flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">{"account_balance"}</span>
                    {" Bút Toán Kép Dự Kiến Tự Động Ghi Sổ (AFI-001) "}
                  </span>
                  <div className="space-y-1.5 text-body-sm font-mono">
                    <div className="flex justify-between text-on-surface-variant">
                      <span>{"Nợ TK 331 (Phải trả Nhà Bán - Goods):"}</span>
                      {" "}
                      <span className="text-primary font-bold">{"1.045.000 ₫"}</span>
                    </div>
                    <div className="flex justify-between text-on-surface-variant">
                      <span>{"Nợ TK 3388 (Cước thu hộ Logistics):"}</span>
                      {" "}
                      <span className="text-tertiary font-bold">{"45.000 ₫"}</span>
                    </div>
                    <div className="flex justify-between text-on-surface-variant pt-1 border-t border-outline-variant/30">
                      <span className="text-on-surface">{"Có TK 1121 (Tiền gửi Ngân hàng VCB):"}</span>
                      {" "}
                      <span className="text-primary font-bold">{"1.090.000 ₫"}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-container-lowest/80 backdrop-blur-md hidden" id="approvalModal">
              <div className="w-full max-w-lg rounded-2xl bg-surface-container-low shadow-2xl p-6 space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-outline-variant/30">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[24px]">{"verified_user"}</span>
                    <h3 className="font-headline-sm text-on-surface">{"Xác Thực Ký Số Phê Duyệt Bảng Kê"}</h3>
                  </div>
                  <button className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-outline hover:text-on-surface transition-colors" id="btnCloseModal" type="button">
                    <span className="material-symbols-outlined text-[18px]">{"close"}</span>
                  </button>
                </div>
                <div className="space-y-4 text-body-sm text-on-surface-variant">
                  <p>
                    {" Bạn đang thực hiện thao tác "}
                    <strong className="text-primary">{"Admin Phê Duyệt Bảng Kê Ngày (Batch #BAT-09214-VN)"}</strong>
                    {" với tổng giá trị giải ngân: "}
                  </p>
                  <div className="p-4 rounded-xl bg-surface-container space-y-2">
                    <div className="flex justify-between">
                      <span>{"Tổng số lô thanh toán:"}</span>
                      {" "}
                      <strong className="font-mono text-on-surface">{"2 nhà bán (Atelier Mộc, Analog House)"}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>{"Tổng thanh toán ròng:"}</span>
                      {" "}
                      <strong className="font-mono text-primary text-headline-sm">{"28.220.000 ₫"}</strong>
                    </div>
                    <div className="flex justify-between text-label-sm text-outline">
                      <span>{"Chữ ký kiểm toán viên:"}</span>
                      {" "}
                      <span className="font-mono">{"SuperAdmin (Head of Finance)"}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="font-label-md text-on-surface font-semibold">{"Khóa Bảo Mật Xác Thực (Security PIN / OTP):"}</label>
                    <div className="relative">
                      <input className="w-full px-4 py-3 rounded-lg bg-surface-container text-on-surface font-mono tracking-widest text-center text-headline-sm focus:outline-none focus:ring-1 focus:ring-primary shadow-inner" maxLength={6} type="password" defaultValue="882914"/>
                    </div>
                    <span className="font-label-sm text-outline">{"Mã xác thực bảo mật tài chính 2 lớp cấp phát cho thiết bị phần cứng AFI."}</span>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant/30">
                  <button className="px-4 py-2.5 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors font-label-md" id="btnCancelApproval" type="button">{" Hủy Bỏ "}</button>
                  {" "}
                  <button className="px-5 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-fixed-dim transition-all font-label-lg tracking-wider uppercase shadow-md flex items-center gap-2" id="btnConfirmApproval" type="button">
                    <span className="material-symbols-outlined text-[18px]">{"draw"}</span>
                    {" Ký Số & Đẩy Lệnh Batch "}
                  </button>
                </div>
              </div>
            </div>
            <div className="pt-6 border-t border-outline-variant/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-outline font-label-sm">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[16px]">{"shield_with_heart"}</span>
                {" "}
                <span>{"Hệ thống hạch toán chi trả bảo chứng • SRS v2.0 Midnight Engine • Phiên bản demo"}</span>
              </div>
              <div className="flex items-center gap-4 font-mono">
                <span>{"SERVER: AFI-CORE-SG01"}</span>
                {" "}
                <span>{"HMAC SHA-256 ENCRYPTED"}</span>
                {" "}
                <span className="text-primary">{"LATENCY: 12ms"}</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>);
}
