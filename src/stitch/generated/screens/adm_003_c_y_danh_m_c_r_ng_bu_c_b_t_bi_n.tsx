/* GENERATED from designs/stitch/source/adm_003_c_y_danh_m_c_r_ng_bu_c_b_t_bi_n/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 7877b3c4bcea1fc1 */
/* eslint-disable */
export const meta = {"id":"adm_003_c_y_danh_m_c_r_ng_bu_c_b_t_bi_n","label":"Hệ Thống Phân Cấp & Kiểm Soát Danh Mục 3 Cấp","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-on-surface antialiased selection:bg-primary-container selection:text-on-primary-container min-h-screen" data-screen="adm_003_c_y_danh_m_c_r_ng_bu_c_b_t_bi_n">
      <aside className="fixed left-0 top-0 h-full w-72 bg-surface-container-lowest z-50 flex flex-col shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="h-16 px-space-xl flex items-center justify-between bg-surface-container-lowest/90">
          <div className="flex items-center gap-space-sm">
            <span className="material-symbols-outlined text-primary text-[24px]">{"gavel"}</span>
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm text-primary tracking-tight font-semibold leading-none">{"NEXUS"}</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Midnight Auction"}</span>
            </div>
          </div>
          <span className="px-space-xs py-0.5 rounded bg-primary-container/20 text-primary font-label-sm text-label-sm uppercase tracking-widest font-semibold">{"Salon Core"}</span>
        </div>
        <div className="flex-1 overflow-y-auto px-space-md py-space-md space-y-space-lg">
          <nav className="space-y-space-sm" data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg">
            <div className="px-space-sm py-1 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest font-semibold flex items-center justify-between">
              <span>{"Hệ Thống Admin"}</span>
              <span className="material-symbols-outlined text-[14px] text-outline">{"shield_person"}</span>
            </div>
            <div className="space-y-0.5">
              <a className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="adm-001-duyet-nguoi-ban" href="#">
                <span className="font-label-sm text-label-sm text-outline-variant font-mono">{"001"}</span>
                <span className="font-body-sm text-body-sm truncate">{"Duyệt Người Bán"}</span>
              </a>
              <a className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="adm-002-kiem-duyet-san-pham" href="#">
                <span className="font-label-sm text-label-sm text-outline-variant font-mono">{"002"}</span>
                <span className="font-body-sm text-body-sm truncate">{"Kiểm Duyệt Sản Phẩm"}</span>
              </a>
              <a className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="adm-003-cay-danh-muc" href="#">
                <span className="font-label-sm text-label-sm text-outline-variant font-mono">{"003"}</span>
                <span className="font-body-sm text-body-sm truncate">{"Cây Danh Mục"}</span>
              </a>
              <a className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="adm-004-quan-ly-nguoi-dung" href="#">
                <span className="font-label-sm text-label-sm text-outline-variant font-mono">{"004"}</span>
                <span className="font-body-sm text-body-sm truncate">{"Quản Lý Người Dùng"}</span>
              </a>
              <a className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="adm-005-phan-quyen-vai-tro" href="#">
                <span className="font-label-sm text-label-sm text-outline-variant font-mono">{"005"}</span>
                <span className="font-body-sm text-body-sm truncate">{"Phân Quyền & Vai Trò"}</span>
              </a>
              <a className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="adm-006-xu-ly-dau-gia-che-tai" href="#">
                <span className="font-label-sm text-label-sm text-outline-variant font-mono">{"006"}</span>
                <span className="font-body-sm text-body-sm truncate">{"Xử Lý Đấu Giá & Chế Tài"}</span>
              </a>
              <a className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="adm-007-coupon-toan-san" href="#">
                <span className="font-label-sm text-label-sm text-outline-variant font-mono">{"007"}</span>
                <span className="font-body-sm text-body-sm truncate">{"Coupon Toàn Sàn"}</span>
              </a>
              <a className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="adm-008-cau-hinh-he-thong" href="#">
                <span className="font-label-sm text-label-sm text-outline-variant font-mono">{"008"}</span>
                <span className="font-body-sm text-body-sm truncate">{"Cấu Hình Hệ Thống"}</span>
              </a>
              <a className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="adm-009-nhat-ky-kiem-toan-audit" href="#">
                <span className="font-label-sm text-label-sm text-outline-variant font-mono">{"009"}</span>
                <span className="font-body-sm text-body-sm truncate">{"Nhật Ký Kiểm Toán Audit"}</span>
              </a>
            </div>
          </nav>
          <nav className="space-y-space-sm" data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg">
            <div className="px-space-sm py-1 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest font-semibold flex items-center justify-between">
              <span>{"Đối Soát Tài Chính AFI"}</span>
              <span className="material-symbols-outlined text-[14px] text-outline">{"account_balance"}</span>
            </div>
            <div className="space-y-0.5">
              <a className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="afi-001-doi-soat-ky-quy" href="#">
                <span className="font-label-sm text-label-sm text-outline-variant font-mono">{"001"}</span>
                <span className="font-body-sm text-body-sm truncate">{"AFI-001 Ký Quỹ & Hoàn Trả"}</span>
              </a>
              <a className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="afi-002-giai-ngan-nguoi-ban" href="#">
                <span className="font-label-sm text-label-sm text-outline-variant font-mono">{"002"}</span>
                <span className="font-body-sm text-body-sm truncate">{"AFI-002 Giải Ngân Người Bán"}</span>
              </a>
              <a className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="afi-003-phi-san-hoa-hong" href="#">
                <span className="font-label-sm text-label-sm text-outline-variant font-mono">{"003"}</span>
                <span className="font-body-sm text-body-sm truncate">{"AFI-003 Phí Sàn & Hoa Hồng"}</span>
              </a>
              <a className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="afi-004-so-cai-tong-hop" href="#">
                <span className="font-label-sm text-label-sm text-outline-variant font-mono">{"004"}</span>
                <span className="font-body-sm text-body-sm truncate">{"AFI-004 Sổ Cái Tổng Hợp"}</span>
              </a>
              <a className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="afi-005-truy-thu-boi-hoan" href="#">
                <span className="font-label-sm text-label-sm text-outline-variant font-mono">{"005"}</span>
                <span className="font-body-sm text-body-sm truncate">{"AFI-005 Truy Thu & Bồi Hoàn"}</span>
              </a>
              <a className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="rpt-001-bao-cao-tai-chinh" href="#">
                <span className="font-label-sm text-label-sm text-outline-variant font-mono">{"RPT"}</span>
                <span className="font-body-sm text-body-sm truncate">{"RPT-001 Báo Cáo Tài Chính"}</span>
              </a>
            </div>
          </nav>
          <nav className="space-y-space-sm" data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg">
            <div className="px-space-sm py-1 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest font-semibold flex items-center justify-between">
              <span>{"Giám Sát Kỹ Thuật OPS"}</span>
              <span className="material-symbols-outlined text-[14px] text-outline">{"terminal"}</span>
            </div>
            <div className="space-y-0.5">
              <a className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="ops-001-ha-tang-relay" href="#">
                <span className="font-label-sm text-label-sm text-outline-variant font-mono">{"001"}</span>
                <span className="font-body-sm text-body-sm truncate">{"OPS-001 Hạ Tầng & Outbox"}</span>
              </a>
              <a className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="ops-002-giam-sat-phien-live" href="#">
                <span className="font-label-sm text-label-sm text-outline-variant font-mono">{"002"}</span>
                <span className="font-body-sm text-body-sm truncate">{"OPS-002 Giám Sát Phiên Live"}</span>
              </a>
              <a className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="ops-003-khoa-bao-mat-vault" href="#">
                <span className="font-label-sm text-label-sm text-outline-variant font-mono">{"003"}</span>
                <span className="font-body-sm text-body-sm truncate">{"OPS-003 Khóa Bảo Mật Vault"}</span>
              </a>
            </div>
          </nav>
        </div>
        <div className="p-space-md bg-surface-container-low/60">
          <div className="p-space-sm rounded-lg bg-surface-container flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Enclave Session"}</span>
              <span className="font-label-md text-label-md text-tertiary font-mono font-medium">{"HCM-ZONE-PRIMARY"}</span>
            </div>
            <span className="material-symbols-outlined text-tertiary text-[18px]">{"verified_user"}</span>
          </div>
        </div>
      </aside>
      <div className="pl-72">
        <header className="fixed top-0 left-72 right-0 h-16 bg-surface/85 backdrop-blur-xl z-40 px-space-xl flex items-center justify-between shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-space-lg">
            <div className="flex items-center gap-space-xs px-space-sm py-1 rounded bg-surface-container-low">
              <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
              <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                {"PG 16: "}
                <strong className="text-tertiary font-normal">{"Active"}</strong>
              </span>
            </div>
            <div className="flex items-center gap-space-xs px-space-sm py-1 rounded bg-surface-container-low">
              <span className="material-symbols-outlined text-[14px] text-tertiary">{"sync_saved_locally"}</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                {"Outbox Relay: "}
                <strong className="text-tertiary font-normal">{"0 Lag"}</strong>
              </span>
            </div>
            <div className="flex items-center gap-space-xs px-space-sm py-1 rounded bg-surface-container-low">
              <span className="material-symbols-outlined text-[14px] text-primary">{"schedule"}</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                {"Demo UTC+7: "}
                <strong className="text-primary font-mono font-normal">{"23:42:19"}</strong>
              </span>
            </div>
          </div>
          <div className="flex items-center gap-space-lg">
            <button aria-label="Notifications" className="relative p-space-sm rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors" type="button">
              <span className="material-symbols-outlined text-[20px]">{"notifications"}</span>
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-error"></span>
            </button>
            <div className="flex items-center gap-space-md pl-space-md bg-surface-container-low/40 rounded-lg p-1.5">
              <div className="flex flex-col text-right">
                <div className="flex items-center justify-end gap-1">
                  <span className="font-label-md text-label-md text-on-surface font-semibold">{"SuperAdmin"}</span>
                  <span className="px-1.5 py-0.2 rounded bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">{"SEC"}</span>
                </div>
                <div className="flex items-center justify-end gap-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">{"Head of Governance"}</span>
                  <span className="text-outline font-label-sm text-label-sm font-mono">{"#SEC-99428-HCM"}</span>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-on-primary text-[18px]">{"person"}</span>
              </div>
            </div>
          </div>
        </header>
        <main className="w-full pt-16 bg-surface min-h-screen px-space-xl py-space-lg">
          <div className="flex flex-col w-full">
            <div className="relative w-full rounded-xl bg-surface-container-low p-space-lg mb-space-lg overflow-hidden shadow-md">
              <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-primary/5 blur-3xl pointer-events-none"></div>
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-space-lg relative z-10">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-space-sm">
                    <span className="px-2 py-0.5 rounded bg-primary-container text-on-primary-container font-label-sm text-label-sm uppercase tracking-widest font-semibold">{"ADM-003"}</span>
                    {" "}
                    <span className="text-outline font-mono font-body-sm text-body-sm">{"/ Cấu trúc taxonomy / Enclave HCM-Zone"}</span>
                    {" "}
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-tertiary/10 text-tertiary font-label-sm text-label-sm font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                      {" DAG Guard Active "}
                    </span>
                  </div>
                  <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">{"Hệ Thống Phân Cấp & Kiểm Soát Danh Mục 3 Cấp"}</h1>
                  <p className="font-body-md text-body-md text-on-surface-variant max-w-3xl">{" Quản trị vòng đời phân cấp taxonomy tối đa 3 cấp bậc với thuật toán chặn chu trình chuỗi lặp (Cycle Prevention) và khóa xóa bất biến đối với các danh mục có giao dịch đang lưu ký. "}</p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-space-md min-w-[340px]">
                  <div className="p-space-md rounded-lg bg-surface-container flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between text-outline">
                      <span className="font-label-sm text-label-sm uppercase">{"Cấp 1 • Ngành"}</span>
                      {" "}
                      <span className="material-symbols-outlined text-[16px]">{"account_tree"}</span>
                    </div>
                    <span className="font-headline-md text-headline-md text-on-surface font-semibold mt-1">{"4"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-tertiary">{"100% Hoạt động"}</span>
                  </div>
                  <div className="p-space-md rounded-lg bg-surface-container flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between text-outline">
                      <span className="font-label-sm text-label-sm uppercase">{"Cấp 2 • Phân loại"}</span>
                      {" "}
                      <span className="material-symbols-outlined text-[16px]">{"folder_copy"}</span>
                    </div>
                    <span className="font-headline-md text-headline-md text-on-surface font-semibold mt-1">{"18"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"42 nút trực thuộc"}</span>
                  </div>
                  <div className="p-space-md rounded-lg bg-surface-container flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between text-outline">
                      <span className="font-label-sm text-label-sm uppercase">{"Cấp 3 • Chi tiết"}</span>
                      {" "}
                      <span className="material-symbols-outlined text-[16px]">{"sell"}</span>
                    </div>
                    <span className="font-headline-md text-headline-md text-primary font-semibold mt-1">{"64"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-outline">{"Ngưỡng tối đa: Khóa L4"}</span>
                  </div>
                  <div className="p-space-md rounded-lg bg-surface-container flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between text-outline">
                      <span className="font-label-sm text-label-sm uppercase">{"Ngăn Cấm / Cấm"}</span>
                      {" "}
                      <span className="material-symbols-outlined text-[16px] text-error">{"gavel"}</span>
                    </div>
                    <span className="font-headline-md text-headline-md text-error font-semibold mt-1">{"12"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-error/80">{"Khóa giao dịch vĩnh viễn"}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-full rounded-lg bg-surface-container-high p-space-md mb-space-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md shadow-sm">
              <div className="flex items-center gap-space-md">
                <div className="w-9 h-9 rounded-full bg-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-on-secondary-container text-[20px]">{"security"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label-lg text-label-lg text-secondary font-semibold">{"Quy tắc bảo vệ bất biến DAG (Directed Acyclic Graph)"}</span>
                  {" "}
                  <span className="font-body-sm text-body-sm text-on-surface-variant">{" Nghiêm cấm trỏ cây đệ quy vòng (A → B → C → A). Hành động xóa bị vô hiệu nếu có sản phẩm lưu ký hoặc phiên đấu giá đang mở (Active/Pending AFI Settlement). "}</span>
                </div>
              </div>
              <div className="flex items-center gap-space-sm shrink-0">
                <button className="px-space-md py-2 rounded-lg bg-surface-container text-on-surface hover:bg-surface-bright transition-colors font-label-md text-label-md flex items-center gap-1 shadow-sm" id="btn-toggle-cycle-modal" type="button">
                  <span className="material-symbols-outlined text-[16px] text-primary">{"hub"}</span>
                  {" Kiểm Thử Chu Trình Trực Tuyến "}
                </button>
                {" "}
                <button className="px-space-md py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-fixed transition-colors font-label-md text-label-md uppercase tracking-wider font-semibold flex items-center gap-1 shadow-sm" id="btn-new-root" type="button">
                  <span className="material-symbols-outlined text-[16px]">{"add_circle"}</span>
                  {" Tạo Ngành Cấp 1 "}
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg w-full">
              <div className="lg:col-span-7 flex flex-col gap-space-md">
                <div className="rounded-xl bg-surface-container-low p-space-lg shadow-md flex flex-col gap-space-md">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm pb-space-sm">
                    <div className="relative flex-1">
                      <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-outline">{"search"}</span>
                      {" "}
                      <input className="w-full bg-surface-container text-on-surface font-body-sm text-body-sm pl-9 pr-4 py-2 rounded-lg placeholder-outline focus:outline-none focus:bg-surface-bright transition-colors" id="tree-search" placeholder="Tìm theo tên danh mục, mã định danh SKU hoặc slug..." type="text"/>
                    </div>
                    <div className="flex items-center gap-space-xs">
                      <button className="p-2 rounded-lg bg-surface-container hover:bg-surface-bright text-on-surface-variant hover:text-on-surface transition-colors" id="btn-expand-all" title="Mở rộng toàn bộ" type="button">
                        <span className="material-symbols-outlined text-[18px]">{"unfold_more"}</span>
                      </button>
                      {" "}
                      <button className="p-2 rounded-lg bg-surface-container hover:bg-surface-bright text-on-surface-variant hover:text-on-surface transition-colors" id="btn-collapse-all" title="Thu gọn" type="button">
                        <span className="material-symbols-outlined text-[18px]">{"unfold_less"}</span>
                      </button>
                      <div className="h-6 w-[1px] bg-surface-container-highest mx-1"></div>
                      <span className="font-label-sm text-label-sm text-outline uppercase px-2 py-1 rounded bg-surface-container">{"Giới hạn: 3 Cấp"}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-space-md py-2 px-space-md rounded bg-surface-container font-label-sm text-label-sm text-on-surface-variant">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded bg-primary"></span>
                      {" "}
                      <span>{"Cấp 1 (Ngành Lớn)"}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded bg-secondary"></span>
                      {" "}
                      <span>{"Cấp 2 (Nhóm Phân Loại)"}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded bg-tertiary"></span>
                      {" "}
                      <span>{"Cấp 3 (Nút Đầu Cuối)"}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded bg-error"></span>
                      {" "}
                      <span>{"Hàng Bị Cấm (Forbidden)"}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded bg-outline"></span>
                      {" "}
                      <span>{"Chưa Hỗ Trợ (Unsupported)"}</span>
                    </div>
                  </div>
                  <div className="space-y-space-sm pt-2" id="tree-container">
                    <div className="tree-node rounded-lg bg-surface-container p-space-sm shadow-sm transition-all">
                      <div className="flex items-center justify-between p-space-xs rounded hover:bg-surface-container-high transition-colors cursor-pointer group">
                        <div className="flex items-center gap-space-sm min-w-0">
                          <span className="material-symbols-outlined text-[18px] text-primary transition-transform duration-200" id="icon-sub-art">{"expand_more"}</span>
                          {" "}
                          <span className="px-1.5 py-0.5 rounded bg-primary/20 text-primary font-mono font-label-sm text-label-sm">{"L1"}</span>
                          {" "}
                          <span className="font-headline-sm text-headline-sm text-on-surface truncate group-hover:text-primary transition-colors">{"Cổ Vật & Nghệ Thuật Á Đông"}</span>
                          {" "}
                          <span className="px-2 py-0.5 rounded-full bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm">{"34 sản phẩm"}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button className="px-2 py-1 rounded bg-surface-container-highest hover:bg-primary-container hover:text-on-primary-container text-on-surface font-label-sm text-label-sm transition-colors flex items-center gap-1" type="button">
                            <span className="material-symbols-outlined text-[14px]">{"tune"}</span>
                            {" Cấu Hình "}
                          </button>
                          {" "}
                          <button className="p-1 rounded hover:bg-surface-bright text-primary" title="Thêm danh mục con cấp 2" type="button">
                            <span className="material-symbols-outlined text-[18px]">{"add_box"}</span>
                          </button>
                        </div>
                      </div>
                      <div className="pl-space-lg pt-space-xs space-y-space-xs" id="sub-art">
                        <div className="rounded bg-surface-container-low p-space-xs">
                          <div className="flex items-center justify-between p-space-xs rounded hover:bg-surface-container transition-colors cursor-pointer group">
                            <div className="flex items-center gap-space-sm min-w-0">
                              <span className="material-symbols-outlined text-[16px] text-secondary transition-transform duration-200" id="icon-sub-ceramics">{"expand_more"}</span>
                              {" "}
                              <span className="px-1.5 py-0.5 rounded bg-secondary/20 text-secondary font-mono font-label-sm text-label-sm">{"L2"}</span>
                              {" "}
                              <span className="font-body-md text-body-md text-on-surface font-medium truncate group-hover:text-secondary">{"Gốm Sứ Đông Á & Cung Đình"}</span>
                              {" "}
                              <span className="text-outline font-body-sm text-body-sm">{"(19 lô)"}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <button className="px-2 py-1 rounded hover:bg-secondary-container hover:text-on-secondary-container text-on-surface-variant font-label-sm text-label-sm transition-colors" type="button">{" Chi tiết "}</button>
                              {" "}
                              <button className="p-1 rounded hover:bg-surface-bright text-secondary" title="Thêm nút cấp 3 (nút lá)" type="button">
                                <span className="material-symbols-outlined text-[16px]">{"add"}</span>
                              </button>
                            </div>
                          </div>
                          <div className="pl-space-lg pt-1 space-y-1" id="sub-ceramics">
                            <div className="flex items-center justify-between p-space-xs rounded hover:bg-surface-container bg-surface-container/40 transition-colors group">
                              <div className="flex items-center gap-space-sm min-w-0">
                                <span className="material-symbols-outlined text-[14px] text-tertiary">{"check_circle"}</span>
                                {" "}
                                <span className="px-1 py-0.2 rounded bg-tertiary/20 text-tertiary font-mono font-label-sm text-label-sm">{"L3"}</span>
                                {" "}
                                <span className="font-body-sm text-body-sm text-on-surface font-medium truncate">{"Chén Trà Chawan Men Rạn Cổ"}</span>
                                {" "}
                                <span className="px-1.5 py-0.2 rounded bg-surface-container text-on-surface-variant font-label-sm text-label-sm font-mono">{"11 Lô"}</span>
                                {" "}
                                <span className="px-1.5 py-0.2 rounded bg-tertiary-container/30 text-tertiary font-label-sm text-label-sm">{"Hồ sơ: 2 bắt buộc"}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <button className="px-2 py-0.5 rounded bg-surface-container-high hover:bg-primary-container text-primary font-label-sm text-label-sm" type="button">{" Xem "}</button>
                                {" "}
                                <button className="p-1 rounded text-outline hover:text-error" title="Xóa danh mục" type="button">
                                  <span className="material-symbols-outlined text-[16px]">{"delete"}</span>
                                </button>
                              </div>
                            </div>
                            <div className="flex items-center justify-between p-space-xs rounded hover:bg-surface-container bg-surface-container/20 transition-colors group">
                              <div className="flex items-center gap-space-sm min-w-0">
                                <span className="material-symbols-outlined text-[14px] text-outline">{"fiber_manual_record"}</span>
                                {" "}
                                <span className="px-1 py-0.2 rounded bg-tertiary/20 text-tertiary font-mono font-label-sm text-label-sm">{"L3"}</span>
                                {" "}
                                <span className="font-body-sm text-body-sm text-on-surface-variant truncate">{"Bình Vôi Chu Đậu Thế Kỷ XV"}</span>
                                {" "}
                                <span className="px-1.5 py-0.2 rounded bg-surface-container text-outline font-label-sm text-label-sm font-mono">{"0 Lô"}</span>
                                {" "}
                                <span className="px-1.5 py-0.2 rounded bg-outline-variant/30 text-on-surface-variant font-label-sm text-label-sm">{"Rỗng (An toàn xóa)"}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <button className="px-2 py-0.5 rounded bg-surface-container-high hover:bg-primary-container text-on-surface-variant font-label-sm text-label-sm" type="button">{" Xem "}</button>
                                {" "}
                                <button className="p-1 rounded text-error hover:bg-error/20" title="Xóa an toàn danh mục trống" type="button">
                                  <span className="material-symbols-outlined text-[16px]">{"delete"}</span>
                                </button>
                              </div>
                            </div>
                            <div className="flex items-center justify-between p-1 px-space-xs rounded bg-surface-container-lowest/60 text-outline">
                              <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-[14px] text-error">{"lock"}</span>
                                {" "}
                                <span className="font-label-sm text-label-sm italic">{"Ngưỡng Level 3 Đã Chạm Đỉnh — Khóa Cứng Không Cho Phép Cấp 4"}</span>
                              </div>
                              <span className="font-mono text-label-sm text-label-sm uppercase text-outline">{"MAX_DEPTH_3"}</span>
                            </div>
                          </div>
                        </div>
                        <div className="rounded bg-surface-container-low p-space-xs">
                          <div className="flex items-center justify-between p-space-xs rounded hover:bg-surface-container transition-colors cursor-pointer group">
                            <div className="flex items-center gap-space-sm min-w-0">
                              <span className="material-symbols-outlined text-[16px] text-error transition-transform duration-200" id="icon-sub-forbidden-items">{"expand_more"}</span>
                              {" "}
                              <span className="px-1.5 py-0.5 rounded bg-error-container text-on-error-container font-mono font-label-sm text-label-sm">{"L2 • CẤM"}</span>
                              {" "}
                              <span className="font-body-md text-body-md text-error font-medium truncate">{"Hiện Vật Nghiêm Cấm & Động Vật Quý Hiếm"}</span>
                              {" "}
                              <span className="px-2 py-0.2 rounded bg-error/20 text-error font-label-sm text-label-sm font-semibold">{"Chặn Tuyệt Đối"}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <button className="px-2 py-1 rounded bg-error-container text-on-error-container font-label-sm text-label-sm" type="button">{" Chính Sách Cấm "}</button>
                            </div>
                          </div>
                          <div className="pl-space-lg pt-1 space-y-1" id="sub-forbidden-items">
                            <div className="flex items-center justify-between p-space-xs rounded bg-error-container/20 border-0">
                              <div className="flex items-center gap-space-sm min-w-0">
                                <span className="material-symbols-outlined text-[14px] text-error">{"block"}</span>
                                {" "}
                                <span className="font-body-sm text-body-sm text-error font-medium">{"Ngà Voi • Sừng Tê Giác • Xương Thú Hoang Dã"}</span>
                                {" "}
                                <span className="px-1.5 py-0.2 rounded bg-error text-on-error font-label-sm text-label-sm font-mono">{"Luật Di Sản VN"}</span>
                              </div>
                              <span className="text-error font-label-sm text-label-sm">{"Tự Động Từ Chối Hồ Sơ"}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="tree-node rounded-lg bg-surface-container p-space-sm shadow-sm transition-all">
                      <div className="flex items-center justify-between p-space-xs rounded hover:bg-surface-container-high transition-colors cursor-pointer group">
                        <div className="flex items-center gap-space-sm min-w-0">
                          <span className="material-symbols-outlined text-[18px] text-primary transition-transform duration-200" id="icon-sub-photo">{"expand_more"}</span>
                          {" "}
                          <span className="px-1.5 py-0.5 rounded bg-primary/20 text-primary font-mono font-label-sm text-label-sm">{"L1"}</span>
                          {" "}
                          <span className="font-headline-sm text-headline-sm text-on-surface truncate group-hover:text-primary transition-colors">{"Thiết Bị Nhiếp Ảnh Cổ Điển"}</span>
                          {" "}
                          <span className="px-2 py-0.5 rounded-full bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm">{"52 sản phẩm"}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button className="px-2 py-1 rounded bg-surface-container-highest hover:bg-primary-container hover:text-on-primary-container text-on-surface font-label-sm text-label-sm transition-colors flex items-center gap-1" type="button">
                            <span className="material-symbols-outlined text-[14px]">{"tune"}</span>
                            {" Cấu Hình "}
                          </button>
                          {" "}
                          <button className="p-1 rounded hover:bg-surface-bright text-primary" title="Thêm danh mục con cấp 2" type="button">
                            <span className="material-symbols-outlined text-[18px]">{"add_box"}</span>
                          </button>
                        </div>
                      </div>
                      <div className="pl-space-lg pt-space-xs space-y-space-xs" id="sub-photo">
                        <div className="rounded bg-surface-container-low p-space-xs">
                          <div className="flex items-center justify-between p-space-xs rounded hover:bg-surface-container transition-colors cursor-pointer group">
                            <div className="flex items-center gap-space-sm min-w-0">
                              <span className="material-symbols-outlined text-[16px] text-secondary transition-transform duration-200" id="icon-sub-rangefinder">{"expand_more"}</span>
                              {" "}
                              <span className="px-1.5 py-0.5 rounded bg-secondary/20 text-secondary font-mono font-label-sm text-label-sm">{"L2"}</span>
                              {" "}
                              <span className="font-body-md text-body-md text-on-surface font-medium truncate group-hover:text-secondary">{"Thân Máy Cơ Khí Rangefinder"}</span>
                              {" "}
                              <span className="text-outline font-body-sm text-body-sm">{"(33 lô)"}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <button className="px-2 py-1 rounded hover:bg-secondary-container hover:text-on-secondary-container text-on-surface-variant font-label-sm text-label-sm transition-colors" type="button">{" Chi tiết "}</button>
                              {" "}
                              <button className="p-1 rounded hover:bg-surface-bright text-secondary" type="button">
                                <span className="material-symbols-outlined text-[16px]">{"add"}</span>
                              </button>
                            </div>
                          </div>
                          <div className="pl-space-lg pt-1 space-y-1" id="sub-rangefinder">
                            <div className="flex items-center justify-between p-space-xs rounded hover:bg-surface-container bg-surface-container/40 transition-colors group">
                              <div className="flex items-center gap-space-sm min-w-0">
                                <span className="material-symbols-outlined text-[14px] text-tertiary">{"check_circle"}</span>
                                {" "}
                                <span className="px-1 py-0.2 rounded bg-tertiary/20 text-tertiary font-mono font-label-sm text-label-sm">{"L3"}</span>
                                {" "}
                                <span className="font-body-sm text-body-sm text-on-surface font-medium truncate">{"Leica M3 Single/Double Stroke"}</span>
                                {" "}
                                <span className="px-1.5 py-0.2 rounded bg-surface-container text-on-surface-variant font-label-sm text-label-sm font-mono">{"18 Lô"}</span>
                                {" "}
                                <span className="px-1.5 py-0.2 rounded bg-tertiary-container/30 text-tertiary font-label-sm text-label-sm">{"Hồ sơ: Serial + Màn trập"}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <button className="px-2 py-0.5 rounded bg-surface-container-high hover:bg-primary-container text-primary font-label-sm text-label-sm" type="button">{" Xem "}</button>
                                {" "}
                                <button className="p-1 rounded text-outline hover:text-error" title="Xóa danh mục" type="button">
                                  <span className="material-symbols-outlined text-[16px]">{"delete"}</span>
                                </button>
                              </div>
                            </div>
                            <div className="flex items-center justify-between p-space-xs rounded hover:bg-surface-container bg-surface-container/40 transition-colors group">
                              <div className="flex items-center gap-space-sm min-w-0">
                                <span className="material-symbols-outlined text-[14px] text-tertiary">{"check_circle"}</span>
                                {" "}
                                <span className="px-1 py-0.2 rounded bg-tertiary/20 text-tertiary font-mono font-label-sm text-label-sm">{"L3"}</span>
                                {" "}
                                <span className="font-body-sm text-body-sm text-on-surface font-medium truncate">{"Leica M6 Classic & TTL 0.72x"}</span>
                                {" "}
                                <span className="px-1.5 py-0.2 rounded bg-surface-container text-on-surface-variant font-label-sm text-label-sm font-mono">{"15 Lô"}</span>
                                {" "}
                                <span className="px-1.5 py-0.2 rounded bg-tertiary-container/30 text-tertiary font-label-sm text-label-sm">{"Hồ sơ: Thước đo sáng"}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <button className="px-2 py-0.5 rounded bg-surface-container-high hover:bg-primary-container text-primary font-label-sm text-label-sm" type="button">{" Xem "}</button>
                                {" "}
                                <button className="p-1 rounded text-outline hover:text-error" type="button">
                                  <span className="material-symbols-outlined text-[16px]">{"delete"}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="tree-node rounded-lg bg-surface-container-low p-space-sm shadow-sm transition-all opacity-85">
                      <div className="flex items-center justify-between p-space-xs rounded hover:bg-surface-container transition-colors cursor-pointer group">
                        <div className="flex items-center gap-space-sm min-w-0">
                          <span className="material-symbols-outlined text-[18px] text-outline transition-transform duration-200" id="icon-sub-unsupported">{"expand_more"}</span>
                          {" "}
                          <span className="px-1.5 py-0.5 rounded bg-surface-container-highest text-outline font-mono font-label-sm text-label-sm">{"L1 • CHỜ DUYỆT"}</span>
                          {" "}
                          <span className="font-headline-sm text-headline-sm text-on-surface-variant truncate">{"Trang Sức Đính Kim Cương Tự Nhiên"}</span>
                          {" "}
                          <span className="px-2 py-0.5 rounded-full bg-surface-container text-outline font-label-sm text-label-sm">{"Unsupported (Chưa mở)"}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button className="px-2 py-1 rounded bg-surface-container hover:bg-surface-bright text-on-surface font-label-sm text-label-sm" type="button">{" Cấu hình "}</button>
                        </div>
                      </div>
                      <div className="pl-space-lg pt-space-xs space-y-space-xs" id="sub-unsupported">
                        <div className="p-space-sm rounded bg-surface-container text-outline font-body-sm text-body-sm flex items-center justify-between">
                          <span>{"Dịch vụ giám định đá quý chưa được tích hợp API GIA / SJC. Tạm đóng tiếp nhận hồ sơ người bán."}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-primary underline cursor-pointer hover:text-primary-fixed">{"Kích hoạt thử nghiệm"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-space-md rounded-lg bg-surface-container flex flex-col gap-2 mt-space-sm">
                    <div className="flex items-center justify-between font-label-sm text-label-sm">
                      <span className="text-on-surface-variant">{"Trạng thái toàn vẹn cấu trúc cây (DAG Health Index):"}</span>
                      {" "}
                      <span className="text-tertiary font-mono">{"100% Thuần Khiết (Không Chu Trình Lặp)"}</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-tertiary via-primary to-secondary w-full"></div>
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-surface-container-low p-space-lg shadow-md flex flex-col gap-space-sm">
                  <div className="flex items-center justify-between pb-2">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[20px] text-secondary">{"history_edu"}</span>
                      <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Nhật Ký Thay Đổi Cấu Trúc (Audit Trail)"}</h2>
                    </div>
                    <span className="font-label-sm text-label-sm text-outline font-mono">{"ENCLAVE_LOG_SECURE"}</span>
                  </div>
                  <div className="space-y-2">
                    <div className="p-space-sm rounded bg-surface-container flex items-center justify-between font-body-sm text-body-sm">
                      <div className="flex items-center gap-space-sm">
                        <span className="w-2 h-2 rounded-full bg-tertiary"></span>
                        {" "}
                        <span className="font-mono text-outline font-label-sm text-label-sm">{"18:24:02 UTC+7"}</span>
                        {" "}
                        <span className="text-on-surface">
                          {"Admin "}
                          <strong className="text-primary font-normal">{"SEC-99428"}</strong>
                          {" cập nhật chính sách hồ sơ cho "}
                          <span className="font-mono text-secondary">{"CAT-02-01-RF"}</span>
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-tertiary/10 text-tertiary font-label-sm text-label-sm">{"Cập nhật hồ sơ"}</span>
                    </div>
                    <div className="p-space-sm rounded bg-surface-container flex items-center justify-between font-body-sm text-body-sm">
                      <div className="flex items-center gap-space-sm">
                        <span className="w-2 h-2 rounded-full bg-error"></span>
                        {" "}
                        <span className="font-mono text-outline font-label-sm text-label-sm">{"16:11:45 UTC+7"}</span>
                        {" "}
                        <span className="text-on-surface">
                          {"Chặn thành công hành vi gán lặp chu trình: "}
                          <code className="text-error bg-surface-container-highest px-1 rounded">{"L2-Gốm → Con: L1-Cổ Vật"}</code>
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-error-container text-on-error-container font-label-sm text-label-sm">{"Bảo vệ chu trình"}</span>
                    </div>
                    <div className="p-space-sm rounded bg-surface-container flex items-center justify-between font-body-sm text-body-sm">
                      <div className="flex items-center gap-space-sm">
                        <span className="w-2 h-2 rounded-full bg-outline"></span>
                        {" "}
                        <span className="font-mono text-outline font-label-sm text-label-sm">{"14:02:18 UTC+7"}</span>
                        {" "}
                        <span className="text-on-surface">
                          {"Từ chối thao tác xóa "}
                          <span className="font-mono text-on-surface-variant">{"CAT-01-01-01"}</span>
                          {" do có 11 lô hàng đang trong phiên đấu"}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-surface-container-highest text-outline font-label-sm text-label-sm">{"Khóa xóa active"}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-5 flex flex-col gap-space-md">
                <div className="rounded-xl bg-surface-container-low p-space-lg shadow-md flex flex-col gap-space-md" id="inspector-card">
                  <div className="flex items-start justify-between">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-tertiary/20 text-tertiary font-mono font-label-sm text-label-sm" id="insp-level-badge">{"LEVEL 3 • CHI TIẾT"}</span>
                        {" "}
                        <span className="text-outline font-mono font-label-sm text-label-sm" id="insp-sku">{"ID: CAT-01-01-01"}</span>
                      </div>
                      <h3 className="font-headline-md text-headline-md text-primary font-semibold mt-1" id="insp-title">{"Chén Trà Chawan Men Rạn Cổ"}</h3>
                      <span className="font-body-sm text-body-sm text-outline font-mono" id="insp-slug">{"/co-vat/gom-su-dong-a/chawan-men-ran"}</span>
                    </div>
                    <span className="material-symbols-outlined text-primary text-[28px]">{"verified"}</span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Trạng Thái Vận Hành Danh Mục"}</label>
                    <div className="grid grid-cols-3 gap-2">
                      <button className="py-2 px-2 rounded-lg bg-tertiary-container/30 text-tertiary font-label-sm text-label-sm font-semibold flex items-center justify-center gap-1 shadow-sm" id="mode-active" type="button">
                        <span className="material-symbols-outlined text-[16px]">{"check_circle"}</span>
                        {" Hoạt Động "}
                      </button>
                      {" "}
                      <button className="py-2 px-2 rounded-lg bg-surface-container text-on-surface-variant hover:bg-surface-bright font-label-sm text-label-sm font-semibold flex items-center justify-center gap-1" id="mode-unsupported" type="button">
                        <span className="material-symbols-outlined text-[16px]">{"pause_circle"}</span>
                        {" Chưa Hỗ Trợ "}
                      </button>
                      {" "}
                      <button className="py-2 px-2 rounded-lg bg-surface-container text-on-surface-variant hover:bg-surface-bright font-label-sm text-label-sm font-semibold flex items-center justify-center gap-1" id="mode-forbidden" type="button">
                        <span className="material-symbols-outlined text-[16px] text-error">{"gavel"}</span>
                        {" Bị Cấm "}
                      </button>
                    </div>
                  </div>
                  <div className="p-space-md rounded-lg bg-surface-container flex flex-col gap-space-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">{"Quan Hệ Phân Cấp (Cha • Con)"}</span>
                      {" "}
                      <span className="flex items-center gap-1 text-tertiary font-label-sm text-label-sm">
                        <span className="material-symbols-outlined text-[14px]">{"format_image_left"}</span>
                        {" Cycle Guard: ON "}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="font-body-sm text-body-sm text-on-surface">{"Danh Mục Cha Hiện Tại:"}</label>
                      <div className="flex items-center justify-between p-2 rounded bg-surface-container-high">
                        <span className="font-body-md text-body-md text-secondary font-medium">{"Gốm Sứ Đông Á & Cung Đình (L2)"}</span>
                        {" "}
                        <button className="px-2 py-1 rounded bg-surface-bright hover:bg-secondary-container hover:text-on-secondary-container text-on-surface font-label-sm text-label-sm" type="button">{" Đổi Cha "}</button>
                      </div>
                      <p className="font-label-sm text-label-sm text-outline mt-0.5">{" * Hệ thống tự động lọc bỏ bản thân và toàn bộ các nhánh con cháu khỏi danh sách chọn cha nhằm triệt tiêu chu trình lặp vô tận. "}</p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-space-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[18px] text-primary">{"description"}</span>
                        {" "}
                        <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"Chính Sách Hồ Sơ & Giám Định Bắt Buộc"}</span>
                      </div>
                      <button className="text-primary hover:text-primary-fixed font-label-sm text-label-sm flex items-center gap-1" type="button">
                        <span className="material-symbols-outlined text-[14px]">{"add"}</span>
                        {" Thêm yêu cầu "}
                      </button>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{" Người bán bắt buộc phải tải lên đầy đủ các tài liệu sau trước khi lô hàng được chuyển sang trạng thái xét duyệt: "}</p>
                    <div className="space-y-2" id="doc-req-list">
                      <div className="p-space-sm rounded-lg bg-surface-container flex items-start justify-between gap-space-sm">
                        <div className="flex items-start gap-space-sm">
                          <span className="material-symbols-outlined text-primary text-[20px] mt-0.5">{"verified_user"}</span>
                          <div className="flex flex-col">
                            <span className="font-body-md text-body-md text-on-surface font-medium">{"Giấy Chứng Nhận Giám Định Niên Đại (TL/C14)"}</span>
                            {" "}
                            <span className="font-body-sm text-body-sm text-on-surface-variant">{"Được cấp bởi Viện Khảo Cổ hoặc đơn vị giám định độc lập ủy quyền."}</span>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="px-1.5 py-0.2 rounded bg-tertiary-container/30 text-tertiary font-label-sm text-label-sm font-semibold">{"Bắt buộc"}</span>
                              {" "}
                              <span className="text-outline font-label-sm text-label-sm">{"Định dạng: PDF có chữ ký số / Ảnh độ phân giải > 300DPI"}</span>
                            </div>
                          </div>
                        </div>
                        <button className="text-outline hover:text-error p-1" title="Xóa yêu cầu" type="button">
                          <span className="material-symbols-outlined text-[16px]">{"close"}</span>
                        </button>
                      </div>
                      <div className="p-space-sm rounded-lg bg-surface-container flex items-start justify-between gap-space-sm">
                        <div className="flex items-start gap-space-sm">
                          <span className="material-symbols-outlined text-secondary text-[20px] mt-0.5">{"assignment"}</span>
                          <div className="flex flex-col">
                            <span className="font-body-md text-body-md text-on-surface font-medium">{"Biên Bản Thẩm Tra Hiện Trạng & Tỷ Lệ Nguyên Bản"}</span>
                            {" "}
                            <span className="font-body-sm text-body-sm text-on-surface-variant">{"Ảnh chụp macro 8 góc cận cảnh men rạn, cốt gốm và dấu hiệu phục chế."}</span>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="px-1.5 py-0.2 rounded bg-tertiary-container/30 text-tertiary font-label-sm text-label-sm font-semibold">{"Bắt buộc"}</span>
                              {" "}
                              <span className="text-outline font-label-sm text-label-sm">{"Tối thiểu: 8 tệp ảnh JPG/PNG"}</span>
                            </div>
                          </div>
                        </div>
                        <button className="text-outline hover:text-error p-1" title="Xóa yêu cầu" type="button">
                          <span className="material-symbols-outlined text-[16px]">{"close"}</span>
                        </button>
                      </div>
                      <div className="p-space-sm rounded-lg bg-surface-container flex items-start justify-between gap-space-sm">
                        <div className="flex items-start gap-space-sm">
                          <span className="material-symbols-outlined text-outline text-[20px] mt-0.5">{"history_edu"}</span>
                          <div className="flex flex-col">
                            <span className="font-body-md text-body-md text-on-surface font-medium">{"Chứng Thư Xuất Xứ (Provenance Documents)"}</span>
                            {" "}
                            <span className="font-body-sm text-body-sm text-on-surface-variant">{"Biên lai đấu giá tiền nhiệm hoặc giấy chứng nhận sở hữu gia truyền."}</span>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="px-1.5 py-0.2 rounded bg-surface-container-highest text-outline font-label-sm text-label-sm">{"Tùy chọn (Khuyến khích)"}</span>
                            </div>
                          </div>
                        </div>
                        <button className="text-outline hover:text-error p-1" title="Xóa yêu cầu" type="button">
                          <span className="material-symbols-outlined text-[16px]">{"close"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="p-space-md rounded-lg bg-surface-container-high flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm text-error uppercase font-semibold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">{"gavel"}</span>
                        {" Cơ chế Deletion Guard "}
                      </span>
                      {" "}
                      <span className="px-2 py-0.5 rounded bg-error/20 text-error font-mono font-label-sm text-label-sm">{"LOCKED"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      {" Danh mục này đang có "}
                      <strong className="text-primary font-normal">{"11 sản phẩm"}</strong>
                      {" và "}
                      <strong className="text-primary font-normal">{"3 hợp đồng ký quỹ AFI"}</strong>
                      {" đang có hiệu lực. Nút xóa vĩnh viễn bị vô hiệu hóa bởi Enclave Core để bảo toàn tính toàn vẹn của sổ cái kiểm toán. "}
                    </p>
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button className="px-3 py-1.5 rounded bg-surface-container text-outline cursor-not-allowed font-label-sm text-label-sm" disabled type="button">{" Xóa Danh Mục (Đang Bị Khóa) "}</button>
                      {" "}
                      <button className="px-4 py-1.5 rounded bg-primary text-on-primary font-label-sm text-label-sm uppercase font-semibold hover:bg-primary-fixed transition-colors" type="button">{" Lưu Chính Sách "}</button>
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-surface-container-low p-space-lg shadow-md flex flex-col gap-space-sm">
                  <div className="flex items-center justify-between">
                    <h4 className="font-headline-sm text-headline-sm text-on-surface">{"Lô Hàng Liên Kết Trực Tiếp"}</h4>
                    <span className="font-label-sm text-label-sm text-primary underline cursor-pointer">{"Xem tất cả (11)"}</span>
                  </div>
                  <div className="space-y-space-xs">
                    <div className="flex items-center justify-between p-2 rounded bg-surface-container hover:bg-surface-container-high transition-colors">
                      <div className="flex items-center gap-space-sm min-w-0">
                        <img className="w-10 h-10 rounded object-cover shrink-0" data-alt="Close up photograph of antique Japanese Chawan tea bowl with crackled glaze on dark velvet background inside luxury auction display" src="/assets/stitch/remote/f1e5cdb535423d40.webp" alt="Close up photograph of antique Japanese Chawan tea bowl with crackled glaze on dark velvet background inside luxury auction display" loading="lazy"/>
                        <div className="flex flex-col min-w-0">
                          <span className="font-body-sm text-body-sm text-on-surface font-medium truncate">{"Chén Chawan Giác Hoa Đời Mạc"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-outline font-mono">{"LOT #VN-7729 • Đang đấu"}</span>
                        </div>
                      </div>
                      <span className="font-body-sm text-body-sm text-primary font-semibold shrink-0">{"145.000.000 ₫"}</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded bg-surface-container hover:bg-surface-container-high transition-colors">
                      <div className="flex items-center gap-space-sm min-w-0">
                        <img className="w-10 h-10 rounded object-cover shrink-0" data-alt="Exquisite vintage tea bowl ceramic antique with subtle celadon crackle patterns photographed under dramatic museum spotlight" src="/assets/stitch/remote/bb96bff151a5314f.webp" alt="Exquisite vintage tea bowl ceramic antique with subtle celadon crackle patterns photographed under dramatic museum spotlight" loading="lazy"/>
                        <div className="flex flex-col min-w-0">
                          <span className="font-body-sm text-body-sm text-on-surface font-medium truncate">{"Bát Trà Men Ngọc Long Tuyền"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-outline font-mono">{"LOT #VN-8841 • Chờ trả giá"}</span>
                        </div>
                      </div>
                      <span className="font-body-sm text-body-sm text-primary font-semibold shrink-0">{"230.000.000 ₫"}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="fixed inset-0 bg-surface-container-lowest/80 backdrop-blur-md z-50 hidden flex items-center justify-center p-space-md" id="modal-add-cat">
              <div className="rounded-xl bg-surface-container-low max-w-lg w-full p-space-lg flex flex-col gap-space-md shadow-2xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[24px]">{"add_circle"}</span>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Thêm Danh Mục Cấu Trúc Mới"}</h3>
                  </div>
                  <button className="text-outline hover:text-on-surface p-1" type="button">
                    <span className="material-symbols-outlined text-[20px]">{"close"}</span>
                  </button>
                </div>
                <div className="flex flex-col gap-space-md">
                  <div className="flex flex-col gap-1">
                    <label className="font-label-sm text-label-sm text-on-surface-variant uppercase">{"Cấp Bậc Mục Tiêu (Target Depth)"}</label>
                    <div className="p-space-sm rounded bg-surface-container flex items-center justify-between">
                      <span className="font-body-md text-body-md text-primary font-medium" id="modal-target-depth-label">{"Cấp 2 (Nhóm Phân Loại)"}</span>
                      {" "}
                      <span className="px-2 py-0.5 rounded bg-tertiary-container/20 text-tertiary font-label-sm text-label-sm">{"Hợp Lệ (Max 3)"}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-label-sm text-label-sm text-on-surface-variant uppercase">{"Thuộc Danh Mục Cha"}</label>
                    {" "}
                    <input className="w-full bg-surface-container text-on-surface-variant font-body-sm text-body-sm p-2 rounded-lg cursor-not-allowed" id="modal-parent-display" readOnly type="text" defaultValue="Cổ Vật & Nghệ Thuật Á Đông (CAT-01-ART)"/>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-label-sm text-label-sm text-on-surface-variant uppercase">{"Tên Danh Mục Mới (Tiếng Việt Chuẩn Editorial)"}</label>
                    {" "}
                    <input className="w-full bg-surface-container text-on-surface font-body-sm text-body-sm p-2 rounded-lg focus:outline-none focus:bg-surface-bright" placeholder="Ví dụ: Tranh Sơn Mài Kháng Chiến..." type="text"/>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-label-sm text-label-sm text-on-surface-variant uppercase">{"Mã Phân Định SKU Prefix / Slug"}</label>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-outline font-body-sm text-body-sm">{"/co-vat/"}</span>
                      {" "}
                      <input className="flex-1 bg-surface-container text-on-surface font-body-sm text-body-sm p-2 rounded-lg focus:outline-none focus:bg-surface-bright" placeholder="tranh-son-mai" type="text"/>
                    </div>
                  </div>
                  <div className="p-space-sm rounded bg-surface-container-high flex items-start gap-2 text-outline font-body-sm text-body-sm">
                    <span className="material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5">{"info"}</span>
                    {" "}
                    <span>{"Khóa cứng kiến trúc: Nếu danh mục này là Cấp 3, hệ thống sẽ tự động chặn mọi nút con tiếp theo. Không cho phép tạo Cấp 4."}</span>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-space-sm pt-2">
                  <button className="px-space-md py-2 rounded-lg bg-surface-container hover:bg-surface-bright text-on-surface font-label-md text-label-md" type="button">{" Hủy Bỏ "}</button>
                  {" "}
                  <button className="px-space-md py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-fixed font-label-md text-label-md uppercase font-semibold" type="button">{" Xác Nhận Tạo Danh Mục "}</button>
                </div>
              </div>
            </div>
            <div className="fixed inset-0 bg-surface-container-lowest/80 backdrop-blur-md z-50 hidden flex items-center justify-center p-space-md" id="modal-cycle-test">
              <div className="rounded-xl bg-surface-container-low max-w-xl w-full p-space-lg flex flex-col gap-space-md shadow-2xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-secondary text-[24px]">{"hub"}</span>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Mô Phỏng Kiểm Thử Chu Trình DAG & Đổi Cha"}</h3>
                  </div>
                  <button className="text-outline hover:text-on-surface p-1" type="button">
                    <span className="material-symbols-outlined text-[20px]">{"close"}</span>
                  </button>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {" Thử nghiệm cơ chế bất biến Cycle Prevention: Khi di chuyển danh mục "}
                  <strong className="text-primary font-normal">{"Gốm Sứ Đông Á (L2)"}</strong>
                  {", danh sách chọn danh mục cha mới sẽ vô hiệu hóa tất cả các nút con/cháu thuộc nhánh nó nhằm tránh tạo chu trình lặp vô tận A → B → A. "}
                </p>
                <div className="p-space-md rounded-lg bg-surface-container flex flex-col gap-space-sm">
                  <span className="font-label-sm text-label-sm text-outline uppercase">{"Ma Trận Quan Hệ Tuyến Tính:"}</span>
                  <div className="flex items-center justify-between text-body-sm font-mono p-2 rounded bg-surface-container-high">
                    <span>{"Gốc L1 [Cổ Vật]"}</span>
                    {" "}
                    <span className="text-tertiary">{"→ Cho phép"}</span>
                  </div>
                  <div className="flex items-center justify-between text-body-sm font-mono p-2 rounded bg-surface-container-high">
                    <span>{"Gốc L1 [Nhiếp Ảnh]"}</span>
                    {" "}
                    <span className="text-tertiary">{"→ Cho phép"}</span>
                  </div>
                  <div className="flex items-center justify-between text-body-sm font-mono p-2 rounded bg-error-container/30 text-error">
                    <span>{"Cháu L3 [Chén Trà Chawan]"}</span>
                    {" "}
                    <span className="font-semibold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">{"block"}</span>
                      {" CHẶN: Chu Trình Đệ Quy "}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-space-sm pt-2">
                  <button className="px-space-md py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md uppercase font-semibold" type="button">{" Đã Hiểu Quy Tắc "}</button>
                </div>
              </div>
            </div>
            <div className="fixed bottom-6 right-6 z-50 hidden transition-all duration-300" id="toast-notify">
              <div className="p-space-md rounded-xl bg-surface-container-high text-on-surface shadow-2xl flex items-center gap-space-md">
                <span className="material-symbols-outlined text-primary text-[22px]" id="toast-icon">{"info"}</span>
                <div className="flex flex-col">
                  <span className="font-label-lg text-label-lg font-semibold text-primary" id="toast-title">{"Thông báo"}</span>
                  {" "}
                  <span className="font-body-sm text-body-sm text-on-surface-variant" id="toast-msg">{"Thao tác thành công."}</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>);
}
