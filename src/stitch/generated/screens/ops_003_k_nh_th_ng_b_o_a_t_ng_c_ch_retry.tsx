/* GENERATED from designs/stitch/source/ops_003_k_nh_th_ng_b_o_a_t_ng_c_ch_retry/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 f500ebcbf50be9b5 */
/* eslint-disable */
export const meta = {"id":"ops_003_k_nh_th_ng_b_o_a_t_ng_c_ch_retry","label":"KÊNH PHÁT THÔNG BÁO & CƠ CHẾ THỬ LẠI ĐA TẦNG","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-background font-body-md text-body-md text-on-surface antialiased" data-screen="ops_003_k_nh_th_ng_b_o_a_t_ng_c_ch_retry">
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
            <div className="relative overflow-hidden rounded-xl bg-surface-container-low p-6 lg:p-8 shadow-xl">
              <div className="absolute -right-24 -top-24 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 relative z-10">
                <div className="space-y-2 max-w-3xl">
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-0.5 rounded bg-primary/10 text-primary font-label-sm text-label-sm uppercase tracking-widest font-mono">{"SRS v2.0 Compliance"}</span>
                    {" "}
                    <span className="w-1 h-1 rounded-full bg-outline"></span>
                    {" "}
                    <span className="text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">{"Module OPS-003"}</span>
                  </div>
                  <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">{"KÊNH PHÁT THÔNG BÁO & CƠ CHẾ THỬ LẠI ĐA TẦNG"}</h1>
                  <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">{" Kiến trúc điều phối truyền tin tin cậy: Cam kết bảo toàn giao dịch đấu giá với bảng lưu trữ In-App kiên cố, cơ chế giãn cách số mũ (Exponential Backoff) tối đa 3 chu kỳ và khoá cổng SMS tránh rủi ro chi phí & lừa đảo viễn thông. "}</p>
                </div>
                <div className="flex items-center gap-3 bg-surface-container-lowest p-3.5 rounded-lg shrink-0">
                  <div className="flex flex-col pr-4 border-r border-surface-variant">
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Trạng Thái Dispatcher"}</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-tertiary animate-pulse"></span>
                      {" "}
                      <span className="font-label-md text-label-md font-semibold text-tertiary">{"BÌNH THƯỜNG (0 DLQ LOCK)"}</span>
                    </div>
                  </div>
                  <div className="flex flex-col pl-2">
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Thông lượng 24h"}</span>
                    {" "}
                    <span className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                      {"4.120 "}
                      <span className="font-body-sm text-body-sm text-on-surface-variant font-normal">{"tin"}</span>
                    </span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 mt-6 pt-6 bg-surface-container-lowest/50 -mx-6 lg:-mx-8 -mb-6 lg:-mb-8 px-6 lg:px-8 py-4">
                <div className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-primary text-[18px] shrink-0 mt-0.5">{"verified_user"}</span>
                  <div className="flex flex-col">
                    <span className="font-label-md text-label-md font-semibold text-on-surface">{"Durable In-App: BẮT BUỘC"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"PostgreSQL Ledger lưu trữ vĩnh viễn"}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-secondary text-[18px] shrink-0 mt-0.5">{"mark_email_read"}</span>
                  <div className="flex flex-col">
                    <span className="font-label-md text-label-md font-semibold text-on-surface">{"Email: Thử Nghiệm Sandbox"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"SMTP Sandbox giả lập, latency 120ms"}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-tertiary text-[18px] shrink-0 mt-0.5">{"notifications_active"}</span>
                  <div className="flex flex-col">
                    <span className="font-label-md text-label-md font-semibold text-on-surface">{"Web Push: Bổ Trợ (Fallback)"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"Firebase FCM chuyển phát tức thời"}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-error text-[18px] shrink-0 mt-0.5">{"phonelink_erase"}</span>
                  <div className="flex flex-col">
                    <span className="font-label-md text-label-md font-semibold text-error">{"SMS: KHÓA HOÀN TOÀN"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"Chặn lạm dụng & giả mạo Brandname"}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="rounded-xl bg-surface-container-low p-5 flex flex-col justify-between shadow-md relative overflow-hidden group">
                <div className="absolute top-0 left-0 h-1 w-full bg-primary"></div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[20px]">{"database"}</span>
                    </div>
                    <span className="font-label-lg text-label-lg font-semibold text-on-surface">{"In-App Durable"}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-tertiary bg-tertiary/10 font-label-sm text-label-sm font-semibold uppercase">{"100% HOẠT ĐỘNG"}</span>
                </div>
                <div className="space-y-1 mb-4">
                  <div className="flex items-baseline justify-between">
                    <span className="font-display-lg text-[32px] leading-tight font-semibold text-primary">{"4.120"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-tertiary">{"0 thất bại"}</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">{"Bảng Postgres Partitioned • ACID Guaranteed"}</p>
                </div>
                <div className="pt-3 bg-surface-container-lowest -mx-5 -mb-5 px-5 pb-3 text-on-surface-variant font-label-sm text-label-sm flex items-center justify-between">
                  <span>{"Độ trễ cam kết"}</span>
                  {" "}
                  <span className="font-mono text-on-surface">{"≤ 8ms"}</span>
                </div>
              </div>
              <div className="rounded-xl bg-surface-container-low p-5 flex flex-col justify-between shadow-md relative overflow-hidden group">
                <div className="absolute top-0 left-0 h-1 w-full bg-secondary"></div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center text-secondary">
                      <span className="material-symbols-outlined text-[20px]">{"mail"}</span>
                    </div>
                    <span className="font-label-lg text-label-lg font-semibold text-on-surface">{"Email Provider"}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-secondary bg-secondary/10 font-label-sm text-label-sm font-semibold uppercase">{"SANDBOX ACTIVE"}</span>
                </div>
                <div className="space-y-1 mb-4">
                  <div className="flex items-baseline justify-between">
                    <span className="font-display-lg text-[32px] leading-tight font-semibold text-on-surface">{"1.842"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-secondary">{"SMTP Mock"}</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">{"Mailhog Cluster • Cách ly môi trường thực"}</p>
                </div>
                <div className="pt-3 bg-surface-container-lowest -mx-5 -mb-5 px-5 pb-3 text-on-surface-variant font-label-sm text-label-sm flex items-center justify-between">
                  <span>{"Độ trễ trung bình"}</span>
                  {" "}
                  <span className="font-mono text-on-surface">{"120ms"}</span>
                </div>
              </div>
              <div className="rounded-xl bg-surface-container-low p-5 flex flex-col justify-between shadow-md relative overflow-hidden group">
                <div className="absolute top-0 left-0 h-1 w-full bg-tertiary"></div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-tertiary/10 flex items-center justify-center text-tertiary">
                      <span className="material-symbols-outlined text-[20px]">{"send_to_mobile"}</span>
                    </div>
                    <span className="font-label-lg text-label-lg font-semibold text-on-surface">{"Web Push (FCM)"}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-tertiary bg-tertiary/10 font-label-sm text-label-sm font-semibold uppercase">{"SẴN SÀNG"}</span>
                </div>
                <div className="space-y-1 mb-4">
                  <div className="flex items-baseline justify-between">
                    <span className="font-display-lg text-[32px] leading-tight font-semibold text-on-surface">{"98.2%"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-tertiary">{"3.921 phát"}</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">{"HTTP/2 Multiplex • Hỗ trợ token hết hạn"}</p>
                </div>
                <div className="pt-3 bg-surface-container-lowest -mx-5 -mb-5 px-5 pb-3 text-on-surface-variant font-label-sm text-label-sm flex items-center justify-between">
                  <span>{"Hàng đợi phân phát"}</span>
                  {" "}
                  <span className="font-mono text-on-surface">{"14 tác vụ"}</span>
                </div>
              </div>
              <div className="rounded-xl bg-surface-container-low p-5 flex flex-col justify-between shadow-md relative overflow-hidden group opacity-85">
                <div className="absolute top-0 left-0 h-1 w-full bg-error"></div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-error/10 flex items-center justify-center text-error">
                      <span className="material-symbols-outlined text-[20px]">{"sms_failed"}</span>
                    </div>
                    <span className="font-label-lg text-label-lg font-semibold text-on-surface">{"SMS Gateway"}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-error bg-error/10 font-label-sm text-label-sm font-semibold uppercase">{"TẮT HOÀN TOÀN"}</span>
                </div>
                <div className="space-y-1 mb-4">
                  <div className="flex items-baseline justify-between">
                    <span className="font-display-lg text-[32px] leading-tight font-semibold text-outline">{"0 VNĐ"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-error">{"Chặn cưỡng chế"}</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">{"Chỉ thị SRS v2.0: Tiết kiệm chi phí & Telco Fraud"}</p>
                </div>
                <div className="pt-3 bg-surface-container-lowest -mx-5 -mb-5 px-5 pb-3 text-on-surface-variant font-label-sm text-label-sm flex items-center justify-between">
                  <span>{"Cổng viễn thông"}</span>
                  {" "}
                  <span className="font-mono text-error">{"DISCONNECTED"}</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 rounded-xl bg-surface-container-low p-6 shadow-md flex flex-col justify-between">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="font-headline-sm text-headline-sm font-semibold text-primary">{"Cơ Chế Trì Hoãn & Giới Hạn Thử Lại (Exponential Backoff Flow)"}</h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"Giản đồ phân tách nhánh thử lại tự động và phong toả lỗi vĩnh viễn (DLQ) chuẩn SRS v2.0"}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-surface-container-high text-primary font-mono font-label-sm text-label-sm">{"Max Retries = 3"}</span>
                </div>
                <div className="p-6 bg-surface-container-lowest rounded-xl flex flex-col md:flex-row items-center justify-between gap-4 relative overflow-hidden">
                  <div className="flex flex-col items-center text-center p-3.5 rounded-lg bg-surface-container-high w-full md:w-36 shrink-0 z-10 shadow-sm">
                    <span className="material-symbols-outlined text-primary text-[24px] mb-1">{"bolt"}</span>
                    {" "}
                    <span className="font-label-md text-label-md font-semibold text-on-surface">{"Event Ingest"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-outline mt-0.5">{"Sự kiện giao dịch"}</span>
                  </div>
                  <div className="hidden md:flex flex-col items-center">
                    <span className="font-label-sm text-label-sm text-outline font-mono">{"1st Try"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-outline">{"arrow_forward"}</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-3.5 rounded-lg bg-surface-container-high w-full md:w-36 shrink-0 z-10 shadow-sm">
                    <span className="material-symbols-outlined text-secondary text-[24px] mb-1">{"sync"}</span>
                    {" "}
                    <span className="font-label-md text-label-md font-semibold text-on-surface">{"Lần 1: Delay 2s"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-outline mt-0.5">{"Transient Check"}</span>
                  </div>
                  <div className="hidden md:flex flex-col items-center">
                    <span className="font-label-sm text-label-sm text-outline font-mono">{"2nd Try"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-outline">{"arrow_forward"}</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-3.5 rounded-lg bg-surface-container-high w-full md:w-36 shrink-0 z-10 shadow-sm">
                    <span className="material-symbols-outlined text-secondary text-[24px] mb-1">{"timelapse"}</span>
                    {" "}
                    <span className="font-label-md text-label-md font-semibold text-on-surface">{"Lần 2: Delay 8s"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-outline mt-0.5">{"Exponential Backoff"}</span>
                  </div>
                  <div className="hidden md:flex flex-col items-center">
                    <span className="font-label-sm text-label-sm text-outline font-mono">{"3rd Try"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-outline">{"arrow_forward"}</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-3.5 rounded-lg bg-surface-container-high w-full md:w-36 shrink-0 z-10 shadow-sm">
                    <span className="material-symbols-outlined text-secondary text-[24px] mb-1">{"hourglass_bottom"}</span>
                    {" "}
                    <span className="font-label-md text-label-md font-semibold text-on-surface">{"Lần 3: Delay 32s"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-outline mt-0.5">{"Final Transient"}</span>
                  </div>
                  <div className="hidden md:flex flex-col items-center">
                    <span className="material-symbols-outlined text-error">{"arrow_forward"}</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-3.5 rounded-lg bg-error-container/40 text-on-error-container w-full md:w-40 shrink-0 z-10 shadow-sm">
                    <span className="material-symbols-outlined text-error text-[24px] mb-1">{"rule_folder"}</span>
                    {" "}
                    <span className="font-label-md text-label-md font-semibold text-error">{"DLQ ARCHIVE"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">{"Permanent Failure"}</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between text-on-surface-variant font-body-sm text-body-sm mt-4 pt-4 border-t border-surface-container-high">
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                    {"In-App Notification luôn được ghi thành công độc lập trước khi gửi ra kênh phụ"}
                  </span>
                  {" "}
                  <span className="font-mono text-outline">{"Jitter Factor: ±150ms"}</span>
                </div>
              </div>
              <div className="rounded-xl bg-surface-container-low p-6 shadow-md flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-headline-sm text-headline-sm font-semibold text-primary">{"Bộ Giả Lập Kênh & Sự Cố"}</h2>
                    <span className="w-2 h-2 rounded-full bg-secondary animate-ping"></span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mb-6">{" Kích hoạt trực tiếp các kịch bản thực thi để kiểm thử phản ứng của Worker Pool và hành vi cơ chế Backoff. "}</p>
                  <div className="space-y-3">
                    <button className="w-full flex items-center justify-between p-3.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest transition-all text-left group" id="btn-sim-normal" type="button">
                      <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined text-primary group-hover:scale-110 transition-transform">{"send"}</span>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md font-semibold text-on-surface">{"Gửi Giả Lập Đến Người Mua An"}</span>
                          {" "}
                          <span className="font-body-sm text-body-sm text-outline">{"Kênh In-App + Email Test song song"}</span>
                        </div>
                      </div>
                      <span className="material-symbols-outlined text-outline text-[18px]">{"play_arrow"}</span>
                    </button>
                    <button className="w-full flex items-center justify-between p-3.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest transition-all text-left group" id="btn-sim-503" type="button">
                      <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined text-secondary group-hover:scale-110 transition-transform">{"wifi_off"}</span>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md font-semibold text-on-surface">{"Giả Lập Lỗi Mạng 503 Service Unavailable"}</span>
                          {" "}
                          <span className="font-body-sm text-body-sm text-outline">{"Kích hoạt chu kỳ Thử lại 3 lần"}</span>
                        </div>
                      </div>
                      <span className="material-symbols-outlined text-outline text-[18px]">{"play_arrow"}</span>
                    </button>
                    <button className="w-full flex items-center justify-between p-3.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest transition-all text-left group" id="btn-sim-400" type="button">
                      <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined text-error group-hover:scale-110 transition-transform">{"block"}</span>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md font-semibold text-on-surface">{"Giả Lập Lỗi Token 400 Invalid Token"}</span>
                          {" "}
                          <span className="font-body-sm text-body-sm text-outline">{"Đưa thẳng vào DLQ vĩnh viễn"}</span>
                        </div>
                      </div>
                      <span className="material-symbols-outlined text-outline text-[18px]">{"play_arrow"}</span>
                    </button>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-surface-container-lowest rounded-lg font-mono text-body-sm text-primary flex items-center gap-2" id="sim-feedback">
                  <span className="material-symbols-outlined text-[16px] animate-spin">{"terminal"}</span>
                  {" "}
                  <span id="sim-feedback-text">{"Console sẵn sàng nhận lệnh mô phỏng..."}</span>
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-surface-container-low p-6 shadow-xl flex flex-col space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
                <div>
                  <h2 className="font-headline-sm text-headline-sm font-semibold text-primary">{"Lịch Sử Phát Thông Báo Thời Gian Thực (Dispatch Logs)"}</h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">{"Giám sát vết kiểm toán, mức độ an toàn PII và lộ trình phân bổ tin trên từng kênh"}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="px-3 py-1.5 rounded-lg bg-surface-container-high flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] text-outline">{"filter_list"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-on-surface">{"Lọc: Tất cả kênh"}</span>
                  </div>
                  <button className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md font-semibold flex items-center gap-1.5 hover:bg-primary-fixed-dim transition-colors" type="button">
                    <span className="material-symbols-outlined text-[18px]">{"refresh"}</span>
                    {" Làm mới bảng "}
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto rounded-lg">
                <table className="w-full text-left font-body-sm text-body-sm">
                  <thead className="bg-surface-container-lowest text-on-surface-variant uppercase font-label-sm text-label-sm tracking-wider">
                    <tr>
                      <th className="py-3 px-4">{"Mã Dispatch ID"}</th>
                      <th className="py-3 px-4">{"Người Nhận (Masked PII)"}</th>
                      <th className="py-3 px-4">{"Loại Sự Kiện"}</th>
                      <th className="py-3 px-4">{"Kênh Thực Thi"}</th>
                      <th className="py-3 px-4">{"Số Lần Thử"}</th>
                      <th className="py-3 px-4">{"Trạng Thái Kênh"}</th>
                      <th className="py-3 px-4 text-right">{"Thời Gian (GMT+7)"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-variant/40 bg-surface-container-low text-on-surface" id="dispatch-logs-body">
                    <tr className="hover:bg-surface-container-high/60 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-medium text-primary">{"NTF-202409-8819"}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-on-surface">{"An (Nhà sưu tập)"}</span>
                          {" "}
                          <span className="font-mono text-outline font-label-sm text-label-sm">{"0908***456"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-primary bg-primary/10 font-label-sm text-label-sm font-semibold">{"AUCTION_WINNER_24H"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded bg-surface-container-highest text-on-surface font-label-sm text-label-sm">{"In-App"}</span>
                          {" "}
                          <span className="px-2 py-0.5 rounded bg-surface-container-highest text-secondary font-label-sm text-label-sm">{"Email"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <span className="text-tertiary font-semibold">{"1 / 3"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-tertiary-container/30 text-tertiary font-label-sm text-label-sm font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                          {" DELIVERED "}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-outline">{"23:41:02"}</td>
                    </tr>
                    <tr className="hover:bg-surface-container-high/60 transition-colors bg-secondary-container/10">
                      <td className="py-3.5 px-4 font-mono font-medium text-secondary">{"NTF-202409-8820"}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-on-surface">{"Linh B."}</span>
                          {" "}
                          <span className="font-mono text-outline font-label-sm text-label-sm">{"0912***991"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-on-surface bg-surface-container-highest font-label-sm text-label-sm font-semibold">{"ORDER_CONFIRMED"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded bg-surface-container-highest text-on-surface font-label-sm text-label-sm">{"In-App"}</span>
                          {" "}
                          <span className="px-2 py-0.5 rounded bg-surface-container-highest text-tertiary font-label-sm text-label-sm">{"Push FCM"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <span className="text-secondary font-semibold">{"2 / 3"}</span>
                        {" "}
                        <span className="text-outline text-label-sm text-label-sm">{"(Lần 2 sau 8s)"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-secondary-container/50 text-secondary font-label-sm text-label-sm font-semibold animate-pulse">
                          <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                          {" RETRY_PENDING "}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-outline">{"23:41:40"}</td>
                    </tr>
                    <tr className="hover:bg-surface-container-high/60 transition-colors bg-error-container/10">
                      <td className="py-3.5 px-4 font-mono font-medium text-error">{"NTF-202409-8815"}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-on-surface">{"Trần H. (Khách VIP)"}</span>
                          {" "}
                          <span className="font-mono text-outline font-label-sm text-label-sm">{"0983***102"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-error bg-error/10 font-label-sm text-label-sm font-semibold">{"SHIPMENT_OUT"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded bg-surface-container-highest text-on-surface font-label-sm text-label-sm">{"In-App (Lưu OK)"}</span>
                          {" "}
                          <span className="px-2 py-0.5 rounded bg-surface-container-highest text-error font-label-sm text-label-sm">{"Push FCM (Lỗi)"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <span className="text-error font-semibold">{"3 / 3"}</span>
                        {" "}
                        <span className="text-outline text-label-sm text-label-sm">{"(Hết lượt thử)"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-error-container text-on-error font-label-sm text-label-sm font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-on-error"></span>
                          {" PERMANENT_FAILED "}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-outline">{"23:38:15"}</td>
                    </tr>
                    <tr className="hover:bg-surface-container-high/60 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-medium text-primary">{"NTF-202409-8812"}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-on-surface">{"Bảo K."}</span>
                          {" "}
                          <span className="font-mono text-outline font-label-sm text-label-sm">{"0944***888"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-secondary bg-secondary/10 font-label-sm text-label-sm font-semibold">{"DISPUTE_OPENED"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded bg-surface-container-highest text-on-surface font-label-sm text-label-sm">{"In-App"}</span>
                          {" "}
                          <span className="px-2 py-0.5 rounded bg-surface-container-highest text-secondary font-label-sm text-label-sm">{"Email"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <span className="text-tertiary font-semibold">{"1 / 3"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-tertiary-container/30 text-tertiary font-label-sm text-label-sm font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                          {" DELIVERED "}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-outline">{"23:35:49"}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-surface-container-lowest flex flex-col md:flex-row items-center justify-between gap-4 text-on-surface-variant font-body-sm text-body-sm">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-[20px]">{"shield"}</span>
                {" "}
                <span>
                  {"Hệ thống truyền thông tin cậy • "}
                  <strong>{"SRS v2.0 Midnight Engine"}</strong>
                  {" • Chuẩn bảo mật PII & Khử trùng lặp Idempotency Key"}
                </span>
              </div>
              <div className="flex items-center gap-4 text-outline font-mono font-label-sm text-label-sm">
                <span>{"Backoff: Exponential"}</span>
                {" "}
                <span>{"•"}</span>
                {" "}
                <span>{"SMS: Enforced OFF"}</span>
                {" "}
                <span>{"•"}</span>
                {" "}
                <span className="text-tertiary">{"PG Durable Commit: OK"}</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>);
}
