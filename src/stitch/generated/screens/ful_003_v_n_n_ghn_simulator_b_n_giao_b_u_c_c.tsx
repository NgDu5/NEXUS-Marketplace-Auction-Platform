/* GENERATED from designs/stitch/source/ful_003_v_n_n_ghn_simulator_b_n_giao_b_u_c_c/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 e694bd52846f5390 */
/* eslint-disable */
export const meta = {"id":"ful_003_v_n_n_ghn_simulator_b_n_giao_b_u_c_c","label":"Điều Phối Vận Chuyển & Bàn Giao Hiện Vật","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-background font-body-md text-on-surface antialiased" data-screen="ful_003_v_n_n_ghn_simulator_b_n_giao_b_u_c_c">
      <aside className="fixed left-0 top-0 bottom-0 w-72 bg-surface-container-lowest z-50 flex flex-col justify-between shadow-[0_1px_8px_rgba(0,0,0,0.4)]">
        <div className="flex flex-col h-full">
          <div className="h-20 px-space-xl flex items-center justify-between bg-surface-container-low/40">
            <div className="flex items-center gap-space-sm">
              <span className="material-symbols-outlined text-primary text-[28px]">{"token"}</span>
              <div className="flex flex-col">
                <span className="font-headline-sm text-headline-sm tracking-wide text-primary uppercase">{"NEXUS"}</span>
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">{"Midnight Auction"}</span>
              </div>
            </div>
            <span className="px-space-xs py-0.5 rounded bg-surface-container-high text-primary font-label-sm text-label-sm">{"SELLER"}</span>
          </div>
          <nav className="flex-1 px-space-md py-space-lg overflow-y-auto space-y-space-lg" data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg shadow-[0_0_12px_rgba(214,180,119,0.2)]">
            <div className="space-y-space-xs">
              <div className="px-space-sm py-space-xs font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Không gian chính"}</div>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="tong-quan-ban-lam-viec" href="#">
                <span className="material-symbols-outlined text-[20px]">{"grid_view"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Bàn làm việc"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"SEL-001"}</span>
                </div>
              </a>
            </div>
            <div className="space-y-space-xs">
              <div className="px-space-sm py-space-xs font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Quản lý hiện vật"}</div>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="danh-sach-san-pham" href="#">
                <span className="material-symbols-outlined text-[20px]">{"inventory_2"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Danh sách sản phẩm"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"CAT-001"}</span>
                </div>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="tao-san-pham-moi" href="#">
                <span className="material-symbols-outlined text-[20px]">{"add_circle"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Tạo hồ sơ hiện vật"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"CAT-002"}</span>
                </div>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="lich-su-phien-ban" href="#">
                <span className="material-symbols-outlined text-[20px]">{"history_edu"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Lịch sử phiên bản"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"CAT-003"}</span>
                </div>
              </a>
            </div>
            <div className="space-y-space-xs">
              <div className="px-space-sm py-space-xs font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Quản trị kho bảo an"}</div>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="ton-kho-va-vi-the" href="#">
                <span className="material-symbols-outlined text-[20px]">{"warehouse"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Tồn kho & Vị thế"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"INV-001"}</span>
                </div>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="nhap-kho-va-dieu-chinh" href="#">
                <span className="material-symbols-outlined text-[20px]">{"sync_alt"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Nhập & Điều chỉnh"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"INV-002"}</span>
                </div>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="so-cai-va-giu-cho" href="#">
                <span className="material-symbols-outlined text-[20px]">{"lock_clock"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Sổ cái & Giữ chỗ"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"INV-003"}</span>
                </div>
              </a>
            </div>
            <div className="space-y-space-xs">
              <div className="px-space-sm py-space-xs font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Xử lý điều phối đơn"}</div>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="don-hang-cho-xu-ly" href="#">
                <span className="material-symbols-outlined text-[20px]">{"pending_actions"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Đơn chờ xử lý"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"FUL-001"}</span>
                </div>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="chuan-bi-va-nhat-hang" href="#">
                <span className="material-symbols-outlined text-[20px]">{"fact_check"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Chuẩn bị & Nhặt hàng"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"FUL-002"}</span>
                </div>
              </a>
              <a aria-current="page" className="flex items-center gap-space-md px-space-md py-space-sm transition-colors bg-primary-container text-on-primary-container font-semibold rounded-lg shadow-[0_0_12px_rgba(214,180,119,0.2)]" data-path="van-don-ghn-ghtk" href="#">
                <span className="material-symbols-outlined text-[20px]">{"local_shipping"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Vận đơn GHN / GHTK"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"FUL-003"}</span>
                </div>
              </a>
            </div>
            <div className="space-y-space-xs">
              <div className="px-space-sm py-space-xs font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Đấu giá & Tài chính"}</div>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="phien-dau-gia" href="#">
                <span className="material-symbols-outlined text-[20px]">{"gavel"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Phiên đấu giá"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"SAUC-001"}</span>
                </div>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="ma-giam-gia" href="#">
                <span className="material-symbols-outlined text-[20px]">{"confirmation_number"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Đặc quyền & Ưu đãi"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"PRO-001"}</span>
                </div>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="quyet-toan-va-dong-tien" href="#">
                <span className="material-symbols-outlined text-[20px]">{"account_balance_wallet"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Quyết toán & Dòng tiền"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"FIN-001"}</span>
                </div>
              </a>
            </div>
          </nav>
        </div>
        <div className="px-space-md py-space-md bg-surface-container-low/60 flex flex-col gap-space-xs">
          <div className="flex items-center justify-between font-label-sm text-label-sm text-outline">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span>
              {"Bảo an TLS 1.3"}
            </span>
            <span>{"SRS v2.0"}</span>
          </div>
          <div className="flex items-center gap-1.5 font-label-sm text-label-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-primary text-[14px]">{"verified_user"}</span>
            <span>{"Non-custodial Escrow Active"}</span>
          </div>
        </div>
      </aside>
      <div className="pl-72">
        <header className="fixed top-0 left-72 right-0 h-20 bg-surface/85 backdrop-blur-xl z-40 shadow-[0_1px_8px_rgba(0,0,0,0.3)]">
          <div className="h-20 w-full px-space-xl flex items-center justify-between">
            <div className="flex items-center gap-space-lg">
              <div className="flex items-center gap-space-sm px-space-md py-space-xs rounded-lg bg-surface-container-low">
                <span className="material-symbols-outlined text-primary text-[20px]">{"storefront"}</span>
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm text-outline">{"Không gian Đối tác"}</span>
                  <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"Atelier Mộc (82.00)"}</span>
                </div>
                <span className="material-symbols-outlined text-outline text-[16px]">{"unfold_more"}</span>
              </div>
              <a className="flex items-center gap-space-xs px-space-md py-space-xs rounded-lg bg-surface-container text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-colors font-body-sm text-body-sm" href="#">
                <span className="material-symbols-outlined text-[18px]">{"switch_account"}</span>
                <span>{"Chuyển về vai trò Người mua - An (60.00)"}</span>
              </a>
            </div>
            <div className="flex items-center gap-space-lg">
              <button aria-label="Thông báo" className="relative p-space-xs rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors" type="button">
                <span className="material-symbols-outlined text-[22px]">{"notifications"}</span>
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary"></span>
              </button>
              <div className="flex items-center gap-space-md pl-space-md">
                <div className="flex flex-col text-right">
                  <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"Atelier Mộc"}</span>
                  <span className="font-label-sm text-label-sm text-tertiary">{"Đại lý Giám định Cao cấp"}</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-on-primary text-[18px]">{"person"}</span>
                </div>
              </div>
            </div>
          </div>
        </header>
        <main className="w-full pt-20 bg-surface min-h-screen">
          <div className="flex flex-col w-full">
            <div className="relative w-full overflow-hidden px-space-xl py-space-xl">
              <div className="absolute -top-32 left-1/3 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
              <div className="absolute top-48 right-12 w-80 h-80 bg-secondary-container/20 rounded-full blur-2xl pointer-events-none"></div>
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg mb-space-xl">
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center gap-space-sm">
                    <span className="px-space-xs py-0.5 rounded bg-surface-container-high text-primary font-label-sm text-label-sm tracking-wider uppercase">{"FUL-003 Logistics Simulator"}</span>
                    {" "}
                    <span className="flex items-center gap-1.5 px-space-xs py-0.5 rounded bg-surface-container-low text-tertiary font-label-sm text-label-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span>
                      {" GHN SANDBOX API v2.4 ACTIVE "}
                    </span>
                    {" "}
                    <span className="px-space-xs py-0.5 rounded bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm">{"ORD-001"}</span>
                  </div>
                  <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">{"Điều Phối Vận Chuyển & Bàn Giao Hiện Vật"}</h1>
                  <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">{" Quy trình bàn giao hiện vật bảo an sang đơn vị chuyển phát. Thực thi chuẩn an toàn SRS v2.0 chống gian lận bàn giao và đồng bộ trạng thái sổ cái thời gian thực. "}</p>
                </div>
                <div className="flex items-center gap-space-md bg-surface-container-low p-space-sm rounded-xl shadow-md">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[24px]">{"verified"}</span>
                  </div>
                  <div className="flex flex-col pr-space-md">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Khóa Quy Trình SRS v2.0"}</span>
                    {" "}
                    <span className="font-label-lg text-label-lg text-on-surface font-medium">{"Bảo chứng cước & Sổ kho khép kín"}</span>
                  </div>
                  <button className="flex items-center gap-1.5 px-space-md py-space-xs bg-surface-container-high hover:bg-surface-container-highest rounded-lg text-primary font-label-sm text-label-sm transition-colors shadow-sm" id="btn-recheck-adapter" type="button">
                    <span className="material-symbols-outlined text-[16px]">{"sync"}</span>
                    {" "}
                    <span>{"Đối Soát Adapter"}</span>
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-space-md mb-space-xl">
                <div className="bg-surface-container-low p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">{"Sổ Kho Tại Xưởng (CER-001)"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-primary text-[20px]">{"warehouse"}</span>
                  </div>
                  <div className="mt-space-md flex items-baseline gap-space-md">
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm text-on-surface-variant">{"On-Hand"}</span>
                      {" "}
                      <span className="font-headline-md text-headline-md text-on-surface" id="stat-onhand">{"1"}</span>
                    </div>
                    <span className="text-outline font-headline-sm text-headline-sm">{"/"}</span>
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm text-on-surface-variant">{"Unavailable (Khóa giao)"}</span>
                      {" "}
                      <span className="font-headline-md text-headline-md text-primary" id="stat-unavailable">{"1"}</span>
                    </div>
                  </div>
                  <div className="mt-space-sm pt-space-xs flex items-center gap-1.5 text-on-surface-variant font-label-sm text-label-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                    {" "}
                    <span>{"Chưa xuất kho khi chưa quét HANDOFF"}</span>
                  </div>
                </div>
                <div className="bg-surface-container-low p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">{"Mốc Bàn Giao Handoff"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-tertiary text-[20px]">{"qr_code_scanner"}</span>
                  </div>
                  <div className="mt-space-md">
                    <div className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded bg-secondary-container/50 text-secondary-fixed font-label-md text-label-md" id="handoff-status-chip">
                      <span className="w-2 h-2 rounded-full bg-secondary-fixed"></span>
                      {" "}
                      <span>{"Chờ Bưu Tá Tiếp Nhận"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1.5">{" Giảm On-hand (1 → 0) ngay khi Bưu cục quét barcode. "}</p>
                  </div>
                  <div className="mt-space-sm font-label-sm text-label-sm text-outline">{" Được bảo chứng bởi Dispatcher Token "}</div>
                </div>
                <div className="bg-surface-container-low p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">{"Chống Tự Khai DELIVERED"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-error text-[20px]">{"security_update_warning"}</span>
                  </div>
                  <div className="mt-space-md">
                    <div className="px-space-sm py-1 rounded bg-surface-container-highest text-on-surface font-label-md text-label-md flex items-center justify-between">
                      <span className="text-error font-semibold uppercase">{"Cấm Ghi Nhận Thủ Công"}</span>
                      {" "}
                      <span className="material-symbols-outlined text-[16px] text-error">{"lock"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1.5">{" Trạng thái Giao thành công chỉ mở khi có GPS & chữ ký điện tử. "}</p>
                  </div>
                  <div className="mt-space-sm font-label-sm text-label-sm text-tertiary flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">{"done_all"}</span>
                    {" "}
                    <span>{"Webhook Authenticated"}</span>
                  </div>
                </div>
                <div className="bg-surface-container-low p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">{"Cước Đã Khóa (Quote Guard)"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-primary text-[20px]">{"lock"}</span>
                  </div>
                  <div className="mt-space-md">
                    <div className="flex items-baseline gap-2">
                      <span className="font-headline-md text-headline-md text-primary font-medium">{"45.000 ₫"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-outline line-through">{"65.000 ₫"}</span>
                    </div>
                    <div className="flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm mt-1">
                      <span>
                        {"Khách: "}
                        <strong className="text-on-surface">{"15.000 ₫"}</strong>
                      </span>
                      {" "}
                      <span>
                        {"Sàn trợ giá: "}
                        <strong className="text-tertiary">{"30.000 ₫"}</strong>
                      </span>
                    </div>
                  </div>
                  <div className="mt-space-sm font-label-sm text-label-sm text-on-surface-variant">{" Không phát sinh phụ phí chặng cuối "}</div>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl">
                <div className="lg:col-span-5 flex flex-col gap-space-lg">
                  <div className="bg-surface-container-lowest p-space-xl rounded-xl shadow-xl flex flex-col relative overflow-hidden">
                    <div className="absolute -right-16 -bottom-16 w-52 h-52 bg-primary/5 rounded-full pointer-events-none"></div>
                    <div className="flex items-center justify-between pb-space-lg">
                      <div className="flex items-center gap-space-sm">
                        <div className="px-space-sm py-1 bg-primary text-on-primary font-label-lg text-label-lg font-bold rounded">{" GHN "}</div>
                        <div className="flex flex-col">
                          <span className="font-headline-sm text-headline-sm text-on-surface">{"GHN EXPRESS"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-on-surface-variant tracking-wider">{"PHIẾU GỬI HIỆN VẬT BẢO AN"}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-label-sm text-label-sm text-outline">{"TIÊU CHUẨN"}</span>
                        <div className="font-label-lg text-label-lg text-tertiary font-bold">{"LUXURY CARE"}</div>
                      </div>
                    </div>
                    <div className="my-space-md p-space-lg bg-surface-container-low rounded-lg flex flex-col items-center justify-center text-center">
                      <div className="w-full flex justify-center py-space-xs">
                        <svg className="w-64 h-12 text-primary" fill="currentColor" viewBox="0 0 256 48">
                          <rect height="48" width="4" x="0" y="0"></rect>
                          {" "}
                          <rect height="48" width="2" x="6" y="0"></rect>
                          {" "}
                          <rect height="48" width="6" x="12" y="0"></rect>
                          {" "}
                          <rect height="48" width="2" x="22" y="0"></rect>
                          {" "}
                          <rect height="48" width="4" x="28" y="0"></rect>
                          {" "}
                          <rect height="48" width="8" x="36" y="0"></rect>
                          {" "}
                          <rect height="48" width="2" x="48" y="0"></rect>
                          {" "}
                          <rect height="48" width="6" x="54" y="0"></rect>
                          {" "}
                          <rect height="48" width="4" x="64" y="0"></rect>
                          {" "}
                          <rect height="48" width="2" x="72" y="0"></rect>
                          {" "}
                          <rect height="48" width="6" x="80" y="0"></rect>
                          {" "}
                          <rect height="48" width="4" x="90" y="0"></rect>
                          {" "}
                          <rect height="48" width="2" x="98" y="0"></rect>
                          {" "}
                          <rect height="48" width="8" x="104" y="0"></rect>
                          {" "}
                          <rect height="48" width="4" x="116" y="0"></rect>
                          {" "}
                          <rect height="48" width="2" x="124" y="0"></rect>
                          {" "}
                          <rect height="48" width="6" x="132" y="0"></rect>
                          {" "}
                          <rect height="48" width="2" x="142" y="0"></rect>
                          {" "}
                          <rect height="48" width="4" x="148" y="0"></rect>
                          {" "}
                          <rect height="48" width="8" x="156" y="0"></rect>
                          {" "}
                          <rect height="48" width="2" x="168" y="0"></rect>
                          {" "}
                          <rect height="48" width="6" x="174" y="0"></rect>
                          {" "}
                          <rect height="48" width="4" x="184" y="0"></rect>
                          {" "}
                          <rect height="48" width="2" x="192" y="0"></rect>
                          {" "}
                          <rect height="48" width="6" x="200" y="0"></rect>
                          {" "}
                          <rect height="48" width="4" x="210" y="0"></rect>
                          {" "}
                          <rect height="48" width="2" x="218" y="0"></rect>
                          {" "}
                          <rect height="48" width="8" x="224" y="0"></rect>
                          {" "}
                          <rect height="48" width="4" x="236" y="0"></rect>
                          {" "}
                          <rect height="48" width="6" x="244" y="0"></rect>
                          {" "}
                          <rect height="48" width="4" x="252" y="0"></rect>
                        </svg>
                      </div>
                      <div className="font-headline-sm text-headline-sm tracking-widest text-primary mt-space-xs font-mono">{" GHN-ORD-001-VN "}</div>
                      <span className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">{"Mã giám định kèm vận đơn điện tử chuẩn hóa"}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md my-space-sm">
                      <div className="bg-surface-container p-space-md rounded-lg">
                        <span className="font-label-sm text-label-sm text-primary uppercase font-bold tracking-wider">{"Người Gửi (Shipper)"}</span>
                        <p className="font-label-lg text-label-lg text-on-surface font-semibold mt-1">{"Atelier Mộc"}</p>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{"Kho lưu bảo an Xưởng Gốm Thủ Đức"}</p>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">{"TP. Thủ Đức, TP. Hồ Chí Minh"}</p>
                        <p className="font-body-sm text-body-sm text-outline mt-1">{"SĐT: 0988 ••• 214"}</p>
                      </div>
                      <div className="bg-surface-container p-space-md rounded-lg">
                        <span className="font-label-sm text-label-sm text-tertiary uppercase font-bold tracking-wider">{"Người Nhận (Consignee)"}</span>
                        <p className="font-label-lg text-label-lg text-on-surface font-semibold mt-1">{"Nguyễn Hoàng An"}</p>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{"Phòng 14.02 Tháp Ruby, 92 Nguyễn Huệ"}</p>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">{"Phường Bến Nghé, Quận 1, TP. HCM"}</p>
                        <p className="font-body-sm text-body-sm text-outline mt-1">{"SĐT: 0912 ••• 888"}</p>
                      </div>
                    </div>
                    <div className="bg-surface-container p-space-md rounded-lg my-space-sm flex items-center justify-between">
                      <div className="flex items-center gap-space-md">
                        <div className="w-12 h-12 rounded bg-surface-container-high flex items-center justify-center text-primary">
                          <span className="material-symbols-outlined text-[24px]">{"coffee"}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-label-lg text-label-lg text-on-surface font-medium">{"Chén gốm Chawan CER-001"}</span>
                          {" "}
                          <span className="font-body-sm text-body-sm text-on-surface-variant">{"Khối lượng: 480g • Kích thước: 16x16x12 cm"}</span>
                        </div>
                      </div>
                      <div className="text-right flex flex-col">
                        <span className="font-label-sm text-label-sm text-outline">{"Khai Giá Hiện Vật"}</span>
                        {" "}
                        <span className="font-label-lg text-label-lg text-primary font-semibold">{"18.500.000 ₫"}</span>
                      </div>
                    </div>
                    <div className="bg-surface-container-low p-space-md rounded-lg mt-space-sm space-y-space-xs font-body-sm text-body-sm">
                      <div className="flex justify-between text-on-surface-variant">
                        <span>{"Cước vận chuyển gốc"}</span>
                        {" "}
                        <span>{"45.000 ₫"}</span>
                      </div>
                      <div className="flex justify-between text-tertiary">
                        <span>{"Trợ giá vận chuyển (NEXUS Subsidy)"}</span>
                        {" "}
                        <span>{"-30.000 ₫"}</span>
                      </div>
                      <div className="flex justify-between text-on-surface font-semibold pt-space-xs">
                        <span>{"Người nhận thanh toán cước"}</span>
                        {" "}
                        <span className="text-primary font-bold">{"15.000 ₫"}</span>
                      </div>
                      <div className="flex justify-between text-on-surface font-semibold">
                        <span>{"Thu hộ tiền hàng (COD)"}</span>
                        {" "}
                        <span className="text-tertiary">{"0 ₫ (Đã thanh toán Escrow)"}</span>
                      </div>
                    </div>
                    <div className="mt-space-md p-space-sm bg-surface-container-high rounded-lg flex items-center gap-space-sm text-on-surface-variant font-label-sm text-label-sm">
                      <span className="material-symbols-outlined text-primary text-[18px]">{"verified_user"}</span>
                      {" "}
                      <span>{"Hàng giá trị cao. Bắt buộc kiểm tra niêm phong bọc gỗ & đối chiếu chữ ký người nhận."}</span>
                    </div>
                    <div className="mt-space-lg flex gap-space-sm">
                      <button className="flex-1 py-space-sm rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-md text-label-md flex items-center justify-center gap-1.5 transition-colors" type="button">
                        <span className="material-symbols-outlined text-[16px]">{"print"}</span>
                        {" "}
                        <span>{"In Phiếu A5"}</span>
                      </button>
                      {" "}
                      <button className="flex-1 py-space-sm rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-md text-label-md flex items-center justify-center gap-1.5 transition-colors" type="button">
                        <span className="material-symbols-outlined text-[16px]">{"download"}</span>
                        {" "}
                        <span>{"Tải PDF Lưu Trữ"}</span>
                      </button>
                    </div>
                  </div>
                  <div className="bg-surface-container-low p-space-lg rounded-xl shadow-md">
                    <div className="flex items-center gap-space-sm text-primary mb-space-xs">
                      <span className="material-symbols-outlined text-[20px]">{"shield_with_heart"}</span>
                      {" "}
                      <span className="font-headline-sm text-headline-sm">{"Cơ Chế Adapter Timeout Guard"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{" Nếu cổng truyền dữ liệu sang GHN gặp sự cố trễ mạng (Network Timeout), nút \"Tạo vận đơn lại\" sẽ bị vô hiệu hóa. Hệ thống tự động kích hoạt truy vấn đối soát: "}</p>
                    <div className="mt-space-md p-space-sm rounded bg-surface-container-high font-mono text-body-sm text-tertiary flex items-center justify-between">
                      <span>{"GET /v2/shipping/order/query?ref=ORD-001"}</span>
                      {" "}
                      <span className="px-1.5 py-0.5 rounded bg-tertiary/20 text-tertiary text-label-sm font-bold">{"200 OK"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-outline mt-space-xs">{" Ngăn chặn triệt để rủi ro phát hành trùng 2 mã vận chuyển gây thất thoát hiện vật. "}</p>
                  </div>
                </div>
                <div className="lg:col-span-7 flex flex-col gap-space-lg">
                  <div className="bg-surface-container-low p-space-xl rounded-xl shadow-lg flex flex-col">
                    <div className="flex items-center justify-between pb-space-md">
                      <div>
                        <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Hành Trình Chuyển Phát Hiện Vật"}</span>
                        <h2 className="font-headline-sm text-headline-sm text-on-surface mt-0.5">{"Trình Giả Lập Trạng Thái Nhà Vận Chuyển"}</h2>
                      </div>
                      <div className="px-space-md py-1 rounded bg-secondary-container text-secondary-fixed font-label-md text-label-md font-semibold" id="badge-current-phase">{" Giai đoạn: HANDOFF_SUCCESS "}</div>
                    </div>
                    <div className="relative py-space-lg px-space-sm">
                      <div className="grid grid-cols-4 gap-2 relative z-10">
                        <div className="flex flex-col items-center text-center">
                          <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-lg" id="step-node-1">
                            <span className="material-symbols-outlined text-[20px]">{"assignment_turned_in"}</span>
                          </div>
                          <span className="font-label-md text-label-md font-semibold text-on-surface mt-space-xs">{"Tạo Phiếu Gửi"}</span>
                          {" "}
                          <span className="font-body-sm text-body-sm text-primary font-mono">{"14:30"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-outline mt-0.5">{"LABEL_CREATED"}</span>
                        </div>
                        <div className="flex flex-col items-center text-center">
                          <div className="w-10 h-10 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center shadow-lg ring-4 ring-tertiary/20 animate-pulse" id="step-node-2">
                            <span className="material-symbols-outlined text-[20px]">{"handshake"}</span>
                          </div>
                          <span className="font-label-md text-label-md font-semibold text-tertiary mt-space-xs">{"Bàn Giao Bưu Tá"}</span>
                          {" "}
                          <span className="font-body-sm text-body-sm text-tertiary font-mono">{"16:00"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-tertiary mt-0.5">{"HANDOFF_SUCCESS"}</span>
                        </div>
                        <div className="flex flex-col items-center text-center">
                          <div className="w-10 h-10 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center" id="step-node-3">
                            <span className="material-symbols-outlined text-[20px]">{"local_shipping"}</span>
                          </div>
                          <span className="font-label-md text-label-md font-medium text-on-surface-variant mt-space-xs">{"Trung Chuyển"}</span>
                          {" "}
                          <span className="font-body-sm text-body-sm text-outline font-mono">{"Chờ quét"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-outline mt-0.5">{"IN_TRANSIT"}</span>
                        </div>
                        <div className="flex flex-col items-center text-center">
                          <div className="w-10 h-10 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center" id="step-node-4">
                            <span className="material-symbols-outlined text-[20px]">{"home_pin"}</span>
                          </div>
                          <span className="font-label-md text-label-md font-medium text-on-surface-variant mt-space-xs">{"Giao Thành Công"}</span>
                          {" "}
                          <span className="font-body-sm text-body-sm text-outline font-mono">{"Cần ký nhận"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-outline mt-0.5">{"DELIVERED"}</span>
                        </div>
                      </div>
                      <div className="absolute top-9 left-12 right-12 h-1 bg-surface-container-highest z-0">
                        <div className="h-full bg-tertiary transition-all duration-500 w-1/3" id="progress-bar-fill"></div>
                      </div>
                    </div>
                    <div className="bg-surface-container p-space-md rounded-xl mt-space-md">
                      <div className="flex items-center justify-between mb-space-sm">
                        <span className="font-label-sm text-label-sm text-primary uppercase font-bold tracking-wider">{" Bảng Thử Nghiệm Bưu Cục (Sandbox Actions) "}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm text-on-surface-variant">{"Giả lập tín hiệu bưu tá bên ngoài"}</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm">
                        <button className="p-space-sm bg-surface-container-high hover:bg-surface-container-highest text-tertiary rounded-lg font-label-md text-label-md flex flex-col items-center text-center transition-colors" id="sim-btn-handoff" type="button">
                          <span className="material-symbols-outlined text-[20px] mb-1">{"barcode_scanner"}</span>
                          {" "}
                          <span>{"Bưu tá Quét Tiếp Nhận"}</span>
                          {" "}
                          <span className="text-label-sm text-outline mt-0.5">{"Kích hoạt trừ On-hand"}</span>
                        </button>
                        {" "}
                        <button className="p-space-sm bg-surface-container-high hover:bg-surface-container-highest text-on-surface rounded-lg font-label-md text-label-md flex flex-col items-center text-center transition-colors" id="sim-btn-transit" type="button">
                          <span className="material-symbols-outlined text-[20px] mb-1">{"hub"}</span>
                          {" "}
                          <span>{"Quét Kho Tân Bình"}</span>
                          {" "}
                          <span className="text-label-sm text-outline mt-0.5">{"IN_TRANSIT"}</span>
                        </button>
                        {" "}
                        <button className="p-space-sm bg-surface-container-high hover:bg-surface-container-highest text-on-surface rounded-lg font-label-md text-label-md flex flex-col items-center text-center transition-colors" id="sim-btn-deliver" type="button">
                          <span className="material-symbols-outlined text-[20px] mb-1">{"draw"}</span>
                          {" "}
                          <span>{"Ký Nhận & GPS"}</span>
                          {" "}
                          <span className="text-label-sm text-outline mt-0.5">{"Bưu tá bấm Giao"}</span>
                        </button>
                      </div>
                      <div className="mt-space-md p-space-sm rounded bg-error-container/30 text-on-error-container flex items-center gap-space-sm font-body-sm text-body-sm">
                        <span className="material-symbols-outlined text-[20px] text-error">{"gpp_maybe"}</span>
                        {" "}
                        <span>{"Người bán Atelier Mộc không có nút xác nhận \"Đã giao hàng\". Hệ thống chỉ chuyển sang DELIVERED thông qua webhook có chữ ký mật mã GHN."}</span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-surface-container-low p-space-xl rounded-xl shadow-lg flex flex-col">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-space-md gap-space-xs">
                      <div>
                        <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Sổ Theo Dõi Trực Tuyến"}</span>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Nhật Ký Sự Kiện Vận Chuyển (No-Regression Telemetry)"}</h3>
                      </div>
                      <div className="flex items-center gap-space-sm">
                        <span className="w-2 h-2 rounded-full bg-tertiary"></span>
                        {" "}
                        <span className="font-label-sm text-label-sm text-on-surface-variant">{"Độ trễ Webhook: 142ms"}</span>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left font-body-sm text-body-sm">
                        <thead>
                          <tr className="bg-surface-container text-on-surface-variant font-label-sm text-label-sm uppercase">
                            <th className="py-space-sm px-space-md rounded-l">{"Mã Sự Kiện"}</th>
                            <th className="py-space-sm px-space-md">{"Thời Điểm Tại Bưu Cục (Event Time)"}</th>
                            <th className="py-space-sm px-space-md">{"Thời Điểm Sàn Nhận (Received Time)"}</th>
                            <th className="py-space-sm px-space-md">{"Trạng Thái"}</th>
                            <th className="py-space-sm px-space-md rounded-r">{"Vị Trí & Tọa Độ GPS"}</th>
                          </tr>
                        </thead>
                        <tbody className="space-y-1" id="telemetry-log-body">
                          <tr className="hover:bg-surface-container transition-colors">
                            <td className="py-space-md px-space-md font-mono text-primary font-semibold">{"EV-90241"}</td>
                            <td className="py-space-md px-space-md font-mono text-on-surface">{"2025-05-18 16:00:12"}</td>
                            <td className="py-space-md px-space-md font-mono text-tertiary">{"2025-05-18 16:00:13"}</td>
                            <td className="py-space-md px-space-md">
                              <span className="px-space-xs py-0.5 rounded bg-tertiary/20 text-tertiary font-label-sm text-label-sm font-semibold">{"HANDOFF_SUCCESS"}</span>
                            </td>
                            <td className="py-space-md px-space-md text-on-surface-variant">{"Bưu cục GHN Hiệp Bình Chánh (10.8412, 106.7214)"}</td>
                          </tr>
                          <tr className="hover:bg-surface-container transition-colors">
                            <td className="py-space-md px-space-md font-mono text-outline">{"EV-90238"}</td>
                            <td className="py-space-md px-space-md font-mono text-on-surface-variant">{"2025-05-18 14:30:00"}</td>
                            <td className="py-space-md px-space-md font-mono text-on-surface-variant">{"2025-05-18 14:30:01"}</td>
                            <td className="py-space-md px-space-md">
                              <span className="px-space-xs py-0.5 rounded bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm">{"LABEL_CREATED"}</span>
                            </td>
                            <td className="py-space-md px-space-md text-outline">{"Xưởng gốm Atelier Mộc (Khởi tạo vận đơn)"}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <div className="mt-space-lg p-space-md bg-surface-container rounded-lg flex flex-col sm:flex-row items-center justify-between text-on-surface-variant font-label-sm text-label-sm gap-space-sm">
                      <div className="flex items-center gap-space-sm">
                        <span className="material-symbols-outlined text-tertiary text-[18px]">{"lock"}</span>
                        {" "}
                        <span>
                          {"Khóa chống ghi đè thời gian: Quy luật "}
                          <code>{"Received Time >= Event Time"}</code>
                          {" được thực thi nghiêm ngặt"}
                        </span>
                      </div>
                      <span className="font-mono text-outline">{"SHA256: 7d2a...8c90"}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-space-xl grid grid-cols-1 md:grid-cols-3 gap-space-md">
                <div className="bg-surface-container-low p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Trạm Kiểm Soát Tiếp Nhận"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-primary text-[20px]">{"near_me"}</span>
                  </div>
                  <div className="mt-space-md">
                    <div className="font-headline-sm text-headline-sm text-on-surface">{"Hub 48 - Thủ Đức Central"}</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"Bưu tá nhận hàng: Lê Quang Hải (ID: GHN-DX402)"}</p>
                    <p className="font-body-sm text-body-sm text-outline">{"Thiết bị quét di động: Zebra TC21 (FW v4.8)"}</p>
                  </div>
                  <div className="mt-space-sm pt-space-xs font-label-sm text-label-sm text-tertiary">{" Xác thực mã định danh bưu tá hoàn tất "}</div>
                </div>
                <div className="bg-surface-container-low p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Niêm Phong Hộp Gỗ"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-primary text-[20px]">{"encrypted"}</span>
                  </div>
                  <div className="mt-space-md">
                    <div className="font-headline-sm text-headline-sm text-on-surface">{"Mã Niêm: #SL-CER001-99"}</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"Chụp lưu trữ đối chứng tại quầy: 3 góc ảnh"}</p>
                    <p className="font-body-sm text-body-sm text-outline">{"Chống rách vỡ: Băng dính logo Atelier Mộc bảo an"}</p>
                  </div>
                  <div className="mt-space-sm pt-space-xs font-label-sm text-label-sm text-primary">{" Đã lưu trữ SHA-256 biên bản đóng gói "}</div>
                </div>
                <div className="bg-surface-container-low p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Cam Kết Thời Gian (SLA)"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-tertiary text-[20px]">{"timer"}</span>
                  </div>
                  <div className="mt-space-md">
                    <div className="font-headline-sm text-headline-sm text-primary">{"Dự kiến 18:30 Hôm Nay"}</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"Giao hỏa tốc cùng ngày (Nội thành TP.HCM)"}</p>
                    <p className="font-body-sm text-body-sm text-outline">{"Cam kết bồi thường: 100% giá trị khai giá"}</p>
                  </div>
                  <div className="mt-space-sm pt-space-xs font-label-sm text-label-sm text-on-surface-variant">{" Quá thời gian: Miễn toàn bộ cước vận chuyển "}</div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>);
}
