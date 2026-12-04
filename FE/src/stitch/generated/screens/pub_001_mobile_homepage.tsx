/* GENERATED from designs/stitch/source/pub_001_mobile_homepage/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 0b37b500b6f96e01 */
/* eslint-disable */
export const meta = {"id":"pub_001_mobile_homepage","label":"Những tuyệt tác, chờ một chủ nhân.","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-body-md text-on-surface antialiased" data-screen="pub_001_mobile_homepage">
      <header className="fixed top-0 w-full z-50 bg-surface/85 backdrop-blur-xl pt-safe shadow-[0_1px_8px_rgba(0,0,0,0.3)]">
        <div className="h-16 px-gutter-mobile flex items-center justify-between gap-space-sm">
          <div className="flex items-center gap-space-sm shrink-0 min-w-0">
            <img alt="NEXUS Midnight Auction Logo" className="h-8 w-auto object-contain" src="/assets/stitch/nexus-logo.png" loading="lazy"/>
            <span className="font-headline-sm text-headline-sm font-semibold tracking-wider text-primary select-none">{"NEXUS"}</span>
            <span className="hidden">{"Trang Chủ"}</span>
          </div>
          <div className="flex items-center gap-space-xs shrink-0">
            <button aria-label="Tìm kiếm lô đấu giá" className="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-primary transition-colors" type="button">
              <span className="material-symbols-outlined text-[22px]">{"search"}</span>
            </button>
            <button aria-label="Giỏ đấu giá và trả giá" className="w-11 h-11 relative flex items-center justify-center rounded-full text-on-surface-variant hover:text-primary transition-colors" type="button">
              <span className="material-symbols-outlined text-[22px]">{"gavel"}</span>
              <span className="absolute top-2 right-2 min-w-[16px] h-4 px-1 rounded-full bg-primary text-on-primary font-label-sm text-label-sm font-bold flex items-center justify-center leading-none">{"2"}</span>
            </button>
            <button aria-label="Hồ sơ người dùng" className="w-11 h-11 flex items-center justify-center rounded-full hover:ring-1 hover:ring-primary/40 transition-all" type="button">
              <img alt="Profile" className="w-8 h-8 rounded-full object-cover" src="/assets/stitch/remote/f9cbad159d7b699d.webp" loading="lazy"/>
            </button>
          </div>
        </div>
      </header>
      <main className="flex flex-col relative w-full pt-16 pb-24 bg-surface min-h-screen">
        <div className="flex flex-col w-full">
          <section className="relative w-full overflow-hidden px-gutter-mobile pt-space-lg pb-space-xl">
            <div className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-screen pointer-events-none" data-alt="Dark atmospheric midnight auction hall gallery interior, soft golden candlelight and faint violet ambient spotlights illuminating antique camera vitrines and ceramic art, dark moody cinematic salon" style={{"backgroundImage":"url('/assets/stitch/remote/4448c3d182a46da9.webp')"}}></div>
            <div className="absolute inset-0 bg-gradient-to-b from-surface/40 via-surface/80 to-surface pointer-events-none"></div>
            <div className="relative flex flex-col z-10 gap-space-sm">
              <div className="flex items-center gap-space-xs self-start px-2.5 py-1 rounded-full bg-secondary-container/60 backdrop-blur-md">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"></span>
                {" "}
                <span className="font-label-sm text-label-sm text-on-secondary-container tracking-wider uppercase">{" VNPAY Sandbox • GHN/GHTK Simulator • Bảo vệ 7 ngày "}</span>
              </div>
              <h1 className="font-headline-xl-mobile text-headline-xl-mobile text-on-surface tracking-tight mt-1">
                {"Những tuyệt tác, "}
                <span className="italic text-primary font-normal">{"chờ một chủ nhân."}</span>
              </h1>
              <p className="font-body-sm text-body-sm text-on-surface-variant max-w-[340px]">{"Khám phá hiện vật độc bản, mua ngay hoặc tham gia phiên đấu giá cùng NEXUS."}</p>
            </div>
          </section>
          <section className="px-gutter-mobile mb-space-xl">
            <div className="relative w-full rounded-xl bg-surface-container-low shadow-xl overflow-hidden flex flex-col">
              <div className="relative w-full aspect-[4/3] bg-surface-container-lowest overflow-hidden">
                <img className="w-full h-full object-cover" data-alt="Exquisite collector Leica M6 Black Chrome 35mm rangefinder camera with 50mm Summicron lens resting on dark slate surface, dramatic low-key studio lighting with warm antique gold highlights" src="/assets/stitch/remote/21514c0e654406f0.webp" alt="Exquisite collector Leica M6 Black Chrome 35mm rangefinder camera with 50mm Summicron lens resting on dark slate surface, dramatic low-key studio lighting with warm antique gold highlights" loading="lazy"/>
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container-low via-transparent to-black/60 pointer-events-none"></div>
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-error-container/90 backdrop-blur-md shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-error animate-ping"></span>
                    {" "}
                    <span className="font-label-sm text-label-sm font-semibold tracking-wider text-on-error-container uppercase">{" ĐANG ĐẤU GIÁ "}</span>
                  </div>
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-highest/90 backdrop-blur-md">
                    <span className="material-symbols-outlined text-[14px] text-primary">{"schedule"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm tracking-widest text-primary font-medium" id="spotlight-timer">{"02:45:17"}</span>
                  </div>
                </div>
                <div className="absolute bottom-2.5 left-3 pointer-events-none">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest bg-surface-container-lowest/80 px-2 py-0.5 rounded">{"LÔ ĐẤU GIÁ • VẬT PHẨM ĐẦU BẢNG"}</span>
                </div>
              </div>
              <div className="p-space-lg flex flex-col gap-space-md">
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-on-surface tracking-wide">{" Leica M6 Classic Black Chrome "}</h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5 line-clamp-1">{" Kèm ống kính Summicron-M 50mm f/2 • Độ nguyên bản 98.5% "}</p>
                </div>
                <div className="p-3 rounded-lg bg-surface-container flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Giá hiện tại"}</span>
                    {" "}
                    <span className="font-headline-sm text-headline-sm text-primary font-semibold tabular-nums">
                      {" 18.000.000 "}
                      <span className="font-body-sm text-body-sm text-primary/80">{"₫"}</span>
                    </span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Bước tối thiểu"}</span>
                    {" "}
                    <span className="font-body-md text-body-md text-on-surface tabular-nums font-medium">
                      {" 18.100.000 "}
                      <span className="text-body-sm text-on-surface-variant">{"₫"}</span>
                    </span>
                  </div>
                </div>
                <div className="px-2.5 py-1.5 rounded bg-surface-container-highest/90 text-on-surface-variant font-label-sm text-[10px] flex items-center gap-1.5 leading-relaxed">
                  <span className="material-symbols-outlined text-[14px] text-primary shrink-0">{"info"}</span>
                  <span className="">{"Ra giá hợp lệ trong 2 phút cuối: gia hạn 5 phút. Tối đa 12 lần; phiên không quá 168 giờ."}</span>
                </div>
                <button className="w-full min-h-[44px] py-3 px-4 rounded-lg bg-primary hover:bg-surface-tint active:scale-[0.99] transition-all flex items-center justify-center gap-space-xs shadow-md" type="button">
                  <span className="material-symbols-outlined text-[20px] text-on-primary">{"gavel"}</span>
                  {" "}
                  <span className="font-label-lg text-label-lg text-on-primary uppercase tracking-wider">{" Vào phòng đấu giá "}</span>
                </button>
              </div>
            </div>
          </section>
          <section className="flex flex-col mb-space-xl">
            <div className="px-gutter-mobile flex items-center justify-between mb-space-md">
              <div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">{" Giám Tuyển Trực Tiếp "}</h3>
                <p className="font-label-md text-label-md text-on-surface-variant">{"Chọn sản phẩm yêu thích và xem rõ giá, vận chuyển trước khi đặt hàng. Quyền khiếu nại được bảo vệ trong 7 ngày theo điều kiện áp dụng."}</p>
              </div>
              <button className="flex items-center gap-0.5 text-primary hover:underline font-label-md text-label-md" type="button">
                <span className="">{"Tất cả"}</span>
                {" "}
                <span className="material-symbols-outlined text-[16px]">{"chevron_right"}</span>
              </button>
            </div>
            <div className="flex gap-space-md overflow-x-auto px-gutter-mobile pb-2 no-scrollbar scroll-smooth">
              <article className="w-[280px] shrink-0 rounded-xl bg-surface-container-low p-3 flex flex-col gap-2.5 shadow-md">
                <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-surface-container-lowest">
                  <img alt="Chén gốm Chawan CER-001" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" src="/assets/stitch/remote/0d014c7d5aa62e15.webp" loading="lazy"/>
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-surface-container-highest/90 text-on-surface-variant font-label-sm text-label-sm">{" CER-001 "}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px] text-tertiary">{"verified"}</span>
                      {"Atelier Mộc"}
                    </span>
                    <span className="font-label-sm text-label-sm text-tertiary bg-tertiary-container/30 px-1.5 py-0.2 rounded font-medium">{"★ 82.00"}</span>
                  </div>
                  <h4 className="font-headline-sm text-[16px] leading-[22px] text-on-surface line-clamp-1 font-semibold">{"Chén gốm Chawan men ngọc"}</h4>
                  <p className="font-body-sm text-[10px] text-on-surface-variant mt-0.5 line-clamp-1">{"Chọn sản phẩm yêu thích và xem rõ giá, vận chuyển trước khi đặt hàng. Quyền khiếu nại được bảo vệ trong 7 ngày theo điều kiện áp dụng."}</p>
                </div>
                <div className="flex flex-col gap-1.5 pt-1">
                  <div className="flex items-baseline gap-2">
                    <span className="font-label-lg text-label-lg text-primary font-bold">{"1.200.000 ₫"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-on-surface-variant line-through">{"1.300.000 ₫"}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="px-1.5 py-0.5 rounded bg-primary-container/20 text-primary font-label-sm text-[10px]">{"Mã MOC100 (-100k)"}</span>
                    <span className="px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant font-label-sm text-[10px] flex items-center gap-0.5">
                      <span className="material-symbols-outlined text-[10px]">{"local_shipping"}</span>
                      {" Trợ giá 30k (Đơn từ 1.000.000 ₫)"}
                    </span>
                  </div>
                  <button className="w-full min-h-[44px] mt-1 py-2 px-3 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md flex items-center justify-center gap-1 transition-colors" type="button">
                    <span className="material-symbols-outlined text-[16px]">{"shopping_bag"}</span>
                    {" "}
                    <span className="">{"Mua Ngay"}</span>
                  </button>
                </div>
              </article>
              <article className="w-[280px] shrink-0 rounded-xl bg-surface-container-low p-3 flex flex-col gap-2.5 shadow-md">
                <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-surface-container-lowest">
                  <img alt="Dây da máy ảnh STR-001" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" src="/assets/stitch/remote/443dbbb3cda56eb2.webp" loading="lazy"/>
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-surface-container-highest/90 text-on-surface-variant font-label-sm text-label-sm">{" STR-001 "}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px] text-tertiary">{"verified"}</span>
                      {" Analog House "}
                    </span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-tertiary bg-tertiary-container/30 px-1.5 py-0.2 rounded font-medium">{" ★ 76.00 "}</span>
                  </div>
                  <h4 className="font-headline-sm text-[16px] leading-[22px] text-on-surface line-clamp-1 font-semibold">{" Dây Da Full-Grain Khóa Đồng "}</h4>
                </div>
                <div className="flex flex-col gap-1.5 pt-1">
                  <div className="flex items-baseline gap-2">
                    <span className="font-label-lg text-label-lg text-primary font-bold">{"300.000 ₫"}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant font-label-sm text-[10px] flex items-center gap-0.5">
                      <span className="material-symbols-outlined text-[10px]">{"check_circle"}</span>
                      {" Sẵn sàng giao ngay "}
                    </span>
                  </div>
                  <button className="w-full min-h-[44px] mt-1 py-2 px-3 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md flex items-center justify-center gap-1 transition-colors" type="button">
                    <span className="material-symbols-outlined text-[16px]">{"shopping_bag"}</span>
                    {" "}
                    <span className="">{"Mua Ngay"}</span>
                  </button>
                </div>
              </article>
            </div>
          </section>
          <section className="px-gutter-mobile mb-space-xl flex flex-col gap-space-md">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">{"verified_user"}</span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Quy Chế Minh Bạch Sàn NEXUS (SRS v2.0)"}</h3>
            </div>
            <div className="flex flex-col gap-space-xs" id="trust-accordion">
              <div className="rounded-xl bg-surface-container-low overflow-hidden transition-all duration-200">
                <button className="w-full min-h-[44px] py-3.5 px-4 flex items-center justify-between text-left focus:outline-none" type="button">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-container/20 flex items-center justify-center text-primary shrink-0">
                      <span className="material-symbols-outlined text-[18px]">{"security"}</span>
                    </div>
                    <span className="font-label-lg text-label-lg text-on-surface">{"Thời hạn mở khiếu nại bảo vệ 7 ngày từ khi nhận hàng (xác nhận sớm không rút ngắn hạn)"}</span>
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant transition-transform duration-200" id="icon-acc-1">{"expand_more"}</span>
                </button>
                <div className="hidden px-4 pb-4 pt-1 text-on-surface-variant font-body-sm text-body-sm pl-[60px]" id="acc-1">{"Thời hạn mở khiếu nại bảo vệ 7 ngày từ khi nhận hàng. Xác nhận nhận hàng sớm không làm rút ngắn thời hạn khiếu nại 7 ngày nếu sản phẩm có sai lệch hiện trạng đối chiếu bài đăng đã duyệt."}</div>
              </div>
              <div className="rounded-xl bg-surface-container-low overflow-hidden transition-all duration-200">
                <button className="w-full min-h-[44px] py-3.5 px-4 flex items-center justify-between text-left focus:outline-none" type="button">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-error-container/20 flex items-center justify-center text-error shrink-0">
                      <span className="material-symbols-outlined text-[18px]">{"gavel"}</span>
                    </div>
                    <span className="font-label-lg text-label-lg text-on-surface">{"Không thanh toán đơn thắng: Trừ -10 điểm uy tín duy nhất 1 lần sau 24h và đối soát giao dịch xác minh"}</span>
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant transition-transform duration-200" id="icon-acc-2">{"expand_more"}</span>
                </button>
                <div className="hidden px-4 pb-4 pt-1 text-on-surface-variant font-body-sm text-body-sm pl-[60px]" id="acc-2">{"MVP không thu tiền cọc trước khi tham gia đấu giá. Người thắng phiên không hoàn tất thanh toán trong 24 giờ sẽ bị trừ 10 điểm uy tín duy nhất một lần và kích hoạt đối soát giao dịch xác minh."}</div>
              </div>
              <div className="rounded-xl bg-surface-container-low overflow-hidden transition-all duration-200">
                <button className="w-full min-h-[44px] py-3.5 px-4 flex items-center justify-between text-left focus:outline-none" type="button">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-secondary-container/30 flex items-center justify-center text-secondary shrink-0">
                      <span className="material-symbols-outlined text-[18px]">{"local_shipping"}</span>
                    </div>
                    <span className="font-label-lg text-label-lg text-on-surface">{"Vận chuyển mô phỏng (GHN / GHTK Simulator)"}</span>
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant transition-transform duration-200" id="icon-acc-3">{"expand_more"}</span>
                </button>
                <div className="hidden px-4 pb-4 pt-1 text-on-surface-variant font-body-sm text-body-sm pl-[60px]" id="acc-3">{"Tích hợp môi trường mô phỏng đơn vận GHN và GHTK với mã vận đơn giả lập để theo dõi hành trình giao nhận hiện vật trong suốt chu kỳ thử nghiệm SRS v2.0."}</div>
              </div>
            </div>
          </section>
          <footer className="px-gutter-mobile mb-6 text-center">
            <div className="py-3 px-4 rounded-lg bg-surface-container-lowest/60 text-center">
              <p className="font-label-sm text-label-sm text-outline tracking-wider uppercase">{"CHỨNG TỪ DEMO — KHÔNG PHẢI HÓA ĐƠN ĐIỆN TỬ HỢP PHÁP"}</p>
              <p className="font-body-sm text-[11px] text-outline-variant mt-1 leading-relaxed">{"Thuế chưa tính trong bản demo • NEXUS Midnight Auction Platform"}</p>
            </div>
          </footer>
        </div>
      </main>
      <nav className="fixed bottom-0 w-full z-50 pb-safe bg-surface/90 backdrop-blur-xl shadow-[0_-1px_12px_rgba(0,0,0,0.4)]" data-active-classes="text-primary font-semibold">
        <div className="h-16 px-space-xs flex items-center justify-around">
          <a className="flex flex-col items-center justify-center w-16 h-12 gap-0.5 text-on-surface-variant transition-colors" data-path="trang-chu" href="#">
            <span className="material-symbols-outlined text-[22px]">{"home"}</span>
            <span className="font-label-sm text-label-sm tracking-wide">{"Trang chủ"}</span>
          </a>
          <a className="flex flex-col items-center justify-center w-16 h-12 gap-0.5 text-on-surface-variant transition-colors" data-path="danh-muc" href="#">
            <span className="material-symbols-outlined text-[22px]">{"dashboard"}</span>
            <span className="font-label-sm text-label-sm tracking-wide">{"Danh mục"}</span>
          </a>
          <a className="flex flex-col items-center justify-center w-16 h-12 gap-0.5 text-on-surface-variant transition-colors relative" data-path="dau-gia" href="#">
            <div className="relative flex items-center justify-center">
              <span className="material-symbols-outlined text-[22px]">{"front_hand"}</span>
              <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-tertiary shadow-[0_0_8px_#83e7bd] animate-pulse"></span>
            </div>
            <span className="font-label-sm text-label-sm tracking-wide">{"Đấu giá"}</span>
          </a>
          <a className="flex flex-col items-center justify-center w-16 h-12 gap-0.5 text-on-surface-variant transition-colors" data-path="thong-bao" href="#">
            <span className="material-symbols-outlined text-[22px]">{"notifications"}</span>
            <span className="font-label-sm text-label-sm tracking-wide">{"Thông báo"}</span>
          </a>
          <a className="flex flex-col items-center justify-center w-16 h-12 gap-0.5 text-on-surface-variant transition-colors" data-path="tai-khoan" href="#">
            <span className="material-symbols-outlined text-[22px]">{"person"}</span>
            <span className="font-label-sm text-label-sm tracking-wide">{"Tài khoản"}</span>
          </a>
        </div>
      </nav>
    </div>);
}
