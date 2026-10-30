/* GENERATED from designs/stitch/source/ops_002_job_queue_lease_dlq_replay/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 e1a54a6ccdc0721f */
/* eslint-disable */
export const meta = {"id":"ops_002_job_queue_lease_dlq_replay","label":"Hàng Đợi Xử Lý Nền & Quản Trị Dead Letter Queue","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-background font-body-md text-body-md text-on-surface antialiased" data-screen="ops_002_job_queue_lease_dlq_replay">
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
            <div className="relative overflow-hidden rounded-xl bg-surface-container-high px-6 py-4 shadow-xl">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-error/5 pointer-events-none"></div>
              <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-primary shrink-0 shadow-md">
                    <span className="material-symbols-outlined text-[20px]">{"warning_amber"}</span>
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-bold">{"MÔI TRƯỜNG GIẢ LẬP THỜI GIAN THỬ NGHIỆM"}</span>
                      {" "}
                      <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-primary-container/20 text-primary">{"DEMO SIMULATION CLOCK"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{" Cơ chế giả lập dịch chuyển thời gian chỉ áp dụng logic tại tầng ứng dụng (Application Level). Tuyệt đối không can thiệp đồng hồ hệ điều hành máy chủ và dịch vụ đồng bộ NTP nền tảng. "}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                  <div className="px-3 py-1.5 rounded-lg bg-surface-container-lowest flex items-center gap-2 text-on-surface">
                    <span className="material-symbols-outlined text-tertiary text-[16px]">{"timer"}</span>
                    {" "}
                    <span className="font-mono font-label-md text-label-md tracking-wider">{"OFFSET: +00:00:00.000"}</span>
                  </div>
                  <button className="px-3 py-1.5 rounded-lg bg-surface-variant hover:bg-surface-bright text-on-surface font-label-md text-label-md transition-all flex items-center gap-1.5" type="button">
                    <span className="material-symbols-outlined text-[16px]">{"chevron_forward"}</span>
                    {" "}
                    <span>{"Khôi Phục NTP"}</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 pb-2">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-semibold">{"OPS-002 • KIẾN TRÚC OUTBOX & ĐỘC QUYỀN KHÓA LEASE"}</span>
                  {" "}
                  <span className="w-1.5 h-1.5 rounded-full bg-outline"></span>
                  {" "}
                  <span className="font-mono text-[11px] text-tertiary tracking-wider uppercase">{"IMMUTABLE JOB PIPELINE"}</span>
                </div>
                <h1 className="font-headline-lg text-headline-lg text-on-surface font-semibold tracking-tight">{" Hàng Đợi Xử Lý Nền & Quản Trị Dead Letter Queue "}</h1>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-3xl">{" Hệ thống giám sát phân phối luồng công việc thời gian thực, cơ chế giữ quyền xử lý độc quyền (Lease Locks), thuật toán khử lặp Idempotency và phòng tuyến phục hồi Dead Letter Queue (DLQ). "}</p>
              </div>
              <div className="flex items-center gap-3 p-2 bg-surface-container-low rounded-xl shadow-lg shrink-0">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-container">
                  <span className="w-2.5 h-2.5 rounded-full bg-tertiary animate-pulse"></span>
                  {" "}
                  <span className="font-label-md text-label-md text-on-surface font-medium">{"Cluster Healthy"}</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-container-lowest">
                  <span className="material-symbols-outlined text-primary text-[16px]">{"lock_reset"}</span>
                  {" "}
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    {"Lease TTL: "}
                    <strong className="text-on-surface font-mono">{"30s"}</strong>
                  </span>
                </div>
                <button className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-fixed-dim text-on-primary font-label-md text-label-md font-semibold tracking-wider uppercase transition-all shadow flex items-center gap-2" type="button">
                  <span className="material-symbols-outlined text-[16px]">{"refresh"}</span>
                  {" "}
                  <span>{"Đồng Bộ Telemetry"}</span>
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="rounded-xl bg-surface-container-low p-5 flex flex-col justify-between shadow-xl relative overflow-hidden group hover:bg-surface-container transition-all">
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider">{"Lease Workers"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-[18px] text-primary">{"dns"}</span>
                </div>
                <div className="mt-4 mb-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-headline-xl text-headline-xl text-on-surface font-semibold font-mono">{"04"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-tertiary uppercase font-medium">{"Nodes Active"}</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 truncate">{"alpha-01, 02 • beta-01, 02"}</p>
                </div>
                <div className="h-1.5 w-full bg-surface-container-lowest rounded-full overflow-hidden mt-2">
                  <div className="h-full bg-tertiary rounded-full w-full"></div>
                </div>
              </div>
              <div className="rounded-xl bg-surface-container-low p-5 flex flex-col justify-between shadow-xl relative overflow-hidden group hover:bg-surface-container transition-all">
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider">{"Queue Backlog"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-[18px] text-secondary">{"pending_actions"}</span>
                </div>
                <div className="mt-4 mb-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-headline-xl text-headline-xl text-on-surface font-semibold font-mono">{"12"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-medium">{"Jobs Pending"}</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"Lưu lượng bình ổn định danh"}</p>
                </div>
                <div className="h-1.5 w-full bg-surface-container-lowest rounded-full overflow-hidden mt-2">
                  <div className="h-full bg-secondary rounded-full w-1/4"></div>
                </div>
              </div>
              <div className="rounded-xl bg-surface-container-low p-5 flex flex-col justify-between shadow-xl relative overflow-hidden group hover:bg-surface-container transition-all">
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider">{"Oldest Job Age"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-[18px] text-tertiary">{"history_toggle_off"}</span>
                </div>
                <div className="mt-4 mb-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-headline-xl text-headline-xl text-on-surface font-semibold font-mono">{"18s"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-tertiary uppercase font-medium">{"Healthy"}</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"Ngưỡng SLA an toàn (< 180s)"}</p>
                </div>
                <div className="h-1.5 w-full bg-surface-container-lowest rounded-full overflow-hidden mt-2">
                  <div className="h-full bg-tertiary rounded-full w-[10%]"></div>
                </div>
              </div>
              <div className="rounded-xl bg-surface-container-low p-5 flex flex-col justify-between shadow-xl relative overflow-hidden group hover:bg-surface-container transition-all">
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider">{"Tỷ Lệ Xử Lý"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-[18px] text-primary">{"task_alt"}</span>
                </div>
                <div className="mt-4 mb-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-headline-xl text-headline-xl text-on-surface font-semibold font-mono">{"99.85%"}</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-tertiary mt-1 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">{"trending_up"}</span>
                    {" +0.03% so với phiên trước "}
                  </p>
                </div>
                <div className="h-1.5 w-full bg-surface-container-lowest rounded-full overflow-hidden mt-2">
                  <div className="h-full bg-primary rounded-full w-[99.8%]"></div>
                </div>
              </div>
              <div className="rounded-xl bg-error-container/20 p-5 flex flex-col justify-between shadow-xl relative overflow-hidden group hover:bg-error-container/30 transition-all">
                <div className="flex items-center justify-between text-error">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider font-semibold">{"DLQ Trọng Yếu"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-[18px]">{"report"}</span>
                </div>
                <div className="mt-4 mb-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-headline-xl text-headline-xl text-error font-semibold font-mono">{"02"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-error font-medium uppercase">{"Cần can thiệp"}</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"Đã cạn 5/5 lần retry tự động"}</p>
                </div>
                <div className="h-1.5 w-full bg-surface-container-lowest rounded-full overflow-hidden mt-2">
                  <div className="h-full bg-error rounded-full w-2/5"></div>
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-surface-container-low p-6 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary text-[20px]">{"hub"}</span>
                  <h2 className="font-headline-sm text-headline-sm text-on-surface font-medium tracking-tight">{" Hạ Tầng Worker Nodes & Phân Bổ Tải Khóa Độc Quyền (Lease Ring) "}</h2>
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{" Thuật toán phân tán: Distributed Pessimistic Lock with TTL Guard "}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-surface-container flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-tertiary"></span>
                      {" "}
                      <span className="font-mono font-label-md text-label-md text-on-surface font-semibold">{"worker-node-alpha-01"}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-tertiary-container/30 text-tertiary">{"ONLINE"}</span>
                  </div>
                  <div className="space-y-1.5 text-body-sm text-on-surface-variant font-mono">
                    <div className="flex justify-between">
                      <span className="text-outline">{"Heartbeat:"}</span>
                      {" "}
                      <span className="text-on-surface">{"500ms trước"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-outline">{"Lease Jobs:"}</span>
                      {" "}
                      <span className="text-primary font-semibold">{"4 active leases"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-outline">{"CPU/RAM:"}</span>
                      {" "}
                      <span className="text-on-surface">{"18.4% / 42.1%"}</span>
                    </div>
                  </div>
                  <div className="pt-2 flex items-center justify-between text-label-sm font-label-sm text-on-surface-variant bg-surface-container-lowest px-2.5 py-1.5 rounded-lg">
                    <span>{"Khối lượng throughput"}</span>
                    {" "}
                    <span className="text-tertiary font-mono font-semibold">{"142 jobs/min"}</span>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-surface-container flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-tertiary"></span>
                      {" "}
                      <span className="font-mono font-label-md text-label-md text-on-surface font-semibold">{"worker-node-alpha-02"}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-tertiary-container/30 text-tertiary">{"ONLINE"}</span>
                  </div>
                  <div className="space-y-1.5 text-body-sm text-on-surface-variant font-mono">
                    <div className="flex justify-between">
                      <span className="text-outline">{"Heartbeat:"}</span>
                      {" "}
                      <span className="text-on-surface">{"320ms trước"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-outline">{"Lease Jobs:"}</span>
                      {" "}
                      <span className="text-primary font-semibold">{"3 active leases"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-outline">{"CPU/RAM:"}</span>
                      {" "}
                      <span className="text-on-surface">{"22.8% / 39.5%"}</span>
                    </div>
                  </div>
                  <div className="pt-2 flex items-center justify-between text-label-sm font-label-sm text-on-surface-variant bg-surface-container-lowest px-2.5 py-1.5 rounded-lg">
                    <span>{"Khối lượng throughput"}</span>
                    {" "}
                    <span className="text-tertiary font-mono font-semibold">{"168 jobs/min"}</span>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-surface-container flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-tertiary"></span>
                      {" "}
                      <span className="font-mono font-label-md text-label-md text-on-surface font-semibold">{"worker-node-beta-01"}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-tertiary-container/30 text-tertiary">{"ONLINE"}</span>
                  </div>
                  <div className="space-y-1.5 text-body-sm text-on-surface-variant font-mono">
                    <div className="flex justify-between">
                      <span className="text-outline">{"Heartbeat:"}</span>
                      {" "}
                      <span className="text-on-surface">{"110ms trước"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-outline">{"Lease Jobs:"}</span>
                      {" "}
                      <span className="text-primary font-semibold">{"3 active leases"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-outline">{"CPU/RAM:"}</span>
                      {" "}
                      <span className="text-on-surface">{"14.1% / 31.0%"}</span>
                    </div>
                  </div>
                  <div className="pt-2 flex items-center justify-between text-label-sm font-label-sm text-on-surface-variant bg-surface-container-lowest px-2.5 py-1.5 rounded-lg">
                    <span>{"Khối lượng throughput"}</span>
                    {" "}
                    <span className="text-tertiary font-mono font-semibold">{"95 jobs/min"}</span>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-surface-container flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-tertiary"></span>
                      {" "}
                      <span className="font-mono font-label-md text-label-md text-on-surface font-semibold">{"worker-node-beta-02"}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-tertiary-container/30 text-tertiary">{"ONLINE"}</span>
                  </div>
                  <div className="space-y-1.5 text-body-sm text-on-surface-variant font-mono">
                    <div className="flex justify-between">
                      <span className="text-outline">{"Heartbeat:"}</span>
                      {" "}
                      <span className="text-on-surface">{"890ms trước"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-outline">{"Lease Jobs:"}</span>
                      {" "}
                      <span className="text-primary font-semibold">{"2 active leases"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-outline">{"CPU/RAM:"}</span>
                      {" "}
                      <span className="text-on-surface">{"11.7% / 28.4%"}</span>
                    </div>
                  </div>
                  <div className="pt-2 flex items-center justify-between text-label-sm font-label-sm text-on-surface-variant bg-surface-container-lowest px-2.5 py-1.5 rounded-lg">
                    <span>{"Khối lượng throughput"}</span>
                    {" "}
                    <span className="text-tertiary font-mono font-semibold">{"88 jobs/min"}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-surface-container-low p-6 shadow-xl space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-primary text-[20px]">{"tune"}</span>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface font-medium tracking-tight">{" Quản Lý Khóa Độc Quyền & Khử Trùng Lặp (Idempotency Pipeline) "}</h2>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{" Giám sát trực tiếp các tác vụ đang thực thi, giải thuật Exponential Backoff (1s → 2s → 4s → 8s → 16s) và kiểm soát trùng lặp theo khóa. "}</p>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">{"search"}</span>
                    {" "}
                    <input className="pl-9 pr-4 py-2 rounded-lg bg-surface-container text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary w-64" placeholder="Tìm theo Job ID / Idempotency Key..." type="text"/>
                  </div>
                  <select className="px-3 py-2 rounded-lg bg-surface-container text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary">
                    <option>{"Tất cả trạng thái"}</option>
                    <option>{"RUNNING"}</option>
                    <option>{"WAITING"}</option>
                    <option>{"RETRY_BACKOFF"}</option>
                  </select>
                  <button className="px-3.5 py-2 rounded-lg bg-surface-variant hover:bg-surface-bright text-on-surface text-label-md font-label-md transition-colors flex items-center gap-1.5" type="button">
                    <span className="material-symbols-outlined text-[16px]">{"tune"}</span>
                    {" "}
                    <span>{"Cấu Hình Tải"}</span>
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto rounded-lg bg-surface-container-lowest mt-4 shadow-inner">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container text-outline uppercase font-label-sm text-label-sm tracking-wider">
                      <th className="py-3.5 px-4">{"Job ID & Timestamp"}</th>
                      <th className="py-3.5 px-4">{"Loại Tác Vụ (Job Type)"}</th>
                      <th className="py-3.5 px-4">{"Chủ Sở Hữu Khóa (Lease Owner)"}</th>
                      <th className="py-3.5 px-4">{"Thử Lại (Attempts)"}</th>
                      <th className="py-3.5 px-4">{"Exponential Backoff"}</th>
                      <th className="py-3.5 px-4">{"Mã Khử Trùng Lặp (Idempotency Key)"}</th>
                      <th className="py-3.5 px-4">{"Trạng Thái"}</th>
                      <th className="py-3.5 px-4 text-right">{"Thao Tác"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-container font-body-sm text-body-sm text-on-surface">
                    <tr className="hover:bg-surface-container/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-mono font-semibold text-primary">{"#JOB-NX-99410"}</span>
                          {" "}
                          <span className="text-outline text-[11px] font-mono">{"23:42:15.104"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded bg-secondary-container/40 text-secondary font-mono text-[11px] font-semibold">{" ORDER_ALLOCATION "}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 font-mono text-[12px] text-tertiary">
                          <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                          {" "}
                          <span>{"worker-node-alpha-01"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <span className="text-on-surface font-semibold">{"1"}</span>
                        <span className="text-outline">{"/5"}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-outline">
                        <span className="text-tertiary">{"Tức thời (0s)"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <code className="px-2 py-0.5 rounded bg-surface-container font-mono text-[11px] text-on-surface-variant truncate max-w-[140px]" title="idem-ord-alloc-202502-887114">{"idem-ord-alloc-202502-887114"}</code>
                          {" "}
                          <span className="material-symbols-outlined text-[14px] text-outline cursor-pointer hover:text-primary">{"content_copy"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-tertiary-container/30 text-tertiary font-mono">
                          <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span>
                          {" RUNNING "}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button className="px-2.5 py-1 rounded bg-surface-container hover:bg-surface-variant text-on-surface text-[12px] transition-colors" type="button">{" Xem Khóa "}</button>
                      </td>
                    </tr>
                    <tr className="hover:bg-surface-container/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-mono font-semibold text-primary">{"#JOB-NX-99408"}</span>
                          {" "}
                          <span className="text-outline text-[11px] font-mono">{"23:42:10.880"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded bg-primary-container/20 text-primary font-mono text-[11px] font-semibold">{" VNPAY_VERIFY "}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 font-mono text-[12px] text-outline">
                          <span className="w-1.5 h-1.5 rounded-full bg-outline"></span>
                          {" "}
                          <span>{"worker-node-beta-02"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <span className="text-primary font-semibold">{"2"}</span>
                        <span className="text-outline">{"/5"}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <span className="text-primary">{"2.0s"}</span>
                        {" "}
                        <span className="text-[11px] text-outline">{"(1s → 2s)"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <code className="px-2 py-0.5 rounded bg-surface-container font-mono text-[11px] text-on-surface-variant truncate max-w-[140px]" title="idem-pg-vnpay-tx-44919102">{"idem-pg-vnpay-tx-44919102"}</code>
                          {" "}
                          <span className="material-symbols-outlined text-[14px] text-outline cursor-pointer hover:text-primary">{"content_copy"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-primary-container/30 text-primary font-mono">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping"></span>
                          {" RETRY_BACKOFF "}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button className="px-2.5 py-1 rounded bg-surface-container hover:bg-surface-variant text-on-surface text-[12px] transition-colors" type="button">{" Xem Khóa "}</button>
                      </td>
                    </tr>
                    <tr className="hover:bg-surface-container/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-mono font-semibold text-primary">{"#JOB-NX-99395"}</span>
                          {" "}
                          <span className="text-outline text-[11px] font-mono">{"23:41:59.214"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded bg-surface-variant text-on-surface font-mono text-[11px] font-semibold">{" NOTIFICATION_DISPATCH "}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 font-mono text-[12px] text-outline">
                          <span className="w-1.5 h-1.5 rounded-full bg-outline"></span>
                          {" "}
                          <span>{"worker-node-alpha-02"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <span className="text-error font-semibold">{"4"}</span>
                        <span className="text-outline">{"/5"}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <span className="text-primary">{"8.0s"}</span>
                        {" "}
                        <span className="text-[11px] text-outline">{"(... → 4s → 8s)"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <code className="px-2 py-0.5 rounded bg-surface-container font-mono text-[11px] text-on-surface-variant truncate max-w-[140px]" title="idem-notif-push-usr-990141">{"idem-notif-push-usr-990141"}</code>
                          {" "}
                          <span className="material-symbols-outlined text-[14px] text-outline cursor-pointer hover:text-primary">{"content_copy"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-primary-container/30 text-primary font-mono">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping"></span>
                          {" RETRY_BACKOFF "}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button className="px-2.5 py-1 rounded bg-surface-container hover:bg-surface-variant text-on-surface text-[12px] transition-colors" type="button">{" Xem Khóa "}</button>
                      </td>
                    </tr>
                    <tr className="hover:bg-surface-container/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-mono font-semibold text-primary">{"#JOB-NX-99412"}</span>
                          {" "}
                          <span className="text-outline text-[11px] font-mono">{"23:42:17.001"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded bg-secondary-container/40 text-secondary font-mono text-[11px] font-semibold">{" ORDER_ALLOCATION "}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-mono text-[12px] text-outline italic">{"Chưa chiếm khóa"}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <span className="text-on-surface font-semibold">{"0"}</span>
                        <span className="text-outline">{"/5"}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-outline">
                        <span>{"Đang xếp hàng"}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <code className="px-2 py-0.5 rounded bg-surface-container font-mono text-[11px] text-on-surface-variant truncate max-w-[140px]" title="idem-ord-alloc-202502-887115">{"idem-ord-alloc-202502-887115"}</code>
                          {" "}
                          <span className="material-symbols-outlined text-[14px] text-outline cursor-pointer hover:text-primary">{"content_copy"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-surface-container text-outline font-mono">
                          <span className="w-1.5 h-1.5 rounded-full bg-outline"></span>
                          {" WAITING "}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button className="px-2.5 py-1 rounded bg-surface-container hover:bg-surface-variant text-on-surface text-[12px] transition-colors" type="button">{" Xem Khóa "}</button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between text-body-sm text-outline px-2 pt-1">
                <div className="flex items-center gap-2 font-mono text-[12px]">
                  <span className="material-symbols-outlined text-[16px] text-primary">{"schema"}</span>
                  {" "}
                  <span>{"Exponential Backoff Sequence: Delay(n) = 2^(attempt - 1) • (1s, 2s, 4s, 8s, 16s) + Jitter Randomization (±150ms)"}</span>
                </div>
                <div className="font-mono text-[12px]">
                  <span>{"Hiển thị 4 trên 12 jobs đang hoạt động"}</span>
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-surface-container-low p-6 shadow-xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-error text-[22px]">{"emergency_home"}</span>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold tracking-tight">{" Khu Vực Phân Tích & Phục Hồi Dead Letter Queue (DLQ Incident Console) "}</h2>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{" Các tác vụ đã vượt quá hạn định Retry tối đa (Max 5 lần) hoặc gặp lỗi Fatal hạ tầng. Mọi thao tác Replay yêu cầu chứng thư ký số kiểm toán bắt buộc. "}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-3 py-1 rounded bg-error-container/30 text-error font-mono font-semibold text-label-sm">{" 2 UNRESOLVED INCIDENTS "}</span>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                <div className="rounded-xl bg-surface-container p-6 shadow-2xl flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-headline-sm text-error">{"#JOB-DLQ-8821"}</span>
                          {" "}
                          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-error/20 text-error font-mono">{"POISON_PILL"}</span>
                        </div>
                        <span className="text-outline text-label-sm font-mono block">{"Failed at: 2025-02-18 23:28:44 (GMT+7)"}</span>
                      </div>
                      <span className="px-2.5 py-1 rounded bg-primary-container/20 text-primary font-mono text-[11px] font-semibold">{" VNPAY_WEBHOOK_IPN_FAIL "}</span>
                    </div>
                    <div className="p-3.5 rounded-lg bg-surface-container-lowest text-error font-mono text-[12px] space-y-1">
                      <div className="flex items-center gap-2 font-semibold">
                        <span className="material-symbols-outlined text-[16px]">{"error"}</span>
                        {" "}
                        <span>{"Gateway Timeout 504 Gateway"}</span>
                      </div>
                      <p className="text-on-surface-variant text-[11px] leading-relaxed">{" Cổng đối tác VNPAY không phản hồi HTTP ACK sau 3 lần thử lại theo cơ chế webhook retry. Remote IP: 103.20.14.88:443 timed out. "}</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-label-sm font-label-sm text-on-surface-variant">
                        <span>{"Rút gọn Payload & Chữ Ký Gốc"}</span>
                        {" "}
                        <span className="text-tertiary font-mono text-[10px]">{"SHA-256 VERIFIED"}</span>
                      </div>
                      <div className="p-3 rounded-lg bg-surface-container-lowest font-mono text-[11px] text-on-surface-variant space-y-2">
                        <div className="text-outline truncate">
                          <strong className="text-on-surface">{"HEADER_SIG:"}</strong>
                          {" "}
                          <code className="text-primary">{"a4f9c892e5917d0b3e64811f207db180f1e84"}</code>
                        </div>
                        <pre className="text-on-surface overflow-x-auto text-[11px] leading-tight"><code>{"{\n  \"vnp_TxnRef\": \"NXS_ORDER_994182\",\n  \"vnp_Amount\": \"18500000000\",\n  \"vnp_ResponseCode\": \"00\",\n  \"vnp_TransactionNo\": \"14882109\",\n  \"vnp_BankCode\": \"VCB_EBANK\"\n}"}</code></pre>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Cụm Stack Trace"}</span>
                      <div className="p-2.5 rounded-lg bg-surface-container-lowest font-mono text-[10px] text-on-surface-variant overflow-x-auto leading-relaxed">
                        <code>
                          {"at HttpClient.post (/app/node_modules/axios/dist/node.js:410:14)"}
                          <br/>
                          {"at async VNPayGateway.verifyWebhook (/app/services/afi/vnpay.ts:89:12)"}
                          <br/>
                          {"at async JobWorker.consume (/app/workers/lease-consumer.ts:142:5)"}
                        </code>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 space-y-4">
                    <div className="p-3.5 rounded-lg bg-surface-container-lowest space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="font-label-sm text-label-sm text-primary font-semibold flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[16px]">{"verified_user"}</span>
                          {" "}
                          <span>{"Lý Do Kích Hoạt Lại (Bắt buộc kiểm toán)"}</span>
                        </label>
                        {" "}
                        <span className="font-mono text-[10px] text-outline">{"ROLE: SUPERADMIN / DEVOPS"}</span>
                      </div>
                      <input className="w-full px-3 py-2 rounded bg-surface-container text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary text-[12px]" placeholder="Nhập lý do nghiệp vụ (ví dụ: VNPAY xác nhận đã phục hồi IPN server)..." type="text"/>
                      <div className="flex items-center justify-between pt-1 text-label-sm font-label-sm text-on-surface-variant">
                        <span>{"Độ trễ khi chạy lại (Custom Delay):"}</span>
                        <div className="flex items-center gap-2">
                          <button className="px-2 py-0.5 rounded bg-surface-container text-on-surface hover:text-primary" type="button">{"0s (Ngay lập tức)"}</button>
                          {" "}
                          <button className="px-2 py-0.5 rounded bg-primary-container/30 text-primary font-semibold font-mono" type="button">{"10s"}</button>
                          {" "}
                          <button className="px-2 py-0.5 rounded bg-surface-container text-on-surface hover:text-primary" type="button">{"60s"}</button>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <button className="px-3.5 py-2.5 rounded-lg bg-surface-container-highest hover:bg-surface-bright text-error font-label-md text-label-md font-medium transition-colors flex items-center gap-1.5" type="button">
                        <span className="material-symbols-outlined text-[16px]">{"delete_forever"}</span>
                        {" "}
                        <span>{"Hủy & Báo Cáo Thủ Công"}</span>
                      </button>
                      {" "}
                      <button className="px-4 py-2.5 rounded-lg bg-primary hover:bg-primary-fixed-dim text-on-primary font-label-md text-label-md font-semibold tracking-wide uppercase transition-all shadow flex items-center gap-2" type="button">
                        <span className="material-symbols-outlined text-[16px]">{"replay"}</span>
                        {" "}
                        <span>{"Kích Hoạt Replay Job"}</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-surface-container p-6 shadow-2xl flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-headline-sm text-error">{"#JOB-DLQ-8822"}</span>
                          {" "}
                          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-error/20 text-error font-mono">{"SOCKET_DROP"}</span>
                        </div>
                        <span className="text-outline text-label-sm font-mono block">{"Failed at: 2025-02-18 23:35:12 (GMT+7)"}</span>
                      </div>
                      <span className="px-2.5 py-1 rounded bg-secondary-container/40 text-secondary font-mono text-[11px] font-semibold">{" SHIPPING_LABEL_GHN_SYNC "}</span>
                    </div>
                    <div className="p-3.5 rounded-lg bg-surface-container-lowest text-error font-mono text-[12px] space-y-1">
                      <div className="flex items-center gap-2 font-semibold">
                        <span className="material-symbols-outlined text-[16px]">{"cloud_off"}</span>
                        {" "}
                        <span>{"Remote Partner Socket Closed"}</span>
                      </div>
                      <p className="text-on-surface-variant text-[11px] leading-relaxed">{" GHN API trả mã HTTP 502 Bad Gateway. Đầu cầu vận chuyển đóng kết nối đột ngột trong giai đoạn xuất mã vận đơn cho kiện hàng bảo chứng cao cấp. "}</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-label-sm font-label-sm text-on-surface-variant">
                        <span>{"Rút gọn Payload & Chữ Ký Gốc"}</span>
                        {" "}
                        <span className="text-tertiary font-mono text-[10px]">{"SHA-256 VERIFIED"}</span>
                      </div>
                      <div className="p-3 rounded-lg bg-surface-container-lowest font-mono text-[11px] text-on-surface-variant space-y-2">
                        <div className="text-outline truncate">
                          <strong className="text-on-surface">{"GHN_TRACKING_UUID:"}</strong>
                          {" "}
                          <code className="text-primary">{"c7110e8-GHN-PROD-981014"}</code>
                        </div>
                        <pre className="text-on-surface overflow-x-auto text-[11px] leading-tight"><code>{"{\n  \"client_order_code\": \"NXS_LOT_PATEK_5196P\",\n  \"to_name\": \"Nguyen Van An\",\n  \"to_phone\": \"0989****88\",\n  \"insurance_value\": 840000000,\n  \"service_type_id\": 2\n}"}</code></pre>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Cụm Stack Trace"}</span>
                      <div className="p-2.5 rounded-lg bg-surface-container-lowest font-mono text-[10px] text-on-surface-variant overflow-x-auto leading-relaxed">
                        <code>
                          {"at TLSSocket.onSocketClose (/app/node_modules/undici/lib/client.js:1882:21)"}
                          <br/>
                          {"at async GHNPartnerService.createShippingOrder (/app/services/logistics/ghn.ts:54:9)"}
                          <br/>
                          {"at async OutboxReplayHandler.execute (/app/workers/outbox-worker.ts:204:11)"}
                        </code>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 space-y-4">
                    <div className="p-3.5 rounded-lg bg-surface-container-lowest space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="font-label-sm text-label-sm text-primary font-semibold flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[16px]">{"verified_user"}</span>
                          {" "}
                          <span>{"Lý Do Kích Hoạt Lại (Bắt buộc kiểm toán)"}</span>
                        </label>
                        {" "}
                        <span className="font-mono text-[10px] text-outline">{"ROLE: SUPERADMIN / DEVOPS"}</span>
                      </div>
                      <input className="w-full px-3 py-2 rounded bg-surface-container text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary text-[12px]" placeholder="Nhập lý do kiểm toán phục hồi tác vụ giao vận..." type="text"/>
                      <div className="flex items-center justify-between pt-1 text-label-sm font-label-sm text-on-surface-variant">
                        <span>{"Độ trễ khi chạy lại (Custom Delay):"}</span>
                        <div className="flex items-center gap-2">
                          <button className="px-2 py-0.5 rounded bg-surface-container text-on-surface hover:text-primary" type="button">{"0s"}</button>
                          {" "}
                          <button className="px-2 py-0.5 rounded bg-surface-container text-on-surface hover:text-primary" type="button">{"10s"}</button>
                          {" "}
                          <button className="px-2 py-0.5 rounded bg-primary-container/30 text-primary font-semibold font-mono" type="button">{"30s (Khuyến nghị)"}</button>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <button className="px-3.5 py-2.5 rounded-lg bg-surface-container-highest hover:bg-surface-bright text-error font-label-md text-label-md font-medium transition-colors flex items-center gap-1.5" type="button">
                        <span className="material-symbols-outlined text-[16px]">{"delete_forever"}</span>
                        {" "}
                        <span>{"Hủy & Báo Cáo Thủ Công"}</span>
                      </button>
                      {" "}
                      <button className="px-4 py-2.5 rounded-lg bg-primary hover:bg-primary-fixed-dim text-on-primary font-label-md text-label-md font-semibold tracking-wide uppercase transition-all shadow flex items-center gap-2" type="button">
                        <span className="material-symbols-outlined text-[16px]">{"replay"}</span>
                        {" "}
                        <span>{"Kích Hoạt Replay Job"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-surface-container-low p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-primary font-label-md text-label-md font-semibold uppercase tracking-wider">
                  <span className="material-symbols-outlined text-[18px]">{"terminal"}</span>
                  {" "}
                  <span>{"Audit Trail & Job Engine Ingestion Stream"}</span>
                </div>
                <span className="font-mono text-label-sm text-label-sm text-tertiary">{"STREAM: ACTIVE (100% RELIABILITY)"}</span>
              </div>
              <div className="space-y-1.5 font-mono text-[11px] text-on-surface-variant bg-surface-container-lowest p-3.5 rounded-lg">
                <div className="flex items-center gap-2">
                  <span className="text-outline">{"23:42:15.118"}</span>
                  {" "}
                  <span className="text-tertiary">{"[LEASE_ACQUIRED]"}</span>
                  {" "}
                  <span>{"Worker worker-node-alpha-01 acquired lease for #JOB-NX-99410. Lease TTL set to 30000ms."}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-outline">{"23:42:14.992"}</span>
                  {" "}
                  <span className="text-primary">{"[DEDUPLICATE_PASS]"}</span>
                  {" "}
                  <span>{"Idempotency verification passed for key 'idem-ord-alloc-202502-887114'. No duplicate processing detected."}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-outline">{"23:42:10.881"}</span>
                  {" "}
                  <span className="text-error">{"[RETRY_SCHEDULED]"}</span>
                  {" "}
                  <span>{"Job #JOB-NX-99408 failed attempt 1. Exponential backoff triggered. Next scheduled run in 2000ms."}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-outline">{"23:35:12.404"}</span>
                  {" "}
                  <span className="text-error font-bold">{"[DLQ_ROUTED]"}</span>
                  {" "}
                  <span>{"Job #JOB-DLQ-8822 exhausted 5 attempts. Routed to Dead Letter Queue partition 0. Notification dispatched to Ops duty."}</span>
                </div>
              </div>
            </div>
            <div className="pt-4 pb-2 flex flex-col sm:flex-row items-center justify-between text-on-surface-variant text-label-sm font-label-sm gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[16px]">{"verified"}</span>
                {" "}
                <span>{"Hệ thống hạ tầng phân tán SRS v2.0 • Kiến trúc Outbox & Quản trị Hàng Đợi Bất Biến"}</span>
              </div>
              <div className="font-mono text-outline">{" IMMUTABLE LOG ID: SHA-256::9e73d40b-ops002-prod-vn "}</div>
            </div>
          </div>
        </main>
      </div>
    </div>);
}
