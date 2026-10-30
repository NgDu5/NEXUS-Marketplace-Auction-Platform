/* GENERATED from designs/stitch/source/inv_002_phi_u_i_u_ch_nh_ch_ng_m_kho_cam_k_t/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 65a60fe619648927 */
/* eslint-disable */
export const meta = {"id":"inv_002_phi_u_i_u_ch_nh_ch_ng_m_kho_cam_k_t","label":"Lập Phiếu Điều Chỉnh & Nhập Kho Hiện Vật","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-background font-body-md text-on-surface antialiased" data-screen="inv_002_phi_u_i_u_ch_nh_ch_ng_m_kho_cam_k_t">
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
              <a aria-current="page" className="flex items-center gap-space-md px-space-md py-space-sm transition-colors bg-primary-container text-on-primary-container font-semibold rounded-lg shadow-[0_0_12px_rgba(214,180,119,0.2)]" data-path="nhap-kho-va-dieu-chinh" href="#">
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
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="van-don-ghn-ghtk" href="#">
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
            <div className="px-space-xl py-space-sm bg-surface-container-lowest flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm">
              <div className="flex items-center gap-space-md">
                <span className="flex h-2 w-2 rounded-full bg-tertiary"></span>
                {" "}
                <span className="font-label-sm text-label-sm tracking-widest uppercase text-tertiary">{"SRS v2.0 Invariant Engine"}</span>
                {" "}
                <span className="text-outline font-mono">{"•"}</span>
                {" "}
                <span className="text-on-surface">
                  {"Khóa an toàn cam kết vị thế: "}
                  <span className="text-primary font-semibold">{"BẬT (Strict Enforcement)"}</span>
                </span>
              </div>
              <div className="flex items-center gap-space-lg text-outline">
                <span className="flex items-center gap-1 font-mono text-body-sm">
                  <span className="material-symbols-outlined text-[16px]">{"fingerprint"}</span>
                  {" NODE-Q1-SECURE"}
                </span>
                {" "}
                <span>{"Đồng bộ sổ cái thời gian thực"}</span>
              </div>
            </div>
            <div className="px-space-xl py-space-lg space-y-space-xl">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-lg">
                <div className="space-y-space-xs">
                  <div className="flex items-center gap-space-xs text-outline font-label-sm text-label-sm uppercase tracking-wider">
                    <span>{"Kho bảo an Quận 1, TP.HCM"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-[14px]">{"chevron_right"}</span>
                    {" "}
                    <span>{"Sổ điều chuyển tồn kho"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-[14px]">{"chevron_right"}</span>
                    {" "}
                    <span className="text-primary">{"Phiếu INV-002"}</span>
                  </div>
                  <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">{" Lập Phiếu Điều Chỉnh & Nhập Kho Hiện Vật "}</h1>
                  <p className="font-body-md text-body-md text-on-surface-variant max-w-3xl">
                    {" Ghi nhận biến động vật lý kèm cơ chế xác thực toàn vẹn vị thế giữ chỗ "}
                    <span className="text-primary font-medium">{"Negative Committed Stock Guard"}</span>
                    {". Mọi thay đổi ghi trực tiếp vào sổ cái bất biến (Append-only Ledger). "}
                  </p>
                </div>
                <div className="bg-surface-container-low px-space-lg py-space-md rounded-xl flex items-center gap-space-md shadow-sm">
                  <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[24px]">{"verified"}</span>
                  </div>
                  <div>
                    <div className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Chứng thực xưởng"}</div>
                    <div className="font-label-lg text-label-lg text-on-surface font-semibold">{"Atelier Mộc (Hệ số tin cậy 82.00)"}</div>
                  </div>
                </div>
              </div>
              <div className="bg-error-container text-on-error-container rounded-xl p-space-lg shadow-xl relative overflow-hidden transition-all duration-300" id="guard-violation-banner">
                <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none text-on-error-container">
                  <span className="material-symbols-outlined text-[160px]">{"shield_lock"}</span>
                </div>
                <div className="flex flex-col md:flex-row items-start gap-space-lg relative z-10">
                  <div className="w-12 h-12 rounded-lg bg-error flex items-center justify-center shrink-0 text-on-error shadow-md">
                    <span className="material-symbols-outlined text-[28px]">{"lock_clock"}</span>
                  </div>
                  <div className="space-y-space-xs flex-1">
                    <div className="flex flex-wrap items-center gap-space-sm">
                      <span className="px-space-xs py-0.5 rounded bg-error text-on-error font-label-sm text-label-sm uppercase tracking-wider font-bold">{" VI PHẠM RÀNG BUỘC KHO BẢO AN "}</span>
                      {" "}
                      <span className="font-mono text-label-sm text-label-sm opacity-90">{"MÃ LỖI: #INV-ERR-NEGCOMMIT-01"}</span>
                    </div>
                    <h2 className="font-headline-sm text-headline-sm font-semibold tracking-wide text-error-container">{" Ngăn Chặn Điều Chỉnh Gây Âm Tồn Kho Giữ Chỗ "}</h2>
                    <p className="font-body-md text-body-md leading-relaxed opacity-95 max-w-4xl">
                      {" SKU "}
                      <span className="font-semibold underline decoration-dotted">{"CER-001"}</span>
                      {" hiện đang có "}
                      <span className="font-bold">{"01 hiện vật ĐÃ GIỮ CHỖ (Reserved)"}</span>
                      {" cho đơn đặt mua chính thức "}
                      <span className="font-mono font-bold">{"ORD-001"}</span>
                      {" của phiên đấu giá độc quyền. Giảm tồn kho On-hand về 0 sẽ trực tiếp làm âm số lượng khả dụng cam kết ("}
                      <span className="font-mono">{"Available = OnHand (0) - Reserved (1) = -1"}</span>
                      {"). "}
                    </p>
                    <div className="pt-space-xs flex flex-wrap items-center gap-space-md text-label-md font-label-md">
                      <span className="flex items-center gap-1 text-on-error-container font-semibold">
                        <span className="material-symbols-outlined text-[18px]">{"gavel"}</span>
                        {" Hành động bắt buộc: Hủy đơn hàng hợp lệ hoặc mở biên bản bồi thường giám định trước khi ghi giảm vật lý. "}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0 self-start md:self-center">
                    <button className="px-space-md py-space-sm rounded-lg bg-error text-on-error font-label-sm text-label-sm uppercase tracking-wider hover:opacity-95 transition-opacity" type="button">{" Xem hồ sơ ORD-001 "}</button>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl">
                <div className="lg:col-span-8 space-y-space-xl">
                  <div className="bg-surface-container-low rounded-xl p-space-xl shadow-md space-y-space-xl">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md pb-space-lg bg-surface-container-low">
                      <div className="flex items-center gap-space-md">
                        <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-primary">
                          <span className="material-symbols-outlined text-[22px]">{"edit_document"}</span>
                        </div>
                        <div>
                          <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Đặc tả chứng từ điều chỉnh"}</h3>
                          <p className="font-body-sm text-body-sm text-outline">{"Giao thức kiểm soát hai chiều kho vật phẩm mỹ nghệ"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-space-sm bg-surface-container px-space-md py-space-xs rounded-lg">
                        <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Mã chứng từ (Ref):"}</span>
                        {" "}
                        <span className="font-mono text-label-lg text-label-lg text-primary font-bold">{"ADJ-202410-092"}</span>
                      </div>
                    </div>
                    <div className="space-y-space-sm">
                      <label className="block font-label-lg text-label-lg text-on-surface font-semibold">
                        {" Hiện vật chỉ định (Target SKU) "}
                        <span className="text-primary">{"*"}</span>
                      </label>
                      <div className="bg-surface-container rounded-xl p-space-lg flex flex-col sm:flex-row items-center justify-between gap-space-lg">
                        <div className="flex items-center gap-space-lg w-full sm:w-auto">
                          <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-surface-container-high shrink-0 shadow-sm">
                            <img className="w-full h-full object-cover" data-alt="Chén gốm Chawan men ngọc celadon cổ truyền sản xuất thủ công, men tro xanh ngọc rạn tinh xảo đặt trên nền nhung đen mờ ánh vàng kim quý phái của phòng trưng bày Atelier Mộc." src="/assets/stitch/remote/d02d9087779abe0b.webp" alt="Chén gốm Chawan men ngọc celadon cổ truyền sản xuất thủ công, men tro xanh ngọc rạn tinh xảo đặt trên nền nhung đen mờ ánh vàng kim quý phái của phòng trưng bày Atelier Mộc." loading="lazy"/>
                            <span className="absolute bottom-1 right-1 bg-surface-container-lowest/80 text-primary px-1 rounded font-mono text-[9px]">{"LÔ 01"}</span>
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-space-xs">
                              <span className="px-space-xs py-0.5 rounded bg-surface-container-highest text-primary font-mono text-label-sm font-semibold">{"CER-001"}</span>
                              {" "}
                              <span className="text-outline text-body-sm">{"• Men ngọc Anagama"}</span>
                            </div>
                            <h4 className="font-headline-sm text-headline-sm text-on-surface">{"Chén gốm Chawan men ngọc tro củi"}</h4>
                            <p className="font-body-sm text-body-sm text-outline">{"Nghệ nhân Mộc Điền • Niên đại 2023 • Độc bản giám định"}</p>
                          </div>
                        </div>
                        <div className="flex sm:flex-col items-end gap-space-xs w-full sm:w-auto justify-between pt-space-xs sm:pt-0">
                          <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Vị trí lưu trữ"}</span>
                          {" "}
                          <span className="font-label-md text-label-md text-on-surface font-semibold flex items-center gap-1">
                            <span className="material-symbols-outlined text-[16px] text-primary">{"shelves"}</span>
                            {" Kệ A3 - Ô 12 (Két niêm phong) "}
                          </span>
                          {" "}
                          <span className="px-space-xs py-0.5 rounded bg-primary/10 text-primary font-label-sm font-semibold">{"Được bảo hiểm 100%"}</span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-space-sm">
                      <span className="block font-label-lg text-label-lg text-on-surface font-semibold">
                        {"Loại nghiệp vụ điều phối "}
                        <span className="text-primary">{"*"}</span>
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                        <label className="cursor-pointer rounded-xl p-space-md bg-surface-container-high flex items-start gap-space-md shadow-sm transition-all">
                          <input defaultChecked className="mt-1 accent-primary" name="adj_type" type="radio" value="reduce"/>
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-space-xs">
                              <span className="font-label-lg text-label-lg text-error font-semibold">{"Ghi giảm tồn kho (Hư hỏng / Bể vỡ)"}</span>
                            </div>
                            <p className="font-body-sm text-body-sm text-outline">{"Xác nhận suy hao hiện vật trong quá trình giám định hoặc trưng bày triển lãm tại xưởng."}</p>
                          </div>
                        </label>
                        <label className="cursor-pointer rounded-xl p-space-md bg-surface-container flex items-start gap-space-md hover:bg-surface-container-high transition-all">
                          <input className="mt-1 accent-primary" name="adj_type" type="radio" value="increase"/>
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-space-xs">
                              <span className="font-label-lg text-label-lg text-tertiary font-semibold">{"Nhập kho mẻ mới (Intake)"}</span>
                            </div>
                            <p className="font-body-sm text-body-sm text-outline">{"Tiếp nhận lô chế tác hoàn thiện từ lò gốm, bổ sung hiện vật sẵn sàng chào bán."}</p>
                          </div>
                        </label>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg">
                      <div className="bg-surface-container p-space-md rounded-xl space-y-space-xs">
                        <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Tồn kho vật lý (On-hand)"}</span>
                        <div className="flex items-baseline gap-space-xs">
                          <span className="font-headline-lg text-headline-lg text-on-surface font-mono">{"1"}</span>
                          {" "}
                          <span className="font-body-sm text-body-sm text-outline">{"hiện vật"}</span>
                        </div>
                        <span className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px] text-tertiary">{"inventory"}</span>
                          {" Kiểm đếm lúc 08:30 "}
                        </span>
                      </div>
                      <div className="bg-surface-container p-space-md rounded-xl space-y-space-xs">
                        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">{"Đã cam kết giữ chỗ (Reserved)"}</span>
                        <div className="flex items-baseline gap-space-xs">
                          <span className="font-headline-lg text-headline-lg text-secondary font-mono">{"1"}</span>
                          {" "}
                          <span className="font-body-sm text-body-sm text-outline">{"hiện vật"}</span>
                        </div>
                        <span className="font-body-sm text-body-sm text-secondary-fixed-dim flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px]">{"lock"}</span>
                          {" Khóa theo đơn ORD-001 "}
                        </span>
                      </div>
                      <div className="bg-surface-container-high p-space-md rounded-xl space-y-space-xs">
                        <label className="font-label-sm text-label-sm uppercase tracking-wider text-error font-semibold flex items-center justify-between" htmlFor="delta-input">
                          <span>{"Số lượng đề xuất thay đổi"}</span>
                          {" "}
                          <span className="material-symbols-outlined text-[16px]">{"error"}</span>
                        </label>
                        <div className="flex items-center gap-space-sm">
                          <div className="relative flex-1">
                            <input className="w-full bg-surface-container text-error font-headline-sm text-headline-sm font-mono px-space-md py-space-xs rounded-lg text-center" id="delta-input" type="text" defaultValue="-1"/>
                          </div>
                          <div className="flex flex-col gap-1">
                            <button className="w-6 h-6 rounded bg-surface flex items-center justify-center text-outline hover:text-on-surface text-label-sm" type="button">{"+"}</button>
                            {" "}
                            <button className="w-6 h-6 rounded bg-surface flex items-center justify-center text-outline hover:text-on-surface text-label-sm" type="button">{"-"}</button>
                          </div>
                        </div>
                        <div className="font-label-sm text-label-sm text-error font-semibold">{" Tồn dự kiến sau giảm: 0 (On-hand < Reserved!) "}</div>
                      </div>
                    </div>
                    <div className="space-y-space-md">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-space-lg">
                        <div className="space-y-space-xs">
                          <label className="block font-label-lg text-label-lg text-on-surface font-semibold" htmlFor="audit-reason">
                            {" Lý do ghi sổ bắt buộc (Audit Reason) "}
                            <span className="text-primary">{"*"}</span>
                          </label>
                          <div className="relative">
                            <select className="w-full bg-surface-container text-on-surface font-body-md text-body-md px-space-md py-space-sm rounded-lg appearance-none cursor-pointer" id="audit-reason" defaultValue="broken">
                              <option value="broken">{"Bể vỡ khi thẩm định / Trưng bày triển lãm"}</option>
                              <option value="periodic">{"Kiểm kê định kỳ tháng 10/2024"}</option>
                              <option value="returned">{"Hoàn trả sau hoàn tất giám định độc lập"}</option>
                              <option value="new_batch">{"Nhập xưởng mẻ gốm Anagama mới"}</option>
                            </select>
                            <span className="material-symbols-outlined absolute right-3 top-3 text-outline pointer-events-none text-[20px]">{"expand_more"}</span>
                          </div>
                        </div>
                        <div className="space-y-space-xs">
                          <label className="block font-label-lg text-label-lg text-on-surface font-semibold" htmlFor="verifier">
                            {" Chuyên viên giám định chịu trách nhiệm "}
                            <span className="text-primary">{"*"}</span>
                          </label>
                          {" "}
                          <input className="w-full bg-surface-container text-on-surface-variant font-body-md text-body-md px-space-md py-space-sm rounded-lg" id="verifier" readOnly type="text" defaultValue="Phạm Khắc Đăng (MS: ART-883)"/>
                        </div>
                      </div>
                      <div className="space-y-space-xs">
                        <label className="block font-label-lg text-label-lg text-on-surface font-semibold" htmlFor="audit-notes">{" Biên bản giải trình chi tiết & Mô tả hiện trạng "}</label>
                        {" "}
                        <textarea className="w-full bg-surface-container text-on-surface font-body-md text-body-md p-space-md rounded-lg" id="audit-notes" placeholder="Nhập chi tiết vết rạn hoặc sự cố phát sinh tại kho..." rows={3} defaultValue="Ghi nhận vết nứt dọc thân chén do va chạm giá đỡ trong buổi thẩm định ánh sáng râm ngày 24/10. Tồn kho vật lý không còn đạt tiêu chuẩn giao nhận nguyên bản theo cam kết phiên đấu."/>
                      </div>
                    </div>
                    <div className="pt-space-md bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-space-md">
                      <div className="flex items-center gap-space-xs text-outline font-body-sm text-body-sm">
                        <span className="material-symbols-outlined text-primary text-[18px]">{"verified_user"}</span>
                        {" "}
                        <span>{"Cơ chế bảo vệ Invariant SRS v2.0 đang kích hoạt khóa từ chối lệnh."}</span>
                      </div>
                      <div className="flex items-center gap-space-md w-full sm:w-auto">
                        <button className="w-full sm:w-auto px-space-lg py-space-md rounded-lg bg-surface-container-high text-on-surface-variant font-label-lg text-label-lg hover:text-on-surface transition-colors" type="button">{" Lưu bản nháp tạm "}</button>
                        <button aria-disabled="true" className="w-full sm:w-auto px-space-xl py-space-md rounded-lg bg-surface-container-highest text-outline font-label-lg text-label-lg uppercase tracking-wider cursor-not-allowed opacity-60 flex items-center justify-center gap-space-xs shadow-none" disabled title="Bị khóa: On-hand sau điều chỉnh nhỏ hơn số lượng giữ chỗ (Committed/Reserved = 1)" type="button">
                          <span className="material-symbols-outlined text-[20px]">{"lock"}</span>
                          {" "}
                          <span>{"Xác nhận điều chỉnh"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="bg-surface-container-lowest rounded-xl p-space-lg space-y-space-md">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-space-sm">
                        <span className="material-symbols-outlined text-primary text-[20px]">{"balance"}</span>
                        <h4 className="font-headline-sm text-headline-sm text-on-surface">{"Phương Trình Bất Biến Giữ Chỗ (Ledger Invariant Equation)"}</h4>
                      </div>
                      <span className="font-mono text-label-sm text-label-sm text-tertiary">{"ISO-27001 SECURED"}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-space-md text-center">
                      <div className="bg-surface-container p-space-md rounded-lg space-y-1">
                        <span className="font-label-sm text-label-sm text-outline uppercase">{"Tồn thực tế mới (O')"}</span>
                        <div className="font-headline-md text-headline-md font-mono text-error">{"0"}</div>
                        <span className="font-body-sm text-body-sm text-outline">{"O + Δ = 1 + (-1)"}</span>
                      </div>
                      <div className="bg-surface-container p-space-md rounded-lg space-y-1">
                        <span className="font-label-sm text-label-sm text-outline uppercase">{"Cam kết giữ chỗ (R)"}</span>
                        <div className="font-headline-md text-headline-md font-mono text-secondary">{"1"}</div>
                        <span className="font-body-sm text-body-sm text-outline">{"Đơn hàng ORD-001"}</span>
                      </div>
                      <div className="bg-surface-container p-space-md rounded-lg space-y-1">
                        <span className="font-label-sm text-label-sm text-outline uppercase">{"Khả dụng mới (A')"}</span>
                        <div className="font-headline-md text-headline-md font-mono text-error">{"-1"}</div>
                        <span className="font-body-sm text-body-sm text-error font-semibold">{"Âm vị thế (VI PHẠM)"}</span>
                      </div>
                      <div className="bg-surface-container p-space-md rounded-lg space-y-1">
                        <span className="font-label-sm text-label-sm text-outline uppercase">{"Trạng thái Khóa"}</span>
                        <div className="font-headline-md text-headline-md font-mono text-error flex items-center justify-center gap-1">
                          <span className="material-symbols-outlined text-[24px]">{"block"}</span>
                          {" CHẶN "}
                        </div>
                        <span className="font-body-sm text-body-sm text-outline">{"O' < R vi phạm SRS"}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-4 space-y-space-xl">
                  <div className="bg-surface-container-low rounded-xl p-space-lg space-y-space-md shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-space-sm text-secondary">
                        <span className="material-symbols-outlined text-[20px]">{"lock_clock"}</span>
                        <h4 className="font-label-lg text-label-lg font-semibold uppercase tracking-wider">{"Đơn Hàng Gây Khóa Tồn"}</h4>
                      </div>
                      <span className="px-space-xs py-0.5 rounded bg-secondary-container text-on-secondary-container font-mono text-label-sm">{"ESCROW HELD"}</span>
                    </div>
                    <div className="bg-surface-container rounded-lg p-space-md space-y-space-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-body-md text-body-md font-bold text-primary">{"MÃ ĐƠN: ORD-001"}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm text-tertiary">{"Đã ký quỹ 100%"}</span>
                      </div>
                      <div className="font-body-sm text-body-sm text-on-surface">
                        {"Người mua: "}
                        <span className="font-medium">{"Trần Lâm Quý (Nhà sưu tầm VIP)"}</span>
                      </div>
                      <div className="font-body-sm text-body-sm text-outline">{"Thời gian khớp búa: 23/10/2024 21:40"}</div>
                      <div className="pt-space-xs flex items-center justify-between text-body-sm text-body-sm">
                        <span className="text-outline">{"Giá gõ búa:"}</span>
                        {" "}
                        <span className="font-mono text-primary font-bold">{"28.500.000 ₫"}</span>
                      </div>
                    </div>
                    <p className="font-body-sm text-body-sm text-outline leading-relaxed">{" Hiện vật đang nằm trong giao dịch ký quỹ Non-custodial Escrow. Nếu hiện vật thực tế bị hư hại không thể bàn giao, chủ xưởng phải liên hệ ban trọng tài thẩm định để phát hành biên bản bồi thường và hoàn cọc cho người mua. "}</p>
                    <div className="flex gap-space-sm">
                      <button className="flex-1 py-space-sm px-space-md rounded-lg bg-surface-container-high text-on-surface hover:bg-surface-container-highest transition-colors font-label-sm text-label-sm text-center" type="button">{" Mở biên bản sự cố "}</button>
                      {" "}
                      <button className="py-space-sm px-space-md rounded-lg bg-surface-container-high text-primary hover:bg-surface-container-highest transition-colors font-label-sm text-label-sm text-center" type="button">{" Chi tiết đơn "}</button>
                    </div>
                  </div>
                  <div className="bg-surface-container-low rounded-xl p-space-lg space-y-space-md shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-space-sm text-primary">
                        <span className="material-symbols-outlined text-[20px]">{"history_edu"}</span>
                        <h4 className="font-headline-sm text-headline-sm text-on-surface">{"Lịch Sử Điều Chỉnh Gần Đây"}</h4>
                      </div>
                      <span className="font-mono text-label-sm text-label-sm text-outline">{"APPEND-ONLY"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-outline">{"3 bút toán gần nhất đã ghi vào sổ cái Merkle Tree bất biến"}</p>
                    <div className="space-y-space-sm">
                      <div className="bg-surface-container p-space-md rounded-lg space-y-space-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-label-sm text-label-sm text-primary font-bold">{"ADJ-202410-089"}</span>
                          {" "}
                          <span className="px-space-xs py-0.5 rounded bg-tertiary-container text-on-tertiary-container font-mono text-[10px] font-bold">{"+2 HIỆN VẬT"}</span>
                        </div>
                        <div className="font-label-md text-label-md text-on-surface">{"Nhập xưởng mẻ gốm Anagama mới"}</div>
                        <div className="flex items-center justify-between text-body-sm text-body-sm text-outline">
                          <span>{"SKU: CER-001 (Chawan men ngọc)"}</span>
                          {" "}
                          <span>{"21/10 14:15"}</span>
                        </div>
                        <div className="pt-space-xs flex items-center gap-1 font-mono text-[10px] text-outline truncate bg-surface-container-lowest px-space-xs py-1 rounded">
                          <span className="material-symbols-outlined text-[12px] text-tertiary shrink-0">{"tag"}</span>
                          {" "}
                          <span className="truncate">{"SHA256: 7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069"}</span>
                        </div>
                      </div>
                      <div className="bg-surface-container p-space-md rounded-lg space-y-space-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-label-sm text-label-sm text-primary font-bold">{"ADJ-202410-074"}</span>
                          {" "}
                          <span className="px-space-xs py-0.5 rounded bg-surface-container-highest text-on-surface-variant font-mono text-[10px] font-bold">{"KIỂM KÊ 0"}</span>
                        </div>
                        <div className="font-label-md text-label-md text-on-surface">{"Kiểm kê định kỳ tháng 09/2024"}</div>
                        <div className="flex items-center justify-between text-body-sm text-body-sm text-outline">
                          <span>{"Khớp toàn bộ 18 hiện vật kho"}</span>
                          {" "}
                          <span>{"30/09 09:00"}</span>
                        </div>
                        <div className="pt-space-xs flex items-center gap-1 font-mono text-[10px] text-outline truncate bg-surface-container-lowest px-space-xs py-1 rounded">
                          <span className="material-symbols-outlined text-[12px] text-tertiary shrink-0">{"tag"}</span>
                          {" "}
                          <span className="truncate">{"SHA256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"}</span>
                        </div>
                      </div>
                      <div className="bg-surface-container p-space-md rounded-lg space-y-space-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-label-sm text-label-sm text-primary font-bold">{"ADJ-202409-052"}</span>
                          {" "}
                          <span className="px-space-xs py-0.5 rounded bg-error-container text-on-error-container font-mono text-[10px] font-bold">{"-1 HIỆN VẬT"}</span>
                        </div>
                        <div className="font-label-md text-label-md text-on-surface">{"Xuất chuyển giao lưu bảo tàng Mỹ Thuật"}</div>
                        <div className="flex items-center justify-between text-body-sm text-body-sm text-outline">
                          <span>{"SKU: WOD-014 (Khay trà mun sọc)"}</span>
                          {" "}
                          <span>{"18/09 16:40"}</span>
                        </div>
                        <div className="pt-space-xs flex items-center gap-1 font-mono text-[10px] text-outline truncate bg-surface-container-lowest px-space-xs py-1 rounded">
                          <span className="material-symbols-outlined text-[12px] text-tertiary shrink-0">{"tag"}</span>
                          {" "}
                          <span className="truncate">{"SHA256: 9b71d224bd62f3785d96d46ad3ea3d73319bfbc2890caadae2dff72519673ca7"}</span>
                        </div>
                      </div>
                    </div>
                    <div className="pt-space-xs">
                      <a className="w-full flex items-center justify-center gap-space-xs py-space-sm rounded-lg bg-surface-container text-on-surface-variant hover:text-primary transition-colors font-label-sm text-label-sm" href="#">
                        <span>{"Mở toàn bộ Sổ Cái Điều Chỉnh (INV-003)"}</span>
                        {" "}
                        <span className="material-symbols-outlined text-[16px]">{"arrow_forward"}</span>
                      </a>
                    </div>
                  </div>
                  <div className="bg-surface-container-high rounded-xl p-space-lg space-y-space-sm">
                    <div className="flex items-center gap-space-sm text-primary">
                      <span className="material-symbols-outlined text-[20px]">{"policy"}</span>
                      {" "}
                      <span className="font-label-lg text-label-lg font-semibold">{"Quy Chuẩn SRS v2.0 - Điều Khoản 4.2"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{" Nghiêm cấm mọi hành vi can thiệp thô bạo làm sai lệch số dư thực tế của hiện vật đã có người đặt cọc thành công. Hành vi cố tình ghi giảm để trốn tránh nghĩa vụ bàn giao sẽ bị khóa tài khoản người bán vĩnh viễn và tịch thu điểm uy tín bảo lãnh. "}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>);
}
