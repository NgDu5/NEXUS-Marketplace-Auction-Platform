/* GENERATED from designs/stitch/source/buy_004_checkout_a_nh_b_n_buy_005_bi_n_th/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 c4931583d6761644 */
/* eslint-disable */
export const meta = {"id":"buy_004_checkout_a_nh_b_n_buy_005_bi_n_th","label":"Xác Nhận Đặt Hàng & Thanh Toán","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-on-surface antialiased selection:bg-primary-container selection:text-on-primary-container" data-screen="buy_004_checkout_a_nh_b_n_buy_005_bi_n_th">
      <aside className="fixed left-0 top-0 h-full w-72 bg-surface-container-low z-50 flex flex-col justify-between py-6 px-4 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[22px]">{"token"}</span>
            </div>
            <div>
              <span className="font-headline-sm text-headline-sm tracking-wider uppercase text-primary block leading-none">{"NEXUS"}</span>
              <span className="font-label-sm text-label-sm text-secondary tracking-widest uppercase block mt-1">{"Midnight Auction"}</span>
            </div>
          </div>
          <div className="px-3">
            <div className="px-3 py-2 rounded-lg bg-surface-container flex items-center justify-between text-on-surface-variant">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-tertiary">{"verified_user"}</span>
                <span className="font-label-md text-label-md">{"Điểm Uy tín"}</span>
              </div>
              <span className="font-label-md text-label-md text-tertiary font-semibold">{"60.00 / 100"}</span>
            </div>
          </div>
          <nav className="flex flex-col gap-1" data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg">
            <a className="flex items-center justify-between px-3 py-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="tong-quan-nguoi-mua" href="#">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">{"dashboard"}</span>
                <span className="font-label-lg text-label-lg">{"Tổng quan"}</span>
              </div>
              <span className="font-label-sm text-label-sm px-1.5 py-0.5 rounded bg-surface-container-highest text-on-surface-variant">{"BUY-001"}</span>
            </a>
            <a className="flex items-center justify-between px-3 py-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="gio-hang-va-dat-hang" href="#">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">{"shopping_bag"}</span>
                <span className="font-label-lg text-label-lg">{"Giỏ hàng & Đặt hàng"}</span>
              </div>
              <span className="font-label-sm text-label-sm px-1.5 py-0.5 rounded bg-surface-container-highest text-on-surface-variant">{"BUY-002"}</span>
            </a>
            <a className="flex items-center justify-between px-3 py-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="don-hang-cua-toi" href="#">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">{"receipt_long"}</span>
                <span className="font-label-lg text-label-lg">{"Đơn hàng của tôi"}</span>
              </div>
              <span className="font-label-sm text-label-sm px-1.5 py-0.5 rounded bg-surface-container-highest text-on-surface-variant">{"ORD-001"}</span>
            </a>
            <a className="flex items-center justify-between px-3 py-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="thanh-toan-vnpay" href="#">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">{"payments"}</span>
                <span className="font-label-lg text-label-lg">{"Thanh toán VNPAY"}</span>
              </div>
              <span className="font-label-sm text-label-sm px-1.5 py-0.5 rounded bg-surface-container-highest text-on-surface-variant">{"PAY-001"}</span>
            </a>
            <a className="flex items-center justify-between px-3 py-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="phong-dau-gia-da-thang" href="#">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">{"gavel"}</span>
                <span className="font-label-lg text-label-lg">{"Lô đấu giá đã thắng"}</span>
              </div>
              <span className="font-label-sm text-label-sm px-1.5 py-0.5 rounded bg-surface-container-highest text-on-surface-variant">{"AUC-003"}</span>
            </a>
            <a className="flex items-center justify-between px-3 py-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="hop-thu-thong-bao" href="#">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">{"mail"}</span>
                <span className="font-label-lg text-label-lg">{"Hộp thư thông báo"}</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-secondary"></span>
            </a>
          </nav>
        </div>
        <div className="flex flex-col gap-4 px-2">
          <div className="p-3 rounded-lg bg-surface-container flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[18px]">{"policy"}</span>
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">{"Khung Tuân Thủ"}</span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{"NEXUS Midnight Protocol áp dụng chuẩn quy trình đấu giá thời gian thực cho người mua cao cấp."}</p>
          </div>
          <div className="flex items-center justify-between px-2 pt-2 text-on-surface-variant font-label-sm text-label-sm">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
              {"Cổng Người mua"}
            </span>
            <span>{"SRS v2.0"}</span>
          </div>
        </div>
      </aside>
      <div className="pl-72">
        <header className="fixed top-0 left-72 right-0 h-16 bg-surface/85 backdrop-blur-xl z-40 flex items-center justify-between px-gutter shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <div className="relative w-full max-w-md">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">{"search"}</span>
              <input className="w-full h-10 pl-10 pr-4 rounded-lg bg-surface-container-high text-on-surface placeholder:text-outline font-body-sm text-body-sm focus:outline-none focus:ring-1 focus:ring-primary" placeholder="Tìm kiếm lô đấu giá, mã đơn ORD, biên nhận..." type="text"/>
            </div>
          </div>
          <div className="flex items-center gap-5">
            <button className="relative p-2 rounded-lg bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors" type="button">
              <span className="material-symbols-outlined text-[20px]">{"notifications"}</span>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-secondary ring-2 ring-surface"></span>
            </button>
            <div className="flex items-center gap-3 pl-3">
              <div className="flex flex-col items-end">
                <div className="flex items-center gap-1.5">
                  <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"An"}</span>
                  <span className="font-label-sm text-label-sm px-1.5 py-0.2 rounded bg-surface-container text-primary font-medium">{"Người mua"}</span>
                </div>
                <span className="font-label-sm text-label-sm text-secondary font-mono">{"Uy tín: 60.00"}</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-on-primary text-[18px]">{"person"}</span>
              </div>
            </div>
          </div>
        </header>
        <div className="pt-16">
          <div className="w-full bg-surface-container-lowest px-gutter py-2 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-on-surface-variant font-label-md text-label-md">
              <span className="material-symbols-outlined text-[16px]">{"home"}</span>
              <span>{"/"}</span>
              <span className="text-primary">{"Cổng Người mua"}</span>
              <span>{"/"}</span>
              <span className="text-on-surface">{"Quy trình thương mại"}</span>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-high text-primary font-label-sm text-label-sm">
              <span className="material-symbols-outlined text-[14px] text-primary">{"verified"}</span>
              <span>{"Thuế chưa tính trong demo • CHỨNG TỪ DEMO — KHÔNG PHẢI HÓA ĐƠN ĐIỆN TỬ HỢP PHÁP • SRS v2.0"}</span>
            </div>
          </div>
        </div>
        <main className="w-full px-gutter py-space-xl bg-surface min-h-[calc(100vh-5.5rem)]">
          <div className="flex flex-col w-full">
            <div className="relative overflow-hidden rounded-xl bg-surface-container-low p-space-lg mb-space-xl shadow-xl">
              <div className="absolute -right-20 -top-20 w-80 h-80 bg-secondary/5 rounded-full blur-3xl pointer-events-none"></div>
              <div className="absolute -left-12 -bottom-12 w-64 h-64 bg-primary/5 rounded-full blur-2xl pointer-events-none"></div>
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-space-lg relative z-10">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
                    {" "}
                    <span className="font-label-sm text-label-sm tracking-widest uppercase text-tertiary">{"BUY-004 • GIAO THỨC TÁCH ĐƠN PG-001"}</span>
                  </div>
                  <h1 className="font-headline-lg text-headline-lg text-on-surface">{"Xác Nhận Đặt Hàng & Thanh Toán"}</h1>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">{"Hệ thống phân tách thanh toán đa nhà bán, áp dụng cơ chế khóa vị thế kho nguyên tử (Atomic Lock) độc quyền."}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-3 px-space-md py-2.5 rounded-lg bg-surface-container-high shadow-sm">
                    <div className="w-8 h-8 rounded-md bg-secondary-container/40 flex items-center justify-center text-secondary">
                      <span className="material-symbols-outlined text-[18px]">{"timer"}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm text-secondary tracking-wide uppercase">{"Phiên Checkout"}</span>
                      {" "}
                      <span className="font-headline-sm text-headline-sm text-on-surface font-mono tracking-tight" id="timer-session">{"14:35"}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 px-space-md py-2.5 rounded-lg bg-surface-container-high shadow-sm">
                    <div className="w-8 h-8 rounded-md bg-tertiary-container/30 flex items-center justify-center text-tertiary">
                      <span className="material-symbols-outlined text-[18px]">{"lock_clock"}</span>
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1.5">
                        <span className="font-label-sm text-label-sm text-tertiary tracking-wide uppercase">{"Giữ Tồn Kho (Atomic)"}</span>
                        {" "}
                        <span className="material-symbols-outlined text-[14px] text-tertiary" title="Stock Reservation khóa bảo đảm">{"verified"}</span>
                      </div>
                      <span className="font-headline-sm text-headline-sm text-tertiary font-mono tracking-tight" id="timer-stock">{"29:35"}</span>
                    </div>
                  </div>
                  <div className="hidden xl:flex flex-col justify-center px-space-md py-2.5 rounded-lg bg-surface-container text-right">
                    <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Timestamp Máy Chủ"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant font-mono">{"2025-05-18T20:15:22+07:00"}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
              <div className="lg:col-span-7 flex flex-col gap-space-lg">
                <div className="rounded-xl bg-surface-container-low p-space-lg shadow-md transition-all">
                  <div className="flex items-center justify-between pb-space-md">
                    <div className="flex items-center gap-2.5">
                      <span className="material-symbols-outlined text-primary text-[20px]">{"location_on"}</span>
                      <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Địa Chỉ Nhận Hàng Mặc Định"}</h2>
                    </div>
                    <button className="px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md transition-colors flex items-center gap-1" type="button">
                      <span className="material-symbols-outlined text-[16px]">{"edit"}</span>
                      {" "}
                      <span>{"Thay đổi địa chỉ"}</span>
                    </button>
                  </div>
                  <div className="p-space-md rounded-lg bg-surface-container-high flex flex-col md:flex-row md:items-center justify-between gap-space-sm">
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-label-lg text-label-lg text-on-surface">{"Nguyễn Hoàng An"}</span>
                        {" "}
                        <span className="font-body-sm text-body-sm text-outline">{"•"}</span>
                        {" "}
                        <span className="font-label-md text-label-md text-secondary font-mono">{"(+84) 0908 123 456"}</span>
                        {" "}
                        <span className="px-2 py-0.5 rounded text-label-sm font-label-sm bg-primary/10 text-primary">{"Mặc định"}</span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant truncate">{"Căn hộ 12B, Tháp Diamond, 34 Lê Duẩn, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh"}</p>
                    </div>
                    <div className="flex items-center gap-1.5 text-tertiary self-start md:self-center font-label-sm text-label-sm shrink-0">
                      <span className="material-symbols-outlined text-[18px]">{"verified_user"}</span>
                      {" "}
                      <span>{"Khu vực bàn giao an toàn"}</span>
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-surface-container-low p-space-lg shadow-md flex flex-col gap-space-md relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-[18px]">{"storefront"}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-headline-sm text-headline-sm text-on-surface">{"Đơn hàng ORD-001"}</span>
                          {" "}
                          <span className="px-2 py-0.5 rounded bg-surface-container text-outline text-label-sm font-label-sm">{"PG-001 TÁCH 1/2"}</span>
                        </div>
                        <span className="font-label-md text-label-md text-primary">{"Nhà bán: Atelier Mộc • Nghệ nhân gốm thủ công"}</span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-tertiary/10 text-tertiary font-label-sm text-label-sm flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                      {" Đã khóa vị thế kho "}
                    </span>
                  </div>
                  <div className="p-space-md rounded-lg bg-surface-container flex flex-col sm:flex-row items-start sm:items-center gap-space-md">
                    <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-surface-container-highest relative">
                      <img className="w-full h-full object-cover" data-alt="A masterwork dark celadon ceramic Chawan tea bowl resting on dark scorched wood with subtle gold reflections under soft studio lighting, ultra sharp macro texture" src="/assets/stitch/remote/737bedd5f0676c07.webp" alt="A masterwork dark celadon ceramic Chawan tea bowl resting on dark scorched wood with subtle gold reflections under soft studio lighting, ultra sharp macro texture" loading="lazy"/>
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="font-label-sm text-label-sm text-outline font-mono">{"SKU CER-001"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-secondary">{"Độc bản hạn định"}</span>
                        </div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface truncate">{"Chén gốm Chawan men ngọc"}</h3>
                      </div>
                      <div className="flex items-center justify-between mt-2 flex-wrap gap-2">
                        <span className="font-body-md text-body-md text-on-surface-variant">
                          {"Số lượng: "}
                          <strong className="text-on-surface font-semibold">{"1"}</strong>
                        </span>
                        {" "}
                        <span className="font-headline-sm text-headline-sm text-primary font-mono">{"1.200.000 ₫"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-lg bg-surface-container-high p-space-md flex flex-col gap-2">
                    <div className="flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm">
                      <span>{"Tiền hàng nguyên giá:"}</span>
                      {" "}
                      <span className="font-mono text-on-surface">{"1.200.000 ₫"}</span>
                    </div>
                    <div className="flex items-center justify-between text-secondary font-body-sm text-body-sm">
                      <span className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px]">{"sell"}</span>
                        {" "}
                        <span>
                          {"Mã ưu đãi atelier: "}
                          <strong className="font-mono font-semibold">{"MOC100"}</strong>
                        </span>
                      </span>
                      {" "}
                      <span className="font-mono">{"-100.000 ₫"}</span>
                    </div>
                    <div className="flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm">
                      <span className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px]">{"local_shipping"}</span>
                        {" "}
                        <span>{"Vận chuyển mô phỏng GHN (Hỏa tốc bảo chứng):"}</span>
                      </span>
                      {" "}
                      <span className="font-mono text-on-surface">{"45.000 ₫"}</span>
                    </div>
                    <div className="flex items-center justify-between text-tertiary font-body-sm text-body-sm">
                      <span className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px]">{"verified"}</span>
                        {" "}
                        <span>{"Trợ giá vận chuyển sàn Nexus (Đơn >= 1.000.000 ₫):"}</span>
                      </span>
                      {" "}
                      <span className="font-mono">{"-30.000 ₫"}</span>
                    </div>
                    <div className="mt-2 pt-2 flex items-center justify-between bg-surface-container px-3 py-2 rounded">
                      <span className="font-label-lg text-label-lg text-on-surface">{"Tiền trả cho ORD-001:"}</span>
                      {" "}
                      <span className="font-headline-sm text-headline-sm text-primary font-mono">{"1.115.000 ₫"}</span>
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-surface-container-low p-space-lg shadow-md flex flex-col gap-space-md relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-[18px]">{"camera"}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-headline-sm text-headline-sm text-on-surface">{"Đơn hàng ORD-002"}</span>
                          {" "}
                          <span className="px-2 py-0.5 rounded bg-surface-container text-outline text-label-sm font-label-sm">{"PG-001 TÁCH 2/2"}</span>
                        </div>
                        <span className="font-label-md text-label-md text-primary">{"Nhà bán: Analog House • Thiết bị & Phụ kiện quang học"}</span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-tertiary/10 text-tertiary font-label-sm text-label-sm flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                      {" Đã khóa vị thế kho "}
                    </span>
                  </div>
                  <div className="p-space-md rounded-lg bg-surface-container flex flex-col sm:flex-row items-start sm:items-center gap-space-md">
                    <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-surface-container-highest relative">
                      <img className="w-full h-full object-cover" data-alt="Handcrafted vegetable-tanned saddle leather camera strap with antique brass buckles on dark slate minimalist surface with amber highlights" src="/assets/stitch/remote/c1e7c97e938be920.webp" alt="Handcrafted vegetable-tanned saddle leather camera strap with antique brass buckles on dark slate minimalist surface with amber highlights" loading="lazy"/>
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="font-label-sm text-label-sm text-outline font-mono">{"SKU STR-001"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-secondary">{"Da bò Saddle cao cấp"}</span>
                        </div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface truncate">{"Dây đeo máy ảnh da bò Saddle STR-001"}</h3>
                      </div>
                      <div className="flex items-center justify-between mt-2 flex-wrap gap-2">
                        <span className="font-body-md text-body-md text-on-surface-variant">
                          {"Số lượng: "}
                          <strong className="text-on-surface font-semibold">{"1"}</strong>
                        </span>
                        {" "}
                        <span className="font-headline-sm text-headline-sm text-primary font-mono">{"300.000 ₫"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-lg bg-surface-container-high p-space-md flex flex-col gap-2">
                    <div className="flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm">
                      <span>{"Tiền hàng nguyên giá:"}</span>
                      {" "}
                      <span className="font-mono text-on-surface">{"300.000 ₫"}</span>
                    </div>
                    <div className="flex items-center justify-between text-outline font-body-sm text-body-sm">
                      <span className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px]">{"sell"}</span>
                        {" "}
                        <span>{"Mã giảm giá cửa hàng:"}</span>
                      </span>
                      {" "}
                      <span className="italic text-on-surface-variant">{"Không áp dụng"}</span>
                    </div>
                    <div className="flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm">
                      <span className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px]">{"local_shipping"}</span>
                        {" "}
                        <span>{"Vận chuyển mô phỏng GHN tiêu chuẩn:"}</span>
                      </span>
                      {" "}
                      <span className="font-mono text-on-surface">{"25.000 ₫"}</span>
                    </div>
                    <div className="flex items-center justify-between text-outline font-body-sm text-body-sm">
                      <span className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px]">{"info"}</span>
                        {" "}
                        <span>{"Trợ giá sàn Nexus:"}</span>
                      </span>
                      {" "}
                      <span className="text-label-sm font-label-sm text-outline">{"Không đủ điều kiện (< 1.000.000 ₫)"}</span>
                    </div>
                    <div className="mt-2 pt-2 flex items-center justify-between bg-surface-container px-3 py-2 rounded">
                      <span className="font-label-lg text-label-lg text-on-surface">{"Tiền trả cho ORD-002:"}</span>
                      {" "}
                      <span className="font-headline-sm text-headline-sm text-primary font-mono">{"325.000 ₫"}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-5 flex flex-col gap-space-lg">
                <div className="rounded-xl bg-surface-container p-space-lg shadow-xl relative overflow-hidden">
                  <div className="flex items-center justify-between pb-space-sm">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-[22px]">{"account_balance_wallet"}</span>
                      {" "}
                      <span className="font-headline-sm text-headline-sm text-on-surface">{"Nhóm Thanh Toán PG-001"}</span>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-secondary-container/30 text-secondary font-mono text-label-sm font-label-sm">{"GROUP ID: PG-001"}</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">{"Thanh toán tập trung một lần thông qua cổng liên ngân hàng an toàn. Sàn tự động tách dòng tiền về 2 tài khoản ký quỹ riêng biệt."}</p>
                  <div className="p-space-md rounded-lg bg-surface-container-high flex flex-col gap-2.5 mb-space-md">
                    <div className="flex items-center justify-between font-body-sm text-body-sm text-on-surface-variant">
                      <span>{"Hạn mức thanh toán nhóm tối đa:"}</span>
                      {" "}
                      <span className="font-mono text-tertiary">{"100.000.000 ₫ (Hợp lệ)"}</span>
                    </div>
                    <div className="flex items-center justify-between font-body-sm text-body-sm text-on-surface-variant">
                      <span>{"Phân tách đơn độc lập:"}</span>
                      {" "}
                      <span className="text-on-surface">{"2 Đơn hàng (ORD-001 + ORD-002)"}</span>
                    </div>
                    <div className="flex items-center justify-between font-body-sm text-body-sm text-on-surface-variant pl-3">
                      <span>{"• Atelier Mộc (ORD-001):"}</span>
                      {" "}
                      <span className="font-mono text-on-surface">{"1.115.000 ₫"}</span>
                    </div>
                    <div className="flex items-center justify-between font-body-sm text-body-sm text-on-surface-variant pl-3">
                      <span>{"• Analog House (ORD-002):"}</span>
                      {" "}
                      <span className="font-mono text-on-surface">{"325.000 ₫"}</span>
                    </div>
                    <div className="flex items-center justify-between font-body-sm text-body-sm text-tertiary">
                      <span>{"Tổng trợ giá sàn đã áp dụng:"}</span>
                      {" "}
                      <span className="font-mono">{"-30.000 ₫"}</span>
                    </div>
                    <div className="pt-3 mt-1 flex flex-col gap-1 bg-surface-container-lowest p-3 rounded-lg">
                      <span className="font-label-sm text-label-sm text-secondary tracking-widest uppercase">{"Tổng Thanh Toán Cần Trả (PG-001)"}</span>
                      <div className="flex items-baseline justify-between">
                        <span className="font-display-lg-mobile text-display-lg-mobile text-primary font-mono tracking-tight">{"1.440.000 ₫"}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm text-outline">{"VND / Đã trừ voucher"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-surface-container-high mb-space-lg flex items-start gap-3">
                    <span className="material-symbols-outlined text-tertiary text-[20px] shrink-0 mt-0.5">{"lock"}</span>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-label-md text-label-md text-on-surface font-semibold">{"Cổng Thanh Toán VNPAY Sandbox"}</span>
                      <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                        {" Nexus tuyệt đối "}
                        <strong className="text-on-surface">{"không lưu trữ"}</strong>
                        {" số thẻ, ngày hết hạn hoặc mã CVV trên máy chủ. Bạn sẽ được chuyển hướng an toàn sang giao diện xác thực trực tiếp của VNPAY. "}
                      </p>
                    </div>
                  </div>
                  <button className="w-full h-12 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg uppercase tracking-wider font-semibold transition-all shadow-lg flex items-center justify-center gap-2" type="button">
                    <span>{"CHUYỂN HƯỚNG THANH TOÁN VNPAY SANDBOX (1.440.000 ₫)"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-[18px]">{"arrow_forward"}</span>
                  </button>
                  <div className="flex items-center justify-center gap-4 mt-3 text-on-surface-variant font-label-sm text-label-sm">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px] text-tertiary">{"security"}</span>
                      {" Mã hóa SSL 256-bit"}
                    </span>
                    {" "}
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px] text-primary">{"token"}</span>
                      {" Nexus Protocol v2.0"}
                    </span>
                  </div>
                </div>
                <div className="rounded-xl bg-surface-container-low p-space-lg shadow-md flex flex-col gap-space-md">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-secondary text-[20px]">{"troubleshoot"}</span>
                      {" "}
                      <span className="font-headline-sm text-headline-sm text-on-surface">{"Mô Phỏng Ngoại Lệ BUY-005"}</span>
                    </div>
                    <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-surface-container text-secondary">{"SRS v2.0 Testbench"}</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">{"Chọn tình huống ngoại lệ để kiểm tra phản hồi giao dịch thời gian thực theo tiêu chuẩn phòng thí nghiệm đấu giá:"}</p>
                  <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-surface-container-high">
                    <button className="py-2 px-1 text-center rounded font-label-sm text-label-sm transition-all bg-surface-container text-primary font-semibold shadow-sm" id="tab-btn-price" type="button">{" 1. Đổi Giá "}</button>
                    {" "}
                    <button className="py-2 px-1 text-center rounded font-label-sm text-label-sm transition-all text-on-surface-variant hover:text-on-surface" id="tab-btn-stock" type="button">{" 2. Tranh Chấp Kho "}</button>
                    {" "}
                    <button className="py-2 px-1 text-center rounded font-label-sm text-label-sm transition-all text-on-surface-variant hover:text-on-surface" id="tab-btn-timeout" type="button">{" 3. Hết Hạn Phiên "}</button>
                  </div>
                  <div className="flex flex-col gap-3 p-space-md rounded-lg bg-surface-container-high" id="case-panel-price">
                    <div className="flex items-start gap-2.5">
                      <span className="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">{"price_change"}</span>
                      <div className="flex flex-col gap-1">
                        <span className="font-label-md text-label-md text-primary font-semibold">{"Tình huống 1: Thay Đổi Giá (Price Changed)"}</span>
                        <p className="font-body-sm text-body-sm text-on-surface leading-relaxed">{" Nhà cung cấp vừa điều chỉnh giá niêm yết của SKU STR-001 hoặc tỷ giá bảo chứng thay đổi trong khi duyệt đơn. "}</p>
                      </div>
                    </div>
                    <div className="p-3 rounded bg-surface-container text-body-sm font-body-sm text-on-surface-variant flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <span>{"Đơn vị chịu ảnh hưởng:"}</span>
                        {" "}
                        <span className="text-on-surface font-semibold">{"ORD-002 (STR-001)"}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>{"Biến động giá:"}</span>
                        {" "}
                        <span className="text-error font-mono font-semibold">{"300.000 ₫ → 350.000 ₫ (+50.000 ₫)"}</span>
                      </div>
                      <p className="text-outline text-label-sm font-label-sm mt-1">{"Yêu cầu người mua xác nhận lại minh bạch trước khi cho phép điều hướng đến cổng thanh toán."}</p>
                    </div>
                    <button className="w-full py-2 rounded-lg bg-surface-bright hover:bg-surface-container-highest text-on-surface font-label-md text-label-md transition-colors flex items-center justify-center gap-1.5" type="button">
                      <span className="material-symbols-outlined text-[16px]">{"check_circle"}</span>
                      {" "}
                      <span>{"Chấp Nhận Giá Mới & Cập Nhật Giỏ"}</span>
                    </button>
                  </div>
                  <div className="hidden flex-col gap-3 p-space-md rounded-lg bg-surface-container-high" id="case-panel-stock">
                    <div className="flex items-start gap-2.5">
                      <span className="material-symbols-outlined text-error text-[20px] shrink-0 mt-0.5">{"fmd_bad"}</span>
                      <div className="flex flex-col gap-1">
                        <span className="font-label-md text-label-md text-error font-semibold">{"Tình huống 2: Tranh Chấp Tồn Kho (Atomic Lock Collision)"}</span>
                        <p className="font-body-sm text-body-sm text-on-surface leading-relaxed">
                          {" Hiện vật "}
                          <strong className="text-primary font-mono">{"CER-001"}</strong>
                          {" vừa được giữ bởi giao dịch chớp nhoáng khác trong nano-giây trước đó. "}
                        </p>
                      </div>
                    </div>
                    <div className="p-3 rounded bg-surface-container text-body-sm font-body-sm text-error flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 font-semibold text-error">
                        <span className="material-symbols-outlined text-[16px]">{"cancel"}</span>
                        {" "}
                        <span>{"Giao dịch hoàn trả trạng thái ban đầu"}</span>
                      </div>
                      <p className="text-on-surface-variant font-body-sm text-body-sm">
                        {"Toàn bộ nhóm thanh toán PG-001 được dừng tức thì. Nexus cam kết "}
                        <strong className="text-on-surface">{"không trừ bất kỳ khoản tiền nào"}</strong>
                        {" từ tài khoản của bạn."}
                      </p>
                    </div>
                    <button className="w-full py-2 rounded-lg bg-surface-bright hover:bg-surface-container-highest text-on-surface font-label-md text-label-md transition-colors flex items-center justify-center gap-1.5" type="button">
                      <span className="material-symbols-outlined text-[16px]">{"refresh"}</span>
                      {" "}
                      <span>{"Tải Lại & Tìm Kiếm Hiện Vật Tương Tự"}</span>
                    </button>
                  </div>
                  <div className="hidden flex-col gap-3 p-space-md rounded-lg bg-surface-container-high" id="case-panel-timeout">
                    <div className="flex items-start gap-2.5">
                      <span className="material-symbols-outlined text-secondary text-[20px] shrink-0 mt-0.5">{"alarm_off"}</span>
                      <div className="flex flex-col gap-1">
                        <span className="font-label-md text-label-md text-secondary font-semibold">{"Tình huống 3: Hết Hạn Phiên Checkout (15 Phút)"}</span>
                        <p className="font-body-sm text-body-sm text-on-surface leading-relaxed">{" Đồng hồ đếm ngược phiên làm việc đã chạm mốc 00:00. Vị thế khóa giỏ hàng đã giải phóng tự động cho thị trường chung. "}</p>
                      </div>
                    </div>
                    <div className="p-3 rounded bg-surface-container text-body-sm font-body-sm text-on-surface-variant flex flex-col gap-1">
                      <span className="text-on-surface font-semibold">{"Trạng thái phiên: HẾT HIỆU LỰC (EXPIRED)"}</span>
                      <p>{"Vui lòng quay về trang giỏ hàng để khởi tạo phiên checkout mới với chữ ký số cập nhật."}</p>
                    </div>
                    <a className="w-full py-2 rounded-lg bg-secondary text-on-secondary font-label-md text-label-md text-center transition-opacity hover:opacity-95 block" data-path="gio-hang-va-dat-hang" href="#">{" Trở Về Giỏ Hàng & Xác Lập Lại Phiên "}</a>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-space-xl pt-space-lg flex flex-col sm:flex-row items-center justify-between gap-space-sm text-outline font-label-sm text-label-sm">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px] text-primary">{"policy"}</span>
                {" "}
                <span>{"Thuế chưa tính trong demo • CHỨNG TỪ DEMO — KHÔNG PHẢI HÓA ĐƠN ĐIỆN TỬ HỢP PHÁP • SRS v2.0"}</span>
              </div>
              <div className="flex items-center gap-3">
                <span>{"Mã tham chiếu: SEC-PAY-VN-2025"}</span>
                {" "}
                <span>{"•"}</span>
                {" "}
                <span className="text-tertiary">{"PG-001 ATOMIC SECURE"}</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>);
}
