/* GENERATED from designs/stitch/source/rpt_001_b_o_c_o_gmv_d_ng_ti_n_c_l_p/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 4d84baccdef3bba8 */
/* eslint-disable */
export const meta = {"id":"rpt_001_b_o_c_o_gmv_d_ng_ti_n_c_l_p","label":"BÁO CÁO DOANH SỐ GMV & PHÂN TÁCH DÒNG TIỀN","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-background font-body-md text-body-md text-on-surface antialiased" data-screen="rpt_001_b_o_c_o_gmv_d_ng_ti_n_c_l_p">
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
          <div className="flex flex-col w-full space-y-8 pb-16">
            <div className="relative overflow-hidden rounded-xl bg-surface-container-low p-5 shadow-lg">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-secondary/5 opacity-80 pointer-events-none"></div>
              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center shrink-0 text-primary">
                    <span className="material-symbols-outlined text-[24px]">{"gavel"}</span>
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="font-label-sm text-label-sm text-primary uppercase tracking-widest font-semibold">{"TUÂN THỦ PHÁP LÝ TÀI CHÍNH AFI • SRS v2.0"}</span>
                      {" "}
                      <span className="w-1.5 h-1.5 rounded-full bg-primary/60"></span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-tertiary uppercase tracking-wider">{"HỆ THỐNG KIỂM TOÁN TẬP TRUNG"}</span>
                    </div>
                    <p className="font-body-md text-body-md text-on-surface mt-0.5 font-medium">{" THUẾ CHƯA TÍNH TRONG BẢN DEMO — BẢN THỬ NGHIỆM KHÔNG PHẢI HÓA ĐƠN ĐIỆN TỬ HỢP PHÁP "}</p>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{" Tất cả các dòng tiền được lập trình hạch toán đối chiếu sổ cái kép độc lập, không cấu thành chứng từ quyết toán thuế GTGT hay TNDN chính thức. "}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0 bg-surface-container px-4 py-2.5 rounded-lg shadow-inner">
                  <span className="material-symbols-outlined text-primary text-[20px]">{"public"}</span>
                  <div className="flex flex-col text-right">
                    <span className="font-label-sm text-label-sm text-on-surface uppercase tracking-wider">{"Cơ Chế Chuẩn Múi Giờ"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-primary font-mono">{"GMT+7 (Lưu trữ gốc UTC trong DB)"}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-2">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-2.5 py-1 rounded bg-surface-container-high font-label-sm text-label-sm text-primary font-mono uppercase tracking-wider">{"RPT-001"}</span>
                  {" "}
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">{"• FINANCIAL DRILLDOWN ENGINE"}</span>
                  {" "}
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-tertiary-container/20 text-tertiary font-label-sm text-label-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                    {" ĐÃ ĐỐI SOÁT REAL-TIME "}
                  </span>
                </div>
                <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">{" BÁO CÁO DOANH SỐ GMV & PHÂN TÁCH DÒNG TIỀN "}</h1>
                <p className="font-body-md text-body-md text-on-surface-variant mt-1">{" Bóc tách minh bạch cấu trúc GMV, tỷ trọng hoa hồng, chi phí bưu chính đối tác và dòng tiền ký quỹ sàn đấu giá. "}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <div className="flex items-center bg-surface-container-low px-3 py-2 rounded-lg gap-2 text-on-surface">
                  <span className="material-symbols-outlined text-[18px] text-outline">{"calendar_month"}</span>
                  {" "}
                  <span className="font-label-md text-label-md text-on-surface">{"Kỳ Q1/2025 • Tháng 03"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-[16px] text-outline">{"arrow_drop_down"}</span>
                </div>
                <button className="flex items-center gap-1.5 bg-surface-container-low hover:bg-surface-container-high text-on-surface px-3 py-2 rounded-lg transition-colors font-label-md text-label-md shadow-sm" type="button">
                  <span className="material-symbols-outlined text-[18px] text-primary">{"filter_list"}</span>
                  {" "}
                  <span>{"Bộ Lọc AFI"}</span>
                </button>
                {" "}
                <button className="flex items-center gap-1.5 bg-primary-container text-on-primary-container hover:bg-primary font-semibold px-4 py-2 rounded-lg transition-colors font-label-md text-label-md shadow-md" type="button">
                  <span className="material-symbols-outlined text-[18px]">{"download"}</span>
                  {" "}
                  <span>{"Kết Xuất Báo Cáo (CSV/SHA)"}</span>
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="relative bg-surface-container-low p-5 rounded-xl flex flex-col justify-between overflow-hidden shadow-md group hover:bg-surface-container transition-all">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/5 rounded-full blur-xl pointer-events-none"></div>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider block">{"CHỈ SỐ 01 • TỔNG GMV"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface font-semibold mt-0.5 block">{"Tổng Giá Trị Giao Dịch Hàng Hóa"}</span>
                  </div>
                  <div className="w-8 h-8 rounded bg-surface-container-high flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[20px]">{"storefront"}</span>
                  </div>
                </div>
                <div className="my-4">
                  <div className="font-headline-md text-headline-md font-bold text-primary tracking-tight font-mono">
                    {" 19.560.000 "}
                    <span className="font-body-md text-body-md font-normal text-outline">{"₫"}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="font-label-sm text-label-sm text-tertiary flex items-center font-semibold">
                      <span className="material-symbols-outlined text-[14px]">{"arrow_upward"}</span>
                      {" +100% "}
                    </span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant truncate">{"Toàn bộ đơn hàng chốt thành công"}</span>
                  </div>
                </div>
                <div className="pt-3 bg-surface-container-lowest/50 -mx-5 -mb-5 px-5 py-2.5 flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                  <span>{"Gồm CAM-001 (18.1M) & đơn lẻ"}</span>
                  {" "}
                  <span className="text-primary font-mono">{"100% đối soát"}</span>
                </div>
              </div>
              <div className="relative bg-surface-container-low p-5 rounded-xl flex flex-col justify-between overflow-hidden shadow-md group hover:bg-surface-container transition-all">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider block">{"CHỈ SỐ 02 • NET REVENUE"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface font-semibold mt-0.5 block">{"Doanh Thu Nền Tảng (Hoa Hồng)"}</span>
                  </div>
                  <div className="w-8 h-8 rounded bg-surface-container-high flex items-center justify-center text-tertiary">
                    <span className="material-symbols-outlined text-[20px]">{"percent"}</span>
                  </div>
                </div>
                <div className="my-4">
                  <div className="font-headline-md text-headline-md font-bold text-tertiary tracking-tight font-mono">
                    {" 70.000 "}
                    <span className="font-body-md text-body-md font-normal text-outline">{"₫"}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="font-label-sm text-label-sm text-primary font-mono">{"5.0% Phí sàn cố định"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"AFI Brokerage"}</span>
                  </div>
                </div>
                <div className="pt-3 bg-surface-container-lowest/50 -mx-5 -mb-5 px-5 py-2.5 flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                  <span>{"ORD-001 (55k) + ORD-002 (15k)"}</span>
                  {" "}
                  <span className="text-tertiary font-mono">{"Đã ghi nhận Nợ 112/Có 511"}</span>
                </div>
              </div>
              <div className="relative bg-surface-container-low p-5 rounded-xl flex flex-col justify-between overflow-hidden shadow-md group hover:bg-surface-container transition-all">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider block">{"CHỈ SỐ 03 • ĐỐI TÁC VẬN CHUYỂN"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface font-semibold mt-0.5 block">{"Chi Phí Bưu Cục Đối Tác"}</span>
                  </div>
                  <div className="w-8 h-8 rounded bg-surface-container-high flex items-center justify-center text-secondary">
                    <span className="material-symbols-outlined text-[20px]">{"local_shipping"}</span>
                  </div>
                </div>
                <div className="my-4">
                  <div className="font-headline-md text-headline-md font-bold text-on-surface tracking-tight font-mono">
                    {" 70.000 "}
                    <span className="font-body-md text-body-md font-normal text-outline">{"₫"}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="font-label-sm text-label-sm text-secondary font-mono">{"GHN Express Partner"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"Tách cước tự động"}</span>
                  </div>
                </div>
                <div className="pt-3 bg-surface-container-lowest/50 -mx-5 -mb-5 px-5 py-2.5 flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                  <span>{"Gói GHN-VND-001 (45k) + GHN-002 (25k)"}</span>
                  {" "}
                  <span className="text-secondary font-mono">{"Đang chờ thanh toán bù trừ"}</span>
                </div>
              </div>
              <div className="relative bg-surface-container-low p-5 rounded-xl flex flex-col justify-between overflow-hidden shadow-md group hover:bg-surface-container transition-all">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider block">{"CHỈ SỐ 04 • HOÀN TIỀN"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface font-semibold mt-0.5 block">{"Hoàn Tiền Đã Thực Hiện"}</span>
                  </div>
                  <div className="w-8 h-8 rounded bg-surface-container-high flex items-center justify-center text-error">
                    <span className="material-symbols-outlined text-[20px]">{"assignment_return"}</span>
                  </div>
                </div>
                <div className="my-4">
                  <div className="font-headline-md text-headline-md font-bold text-error tracking-tight font-mono">
                    {" 1.115.000 "}
                    <span className="font-body-md text-body-md font-normal text-outline">{"₫"}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="font-label-sm text-label-sm text-error font-mono">{"Hủy giao dịch hợp lệ"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"RFD-AFI-099"}</span>
                  </div>
                </div>
                <div className="pt-3 bg-surface-container-lowest/50 -mx-5 -mb-5 px-5 py-2.5 flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                  <span>{"Trả về thẻ PG-001 thành công"}</span>
                  {" "}
                  <span className="text-error font-mono">{"Gateway Succeeded"}</span>
                </div>
              </div>
              <div className="relative bg-surface-container-low p-5 rounded-xl flex flex-col justify-between overflow-hidden shadow-md group hover:bg-surface-container transition-all">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider block">{"CHỈ SỐ 05 • PHẢI TRẢ NGƯỜI BÁN"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface font-semibold mt-0.5 block">{"Khoản Phải Trả Người Bán (HELD)"}</span>
                  </div>
                  <div className="w-8 h-8 rounded bg-surface-container-high flex items-center justify-center text-primary-fixed-dim">
                    <span className="material-symbols-outlined text-[20px]">{"lock_clock"}</span>
                  </div>
                </div>
                <div className="my-4">
                  <div className="font-headline-md text-headline-md font-bold text-primary-fixed-dim tracking-tight font-mono">
                    {" 27.075.000 "}
                    <span className="font-body-md text-body-md font-normal text-outline">{"₫"}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="font-label-sm text-label-sm text-primary font-mono">{"Tạm giữ ký quỹ"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"Escrow HELD"}</span>
                  </div>
                </div>
                <div className="pt-3 bg-surface-container-lowest/50 -mx-5 -mb-5 px-5 py-2.5 flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                  <span>{"Analog House & Xưởng đối tác"}</span>
                  {" "}
                  <span className="text-primary-fixed-dim font-mono">{"Chờ T+3 đối soát"}</span>
                </div>
              </div>
              <div className="relative bg-surface-container-low p-5 rounded-xl flex flex-col justify-between overflow-hidden shadow-md group hover:bg-surface-container transition-all">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider block">{"CHỈ SỐ 06 • GIẢI NGÂN HOÀN TẤT"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface font-semibold mt-0.5 block">{"Đã Giải Ngân Cho Người Bán"}</span>
                  </div>
                  <div className="w-8 h-8 rounded bg-surface-container-high flex items-center justify-center text-tertiary">
                    <span className="material-symbols-outlined text-[20px]">{"verified"}</span>
                  </div>
                </div>
                <div className="my-4">
                  <div className="font-headline-md text-headline-md font-bold text-tertiary tracking-tight font-mono">
                    {" 1.090.000 "}
                    <span className="font-body-md text-body-md font-normal text-outline">{"₫"}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="font-label-sm text-label-sm text-tertiary font-mono">{"Payout đã chuyển khoản"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"AFI-PAY-041"}</span>
                  </div>
                </div>
                <div className="pt-3 bg-surface-container-lowest/50 -mx-5 -mb-5 px-5 py-2.5 flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                  <span>{"Đã Payout cho Atelier Mộc"}</span>
                  {" "}
                  <span className="text-tertiary font-mono">{"Napas247 Bank Confirmed"}</span>
                </div>
              </div>
              <div className="relative bg-surface-container-low p-5 rounded-xl flex flex-col justify-between overflow-hidden shadow-md group hover:bg-surface-container transition-all">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider block">{"CHỈ SỐ 07 • DỰ PHÒNG NỀN TẢNG"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface font-semibold mt-0.5 block">{"Quỹ Dự Phòng (Reserve Fund)"}</span>
                  </div>
                  <div className="w-8 h-8 rounded bg-surface-container-high flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[20px]">{"shield"}</span>
                  </div>
                </div>
                <div className="my-4">
                  <div className="font-headline-md text-headline-md font-bold text-primary tracking-tight font-mono">
                    {" 198.885.000 "}
                    <span className="font-body-md text-body-md font-normal text-outline">{"₫"}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="font-label-sm text-label-sm text-tertiary font-mono">{"Bảo chứng thanh khoản"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"Khả dụng 99.4%"}</span>
                  </div>
                </div>
                <div className="pt-3 bg-surface-container-lowest/50 -mx-5 -mb-5 px-5 py-2.5 flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                  <span>{"Tài khoản kho bạc Midnight AFI"}</span>
                  {" "}
                  <span className="text-primary font-mono">{"Audit Lock Actived"}</span>
                </div>
              </div>
              <div className="relative bg-surface-container-low p-5 rounded-xl flex flex-col justify-between overflow-hidden shadow-md group hover:bg-surface-container transition-all">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider block">{"CHỈ SỐ 08 • CÔNG NỢ PHỤC HỒI"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface font-semibold mt-0.5 block">{"Công Nợ Phải Thu Phục Hồi"}</span>
                  </div>
                  <div className="w-8 h-8 rounded bg-surface-container-high flex items-center justify-center text-secondary">
                    <span className="material-symbols-outlined text-[20px]">{"balance"}</span>
                  </div>
                </div>
                <div className="my-4">
                  <div className="font-headline-md text-headline-md font-bold text-secondary tracking-tight font-mono">
                    {" 4.850.000 "}
                    <span className="font-body-md text-body-md font-normal text-outline">{"₫"}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="font-label-sm text-label-sm text-secondary font-mono">{"Nợ phạt/Hoàn trả đối tác"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"Vi phạm SLA"}</span>
                  </div>
                </div>
                <div className="pt-3 bg-surface-container-lowest/50 -mx-5 -mb-5 px-5 py-2.5 flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                  <span>{"Đang khấu trừ tự động kỳ sau"}</span>
                  {" "}
                  <span className="text-secondary font-mono">{"Tracking ID: CLM-804"}</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-5 bg-surface-container-low p-6 rounded-xl shadow-md flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-[20px]">{"pie_chart"}</span>
                      <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Cơ Cấu Dòng Tiền Vận Hành"}</h2>
                    </div>
                    <span className="font-label-sm text-label-sm text-primary uppercase font-mono tracking-wider">{"AFI-ALLOC-RATE"}</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{" Tỷ trọng phân bổ dòng tiền trên tổng quy mô quản lý tài sản hệ thống. "}</p>
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between font-label-sm text-label-sm mb-1.5">
                      <span className="text-on-surface font-medium flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-primary"></span>
                        {" Quỹ Dự Phòng Hệ Thống (Reserve) "}
                      </span>
                      {" "}
                      <span className="text-primary font-mono font-semibold">{"198.885.000 ₫ (79.2%)"}</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{"width":"79.2%"}}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-label-sm text-label-sm mb-1.5">
                      <span className="text-on-surface font-medium flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-primary-fixed-dim"></span>
                        {" Tiền Người Bán Đang Tạm Giữ (Held) "}
                      </span>
                      {" "}
                      <span className="text-primary-fixed-dim font-mono font-semibold">{"27.075.000 ₫ (10.8%)"}</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                      <div className="h-full bg-primary-fixed-dim rounded-full" style={{"width":"10.8%"}}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-label-sm text-label-sm mb-1.5">
                      <span className="text-on-surface font-medium flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-secondary"></span>
                        {" Doanh Số GMV Đơn Hoàn Tất "}
                      </span>
                      {" "}
                      <span className="text-secondary font-mono font-semibold">{"19.560.000 ₫ (7.8%)"}</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                      <div className="h-full bg-secondary rounded-full" style={{"width":"7.8%"}}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-label-sm text-label-sm mb-1.5">
                      <span className="text-on-surface font-medium flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-tertiary"></span>
                        {" Đã Payout & Doanh Thu Thực Tế Sàn "}
                      </span>
                      {" "}
                      <span className="text-tertiary font-mono font-semibold">{"1.160.000 ₫ (0.5%)"}</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                      <div className="h-full bg-tertiary rounded-full" style={{"width":"2.2%"}}></div>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-surface-container flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-tertiary/10 flex items-center justify-center text-tertiary">
                      <span className="material-symbols-outlined text-[18px]">{"verified_user"}</span>
                    </div>
                    <div>
                      <span className="font-label-sm text-label-sm text-on-surface font-medium block">{"Trạng Thái Bất Biến (Immutability)"}</span>
                      {" "}
                      <span className="font-body-sm text-body-sm text-on-surface-variant font-mono">{"Merkle Root Verified #004-98C2"}</span>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-tertiary-container/20 text-tertiary font-label-sm text-label-sm font-semibold">{"KHỚP SỔ 100%"}</span>
                </div>
              </div>
              <div className="xl:col-span-7 bg-surface-container-low p-6 rounded-xl shadow-md space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                      <span className="material-symbols-outlined text-[20px]">{"account_tree"}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Bóc Tách Dòng Tiền Giao Dịch Cổng PG-001"}</h2>
                        <span className="px-2 py-0.5 rounded bg-surface-container-high font-mono text-primary font-label-sm text-label-sm">{"1.440.000 ₫"}</span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">{"Phân rã đơn hàng kép ORD-001 và ORD-002 thanh toán cùng giỏ hàng"}</p>
                    </div>
                  </div>
                  <span className="font-label-sm text-label-sm text-outline font-mono uppercase bg-surface-container px-2.5 py-1 rounded">{"AFI-GATEWAY-TX-001"}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-surface-container flex flex-col justify-between space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-sm bg-primary"></span>
                        {" "}
                        <span className="font-label-md text-label-md text-on-surface font-semibold">{"ORD-001 • Atelier Mộc"}</span>
                      </div>
                      <span className="font-headline-sm text-headline-sm font-bold text-primary font-mono">{"1.115.000 ₫"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{" Đồng hồ cơ thủ công gốm men lam truyền thống (Đã áp voucher chiết khấu sàn 50.000 ₫). "}</p>
                    <div className="space-y-2 pt-2 bg-surface-container-lowest/40 p-3 rounded-lg text-body-sm font-body-sm">
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">{"Giá Hàng Sau Voucher:"}</span>
                        {" "}
                        <span className="text-on-surface font-mono font-medium">{"1.100.000 ₫"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-tertiary">{"Phí Sàn Thu (5.0% AFI Fee):"}</span>
                        {" "}
                        <span className="text-tertiary font-mono font-semibold">{"+55.000 ₫"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface">{"Thuần Hàng Hóa Xưởng Mộc:"}</span>
                        {" "}
                        <span className="text-on-surface font-mono font-semibold">{"1.045.000 ₫"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-secondary">{"Cước Ship Tách Biệt (GHN):"}</span>
                        {" "}
                        <span className="text-secondary font-mono font-medium">{"+45.000 ₫"}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between font-label-sm text-label-sm text-outline pt-1">
                      <span>{"Mã bưu gửi: GHN-VND-001"}</span>
                      {" "}
                      <span className="text-tertiary font-medium">{"Đã tất toán chuyển khoản"}</span>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-surface-container flex flex-col justify-between space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-sm bg-secondary"></span>
                        {" "}
                        <span className="font-label-md text-label-md text-on-surface font-semibold">{"ORD-002 • Analog House"}</span>
                      </div>
                      <span className="font-headline-sm text-headline-sm font-bold text-secondary font-mono">{"325.000 ₫"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{" Phụ kiện quang học vệ sinh ống kính cơ học cổ điển & hộp lưu trữ film Leica. "}</p>
                    <div className="space-y-2 pt-2 bg-surface-container-lowest/40 p-3 rounded-lg text-body-sm font-body-sm">
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">{"Giá Hàng Hóa Thực Tế:"}</span>
                        {" "}
                        <span className="text-on-surface font-mono font-medium">{"300.000 ₫"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-tertiary">{"Phí Sàn Thu (5.0% AFI Fee):"}</span>
                        {" "}
                        <span className="text-tertiary font-mono font-semibold">{"+15.000 ₫"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface">{"Thuần Hàng Hóa Analog House:"}</span>
                        {" "}
                        <span className="text-on-surface font-mono font-semibold">{"285.000 ₫"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-secondary">{"Cước Ship Tách Biệt (GHN):"}</span>
                        {" "}
                        <span className="text-secondary font-mono font-medium">{"+25.000 ₫"}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between font-label-sm text-label-sm text-outline pt-1">
                      <span>{"Mã bưu gửi: GHN-VND-002"}</span>
                      {" "}
                      <span className="text-primary font-medium">{"Tạm giữ HELD chờ kỳ T+3"}</span>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-surface-container-lowest rounded-lg flex flex-wrap items-center justify-between text-body-sm font-body-sm text-on-surface-variant">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[18px]">{"calculate"}</span>
                    {" "}
                    <span>{"Công thức kiểm soát bù trừ:"}</span>
                    {" "}
                    <span className="font-mono text-on-surface text-[13px]">{"1.115.000 ₫ (ORD-001) + 325.000 ₫ (ORD-002) = 1.440.000 ₫"}</span>
                  </div>
                  <span className="font-label-sm text-label-sm text-tertiary font-bold tracking-wider uppercase">{"Sai Lệch: 0 ₫ (Tuyệt Đối Khớp)"}</span>
                </div>
              </div>
            </div>
            <div className="bg-surface-container-low rounded-xl p-6 shadow-md space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[22px]">{"list_alt"}</span>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Bảng Kê Chi Tiết Bút Toán Tài Chính (Drilldown Ledger)"}</h2>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{" Danh mục hạch toán phân rã đối soát trực tiếp với Sổ Cái Kép AFI-001 qua mã băm SHA-256. "}</p>
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                  <div className="relative w-full md:w-80">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">{"search"}</span>
                    {" "}
                    <input className="w-full bg-surface-container rounded-lg pl-9 pr-4 py-2 text-on-surface font-body-sm text-body-sm placeholder:text-outline focus:outline-none focus:bg-surface-container-high transition-colors" placeholder="Tìm mã giao dịch, đơn hàng, đối tác..." type="text"/>
                  </div>
                  <button className="bg-surface-container hover:bg-surface-container-high text-on-surface px-3 py-2 rounded-lg font-label-md text-label-md flex items-center gap-1.5 shrink-0 transition-colors shadow-sm" type="button">
                    <span className="material-symbols-outlined text-[18px] text-primary">{"tune"}</span>
                    {" "}
                    <span className="hidden sm:inline">{"Phân Loại Dòng"}</span>
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto -mx-6 px-6">
                <table className="w-full text-left font-body-sm text-body-sm">
                  <thead>
                    <tr className="font-label-sm text-label-sm uppercase tracking-wider text-outline bg-surface-container-lowest/60 rounded-lg">
                      <th className="py-3 px-4 font-semibold">{"Mã Giao Dịch / Tham Chiếu"}</th>
                      <th className="py-3 px-4 font-semibold">{"Phân Loại Dòng Tiền"}</th>
                      <th className="py-3 px-4 font-semibold">{"Đơn Vị & Đối Tác Hưởng"}</th>
                      <th className="py-3 px-4 font-semibold text-right">{"Số Tiền (₫)"}</th>
                      <th className="py-3 px-4 font-semibold">{"Thời Gian Ghi Nhận (GMT+7)"}</th>
                      <th className="py-3 px-4 font-semibold text-right">{"Mã Băm Đối Chiếu AFI-001"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-container-high/40">
                    <tr className="hover:bg-surface-container/60 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-medium text-primary">
                        {" TX-AFI-AUC-9912 "}
                        <span className="block font-body-sm text-body-sm text-outline font-sans">{"Lô Đấu Giá CAM-001 Leica M6"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-semibold bg-primary/10 text-primary">{" GMV Đấu Giá Đóng "}</span>
                      </td>
                      <td className="py-3.5 px-4 text-on-surface">
                        {" Analog Collector Guild "}
                        <span className="block text-outline font-body-sm text-body-sm">{"Nhà sưu tập ủy thác"}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-on-surface">{" 18.100.000 ₫ "}</td>
                      <td className="py-3.5 px-4 text-on-surface-variant font-mono text-[13px]">
                        {" 2025-03-24 23:15:02 "}
                        <span className="block text-outline text-[11px]">{"UTC: 16:15:02"}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-outline hover:text-primary transition-colors cursor-pointer text-[12px]">
                        {" sha256:7f8e...41a2 • "}
                        <span className="text-tertiary underline">{"AFI-001"}</span>
                      </td>
                    </tr>
                    <tr className="hover:bg-surface-container/60 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-medium text-on-surface">
                        {" TX-AFI-ORD-001-C "}
                        <span className="block font-body-sm text-body-sm text-outline font-sans">{"Đơn hàng ORD-001 (Doanh thu xưởng)"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-semibold bg-tertiary-container/20 text-tertiary">{" Seller Receivable "}</span>
                      </td>
                      <td className="py-3.5 px-4 text-on-surface">
                        {" Atelier Mộc Studio "}
                        <span className="block text-outline font-body-sm text-body-sm">{"TK: 0491000... (VCB)"}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-tertiary">{" 1.045.000 ₫ "}</td>
                      <td className="py-3.5 px-4 text-on-surface-variant font-mono text-[13px]">
                        {" 2025-03-24 22:40:18 "}
                        <span className="block text-outline text-[11px]">{"UTC: 15:40:18"}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-outline hover:text-primary transition-colors cursor-pointer text-[12px]">
                        {" sha256:c390...bb91 • "}
                        <span className="text-tertiary underline">{"AFI-001"}</span>
                      </td>
                    </tr>
                    <tr className="hover:bg-surface-container/60 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-medium text-tertiary">
                        {" TX-AFI-FEE-001 "}
                        <span className="block font-body-sm text-body-sm text-outline font-sans">{"Hoa hồng sàn 5% (ORD-001)"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-semibold bg-tertiary/10 text-tertiary">{" Platform Revenue (Fee) "}</span>
                      </td>
                      <td className="py-3.5 px-4 text-on-surface">
                        {" Nexus Midnight Auction "}
                        <span className="block text-outline font-body-sm text-body-sm">{"Thu nhập vận hành sàn"}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-tertiary">{" 55.000 ₫ "}</td>
                      <td className="py-3.5 px-4 text-on-surface-variant font-mono text-[13px]">
                        {" 2025-03-24 22:40:18 "}
                        <span className="block text-outline text-[11px]">{"UTC: 15:40:18"}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-outline hover:text-primary transition-colors cursor-pointer text-[12px]">
                        {" sha256:a14b...09ef • "}
                        <span className="text-tertiary underline">{"AFI-001"}</span>
                      </td>
                    </tr>
                    <tr className="hover:bg-surface-container/60 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-medium text-secondary">
                        {" TX-AFI-LOG-001 "}
                        <span className="block font-body-sm text-body-sm text-outline font-sans">{"Cước bưu chính GHN-VND-001"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-semibold bg-secondary/10 text-secondary">{" Provider Logistics "}</span>
                      </td>
                      <td className="py-3.5 px-4 text-on-surface">
                        {" Giao Hàng Nhanh Express "}
                        <span className="block text-outline font-body-sm text-body-sm">{"Đối tác 3PL vận hành"}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-on-surface">{" 45.000 ₫ "}</td>
                      <td className="py-3.5 px-4 text-on-surface-variant font-mono text-[13px]">
                        {" 2025-03-24 22:40:18 "}
                        <span className="block text-outline text-[11px]">{"UTC: 15:40:18"}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-outline hover:text-primary transition-colors cursor-pointer text-[12px]">
                        {" sha256:ee81...440c • "}
                        <span className="text-tertiary underline">{"AFI-001"}</span>
                      </td>
                    </tr>
                    <tr className="hover:bg-surface-container/60 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-medium text-tertiary">
                        {" TX-AFI-FEE-002 "}
                        <span className="block font-body-sm text-body-sm text-outline font-sans">{"Hoa hồng sàn 5% (ORD-002)"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-semibold bg-tertiary/10 text-tertiary">{" Platform Revenue (Fee) "}</span>
                      </td>
                      <td className="py-3.5 px-4 text-on-surface">
                        {" Nexus Midnight Auction "}
                        <span className="block text-outline font-body-sm text-body-sm">{"Thu nhập vận hành sàn"}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-tertiary">{" 15.000 ₫ "}</td>
                      <td className="py-3.5 px-4 text-on-surface-variant font-mono text-[13px]">
                        {" 2025-03-24 22:40:18 "}
                        <span className="block text-outline text-[11px]">{"UTC: 15:40:18"}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-outline hover:text-primary transition-colors cursor-pointer text-[12px]">
                        {" sha256:8892...dd51 • "}
                        <span className="text-tertiary underline">{"AFI-001"}</span>
                      </td>
                    </tr>
                    <tr className="hover:bg-surface-container/60 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-medium text-primary-fixed-dim">
                        {" TX-AFI-HLD-002 "}
                        <span className="block font-body-sm text-body-sm text-outline font-sans">{"Tiền hàng ký quỹ (ORD-002)"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-semibold bg-surface-container-high text-primary-fixed-dim">{" Seller Held Escrow "}</span>
                      </td>
                      <td className="py-3.5 px-4 text-on-surface">
                        {" Analog House Gallery "}
                        <span className="block text-outline font-body-sm text-body-sm">{"Ví ký quỹ tạm khóa"}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-primary-fixed-dim">{" 285.000 ₫ "}</td>
                      <td className="py-3.5 px-4 text-on-surface-variant font-mono text-[13px]">
                        {" 2025-03-24 22:40:18 "}
                        <span className="block text-outline text-[11px]">{"UTC: 15:40:18"}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-outline hover:text-primary transition-colors cursor-pointer text-[12px]">
                        {" sha256:45bc...9134 • "}
                        <span className="text-tertiary underline">{"AFI-001"}</span>
                      </td>
                    </tr>
                    <tr className="hover:bg-surface-container/60 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-medium text-error">
                        {" TX-AFI-RFD-099 "}
                        <span className="block font-body-sm text-body-sm text-outline font-sans">{"Hoàn trả đơn lỗi PG-REF-09"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-semibold bg-error/10 text-error">{" Succeeded Refund "}</span>
                      </td>
                      <td className="py-3.5 px-4 text-on-surface">
                        {" Người mua: Trần Đình Khôi "}
                        <span className="block text-outline font-body-sm text-body-sm">{"Hoàn qua cổng Napas"}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-error">{" -1.115.000 ₫ "}</td>
                      <td className="py-3.5 px-4 text-on-surface-variant font-mono text-[13px]">
                        {" 2025-03-24 20:12:44 "}
                        <span className="block text-outline text-[11px]">{"UTC: 13:12:44"}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-outline hover:text-primary transition-colors cursor-pointer text-[12px]">
                        {" sha256:90d1...338a • "}
                        <span className="text-tertiary underline">{"AFI-001"}</span>
                      </td>
                    </tr>
                    <tr className="hover:bg-surface-container/60 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-medium text-secondary">
                        {" TX-AFI-REC-804 "}
                        <span className="block font-body-sm text-body-sm text-outline font-sans">{"Truy thu phạt trễ hàng SLA-24h"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-semibold bg-secondary/10 text-secondary">{" Recovery Receivable "}</span>
                      </td>
                      <td className="py-3.5 px-4 text-on-surface">
                        {" Xưởng Gốm Hương Vân "}
                        <span className="block text-outline font-body-sm text-body-sm">{"Khấu trừ chu kỳ payout tới"}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-secondary">{" +4.850.000 ₫ "}</td>
                      <td className="py-3.5 px-4 text-on-surface-variant font-mono text-[13px]">
                        {" 2025-03-24 18:30:00 "}
                        <span className="block text-outline text-[11px]">{"UTC: 11:30:00"}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-outline hover:text-primary transition-colors cursor-pointer text-[12px]">
                        {" sha256:663f...e829 • "}
                        <span className="text-tertiary underline">{"AFI-001"}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 text-on-surface-variant font-label-sm text-label-sm">
                <div className="flex items-center gap-2">
                  <span>{"Hiển thị 8 / 2.418 bản ghi sổ cái"}</span>
                  {" "}
                  <span className="text-outline">{"•"}</span>
                  {" "}
                  <span className="text-primary font-mono">{"Thời gian sinh dữ liệu: 14ms"}</span>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button className="px-3 py-1.5 rounded bg-surface-container hover:bg-surface-container-high text-on-surface transition-colors flex items-center gap-1" type="button">
                    <span className="material-symbols-outlined text-[16px]">{"chevron_left"}</span>
                    {" Trước "}
                  </button>
                  {" "}
                  <span className="px-3 py-1.5 rounded bg-surface-container-high text-primary font-mono font-semibold">{"1"}</span>
                  {" "}
                  <button className="px-3 py-1.5 rounded bg-surface-container hover:bg-surface-container-high text-on-surface transition-colors flex items-center gap-1" type="button">
                    {" Sau "}
                    <span className="material-symbols-outlined text-[16px]">{"chevron_right"}</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-surface-container-low flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-inner text-on-surface-variant">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded bg-surface-container-high flex items-center justify-center text-primary shrink-0">
                  <span className="material-symbols-outlined text-[16px]">{"lock"}</span>
                </div>
                <p className="font-label-sm text-label-sm tracking-wide">{" Báo cáo quản trị tài chính nội bộ • Chuẩn mực kiểm toán bất biến SRS v2.0 • Dữ liệu mã hóa SHA-256 "}</p>
              </div>
              <div className="flex items-center gap-4 text-outline font-label-sm text-label-sm">
                <span className="font-mono">{"LEDGER-BLOCK: #AFI-88204-VN"}</span>
                {" "}
                <span>
                  {"Xác thực bởi: "}
                  <span className="text-primary font-medium">{"Head of Finance"}</span>
                </span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>);
}
