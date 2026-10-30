/* GENERATED from designs/stitch/source/afi_003_ph_duy_t_ho_n_ti_n_ph_n_c_p_ch_ng_tr_ng_l_p/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 8937e24283b51859 */
/* eslint-disable */
export const meta = {"id":"afi_003_ph_duy_t_ho_n_ti_n_ph_n_c_p_ch_ng_tr_ng_l_p","label":"Quản Trị & Phê Duyệt Hoàn Tiền","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-background font-body-md text-body-md text-on-surface antialiased" data-screen="afi_003_ph_duy_t_ho_n_ti_n_ph_n_c_p_ch_ng_tr_ng_l_p">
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
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pt-2">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded bg-surface-container-high text-primary font-label-sm text-label-sm uppercase tracking-widest">{"Protocol AFI-003"}</span>
                  {" "}
                  <span className="text-outline-variant text-label-sm">{"•"}</span>
                  {" "}
                  <span className="text-tertiary font-label-sm text-label-sm font-semibold tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-ping"></span>
                    {" ENGINE HOẠT ĐỘNG "}
                  </span>
                </div>
                <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">{"Quản Trị & Phê Duyệt Hoàn Tiền"}</h1>
                <p className="font-body-md text-body-md text-on-surface-variant mt-1">{"Hệ thống phân cấp thẩm quyền tài chính đa tầng, kiểm soát hạn mức Capacity Guard & khoá xung đột cổng thanh toán."}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-surface-container-low shadow-sm">
                  <div className="w-9 h-9 rounded bg-surface-container flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[20px]">{"pending_actions"}</span>
                  </div>
                  <div>
                    <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Hồ sơ chờ duyệt"}</div>
                    <div className="font-headline-sm text-headline-sm text-on-surface">
                      {"2 "}
                      <span className="font-body-sm text-body-sm text-primary font-normal">{"(19.235.000 ₫)"}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-surface-container-low shadow-sm">
                  <div className="w-9 h-9 rounded bg-surface-container flex items-center justify-center text-error">
                    <span className="material-symbols-outlined text-[20px]">{"lock_clock"}</span>
                  </div>
                  <div>
                    <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Khóa QueryDR"}</div>
                    <div className="font-headline-sm text-headline-sm text-error">
                      {"1 "}
                      <span className="font-body-sm text-body-sm text-on-surface-variant font-normal">{"Ngoại lệ PG"}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-surface-container-low shadow-sm">
                  <div className="w-9 h-9 rounded bg-surface-container flex items-center justify-center text-tertiary">
                    <span className="material-symbols-outlined text-[20px]">{"verified_user"}</span>
                  </div>
                  <div>
                    <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Hạn mức Support"}</div>
                    <div className="font-headline-sm text-headline-sm text-on-surface">{"≤ 5.000.000 ₫"}</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative overflow-hidden rounded-xl bg-surface-container-low p-6 shadow-md">
              <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-primary/5 blur-3xl pointer-events-none"></div>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-4 mb-4 gap-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[22px]">{"policy"}</span>
                  {" "}
                  <span className="font-label-lg text-label-lg uppercase tracking-wider text-primary">{"Quy Tắc Vận Hành Cốt Lõi • SRS v2.0 Compliance"}</span>
                </div>
                <div className="flex items-center gap-2 text-on-surface-variant font-label-sm text-label-sm">
                  <span className="material-symbols-outlined text-tertiary text-[16px]">{"task_alt"}</span>
                  {" Chính sách tự động áp dụng trên toàn bộ Gateways & Sổ cái kép "}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-surface-container flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm text-primary uppercase font-bold tracking-widest">{"Quy Tắc 01"}</span>
                      {" "}
                      <span className="px-2 py-0.5 rounded text-on-primary bg-primary font-label-sm text-label-sm">{"Multi-Level Gate"}</span>
                    </div>
                    <div className="font-headline-sm text-headline-sm text-on-surface">{"Phân Cấp Thẩm Quyền"}</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      {" Tổng hoàn lũy kế ≤ "}
                      <strong className="text-on-surface">{"5.000.000 ₫"}</strong>
                      {": Support Lead ký duyệt. Khoản tiền > "}
                      <strong className="text-primary">{"5.000.000 ₫"}</strong>
                      {": bắt buộc chữ ký số SuperAdmin / Head of Finance. Tuyệt đối cấm tách nhỏ hóa đơn (Anti-splitting). "}
                    </p>
                  </div>
                  <div className="font-label-sm text-label-sm text-tertiary flex items-center gap-1.5 pt-2">
                    <span className="material-symbols-outlined text-[15px]">{"security"}</span>
                    {" Kiểm tra lũy kế per-Order & per-Case "}
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-surface-container flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm text-tertiary uppercase font-bold tracking-widest">{"Quy Tắc 02"}</span>
                      {" "}
                      <span className="px-2 py-0.5 rounded bg-tertiary-container text-on-tertiary font-label-sm text-label-sm">{"Capacity Guard"}</span>
                    </div>
                    <div className="font-headline-sm text-headline-sm text-on-surface">{"Bảo Toàn Hạn Mức Gốc"}</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      {" Tổng "}
                      <code className="text-tertiary font-mono">{"(Pending Refunds + Succeeded Refunds)"}</code>
                      {" tuyệt đối "}
                      <strong className="text-on-surface">{"≤ Capture Amount"}</strong>
                      {" ban đầu. Khóa lập tức nếu phát hiện sai lệch số học dù chỉ 1 đồng. "}
                    </p>
                  </div>
                  <div className="font-label-sm text-label-sm text-tertiary flex items-center gap-1.5 pt-2">
                    <span className="material-symbols-outlined text-[15px]">{"balance"}</span>
                    {" Bất biến Capture Pool Validation "}
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-surface-container flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm text-error uppercase font-bold tracking-widest">{"Quy Tắc 03"}</span>
                      {" "}
                      <span className="px-2 py-0.5 rounded bg-error-container text-on-error-container font-label-sm text-label-sm">{"UNKNOWN Guard"}</span>
                    </div>
                    <div className="font-headline-sm text-headline-sm text-on-surface">{"Khóa Nghẽn Cổng & QueryDR"}</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      {" Khi truy vấn cổng hoàn về kết quả "}
                      <strong className="text-error">{"UNKNOWN"}</strong>
                      {", tự động phát động QueryDR cùng mã Transaction ID duy nhất. Đóng băng mọi yêu cầu hoàn tiền thứ hai cho tới khi có trạng thái cuối. "}
                    </p>
                  </div>
                  <div className="font-label-sm text-label-sm text-error flex items-center gap-1.5 pt-2">
                    <span className="material-symbols-outlined text-[15px]">{"lock"}</span>
                    {" Chống lặp lệnh trùng lặp (Idempotent Lock) "}
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">{"assignment_turned_in"}</span>
                  <h2 className="font-headline-md text-headline-md text-on-surface">{"Hồ Sơ Yêu Cầu Hoàn Tiền Đang Mở"}</h2>
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant">{"Hiển thị 3 hồ sơ đại diện theo các nhánh nghiệp vụ"}</span>
              </div>
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="rounded-xl bg-surface-container-low p-6 flex flex-col justify-between shadow-md space-y-5">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-label-sm text-primary">{"#REF-2024-001"}</span>
                          {" "}
                          <span className="text-outline text-label-sm">{"•"}</span>
                          {" "}
                          <span className="font-mono text-label-sm text-on-surface-variant">{"ORD-001"}</span>
                        </div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Chén Gốm Cổ Chawan CER-001"}</h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{"Nghệ nhân Raku đời thứ XII • Kyoto"}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary font-label-sm text-label-sm flex items-center gap-1.5 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                        {" CHỜ DUYỆT "}
                      </span>
                    </div>
                    <div className="relative w-full h-32 rounded-lg overflow-hidden bg-surface-container">
                      <img className="w-full h-full object-cover" data-alt="A macro studio shot of an authentic antique Japanese raku ceramic chawan tea bowl resting on dark textured charcoal wood, warm soft golden ambient spotlight, deep shadows, luxury collector catalog style" src="/assets/stitch/remote/0632dbff2ca570f9.webp" alt="A macro studio shot of an authentic antique Japanese raku ceramic chawan tea bowl resting on dark textured charcoal wood, warm soft golden ambient spotlight, deep shadows, luxury collector catalog style" loading="lazy"/>
                      <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-surface-container-lowest/80 backdrop-blur-md text-on-surface font-label-sm text-label-sm">{" Lô CER-001 • Vết rạn xưởng "}</div>
                    </div>
                    <div className="p-3.5 rounded-lg bg-surface-container space-y-2">
                      <div className="flex items-center justify-between font-label-sm text-label-sm">
                        <span className="text-on-surface-variant font-medium">{"Capacity Guard Check:"}</span>
                        {" "}
                        <span className="text-tertiary font-bold flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">{"check_circle"}</span>
                          {" Hợp lệ (100% Khớp) "}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-surface-container-lowest overflow-hidden flex">
                        <div className="bg-tertiary h-full w-full"></div>
                      </div>
                      <div className="flex items-center justify-between text-label-sm font-mono text-on-surface-variant pt-1">
                        <span>{"Đã hoàn: 0 ₫"}</span>
                        {" "}
                        <span className="text-on-surface font-semibold">{"Yêu cầu: 1.115.000 ₫"}</span>
                        {" "}
                        <span>{"Gốc: 1.115.000 ₫"}</span>
                      </div>
                    </div>
                    <div className="space-y-2 text-body-sm font-body-sm">
                      <div className="flex justify-between items-center py-1">
                        <span className="text-on-surface-variant">{"Hạn Mức Thẩm Quyền"}</span>
                        {" "}
                        <span className="px-2 py-0.5 rounded bg-surface-container-high text-tertiary font-label-sm text-label-sm font-semibold">{"Cấp Support Lead (≤ 5.000.000 ₫)"}</span>
                      </div>
                      <div className="flex justify-between items-center py-1">
                        <span className="text-on-surface-variant">{"Cổng Thanh Toán Gốc"}</span>
                        {" "}
                        <span className="font-mono text-on-surface">{"PG-001 (MoMo Enterprise Pay)"}</span>
                      </div>
                      <div className="flex justify-between items-center py-1">
                        <span className="text-on-surface-variant">{"Khiếu Nại Liên Kết"}</span>
                        {" "}
                        <span className="text-primary font-mono font-medium">{"#CASE-001 (Rạn nứt men ngoài ý muốn)"}</span>
                      </div>
                      <div className="p-2.5 rounded bg-surface-container-lowest text-on-surface-variant text-label-sm font-label-sm">
                        <strong className="text-on-surface">{"Lý do hoàn:"}</strong>
                        {" Hàng lỗi thẩm định xưởng vận chuyển, chủ sàn và thẩm định viên đồng thuận hủy đơn hoàn tiền toàn phần. "}
                      </div>
                    </div>
                  </div>
                  <div className="pt-3 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button className="w-full py-2.5 px-3 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high font-label-sm text-label-sm flex items-center justify-center gap-1.5 transition-colors" type="button">
                        <span className="material-symbols-outlined text-[16px]">{"contact_support"}</span>
                        {" Yêu Cầu Làm Rõ "}
                      </button>
                      {" "}
                      <button className="w-full py-2.5 px-3 rounded-lg bg-surface-container text-error hover:bg-error-container hover:text-on-error font-label-sm text-label-sm flex items-center justify-center gap-1.5 transition-colors" type="button">
                        <span className="material-symbols-outlined text-[16px]">{"cancel"}</span>
                        {" Từ Chối Hoàn "}
                      </button>
                    </div>
                    <button className="w-full py-3 px-4 rounded-lg bg-primary-container text-on-primary-container hover:bg-primary font-label-lg text-label-lg uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-colors" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"verified"}</span>
                      {" Phê Duyệt Hoàn Tiền (Support) "}
                    </button>
                  </div>
                </div>
                <div className="rounded-xl bg-surface-container-low p-6 flex flex-col justify-between shadow-md space-y-5 relative">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-label-sm text-primary">{"#REF-2024-002"}</span>
                          {" "}
                          <span className="text-outline text-label-sm">{"•"}</span>
                          {" "}
                          <span className="font-mono text-label-sm text-on-surface-variant">{"ORD-089"}</span>
                        </div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Máy Ảnh Leica M3 Black Paint #CAM-001"}</h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{"Ống kính Summicron 50mm f/2 Rigid • Serial 1042"}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-secondary-container text-secondary font-label-sm text-label-sm flex items-center gap-1.5 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"></span>
                        {" LEAD ESCALATED "}
                      </span>
                    </div>
                    <div className="relative w-full h-32 rounded-lg overflow-hidden bg-surface-container">
                      <img className="w-full h-full object-cover" data-alt="A pristine vintage black paint Leica M3 rangefinder camera with brass patina brassing on dark slate pedestal, dramatic directional rim lighting, gold ambient highlights, editorial luxury watch and camera auction style" src="/assets/stitch/remote/985646b3728cf41f.webp" alt="A pristine vintage black paint Leica M3 rangefinder camera with brass patina brassing on dark slate pedestal, dramatic directional rim lighting, gold ambient highlights, editorial luxury watch and camera auction style" loading="lazy"/>
                      <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-surface-container-lowest/80 backdrop-blur-md text-on-surface font-label-sm text-label-sm">{" Lô CAM-001 • Hiện vật giá trị cao "}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-surface-variant/40 flex items-start gap-2.5">
                      <span className="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">{"gavel"}</span>
                      <div className="text-body-sm font-body-sm leading-snug">
                        <span className="font-label-sm text-label-sm text-primary font-bold uppercase tracking-wider block">{"Yêu Cầu Chữ Ký SuperAdmin"}</span>
                        {" Khoản hoàn "}
                        <strong className="text-on-surface">{"18.120.000 ₫"}</strong>
                        {" vượt ngưỡng phân quyền Support Lead (5.000.000 ₫). Bắt buộc xác thực khóa bảo mật cấp Head of Finance. "}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-lg bg-surface-container space-y-2">
                      <div className="flex items-center justify-between font-label-sm text-label-sm">
                        <span className="text-on-surface-variant font-medium">{"Capacity Guard Check:"}</span>
                        {" "}
                        <span className="text-tertiary font-bold flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">{"check_circle"}</span>
                          {" 18.12M / 18.12M (Hợp lệ) "}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-surface-container-lowest overflow-hidden flex">
                        <div className="bg-primary h-full w-full"></div>
                      </div>
                      <div className="flex items-center justify-between text-label-sm font-mono text-on-surface-variant pt-1">
                        <span>{"Đã hoàn: 0 ₫"}</span>
                        {" "}
                        <span className="text-primary font-semibold">{"Yêu cầu: 18.120.000 ₫"}</span>
                        {" "}
                        <span>{"Capture: 18.120.000 ₫"}</span>
                      </div>
                    </div>
                    <div className="space-y-2 text-body-sm font-body-sm">
                      <div className="flex justify-between items-center py-1">
                        <span className="text-on-surface-variant">{"Cổng Thu Ngân Gốc"}</span>
                        {" "}
                        <span className="font-mono text-on-surface">{"PG-003 (VietQR Corporate VCB)"}</span>
                      </div>
                      <div className="flex justify-between items-center py-1">
                        <span className="text-on-surface-variant">{"Khiếu Nại Liên Kết"}</span>
                        {" "}
                        <span className="text-secondary font-mono font-medium">{"#CASE-044 (Sai lệch số sê-ri thấu kính)"}</span>
                      </div>
                      <div className="p-2.5 rounded bg-surface-container-lowest text-on-surface-variant text-label-sm font-label-sm">
                        <strong className="text-on-surface">{"Biên bản giám định:"}</strong>
                        {" Lớp tráng phủ thấu kính không đúng nguyên bản catalogue 1958. Hai bên ký thỏa thuận thu hồi lot và hoàn trả 100% tiền đặt cọc. "}
                      </div>
                    </div>
                  </div>
                  <div className="pt-3 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button className="w-full py-2.5 px-3 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high font-label-sm text-label-sm flex items-center justify-center gap-1.5 transition-colors" type="button">
                        <span className="material-symbols-outlined text-[16px]">{"visibility"}</span>
                        {" Xem Hồ Sơ Case "}
                      </button>
                      {" "}
                      <button className="w-full py-2.5 px-3 rounded-lg bg-surface-container text-error hover:bg-error-container hover:text-on-error font-label-sm text-label-sm flex items-center justify-center gap-1.5 transition-colors" type="button">
                        <span className="material-symbols-outlined text-[16px]">{"cancel"}</span>
                        {" Bác Bỏ Lệnh "}
                      </button>
                    </div>
                    <button className="w-full py-3 px-4 rounded-lg bg-primary text-on-primary hover:bg-primary-fixed-dim font-label-lg text-label-lg uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"key"}</span>
                      {" SuperAdmin Ký Số Phê Duyệt "}
                    </button>
                  </div>
                </div>
                <div className="rounded-xl bg-surface-container-low p-6 flex flex-col justify-between shadow-md space-y-5">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-label-sm text-error">{"#PG-002-REF-99"}</span>
                          {" "}
                          <span className="text-outline text-label-sm">{"•"}</span>
                          {" "}
                          <span className="font-mono text-label-sm text-on-surface-variant">{"ORD-052"}</span>
                        </div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Đồng Hồ Bỏ Túi Vacheron 1928"}</h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{"Vỏ vàng 18k chạm khắc hoa văn Guilloché"}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm flex items-center gap-1.5 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-error animate-ping"></span>
                        {" UNKNOWN STATUS "}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-lg bg-error-container/20 space-y-2">
                      <div className="flex items-center gap-2 text-error font-label-md text-label-md font-semibold">
                        <span className="material-symbols-outlined text-[18px]">{"lock_clock"}</span>
                        {" Đang Khóa Lệnh Hoàn Tiền Thứ Hai "}
                      </div>
                      <p className="font-body-sm text-body-sm text-on-error-container">{" Hệ thống phát hiện trạng thái giao dịch chưa xác định từ phía đối tác. Khóa Idempotency đang kích hoạt để chống lặp khoản tiền kép. "}</p>
                      <div className="flex items-center justify-between font-mono text-label-sm text-label-sm text-on-surface-variant pt-1">
                        <span>{"TransID: VNPAY-REF-99214"}</span>
                        {" "}
                        <span className="text-error font-semibold flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px] animate-spin">{"refresh"}</span>
                          {" Đang QueryDR (lần 3/5) "}
                        </span>
                      </div>
                    </div>
                    <div className="p-3.5 rounded-lg bg-surface-container space-y-3">
                      <div className="flex items-center justify-between text-label-sm font-label-sm">
                        <span className="text-on-surface-variant">{"Thời Gian Chờ Webhook IPN:"}</span>
                        {" "}
                        <span className="font-mono text-primary font-bold">{"06:42 / 10:00 Phút"}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-surface-container-lowest overflow-hidden">
                        <div className="bg-error h-full w-[67%] transition-all duration-500"></div>
                      </div>
                      <div className="space-y-1 text-label-sm font-label-sm text-on-surface-variant">
                        <div className="flex justify-between">
                          <span>{"Số tiền giữ lại:"}</span>
                          {" "}
                          <span className="font-mono text-on-surface font-semibold">{"5.400.000 ₫"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>{"Gateway phản hồi:"}</span>
                          {" "}
                          <span className="font-mono text-error">{"Code 99 (Pending Provider Reconciliation)"}</span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2 text-body-sm font-body-sm">
                      <div className="flex justify-between items-center py-1">
                        <span className="text-on-surface-variant">{"Cổng Thanh Toán"}</span>
                        {" "}
                        <span className="font-mono text-on-surface">{"PG-002 (VNPay-QR Online)"}</span>
                      </div>
                      <div className="flex justify-between items-center py-1">
                        <span className="text-on-surface-variant">{"Người Thao Tác Ban Đầu"}</span>
                        {" "}
                        <span className="text-on-surface">{"Finance_Ops_LanAnh"}</span>
                      </div>
                      <div className="p-2.5 rounded bg-surface-container-lowest text-on-surface-variant text-label-sm font-label-sm">
                        <strong className="text-on-surface">{"Quy tắc xử lý:"}</strong>
                        {" Hệ thống tự động thăm dò cổng thanh toán. Sau 10 phút nếu không có IPN thành công, trạng thái sẽ chuyển thành FAILED và tự động nhả khoá số dư. "}
                      </div>
                    </div>
                  </div>
                  <div className="pt-3 space-y-2">
                    <button className="w-full py-2.5 px-4 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md flex items-center justify-center gap-2 transition-colors" type="button">
                      <span className="material-symbols-outlined text-[16px] text-primary">{"sync"}</span>
                      {" Kích Hoạt QueryDR Thủ Công (Force Retry) "}
                    </button>
                    {" "}
                    <button className="w-full py-3 px-4 rounded-lg bg-surface-variant/50 text-outline cursor-not-allowed font-label-lg text-label-lg uppercase tracking-wider flex items-center justify-center gap-2" disabled type="button">
                      <span className="material-symbols-outlined text-[18px]">{"lock"}</span>
                      {" Phê Duyệt Đã Bị Vô Hiệu Hóa (Chờ Cổng) "}
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[20px]">{"history_edu"}</span>
                    <h2 className="font-headline-md text-headline-md text-on-surface">{"Nhật Ký Phê Duyệt & Đối Soát Bất Biến (Immutable Audit Trail)"}</h2>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{"Liên kết trực tiếp bút toán đối ứng Sổ cái kép AFI-001 kèm hàm băm chứng thực SHA-256"}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button className="px-3 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface font-label-sm text-label-sm flex items-center gap-1.5 transition-colors" type="button">
                    <span className="material-symbols-outlined text-[16px]">{"file_download"}</span>
                    {" Xuất Báo Cáo Kế Toán "}
                  </button>
                  {" "}
                  <button className="px-3 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface font-label-sm text-label-sm flex items-center gap-1.5 transition-colors" type="button">
                    <span className="material-symbols-outlined text-[16px]">{"filter_alt"}</span>
                    {" Bộ Lọc Kiểm Toán "}
                  </button>
                </div>
              </div>
              <div className="rounded-xl bg-surface-container-low overflow-hidden shadow-md">
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-body-sm text-body-sm">
                    <thead className="bg-surface-container-lowest text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                      <tr>
                        <th className="py-3.5 px-4">{"Thời Gian & Mã Bút Toán"}</th>
                        <th className="py-3.5 px-4">{"Đơn Hàng / Hiện Vật"}</th>
                        <th className="py-3.5 px-4">{"Số Tiền Hoàn"}</th>
                        <th className="py-3.5 px-4">{"Hạn Mức / Cấp Duyệt"}</th>
                        <th className="py-3.5 px-4">{"Người Ký Phê Duyệt"}</th>
                        <th className="py-3.5 px-4">{"Lý Do Giám Định"}</th>
                        <th className="py-3.5 px-4">{"Bút Toán AFI-001"}</th>
                        <th className="py-3.5 px-4 text-right">{"Chứng Thực Hash"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-container-high/40">
                      <tr className="hover:bg-surface-container/60 transition-colors">
                        <td className="py-4 px-4 whitespace-nowrap">
                          <div className="font-mono text-on-surface font-medium">{"2024-11-04 22:15:08"}</div>
                          <div className="text-label-sm text-outline font-mono">{"REF-TXN-881902"}</div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="font-medium text-on-surface">{"ORD-991 • Bát Tiên Trà Khách"}</div>
                          <div className="text-label-sm text-on-surface-variant">{"Lô đồ sứ Khang Hy • Men lam"}</div>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <div className="font-mono font-semibold text-tertiary">{"3.450.000 ₫"}</div>
                          <div className="text-label-sm text-tertiary font-mono">{"Capture: 3.450.000 ₫"}</div>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span className="px-2.5 py-1 rounded bg-surface-container text-tertiary font-label-sm text-label-sm font-medium">{" Support Lead (≤ 5M) "}</span>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <div className="font-medium text-on-surface">{"Trần Minh (Support Lead)"}</div>
                          <div className="text-label-sm text-on-surface-variant font-mono">{"UID: SUP_882"}</div>
                        </td>
                        <td className="py-4 px-4 max-w-xs truncate" title="Chủ gửi rút lot đấu giá trước 12h theo điều khoản thỏa thuận sàn">{" Chủ gửi rút lot đấu giá trước 12h theo quy chế "}</td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <a className="font-mono text-primary hover:underline flex items-center gap-1" href="#">
                            <span>{"GL-JE-10928"}</span>
                            {" "}
                            <span className="material-symbols-outlined text-[13px]">{"open_in_new"}</span>
                          </a>
                          {" "}
                          <span className="text-label-sm text-outline">{"Nợ 211 / Có 112"}</span>
                        </td>
                        <td className="py-4 px-4 text-right whitespace-nowrap font-mono text-label-sm">
                          <span className="text-outline hover:text-on-surface cursor-pointer" title="SHA256: d8f3a9e2c7b109e...">{"d8f3...b109e"}</span>
                          {" "}
                          <span className="material-symbols-outlined text-[14px] text-tertiary align-middle ml-1">{"verified"}</span>
                        </td>
                      </tr>
                      <tr className="hover:bg-surface-container/60 transition-colors">
                        <td className="py-4 px-4 whitespace-nowrap">
                          <div className="font-mono text-on-surface font-medium">{"2024-11-04 19:42:55"}</div>
                          <div className="text-label-sm text-outline font-mono">{"REF-TXN-881844"}</div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="font-medium text-on-surface">{"ORD-850 • Đồng Hồ Rolex Submariner"}</div>
                          <div className="text-label-sm text-on-surface-variant">{"Lô Ref. 5513 Vintage 1970"}</div>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <div className="font-mono font-semibold text-primary">{"45.000.000 ₫"}</div>
                          <div className="text-label-sm text-primary font-mono">{"Capture: 45.000.000 ₫"}</div>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span className="px-2.5 py-1 rounded bg-surface-container text-primary font-label-sm text-label-sm font-medium">{" Head of Finance (> 5M) "}</span>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <div className="font-medium text-primary">{"SuperAdmin (Hoang Finance)"}</div>
                          <div className="text-label-sm text-on-surface-variant font-mono">{"RSA: HSM-KEY-01"}</div>
                        </td>
                        <td className="py-4 px-4 max-w-xs truncate" title="Giám định viên phát hiện vành bezel aftermarket không nguyên bản">{" Phát hiện bezel aftermarket, hủy toàn bộ giao dịch "}</td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <a className="font-mono text-primary hover:underline flex items-center gap-1" href="#">
                            <span>{"GL-JE-10901"}</span>
                            {" "}
                            <span className="material-symbols-outlined text-[13px]">{"open_in_new"}</span>
                          </a>
                          {" "}
                          <span className="text-label-sm text-outline">{"Nợ 338 / Có 112"}</span>
                        </td>
                        <td className="py-4 px-4 text-right whitespace-nowrap font-mono text-label-sm">
                          <span className="text-outline hover:text-on-surface cursor-pointer" title="SHA256: 7ac14892e809...">{"7ac1...e809"}</span>
                          {" "}
                          <span className="material-symbols-outlined text-[14px] text-tertiary align-middle ml-1">{"verified"}</span>
                        </td>
                      </tr>
                      <tr className="hover:bg-surface-container/60 transition-colors">
                        <td className="py-4 px-4 whitespace-nowrap">
                          <div className="font-mono text-on-surface font-medium">{"2024-11-03 14:10:19"}</div>
                          <div className="text-label-sm text-outline font-mono">{"REF-TXN-881720"}</div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="font-medium text-on-surface">{"ORD-772 • Tranh Khắc Gỗ Phù Điêu"}</div>
                          <div className="text-label-sm text-on-surface-variant">{"Bắc Bộ thời Nguyễn • Bản khắc mộc"}</div>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <div className="font-mono font-semibold text-tertiary">{"2.800.000 ₫"}</div>
                          <div className="text-label-sm text-tertiary font-mono">{"Capture: 2.800.000 ₫"}</div>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span className="px-2.5 py-1 rounded bg-surface-container text-tertiary font-label-sm text-label-sm font-medium">{" Support Lead (≤ 5M) "}</span>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <div className="font-medium text-on-surface">{"Lê Hoàng (Support Lead)"}</div>
                          <div className="text-label-sm text-on-surface-variant font-mono">{"UID: SUP_512"}</div>
                        </td>
                        <td className="py-4 px-4 max-w-xs truncate" title="Lỗi mạng kép người mua thanh toán thừa 1 lần khi chuyển khoản QR">{" Thanh toán trùng thừa cổng MoMo, hoàn đơn dư "}</td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <a className="font-mono text-primary hover:underline flex items-center gap-1" href="#">
                            <span>{"GL-JE-10874"}</span>
                            {" "}
                            <span className="material-symbols-outlined text-[13px]">{"open_in_new"}</span>
                          </a>
                          {" "}
                          <span className="text-label-sm text-outline">{"Nợ 131 / Có 112"}</span>
                        </td>
                        <td className="py-4 px-4 text-right whitespace-nowrap font-mono text-label-sm">
                          <span className="text-outline hover:text-on-surface cursor-pointer" title="SHA256: 4fa1283e1b...">{"4fa1...e1b"}</span>
                          {" "}
                          <span className="material-symbols-outlined text-[14px] text-tertiary align-middle ml-1">{"verified"}</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="py-3 px-4 bg-surface-container-lowest flex flex-col sm:flex-row items-center justify-between gap-3 text-label-sm text-on-surface-variant">
                  <div>{"Hiển thị 3 trên 248 bản ghi bút toán kiểm toán hoàn tiền đã đóng"}</div>
                  <div className="flex items-center gap-1">
                    <button className="px-2.5 py-1 rounded bg-surface-container hover:bg-surface-container-high text-on-surface" type="button">{"Trước"}</button>
                    {" "}
                    <span className="px-3 py-1 rounded bg-primary/20 text-primary font-semibold">{"1"}</span>
                    {" "}
                    <button className="px-2.5 py-1 rounded bg-surface-container hover:bg-surface-container-high text-on-surface" type="button">{"2"}</button>
                    {" "}
                    <button className="px-2.5 py-1 rounded bg-surface-container hover:bg-surface-container-high text-on-surface" type="button">{"3"}</button>
                    {" "}
                    <button className="px-2.5 py-1 rounded bg-surface-container hover:bg-surface-container-high text-on-surface" type="button">{"Sau"}</button>
                  </div>
                </div>
              </div>
            </div>
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between text-label-sm text-label-sm text-on-surface-variant gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px] text-primary">{"verified"}</span>
                {" "}
                <span>{"Chứng từ demo - SRS v2.0 Midnight Protocol • Hệ thống kiểm soát rủi ro tài chính phân cấp"}</span>
              </div>
              <div className="font-mono">{" ISO/IEC 27001 FinOps Engine • HSM Sealed "}</div>
            </div>
          </div>
        </main>
      </div>
    </div>);
}
