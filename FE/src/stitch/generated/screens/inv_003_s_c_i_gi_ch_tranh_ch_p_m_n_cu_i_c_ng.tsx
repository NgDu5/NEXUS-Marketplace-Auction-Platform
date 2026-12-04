/* GENERATED from designs/stitch/source/inv_003_s_c_i_gi_ch_tranh_ch_p_m_n_cu_i_c_ng/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 675069115d321140 */
/* eslint-disable */
export const meta = {"id":"inv_003_s_c_i_gi_ch_tranh_ch_p_m_n_cu_i_c_ng","label":"Sổ Cái Tồn Kho & Cơ Chế Giữ Chỗ Món Độc Bản","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-background font-body-md text-on-surface antialiased" data-screen="inv_003_s_c_i_gi_ch_tranh_ch_p_m_n_cu_i_c_ng">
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
              <a aria-current="page" className="flex items-center gap-space-md px-space-md py-space-sm transition-colors bg-primary-container text-on-primary-container font-semibold rounded-lg shadow-[0_0_12px_rgba(214,180,119,0.2)]" data-path="so-cai-va-giu-cho" href="#">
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
            <div className="px-space-xl py-space-xl space-y-space-xl max-w-[1440px] mx-auto w-full">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-lg">
                <div className="space-y-space-xs">
                  <div className="flex items-center gap-space-sm font-label-sm text-label-sm uppercase tracking-widest text-primary">
                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                    {" "}
                    <span>{"Sổ Cái Bất Biến • INV-003"}</span>
                    {" "}
                    <span className="text-outline">{"/"}</span>
                    {" "}
                    <span className="text-on-surface-variant">{"Atelier Mộc (82.00)"}</span>
                  </div>
                  <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">{" Sổ Cái Tồn Kho & Cơ Chế Giữ Chỗ Món Độc Bản "}</h1>
                  <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">{" Kiến trúc cơ sở dữ liệu phân tán Append-Only Ledger triệt tiêu hoàn toàn rủi ro bán vượt (Over-selling) cho các hiện vật độc bản thông qua khóa giữ chỗ nguyên tử (Atomic Lock). "}</p>
                </div>
                <div className="flex items-center gap-space-md">
                  <div className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg bg-surface-container-low text-tertiary font-label-md text-label-md">
                    <span className="material-symbols-outlined text-[18px]">{"verified"}</span>
                    {" "}
                    <span>{"ACID Compliant • Consensus v2.4"}</span>
                  </div>
                  <button className="flex items-center gap-space-sm px-space-lg py-space-sm rounded-lg bg-primary-container text-on-primary-container font-label-lg text-label-lg hover:brightness-110 active:scale-95 transition-all shadow-[0_0_16px_rgba(214,180,119,0.25)]" id="btn-export-csv" type="button">
                    <span className="material-symbols-outlined text-[20px]">{"download"}</span>
                    {" "}
                    <span>{"Tải Dữ Liệu Kiểm Toán CSV"}</span>
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-space-lg">
                <div className="p-space-lg rounded-xl bg-surface-container-low space-y-space-xs relative overflow-hidden">
                  <div className="font-label-sm text-label-sm uppercase text-outline">{"Tổng Phiên Giữ Chỗ Đang Mở"}</div>
                  <div className="flex items-baseline gap-space-sm">
                    <span className="font-headline-lg text-headline-lg text-primary tabular-nums">{"03"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-tertiary">{"+100% Khóa bảo an"}</span>
                  </div>
                  <div className="font-body-sm text-body-sm text-on-surface-variant">{"3 hiện vật được bảo vệ nghiêm ngặt"}</div>
                  <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-primary/5 rounded-full blur-xl pointer-events-none"></div>
                </div>
                <div className="p-space-lg rounded-xl bg-surface-container-low space-y-space-xs relative overflow-hidden">
                  <div className="font-label-sm text-label-sm uppercase text-outline">{"Độ Trễ Giữ Chỗ Nguyên Tử"}</div>
                  <div className="flex items-baseline gap-space-sm">
                    <span className="font-headline-lg text-headline-lg text-tertiary tabular-nums">{"1.4ms"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-outline">{"P99 Latency"}</span>
                  </div>
                  <div className="font-body-sm text-body-sm text-on-surface-variant">{"Xử lý tranh chấp không nghẽn khóa"}</div>
                  <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-tertiary/5 rounded-full blur-xl pointer-events-none"></div>
                </div>
                <div className="p-space-lg rounded-xl bg-surface-container-low space-y-space-xs relative overflow-hidden">
                  <div className="font-label-sm text-label-sm uppercase text-outline">{"Tỷ Lệ Bán Vượt (Over-selling)"}</div>
                  <div className="flex items-baseline gap-space-sm">
                    <span className="font-headline-lg text-headline-lg text-on-surface tabular-nums">{"0.00%"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-tertiary">{"Tuyệt đối an toàn"}</span>
                  </div>
                  <div className="font-body-sm text-body-sm text-on-surface-variant">{"Bảo vệ tín nhiệm Atelier Mộc"}</div>
                </div>
                <div className="p-space-lg rounded-xl bg-surface-container-low space-y-space-xs relative overflow-hidden">
                  <div className="font-label-sm text-label-sm uppercase text-outline">{"Block Hiện Tại (Merkle Root)"}</div>
                  <div className="flex items-baseline gap-space-sm">
                    <span className="font-headline-lg text-headline-lg text-secondary tabular-nums">{"#91,248"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-outline">{"Chữ ký SHA-256"}</span>
                  </div>
                  <div className="font-body-sm text-body-sm text-on-surface-variant truncate">{"0x9d4a...f721c49b"}</div>
                  <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-secondary/5 rounded-full blur-xl pointer-events-none"></div>
                </div>
              </div>
              <div className="space-y-space-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-sm">
                    <span className="material-symbols-outlined text-primary text-[24px]">{"lock_clock"}</span>
                    <h2 className="font-headline-md text-headline-md text-on-surface">{"Phiên Giữ Chỗ Hiện Hữu (Active Reservations)"}</h2>
                    <span className="px-space-sm py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">{"3 Phiên"}</span>
                  </div>
                  <div className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-space-xs">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                    {" Đồng bộ thời gian thực qua WebSockets "}
                  </div>
                </div>
                <div className="overflow-x-auto rounded-xl bg-surface-container-low shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
                  <table className="w-full text-left">
                    <thead className="bg-surface-container-high/60 text-outline font-label-sm text-label-sm uppercase tracking-wider">
                      <tr>
                        <th className="px-space-lg py-space-md">{"Mã Phiên / Hiện Vật"}</th>
                        <th className="px-space-lg py-space-md">{"Chủ Sở Hữu Giữ Chỗ"}</th>
                        <th className="px-space-lg py-space-md">{"Loại Hình Giữ Chỗ"}</th>
                        <th className="px-space-lg py-space-md">{"Thời Hạn Hiệu Lực"}</th>
                        <th className="px-space-lg py-space-md">{"Trạng Thái Sổ Cái"}</th>
                        <th className="px-space-lg py-space-md text-right">{"Chi Tiết Khóa"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-container font-body-md text-body-md">
                      <tr className="hover:bg-surface-container/60 transition-colors group">
                        <td className="px-space-lg py-space-lg">
                          <div className="flex items-center gap-space-md">
                            <div className="w-12 h-12 rounded-lg bg-surface-container-high flex-shrink-0 overflow-hidden relative">
                              <img className="w-full h-full object-cover" data-alt="Close up photograph of an authentic handcrafted Japanese ceramic Chawan tea bowl with dark wabi-sabi glaze, soft studio lighting on velvet background, high editorial luxury aesthetic" src="/assets/stitch/remote/0121eff7ebafe8e1.webp" alt="Close up photograph of an authentic handcrafted Japanese ceramic Chawan tea bowl with dark wabi-sabi glaze, soft studio lighting on velvet background, high editorial luxury aesthetic" loading="lazy"/>
                            </div>
                            <div className="flex flex-col">
                              <span className="font-label-lg text-label-lg text-on-surface font-semibold group-hover:text-primary transition-colors">{"Đơn ORD-001"}</span>
                              {" "}
                              <span className="font-body-sm text-body-sm text-outline">{"Chén Chawan CER-001 • Độc bản"}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-space-lg py-space-lg">
                          <div className="flex flex-col">
                            <span className="font-label-lg text-label-lg text-on-surface">{"Người mua An"}</span>
                            {" "}
                            <span className="font-label-sm text-label-sm text-outline font-mono">{"USR-AN-092"}</span>
                          </div>
                        </td>
                        <td className="px-space-lg py-space-lg">
                          <div className="flex flex-col gap-0.5">
                            <span className="inline-flex items-center gap-1 font-label-md text-label-md text-tertiary">
                              <span className="material-symbols-outlined text-[16px]">{"verified_user"}</span>
                              {" PAID PROTECTED ORDER "}
                            </span>
                            {" "}
                            <span className="font-body-sm text-body-sm text-on-surface-variant">{"Khóa sau thanh toán VNPAY (PG-001)"}</span>
                          </div>
                        </td>
                        <td className="px-space-lg py-space-lg">
                          <div className="flex items-center gap-1.5 text-on-surface-variant font-body-sm text-body-sm">
                            <span className="material-symbols-outlined text-outline text-[16px]">{"all_inclusive"}</span>
                            {" "}
                            <span>{"Không giới hạn (đến khi giao FUL-003)"}</span>
                          </div>
                        </td>
                        <td className="px-space-lg py-space-lg">
                          <span className="inline-flex items-center gap-1.5 px-space-md py-1 rounded bg-tertiary-container/20 text-tertiary font-label-sm text-label-sm font-semibold tracking-wide">
                            <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                            {" LOCKED_COMMITTED "}
                          </span>
                        </td>
                        <td className="px-space-lg py-space-lg text-right">
                          <span className="font-mono text-outline text-label-sm font-label-sm bg-surface-container px-2 py-1 rounded">{" 0x88f1...4a2b "}</span>
                        </td>
                      </tr>
                      <tr className="hover:bg-surface-container/60 transition-colors group">
                        <td className="px-space-lg py-space-lg">
                          <div className="flex items-center gap-space-md">
                            <div className="w-12 h-12 rounded-lg bg-surface-container-high flex-shrink-0 overflow-hidden relative">
                              <img className="w-full h-full object-cover" data-alt="Refined vintage lacquered wooden storage box with mother of pearl inlay, warm antique golden reflections, moody dark room setting, luxury editorial" src="/assets/stitch/remote/9edd64beea476f16.webp" alt="Refined vintage lacquered wooden storage box with mother of pearl inlay, warm antique golden reflections, moody dark room setting, luxury editorial" loading="lazy"/>
                            </div>
                            <div className="flex flex-col">
                              <span className="font-label-lg text-label-lg text-on-surface font-semibold group-hover:text-primary transition-colors">{"Đơn Giỏ hàng ORD-TMP-884"}</span>
                              {" "}
                              <span className="font-body-sm text-body-sm text-outline">{"Hộp Gỗ Sơn Mài Cổ WOD-014"}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-space-lg py-space-lg">
                          <div className="flex flex-col">
                            <span className="font-label-lg text-label-lg text-on-surface">{"Vãng lai Khang"}</span>
                            {" "}
                            <span className="font-label-sm text-label-sm text-outline font-mono">{"USR-TMP-4019"}</span>
                          </div>
                        </td>
                        <td className="px-space-lg py-space-lg">
                          <div className="flex flex-col gap-0.5">
                            <span className="inline-flex items-center gap-1 font-label-md text-label-md text-primary">
                              <span className="material-symbols-outlined text-[16px]">{"hourglass_top"}</span>
                              {" CHECKOUT_30MIN "}
                            </span>
                            {" "}
                            <span className="font-body-sm text-body-sm text-on-surface-variant">{"Giữ kho thanh toán 30 phút"}</span>
                          </div>
                        </td>
                        <td className="px-space-lg py-space-lg">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-headline-sm text-headline-sm text-primary tabular-nums" id="countdown-timer">{"18:42"}</span>
                            {" "}
                            <span className="font-body-sm text-body-sm text-on-surface-variant">{"(Tự giải phóng khi về 0)"}</span>
                          </div>
                        </td>
                        <td className="px-space-lg py-space-lg">
                          <span className="inline-flex items-center gap-1.5 px-space-md py-1 rounded bg-primary/10 text-primary font-label-sm text-label-sm font-semibold tracking-wide">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping"></span>
                            {" ACTIVE_COUNTDOWN "}
                          </span>
                        </td>
                        <td className="px-space-lg py-space-lg text-right">
                          <span className="font-mono text-outline text-label-sm font-label-sm bg-surface-container px-2 py-1 rounded">{" 0x31a2...c890 "}</span>
                        </td>
                      </tr>
                      <tr className="hover:bg-surface-container/60 transition-colors group">
                        <td className="px-space-lg py-space-lg">
                          <div className="flex items-center gap-space-md">
                            <div className="w-12 h-12 rounded-lg bg-surface-container-high flex-shrink-0 overflow-hidden relative">
                              <img className="w-full h-full object-cover" data-alt="Rare antique brass and glass vintage marine chronometer clock, exquisite macro horological gears and dial, warm candlelight reflection in midnight shadows" src="/assets/stitch/remote/b3b052ec7a602985.webp" alt="Rare antique brass and glass vintage marine chronometer clock, exquisite macro horological gears and dial, warm candlelight reflection in midnight shadows" loading="lazy"/>
                            </div>
                            <div className="flex flex-col">
                              <span className="font-label-lg text-label-lg text-on-surface font-semibold group-hover:text-primary transition-colors">{"Phiên Đấu Giá SAUC-001"}</span>
                              {" "}
                              <span className="font-body-sm text-body-sm text-outline">{"Đồng Hồ Hải Trình Thập Niên 1940 CLK-009"}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-space-lg py-space-lg">
                          <div className="flex flex-col">
                            <span className="font-label-lg text-label-lg text-on-surface">{"Salon Đấu Giá Đêm"}</span>
                            {" "}
                            <span className="font-label-sm text-label-sm text-outline font-mono">{"POOL-AUCTION-LIVE"}</span>
                          </div>
                        </td>
                        <td className="px-space-lg py-space-lg">
                          <div className="flex flex-col gap-0.5">
                            <span className="inline-flex items-center gap-1 font-label-md text-label-md text-secondary">
                              <span className="material-symbols-outlined text-[16px]">{"gavel"}</span>
                              {" AUCTION_ACTIVE_HOLD "}
                            </span>
                            {" "}
                            <span className="font-body-sm text-body-sm text-on-surface-variant">{"Bảo vệ xuyên suốt phiên đấu"}</span>
                          </div>
                        </td>
                        <td className="px-space-lg py-space-lg">
                          <div className="flex items-center gap-1.5 text-on-surface-variant font-body-sm text-body-sm">
                            <span className="material-symbols-outlined text-secondary text-[16px]">{"schedule"}</span>
                            {" "}
                            <span>{"Khóa đến khi búa gõ (23:59 Hôm nay)"}</span>
                          </div>
                        </td>
                        <td className="px-space-lg py-space-lg">
                          <span className="inline-flex items-center gap-1.5 px-space-md py-1 rounded bg-secondary/10 text-secondary font-label-sm text-label-sm font-semibold tracking-wide">
                            <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                            {" LOCKED_AUCTION "}
                          </span>
                        </td>
                        <td className="px-space-lg py-space-lg text-right">
                          <span className="font-mono text-outline text-label-sm font-label-sm bg-surface-container px-2 py-1 rounded">{" 0xee44...817d "}</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="p-space-xl rounded-2xl bg-surface-container-low space-y-space-xl">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md">
                  <div className="space-y-space-xs">
                    <div className="flex items-center gap-space-sm text-primary font-label-sm text-label-sm uppercase tracking-wider">
                      <span className="material-symbols-outlined text-[18px]">{"alt_route"}</span>
                      {" "}
                      <span>{"Mô Hình Điều Hướng Luồng Tranh Chấp Trực Quan"}</span>
                    </div>
                    <h2 className="font-headline-md text-headline-md text-on-surface">{" Kịch Bản Tranh Chấp Món Cuối Cùng (Last-Item Race Condition) "}</h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      {" Theo dõi chi tiết quy trình hạ mức khả dụng nguyên tử cho "}
                      <span className="text-primary font-semibold">{"SKU CER-001"}</span>
                      {" nhằm triệt tiêu over-sell. "}
                    </p>
                  </div>
                  <div className="flex items-center gap-space-sm bg-surface-container-high px-space-md py-space-xs rounded-xl">
                    <button className="p-1 rounded text-outline hover:text-on-surface hover:bg-surface-container transition-colors disabled:opacity-30" disabled id="step-prev-btn" type="button">
                      <span className="material-symbols-outlined text-[20px]">{"arrow_back"}</span>
                    </button>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface font-mono px-2" id="current-step-indicator">{"Bước 1 / 5"}</span>
                    {" "}
                    <button className="p-1 rounded text-primary hover:bg-surface-container transition-colors" id="step-next-btn" type="button">
                      <span className="material-symbols-outlined text-[20px]">{"arrow_forward"}</span>
                    </button>
                    {" "}
                    <button className="flex items-center gap-1 font-label-sm text-label-sm text-on-surface-variant hover:text-primary px-2 py-1 rounded hover:bg-surface-container ml-2 transition-colors" id="step-autoplay-btn" type="button">
                      <span className="material-symbols-outlined text-[16px]">{"play_arrow"}</span>
                      {" "}
                      <span>{"Tự chạy"}</span>
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-space-md relative">
                  <div className="step-card p-space-lg rounded-xl bg-surface-container-high transition-all duration-300 relative space-y-space-md shadow-md" id="step-card-1">
                    <div className="flex items-center justify-between">
                      <span className="w-7 h-7 rounded-full bg-primary text-on-primary font-label-md text-label-md flex items-center justify-center font-bold">{"1"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-tertiary">{"Trạng thái Tĩnh"}</span>
                    </div>
                    <div className="space-y-space-xs">
                      <h3 className="font-label-lg text-label-lg text-on-surface font-semibold">{"Khởi Tạo Hiện Vật"}</h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">{"Chén Trà CER-001 tại kho Atelier Mộc."}</p>
                    </div>
                    <div className="p-space-sm rounded-lg bg-surface-container space-y-1 font-mono text-label-sm text-label-sm">
                      <div className="flex justify-between text-on-surface">
                        <span>{"On-hand:"}</span>
                        <span className="text-primary font-bold">{"1"}</span>
                      </div>
                      <div className="flex justify-between text-on-surface">
                        <span>{"Available:"}</span>
                        <span className="text-tertiary font-bold">{"1"}</span>
                      </div>
                      <div className="flex justify-between text-outline">
                        <span>{"Reserved:"}</span>
                        <span>{"0"}</span>
                      </div>
                    </div>
                    <div className="font-label-sm text-label-sm text-outline">{"Kho sẵn sàng giao dịch"}</div>
                  </div>
                  <div className="step-card p-space-lg rounded-xl bg-surface-container opacity-60 transition-all duration-300 relative space-y-space-md" id="step-card-2">
                    <div className="flex items-center justify-between">
                      <span className="w-7 h-7 rounded-full bg-surface-container-highest text-on-surface-variant font-label-md text-label-md flex items-center justify-center font-bold step-num">{"2"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-primary font-mono">{"14:10:00.000"}</span>
                    </div>
                    <div className="space-y-space-xs">
                      <h3 className="font-label-lg text-label-lg text-on-surface font-semibold">{"Khóa Giữ Chỗ An"}</h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">{"Người mua An (USR-AN-092) bấm lệnh Checkout trước."}</p>
                    </div>
                    <div className="p-space-sm rounded-lg bg-surface-container space-y-1 font-mono text-label-sm text-label-sm">
                      <div className="flex justify-between text-on-surface">
                        <span>{"Available:"}</span>
                        <span className="text-error font-bold">{"1 → 0"}</span>
                      </div>
                      <div className="flex justify-between text-on-surface">
                        <span>{"Reserved:"}</span>
                        <span className="text-primary font-bold">{"0 → 1"}</span>
                      </div>
                      <div className="flex justify-between text-tertiary">
                        <span>{"Khóa nguyên tử:"}</span>
                        <span>{"THÀNH CÔNG"}</span>
                      </div>
                    </div>
                    <div className="font-label-sm text-label-sm text-tertiary">{"Tồn khả dụng lập tức = 0"}</div>
                  </div>
                  <div className="step-card p-space-lg rounded-xl bg-surface-container opacity-60 transition-all duration-300 relative space-y-space-md" id="step-card-3">
                    <div className="flex items-center justify-between">
                      <span className="w-7 h-7 rounded-full bg-surface-container-highest text-on-surface-variant font-label-md text-label-md flex items-center justify-center font-bold step-num">{"3"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-error font-mono">{"14:10:00.002"}</span>
                    </div>
                    <div className="space-y-space-xs">
                      <h3 className="font-label-lg text-label-lg text-on-surface font-semibold">{"Chặn Đứng Người Mua B"}</h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">{"Bấm checkout chậm 2 miligiây so với lệnh An."}</p>
                    </div>
                    <div className="p-space-sm rounded-lg bg-surface-container space-y-1 font-mono text-label-sm text-label-sm">
                      <div className="flex justify-between text-error">
                        <span>{"Mã lỗi:"}</span>
                        <span>{"RACE_REJECTED"}</span>
                      </div>
                      <div className="flex justify-between text-on-surface">
                        <span>{"Trừ tiền:"}</span>
                        <span className="text-tertiary">{"KHÔNG"}</span>
                      </div>
                      <div className="flex justify-between text-outline">
                        <span>{"Bán vượt:"}</span>
                        <span className="text-tertiary">{"NGĂN CHẶN"}</span>
                      </div>
                    </div>
                    <div className="font-label-sm text-label-sm text-error">{"Bảo vệ an toàn 100%"}</div>
                  </div>
                  <div className="step-card p-space-lg rounded-xl bg-surface-container opacity-60 transition-all duration-300 relative space-y-space-md" id="step-card-4">
                    <div className="flex items-center justify-between">
                      <span className="w-7 h-7 rounded-full bg-surface-container-highest text-on-surface-variant font-label-md text-label-md flex items-center justify-center font-bold step-num">{"4"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-secondary font-mono">{"FUL-002"}</span>
                    </div>
                    <div className="space-y-space-xs">
                      <h3 className="font-label-lg text-label-lg text-on-surface font-semibold">{"Chuyển Nhặt Hàng"}</h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">{"Atelier Mộc xác nhận nhặt hiện vật và đóng lụa bảo quản."}</p>
                    </div>
                    <div className="p-space-sm rounded-lg bg-surface-container space-y-1 font-mono text-label-sm text-label-sm">
                      <div className="flex justify-between text-on-surface">
                        <span>{"Reserved:"}</span>
                        <span className="text-outline">{"1 → 0"}</span>
                      </div>
                      <div className="flex justify-between text-on-surface">
                        <span>{"Unavailable:"}</span>
                        <span className="text-secondary font-bold">{"0 → 1"}</span>
                      </div>
                      <div className="flex justify-between text-on-surface">
                        <span>{"On-hand:"}</span>
                        <span>{"1 (Tại bàn gói)"}</span>
                      </div>
                    </div>
                    <div className="font-label-sm text-label-sm text-secondary">{"Đang bao bọc niêm phong"}</div>
                  </div>
                  <div className="step-card p-space-lg rounded-xl bg-surface-container opacity-60 transition-all duration-300 relative space-y-space-md" id="step-card-5">
                    <div className="flex items-center justify-between">
                      <span className="w-7 h-7 rounded-full bg-surface-container-highest text-on-surface-variant font-label-md text-label-md flex items-center justify-center font-bold step-num">{"5"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-tertiary font-mono">{"FUL-003"}</span>
                    </div>
                    <div className="space-y-space-xs">
                      <h3 className="font-label-lg text-label-lg text-on-surface font-semibold">{"Bàn Giao Vận Chuyển"}</h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">{"Bưu tá GHN nhận kiện, đối soát mã bàn giao."}</p>
                    </div>
                    <div className="p-space-sm rounded-lg bg-surface-container space-y-1 font-mono text-label-sm text-label-sm">
                      <div className="flex justify-between text-on-surface">
                        <span>{"On-hand:"}</span>
                        <span className="text-outline font-bold">{"1 → 0"}</span>
                      </div>
                      <div className="flex justify-between text-on-surface">
                        <span>{"Unavailable:"}</span>
                        <span className="text-outline font-bold">{"1 → 0"}</span>
                      </div>
                      <div className="flex justify-between text-tertiary">
                        <span>{"Sổ cái:"}</span>
                        <span>{"HANDED_OVER"}</span>
                      </div>
                    </div>
                    <div className="font-label-sm text-label-sm text-tertiary">{"Tuyệt đối không ghi bừa bãi"}</div>
                  </div>
                </div>
                <div className="p-space-lg rounded-xl bg-surface-container-lowest font-mono space-y-space-sm">
                  <div className="flex items-center justify-between text-outline text-label-sm font-label-sm">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[16px] text-tertiary">{"terminal"}</span>
                      {" "}
                      <span>{"TELEMETRY CONSOLE: EVENT_DISPATCHER_OUTPUT"}</span>
                    </div>
                    <span>{"LOCK_ENGINE: REDIS_RAFT_CLUSTER_01"}</span>
                  </div>
                  <div className="text-primary font-body-sm text-body-sm py-1 bg-surface-container-low/50 px-space-md rounded" id="simulation-output-line">{" [14:09:59.980] STATE_READY: SKU CER-001 (Available: 1, On-Hand: 1, Reserved: 0). Đang lắng nghe tín hiệu Checkout. "}</div>
                </div>
              </div>
              <div className="space-y-space-md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm">
                  <div className="space-y-space-xs">
                    <div className="flex items-center gap-space-sm">
                      <span className="material-symbols-outlined text-primary text-[24px]">{"dataset"}</span>
                      <h2 className="font-headline-md text-headline-md text-on-surface">{"Nhật Ký Sổ Cái Bất Biến (Append-Only Ledger Blocks)"}</h2>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{" Mỗi thao tác kho là một khối giao dịch mật mã không thể sửa xóa (Immutable Merkle Chain). "}</p>
                  </div>
                  <div className="flex items-center gap-space-sm">
                    <div className="relative">
                      <input className="bg-surface-container-low text-on-surface font-body-sm text-body-sm rounded-lg px-space-md py-space-xs pl-8 focus:outline-none focus:ring-1 focus:ring-primary w-64" placeholder="Tìm theo Hash / Actor / SKU..." type="text"/>
                      {" "}
                      <span className="material-symbols-outlined absolute left-2 top-2 text-[16px] text-outline">{"search"}</span>
                    </div>
                    <button className="px-space-md py-space-xs rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md flex items-center gap-1 transition-colors" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"filter_list"}</span>
                      {" Lọc "}
                    </button>
                  </div>
                </div>
                <div className="space-y-space-sm">
                  <div className="p-space-lg rounded-xl bg-surface-container-low hover:bg-surface-container/80 transition-colors space-y-space-sm">
                    <div className="flex flex-wrap items-center justify-between gap-space-sm">
                      <div className="flex items-center gap-space-md">
                        <span className="px-space-sm py-1 rounded bg-tertiary-container/20 text-tertiary font-mono font-label-sm text-label-sm font-bold">{"#BLK-91248"}</span>
                        {" "}
                        <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"DISPATCH_HANDOVER_COMPLETE"}</span>
                        {" "}
                        <span className="px-space-xs py-0.5 rounded bg-surface-container text-outline font-label-sm text-label-sm">{"FUL-003"}</span>
                      </div>
                      <div className="flex items-center gap-space-md font-mono text-label-sm text-label-sm text-outline">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">{"schedule"}</span>
                          {" 14:45:10 Hôm nay "}
                        </span>
                        {" "}
                        <span className="text-primary">{"Atelier Mộc (Kế toán Trưởng)"}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md pt-space-xs font-body-sm text-body-sm">
                      <div className="text-on-surface-variant">
                        <span className="text-outline">{"Hiện vật:"}</span>
                        {" CER-001 (Chén Chawan) • Đơn ORD-001 "}
                      </div>
                      <div className="text-on-surface-variant font-mono">
                        <span className="text-outline">{"Delta:"}</span>
                        {" On-hand (-1) | Unavailable (-1) | Handed: GHN-VN-9941 "}
                      </div>
                      <div className="text-on-surface-variant font-mono truncate text-right">
                        <span className="text-outline">{"Chữ ký SHA256:"}</span>
                        {" 0x8a91c30d9e...20b8f4112e "}
                      </div>
                    </div>
                  </div>
                  <div className="p-space-lg rounded-xl bg-surface-container-low hover:bg-surface-container/80 transition-colors space-y-space-sm">
                    <div className="flex flex-wrap items-center justify-between gap-space-sm">
                      <div className="flex items-center gap-space-md">
                        <span className="px-space-sm py-1 rounded bg-secondary-container/30 text-secondary font-mono font-label-sm text-label-sm font-bold">{"#BLK-91247"}</span>
                        {" "}
                        <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"PACKAGING_STAGE_MOVE"}</span>
                        {" "}
                        <span className="px-space-xs py-0.5 rounded bg-surface-container text-outline font-label-sm text-label-sm">{"FUL-002"}</span>
                      </div>
                      <div className="flex items-center gap-space-md font-mono text-label-sm text-label-sm text-outline">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">{"schedule"}</span>
                          {" 14:22:04 Hôm nay "}
                        </span>
                        {" "}
                        <span className="text-on-surface">{"Nhân viên Thủ kho (Mộc-Wh-02)"}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md pt-space-xs font-body-sm text-body-sm">
                      <div className="text-on-surface-variant">
                        <span className="text-outline">{"Hiện vật:"}</span>
                        {" CER-001 • Đơn ORD-001 "}
                      </div>
                      <div className="text-on-surface-variant font-mono">
                        <span className="text-outline">{"Delta:"}</span>
                        {" Reserved (1 -> 0) | Unavailable (0 -> 1) "}
                      </div>
                      <div className="text-on-surface-variant font-mono truncate text-right">
                        <span className="text-outline">{"Chữ ký SHA256:"}</span>
                        {" 0xbf5521e42c...8849aa01cb "}
                      </div>
                    </div>
                  </div>
                  <div className="p-space-lg rounded-xl bg-surface-container-low hover:bg-surface-container/80 transition-colors space-y-space-sm">
                    <div className="flex flex-wrap items-center justify-between gap-space-sm">
                      <div className="flex items-center gap-space-md">
                        <span className="px-space-sm py-1 rounded bg-error-container/30 text-error font-mono font-label-sm text-label-sm font-bold">{"#BLK-91246"}</span>
                        {" "}
                        <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"ATOMIC_RACE_REJECTED"}</span>
                        {" "}
                        <span className="px-space-xs py-0.5 rounded bg-surface-container text-error font-label-sm text-label-sm">{"PREVENT_OVERSELL"}</span>
                      </div>
                      <div className="flex items-center gap-space-md font-mono text-label-sm text-label-sm text-outline">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">{"schedule"}</span>
                          {" 14:10:00.002 Hôm nay "}
                        </span>
                        {" "}
                        <span className="text-error">{"Khách B (USR-B-4412)"}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md pt-space-xs font-body-sm text-body-sm">
                      <div className="text-on-surface-variant">
                        <span className="text-outline">{"Lý do:"}</span>
                        {" Khóa đã bị chiếm dụng bởi An tại T-2ms "}
                      </div>
                      <div className="text-on-surface-variant font-mono">
                        <span className="text-outline">{"Delta:"}</span>
                        {" 0 (Không thay đổi tồn, Không nợ khoản thu) "}
                      </div>
                      <div className="text-on-surface-variant font-mono truncate text-right">
                        <span className="text-outline">{"Chữ ký SHA256:"}</span>
                        {" 0x11ce904b77...dd35b67822 "}
                      </div>
                    </div>
                  </div>
                  <div className="p-space-lg rounded-xl bg-surface-container-low hover:bg-surface-container/80 transition-colors space-y-space-sm">
                    <div className="flex flex-wrap items-center justify-between gap-space-sm">
                      <div className="flex items-center gap-space-md">
                        <span className="px-space-sm py-1 rounded bg-primary-container/20 text-primary font-mono font-label-sm text-label-sm font-bold">{"#BLK-91245"}</span>
                        {" "}
                        <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"RESERVATION_ACQUIRED"}</span>
                        {" "}
                        <span className="px-space-xs py-0.5 rounded bg-surface-container text-outline font-label-sm text-label-sm">{"ORD-001"}</span>
                      </div>
                      <div className="flex items-center gap-space-md font-mono text-label-sm text-label-sm text-outline">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">{"schedule"}</span>
                          {" 14:10:00.000 Hôm nay "}
                        </span>
                        {" "}
                        <span className="text-primary">{"Người mua An (USR-AN-092)"}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md pt-space-xs font-body-sm text-body-sm">
                      <div className="text-on-surface-variant">
                        <span className="text-outline">{"Thao tác:"}</span>
                        {" Khóa độc quyền giỏ hàng thanh toán VNPAY PG-001 "}
                      </div>
                      <div className="text-on-surface-variant font-mono">
                        <span className="text-outline">{"Delta:"}</span>
                        {" Available (1 -> 0) | Reserved (0 -> 1) "}
                      </div>
                      <div className="text-on-surface-variant font-mono truncate text-right">
                        <span className="text-outline">{"Chữ ký SHA256:"}</span>
                        {" 0x09da781cfa...401887e5cc "}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-space-md pt-space-sm font-body-sm text-body-sm text-outline">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-tertiary text-[18px]">{"verified"}</span>
                    {" "}
                    <span>{"Merkle Root Validated. Chuỗi khối không phát hiện can thiệp ngoài luồng."}</span>
                  </div>
                  <div className="flex items-center gap-space-sm">
                    <button className="px-space-sm py-1 rounded bg-surface-container text-on-surface-variant disabled:opacity-40" disabled type="button">{"Trước"}</button>
                    {" "}
                    <span className="font-mono text-on-surface px-2">{"Trang 1 / 1,420"}</span>
                    {" "}
                    <button className="px-space-sm py-1 rounded bg-surface-container hover:bg-surface-container-high text-on-surface transition-colors" type="button">{"Tiếp"}</button>
                  </div>
                </div>
              </div>
              <div className="fixed bottom-6 right-6 px-space-lg py-space-md bg-surface-container-highest text-on-surface rounded-xl shadow-2xl flex items-center gap-space-md transition-all duration-300 translate-y-24 opacity-0 pointer-events-none z-50" id="toast-notification">
                <span className="material-symbols-outlined text-primary text-[24px]">{"task_alt"}</span>
                <div className="flex flex-col">
                  <span className="font-label-lg text-label-lg font-semibold" id="toast-title">{"Thông báo hệ thống"}</span>
                  {" "}
                  <span className="font-body-sm text-body-sm text-on-surface-variant" id="toast-desc">{"Dữ liệu đã được nạp thành công."}</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>);
}
