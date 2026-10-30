/* GENERATED from designs/stitch/source/pub_001_immersive_homepage/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 164bfad4a5648408 */
/* eslint-disable */
export const meta = {"id":"pub_001_immersive_homepage","label":"Những tuyệt tác, chờ một chủ nhân.","title":"NEXUS — Midnight Auction"} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface-container-lowest text-on-surface antialiased min-h-screen relative selection:bg-primary-container selection:text-on-primary-container" data-screen="pub_001_immersive_homepage">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-[480px] bg-[radial-gradient(circle_at_50%_0%,rgba(170,152,232,0.08)_0%,rgba(9,9,15,0)_70%)] z-0"></div>
      <header className="fixed top-0 inset-x-0 z-50 bg-surface/90 backdrop-blur-md border-b border-surface-variant">
        <div className="max-w-[1240px] mx-auto px-gutter h-20 flex items-center justify-between gap-gutter">
          <div className="flex items-center gap-space-md shrink-0">
            <img alt="NEXUS Midnight Auction Logo" className="h-8 w-auto object-contain" src="/assets/stitch/nexus-logo.png" loading="lazy"/>
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm tracking-wider text-primary font-medium leading-none">{"NEXUS"}</span>
              <span className="font-label-sm text-label-sm tracking-[0.2em] text-on-surface-variant uppercase mt-1">{"Midnight Auction"}</span>
            </div>
          </div>
          <nav className="hidden xl:flex items-center gap-margin-mobile" data-active-classes="text-primary font-bold">
            <a aria-current="page" className="transition-colors py-space-sm text-primary font-bold" data-path="kham-pha" href="#">{"Khám phá"}</a>
            <a className="font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors py-space-sm" data-path="phien-dau-gia" href="#">{"Phiên đấu giá"}</a>
            <a className="font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors py-space-sm" data-path="bo-suu-tap" href="#">{"Bộ sưu tập"}</a>
            <a className="font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors py-space-sm" data-path="quy-che-minh-bach" href="#">{"Quy chế & Minh bạch"}</a>
          </nav>
          <div className="flex items-center gap-space-md shrink-0">
            <div className="relative hidden lg:block">
              <span className="material-symbols-outlined absolute left-space-md top-1/2 -translate-y-1/2 text-outline text-[18px]">{"search"}</span>
              <input className="w-56 pl-9 pr-space-md py-1.5 bg-surface-container-low border border-surface-variant rounded text-on-surface placeholder:text-outline font-body-sm text-body-sm focus:outline-none focus:border-primary-container transition-colors" placeholder="Tìm kiếm hiện vật, tác phẩm..." type="text"/>
            </div>
            <div className="flex items-center gap-space-xs">
              <button className="relative p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded transition-colors" title="Thông báo" type="button">
                <span className="material-symbols-outlined text-[20px]">{"notifications"}</span>
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary"></span>
              </button>
              <button className="relative p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded transition-colors" title="Giỏ theo dõi & Lô trúng" type="button">
                <span className="material-symbols-outlined text-[20px]">{"shopping_bag"}</span>
                <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm flex items-center justify-center leading-none">{"2"}</span>
              </button>
            </div>
            <div className="h-6 w-px bg-surface-variant mx-space-xs hidden sm:block"></div>
            <div className="flex items-center gap-space-md bg-surface-container-low border border-surface-variant rounded-full py-1 pl-1 pr-3">
              <img alt="Profile" className="w-8 h-8 rounded-full object-cover shrink-0" src="/assets/stitch/remote/f9cbad159d7b699d.webp" loading="lazy"/>
              <div className="hidden md:flex flex-col text-left leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="font-label-md text-label-md text-on-surface font-medium truncate max-w-[120px]">{"An"}</span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">{"(Uy tín: 60.00)"}</span>
                </div>
                <div className="flex items-center mt-0.5">
                  <span className="px-1.5 py-0.2 bg-secondary-container/60 text-secondary font-label-sm text-label-sm rounded-[2px]">{"Người mua"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
      <main className="relative z-10 w-full pt-20 bg-transparent min-h-[calc(100vh-160px)]">
        <div className="flex flex-col w-full">
          <section className="w-full bg-surface-container-low border-b border-surface-variant relative z-20">
            <div className="max-w-[1240px] mx-auto px-gutter py-2.5 flex flex-wrap items-center justify-between gap-y-2 gap-x-4">
              <div className="flex items-center gap-space-sm">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-tertiary/10 text-tertiary font-label-sm text-label-sm uppercase tracking-wider font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span>
                  {" Trực tiếp "}
                </span>
                {" "}
                <span className="font-body-sm text-body-sm text-on-surface-variant hidden sm:inline">{"Tâm điểm:"}</span>
                {" "}
                <span className="font-label-md text-label-md text-on-surface font-medium truncate max-w-[280px] sm:max-w-none">{"Leica M6 Black Chrome"}</span>
              </div>
              <div className="flex items-center gap-space-lg text-body-sm font-body-sm">
                <div className="flex items-center gap-1.5 text-primary">
                  <span className="material-symbols-outlined text-[16px]">{"timer"}</span>
                  {" "}
                  <span className="font-label-md text-label-md tracking-wider font-semibold" id="ticker-countdown">{"02:45:17"}</span>
                </div>
                <div className="hidden md:flex items-center gap-1 text-on-surface-variant">
                  <span className="">{"Hiện tại:"}</span>
                  {" "}
                  <span className="font-label-md text-label-md text-primary font-semibold">{"18.000.000 ₫"}</span>
                </div>
                <div className="flex items-center gap-1 text-on-surface-variant">
                  <span className="material-symbols-outlined text-[16px] text-secondary">{"gavel"}</span>
                  {" "}
                  <span className="font-label-sm text-label-sm uppercase text-secondary">{"38 lượt ra giá"}</span>
                </div>
              </div>
            </div>
          </section>
          <section className="relative w-full overflow-hidden pt-12 pb-16 lg:pt-16 lg:pb-24">
            <div className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-secondary-container/40 via-surface-container-lowest/80 to-surface-container-lowest"></div>
            <div className="max-w-[1240px] mx-auto px-gutter relative z-10 flex flex-col gap-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 flex flex-col gap-6">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-px bg-primary"></span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-primary tracking-[0.25em] uppercase font-semibold">{"Phiên Giám Tuyển Độc Bản • 2025"}</span>
                  </div>
                  <h1 className="font-headline-xl text-headline-xl lg:text-[44px] lg:leading-[54px] text-on-surface font-normal">{"Những tuyệt tác, chờ một chủ nhân."}</h1>
                  <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl leading-relaxed">{"Khám phá hiện vật độc bản, mua ngay hoặc tham gia phiên đấu giá cùng NEXUS."}</p>
                  <div className="flex flex-wrap items-center gap-space-md pt-2">
                    <a className="inline-flex items-center justify-center gap-2 px-6 h-12 rounded bg-primary text-on-primary font-label-lg text-label-lg uppercase tracking-wider font-semibold shadow-lg shadow-primary/10 hover:bg-primary-container transition-colors" href="#spotlight-lot">
                      <span className="material-symbols-outlined text-[18px]">{"explore"}</span>
                      {" Khám phá phiên đấu hôm nay "}
                    </a>
                    {" "}
                    <a className="inline-flex items-center justify-center gap-2 px-6 h-12 rounded bg-surface-container-low border border-outline-variant text-on-surface font-label-lg text-label-lg uppercase tracking-wider hover:border-primary/50 transition-colors" href="#transparency-framework">
                      <span className="material-symbols-outlined text-[18px]">{"verified"}</span>
                      {" Đọc quy chế minh bạch v2.0 "}
                    </a>
                  </div>
                  <div className="grid grid-cols-3 gap-4 pt-6 border-t border-surface-variant/40 max-w-xl">
                    <div className="">
                      <p className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Duyệt bài online"}</p>
                      <p className="font-headline-sm text-headline-sm text-on-surface mt-0.5">{"100%"}</p>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">{"Thông tin & ảnh người bán"}</span>
                    </div>
                    <div className="">
                      <p className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Hạ tầng mô phỏng"}</p>
                      <p className="font-headline-sm text-headline-sm text-primary mt-0.5">{"Sandbox"}</p>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">{"VNPAY Sandbox & GHN/GHTK Simulator"}</span>
                    </div>
                    <div className="">
                      <p className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Thời hạn khiếu nại"}</p>
                      <p className="font-headline-sm text-headline-sm text-tertiary mt-0.5">{"07 Ngày"}</p>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">{"Kể từ khi nhận hàng"}</span>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-5 relative">
                  <div className="relative rounded-xl overflow-hidden shadow-2xl bg-surface-container border border-surface-variant/60 group">
                    <div className="aspect-[4/3] w-full relative">
                      <img alt="Không gian phòng đấu giá riêng tư nửa đêm" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" src="/assets/stitch/remote/36186cab8564b424.webp" loading="lazy"/>
                      <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/20 to-transparent"></div>
                      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                        <div>
                          <span className="font-label-sm text-label-sm text-secondary uppercase tracking-widest block">{"Không Gian Thực Địa"}</span>
                          {" "}
                          <span className="font-body-sm text-body-sm text-on-surface">{"Phòng Triển Lãm & Giám Định Đêm"}</span>
                        </div>
                        <div className="px-2.5 py-1 rounded bg-surface-dim/80 backdrop-blur border border-surface-variant/40 flex items-center gap-1.5 text-outline">
                          <span className="material-symbols-outlined text-[14px]">{"photo_camera"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm">{"HaNoi Salon"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
          <section className="w-full py-10 bg-surface-container-low border-y border-surface-variant/40 relative" id="spotlight-lot">
            <div className="max-w-[1240px] mx-auto px-gutter">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <span className="font-label-sm text-label-sm text-primary uppercase tracking-[0.2em] font-semibold">{"Hiện Vật Đấu Giá Tiêu Điểm"}</span>
                  <h2 className="font-headline-lg text-headline-lg text-on-surface mt-1">{"Phiên Trực Tiếp: Leica M6 Black Chrome"}</h2>
                </div>
                <div className="hidden sm:flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-secondary-container/40 text-secondary font-label-md text-label-md flex items-center gap-1.5 border border-secondary/20">
                    <span className="w-2 h-2 rounded-full bg-secondary animate-ping"></span>
                    {" CAM-001"}
                  </span>
                </div>
              </div>
              <div className="bg-surface rounded-xl border border-surface-variant/80 overflow-hidden shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-0">
                <div className="lg:col-span-6 relative bg-surface-container-lowest flex items-center justify-center min-h-[360px] lg:min-h-[460px] p-6">
                  <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-2">
                    <span className="px-3 py-1 rounded bg-primary/20 text-primary border border-primary/40 font-label-sm text-label-sm tracking-wider uppercase font-semibold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                      {" Đang Đấu Giá Trực Tiếp "}
                    </span>
                    {" "}
                    <span className="px-2.5 py-1 rounded bg-surface-dim/80 text-on-surface-variant border border-surface-variant/40 font-label-sm text-label-sm">{" Độ mới: 96% Mint "}</span>
                  </div>
                  <img alt="Leica M6 Black Chrome trên phiến đá đen" className="w-full max-h-[380px] object-contain rounded transition-transform duration-500 hover:scale-102" src="/assets/stitch/remote/b0c9aa1d734ca226.webp" loading="lazy"/>
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-body-sm text-on-surface-variant bg-surface-container/80 backdrop-blur px-3 py-2 rounded">
                    <span className="truncate">{"Đi kèm: Hộp zin, Chứng thư Leica Wetzlar, Summicron 50mm f/2"}</span>
                    {" "}
                    <button className="text-primary hover:underline flex items-center gap-0.5 text-label-sm font-label-sm shrink-0" type="button">
                      {" Phóng to "}
                      <span className="material-symbols-outlined text-[14px]">{"zoom_in"}</span>
                    </button>
                  </div>
                </div>
                <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between bg-surface-container-low/50">
                  <div className="flex flex-col gap-5">
                    <div className="flex items-start justify-between gap-4 border-b border-surface-variant/40 pb-4">
                      <div>
                        <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"LÔ ĐẤU GIÁ • SKU: CAM-001"}</span>
                        <h3 className="font-headline-md text-headline-md text-on-surface mt-1">{"Leica M6 Classic Black Chrome (0.72x)"}</h3>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="font-body-sm text-body-sm text-on-surface-variant">{"Nhà bán giám định:"}</span>
                          {" "}
                          <span className="font-label-md text-label-md text-primary font-medium">{"Analog House"}</span>
                          {" "}
                          <span className="px-2 py-0.2 rounded-full bg-tertiary-container/30 text-tertiary font-label-sm text-label-sm">{" Uy tín: 76.00 "}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-label-sm text-label-sm text-outline uppercase block">{"Thời gian còn lại"}</span>
                        {" "}
                        <span className="font-headline-sm text-headline-sm text-secondary font-mono tracking-wider font-semibold" id="lot-timer">{"LÔ ĐẤU GIÁ • SKU: CAM-001"}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-1">
                      <div className="bg-surface-container p-3 rounded">
                        <span className="font-label-sm text-label-sm text-outline block">{"Giá mở điểm"}</span>
                        {" "}
                        <span className="font-label-lg text-label-lg text-on-surface-variant mt-1 block">{"15.000.000 ₫"}</span>
                      </div>
                      <div className="bg-surface-container p-3 rounded">
                        <span className="font-label-sm text-label-sm text-outline block">{"Bước giá tối thiểu"}</span>
                        {" "}
                        <span className="font-label-lg text-label-lg text-on-surface-variant mt-1 block">{"+100.000 ₫"}</span>
                      </div>
                      <div className="bg-surface-container p-3 rounded col-span-2">
                        <span className="font-label-sm text-label-sm text-outline block">{"Cước vận chuyển khóa"}</span>
                        <div className="flex items-center justify-between mt-1">
                          <span className="font-label-md text-label-md text-on-surface">{"50.000 ₫ (GHN)"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-tertiary bg-tertiary/10 px-1.5 rounded">{"Sàn hỗ trợ: -30.000 ₫"}</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-surface-container border border-primary/30 flex items-center justify-between">
                      <div>
                        <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider font-semibold">{"Giá dẫn đầu hiện tại"}</span>
                        <p className="font-headline-lg text-headline-lg text-primary font-bold tracking-tight mt-0.5">{"18.000.000 ₫"}</p>
                        <span className="font-body-sm text-body-sm text-outline">{"Người giữ giá: Thành viên #8824 • 4 phút trước"}</span>
                      </div>
                      <div className="text-right">
                        <span className="px-2.5 py-1 rounded bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm block">{" 38 Bids Recorded "}</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-3">
                      <div className="flex items-stretch gap-2">
                        <div className="relative flex-1">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-outline font-label-md text-label-md">{"₫"}</span>
                          {" "}
                          <input className="w-full bg-surface-container-high border border-surface-variant focus:border-primary rounded py-2.5 pl-8 pr-12 font-label-lg text-label-lg text-on-surface focus:outline-none" id="bid-input" type="text" defaultValue="18.100.000"/>
                          {" "}
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-outline text-label-sm uppercase">{"VND"}</span>
                        </div>
                        <button className="px-3 bg-surface-container hover:bg-surface-container-high text-on-surface rounded font-label-md text-label-md border border-surface-variant" type="button">{" +100k "}</button>
                        {" "}
                        <button className="px-3 bg-surface-container hover:bg-surface-container-high text-on-surface rounded font-label-md text-label-md border border-surface-variant" type="button">{" +500k "}</button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <button className="w-full h-12 rounded bg-primary text-on-primary font-label-lg text-label-lg uppercase tracking-wider font-bold hover:bg-primary-container transition-colors flex items-center justify-center gap-2" type="button">
                          <span className="material-symbols-outlined text-[20px]">{"gavel"}</span>
                          {" Vào phòng đấu trực tiếp "}
                        </button>
                        <div className="w-full h-12 rounded bg-surface-container-high/60 text-on-surface-variant font-label-md text-label-md uppercase tracking-wider border border-surface-variant/40 flex items-center justify-center gap-2 px-3 text-center">
                          <span className="material-symbols-outlined text-[18px] text-outline">{"info"}</span>
                          {" "}
                          <span className="">{"Tham gia đấu giá trực tiếp trong phiên"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 mt-4 border-t border-surface-variant/40 flex items-center justify-between text-body-sm text-outline">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px] text-tertiary">{"schedule"}</span>
                      {" Thời hạn 24h hoàn tất thanh toán đơn thắng bắt đầu từ khi đơn hàng được khởi tạo sẵn sàng và có thông báo in-app chính thức."}
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant shrink-0">{"Ra giá hợp lệ trong 2 phút cuối: gia hạn 5 phút. Tối đa 12 lần; phiên không quá 168 giờ."}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
          <section className="w-full py-16 bg-surface-container-lowest relative">
            <div className="max-w-[1240px] mx-auto px-gutter">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-6 border-b border-surface-variant/40">
                <div>
                  <span className="font-label-sm text-label-sm text-primary uppercase tracking-[0.2em] font-semibold">{"Gian Hàng Giám Tuyển"}</span>
                  <h2 className="font-headline-lg text-headline-lg text-on-surface mt-1">{"Tác Phẩm Độc Bản Mua Ngay"}</h2>
                  <p className="font-body-md text-body-md text-on-surface-variant mt-1">{"Chọn sản phẩm yêu thích và xem rõ giá, vận chuyển trước khi đặt hàng. Quyền khiếu nại được bảo vệ trong 7 ngày theo điều kiện áp dụng."}</p>
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
                  <button className="px-4 py-2 rounded-full bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wider font-semibold whitespace-nowrap" type="button">{" Tất cả "}</button>
                  {" "}
                  <button className="px-4 py-2 rounded-full bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-on-surface font-label-md text-label-md uppercase tracking-wider whitespace-nowrap border border-surface-variant/40" type="button">{" Gốm nghệ thuật "}</button>
                  {" "}
                  <button className="px-4 py-2 rounded-full bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-on-surface font-label-md text-label-md uppercase tracking-wider whitespace-nowrap border border-surface-variant/40" type="button">{" Nhiếp ảnh cổ điển "}</button>
                  {" "}
                  <button className="px-4 py-2 rounded-full bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-on-surface font-label-md text-label-md uppercase tracking-wider whitespace-nowrap border border-surface-variant/40" type="button">{" Phụ kiện thủ công "}</button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-surface rounded-xl border border-surface-variant/60 overflow-hidden hover:border-primary/40 transition-colors flex flex-col justify-between group">
                  <div>
                    <div className="aspect-[16/10] w-full relative overflow-hidden bg-surface-container-lowest">
                      <img alt="Chén gốm Chawan CER-001 men rạn tro đen mộc mạc" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" src="/assets/stitch/remote/0d014c7d5aa62e15.webp" loading="lazy"/>
                      <div className="absolute top-3 left-3 flex gap-2">
                        <span className="px-2.5 py-1 rounded bg-surface-dim/90 backdrop-blur text-primary border border-primary/20 font-label-sm text-label-sm uppercase tracking-wider font-semibold">{" CER-001 • Độc Bản "}</span>
                        {" "}
                        <span className="px-2.5 py-1 rounded bg-tertiary/20 backdrop-blur text-tertiary border border-tertiary/30 font-label-sm text-label-sm">{" Mã MOC100: -100.000 ₫ "}</span>
                      </div>
                    </div>
                    <div className="p-6 flex flex-col gap-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-primary text-[18px]">{"verified"}</span>
                          {" "}
                          <span className="font-label-md text-label-md text-on-surface font-semibold">{"Atelier Mộc"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-outline">{"Môi trường thử nghiệm SRS v2.0 • Thuế chưa tính trong bản demo"}</span>
                        </div>
                        <span className="font-label-sm text-label-sm text-tertiary">{"Còn 1 chiếc"}</span>
                      </div>
                      <div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors">{"Chén gốm Chawan men ngọc CER-001"}</h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1.5 line-clamp-2">{" Chế tác thủ công từ đất sét sông Hồng nung củi nhiệt cao 1300°C. Bề mặt phủ men tro tự nhiên tạo vân rạn huyền ảo, mỗi chiếc mang dấu ấn ngẫu sinh duy nhất. "}</p>
                      </div>
                      <div className="p-2.5 rounded bg-surface-container-low border border-surface-variant/40 flex items-center justify-between text-body-sm">
                        <span className="flex items-center gap-1.5 text-on-surface-variant">
                          <span className="material-symbols-outlined text-[16px] text-tertiary">{"local_shipping"}</span>
                          {" Trợ giá vận chuyển mô phỏng GHN: 30.000 ₫"}
                        </span>
                        {" "}
                        <span className="font-label-sm text-label-sm text-tertiary font-medium">{"Đơn từ 1.000.000 ₫"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-6 pt-0 border-t border-surface-variant/40 mt-2 flex items-center justify-between gap-4">
                    <div>
                      <span className="font-label-sm text-label-sm text-outline uppercase block">{"Môi trường thử nghiệm SRS v2.0 • Thuế chưa tính trong bản demo"}</span>
                      <div className="flex items-baseline gap-2">
                        <span className="font-headline-sm text-headline-sm text-primary font-bold">{"1.200.000 ₫"}</span>
                        {" "}
                        <span className="font-body-sm text-body-sm text-outline line-through">{"1.300.000 ₫"}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="p-2.5 rounded bg-surface-container hover:bg-surface-container-high text-on-surface border border-surface-variant transition-colors" title="Thêm vào giỏ" type="button">
                        <span className="material-symbols-outlined text-[20px]">{"shopping_bag"}</span>
                      </button>
                      {" "}
                      <button className="px-5 py-2.5 rounded bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wider font-bold hover:bg-primary-container transition-colors" type="button">{" Mua ngay "}</button>
                    </div>
                  </div>
                </div>
                <div className="bg-surface rounded-xl border border-surface-variant/60 overflow-hidden hover:border-primary/40 transition-colors flex flex-col justify-between group">
                  <div>
                    <div className="aspect-[16/10] w-full relative overflow-hidden bg-surface-container-lowest">
                      <img alt="Dây đeo da máy ảnh thủ công Da bò Saddle STR-001 khâu tay" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" src="/assets/stitch/remote/443dbbb3cda56eb2.webp" loading="lazy"/>
                      <div className="absolute top-3 left-3 flex gap-2">
                        <span className="px-2.5 py-1 rounded bg-surface-dim/90 backdrop-blur text-primary border border-primary/20 font-label-sm text-label-sm uppercase tracking-wider font-semibold">{" STR-001 • Phụ Kiện "}</span>
                        {" "}
                        <span className="px-2.5 py-1 rounded bg-secondary-container/60 backdrop-blur text-secondary border border-secondary/20 font-label-sm text-label-sm">{" Da bò Veg-tan "}</span>
                      </div>
                    </div>
                    <div className="p-6 flex flex-col gap-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-primary text-[18px]">{"verified"}</span>
                          {" "}
                          <span className="font-label-md text-label-md text-on-surface font-semibold">{"Analog House"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-outline">{"Môi trường thử nghiệm SRS v2.0 • Thuế chưa tính trong bản demo"}</span>
                        </div>
                        <span className="font-label-sm text-label-sm text-outline">{"Môi trường thử nghiệm SRS v2.0 • Thuế chưa tính trong bản demo"}</span>
                      </div>
                      <div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors">{" Dây Đeo Máy Ảnh Da Bò Saddle STR-001 "}</h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1.5 line-clamp-2">{" Chế tác thủ công từ da lưng bò thảo mộc Tuscany dầy 2.8mm, khâu chỉ sáp chống giãn và khoen đồng thau nguyên khối bảo vệ thân máy Leica & Rangefinder. "}</p>
                      </div>
                      <div className="p-2.5 rounded bg-surface-container-low border border-surface-variant/40 flex items-center justify-between text-body-sm">
                        <span className="flex items-center gap-1.5 text-on-surface-variant">
                          <span className="material-symbols-outlined text-[16px] text-outline">{"local_shipping"}</span>
                          {" Cước vận chuyển mô phỏng GHN: 25.000 ₫"}
                        </span>
                        {" "}
                        <span className="font-label-sm text-label-sm text-outline">{"Môi trường thử nghiệm SRS v2.0 • Thuế chưa tính trong bản demo"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-6 pt-0 border-t border-surface-variant/40 mt-2 flex items-center justify-between gap-4">
                    <div>
                      <span className="font-label-sm text-label-sm text-outline uppercase block">{"Môi trường thử nghiệm SRS v2.0 • Thuế chưa tính trong bản demo"}</span>
                      <div className="flex items-baseline gap-2">
                        <span className="font-headline-sm text-headline-sm text-primary font-bold">{"300.000 ₫"}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm text-on-surface-variant">{"Thuế chưa tính trong bản demo"}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="p-2.5 rounded bg-surface-container hover:bg-surface-container-high text-on-surface border border-surface-variant transition-colors" title="Thêm vào giỏ" type="button">
                        <span className="material-symbols-outlined text-[20px]">{"shopping_bag"}</span>
                      </button>
                      {" "}
                      <button className="px-5 py-2.5 rounded bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wider font-bold hover:bg-primary-container transition-colors" type="button">{" Mua ngay "}</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
          <section className="w-full py-16 bg-surface-container-low border-t border-surface-variant/40 relative" id="transparency-framework">
            <div className="max-w-[1240px] mx-auto px-gutter">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <span className="font-label-sm text-label-sm text-primary uppercase tracking-[0.25em] font-semibold">{"Khung Chuẩn Vận Hành SRS v2.0"}</span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface mt-1.5">{"Cam Kết Minh Bạch & Bảo Chứng Giao Dịch"}</h2>
                <p className="font-body-md text-body-md text-on-surface-variant mt-2">{"NEXUS thiết lập quy trình kiểm duyệt bài đăng online, thanh toán VNPAY Sandbox và vận chuyển mô phỏng đảm bảo quyền lợi tối thượng của nhà sưu tập."}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="p-6 rounded-xl bg-surface border border-surface-variant/60 flex flex-col justify-between gap-6 hover:border-primary/40 transition-colors">
                  <div className="flex flex-col gap-3">
                    <div className="w-12 h-12 rounded-lg bg-primary-container/20 border border-primary/30 flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[26px]">{"verified_user"}</span>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Bảo Vệ Người Mua 07 Ngày"}</h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{"Thời hạn mở khiếu nại bảo vệ 7 ngày tính từ max(giao hàng thành công từ đơn vị vận chuyển mô phỏng, thông báo giao hàng bền vững in-app); xác nhận sớm không rút ngắn thời hạn."}</p>
                  </div>
                  <div className="pt-3 border-t border-surface-variant/40 flex items-center justify-between text-label-sm font-label-sm text-primary">
                    <span className="">{"Chính sách hoàn 100%"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-[16px]">{"arrow_forward"}</span>
                  </div>
                </div>
                <div className="p-6 rounded-xl bg-surface border border-surface-variant/60 flex flex-col justify-between gap-6 hover:border-primary/40 transition-colors">
                  <div className="flex flex-col gap-3">
                    <div className="w-12 h-12 rounded-lg bg-secondary-container/30 border border-secondary/30 flex items-center justify-center text-secondary">
                      <span className="material-symbols-outlined text-[26px]">{"account_balance"}</span>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Cổng Thanh Toán VNPAY Sandbox"}</h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{" Tích hợp chuẩn giao dịch ngân hàng thương mại, tự động sinh mã nhóm thanh toán tách đơn minh bạch theo từng nhà bán, lưu vết biên lai giao dịch điện tử. "}</p>
                  </div>
                  <div className="pt-3 border-t border-surface-variant/40 flex items-center justify-between text-label-sm font-label-sm text-secondary">
                    <span className="">{"Mô phỏng QR & Thẻ"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-[16px]">{"arrow_forward"}</span>
                  </div>
                </div>
                <div className="p-6 rounded-xl bg-surface border border-surface-variant/60 flex flex-col justify-between gap-6 hover:border-primary/40 transition-colors">
                  <div className="flex flex-col gap-3">
                    <div className="w-12 h-12 rounded-lg bg-error-container/20 border border-error/30 flex items-center justify-center text-error">
                      <span className="material-symbols-outlined text-[26px]">{"balance"}</span>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Không Thanh Toán Đơn Thắng"}</h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                      {" Người thắng phiên không thanh toán đơn thắng trong vòng 24 giờ kể từ khi chốt phiên sẽ bị trừ "}
                      <strong>{"-10 điểm uy tín"}</strong>
                      {" duy nhất 1 lần sau khi đối soát giao dịch xác minh. Không có hình thức phạt tiền hay ký quỹ. "}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-surface-variant/40 flex items-center justify-between text-label-sm font-label-sm text-error">
                    <span className="">{"Thuật toán Credit Score"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-[16px]">{"arrow_forward"}</span>
                  </div>
                </div>
                <div className="p-6 rounded-xl bg-surface border border-surface-variant/60 flex flex-col justify-between gap-6 hover:border-primary/40 transition-colors">
                  <div className="flex flex-col gap-3">
                    <div className="w-12 h-12 rounded-lg bg-tertiary-container/20 border border-tertiary/30 flex items-center justify-center text-tertiary">
                      <span className="material-symbols-outlined text-[26px]">{"package_2"}</span>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Vận Chuyển Mô Phỏng (GHN/GHTK Simulator)"}</h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{" Mô phỏng hành trình giao nhận, không tích hợp hãng vận chuyển thực tế trong bản thử nghiệm. "}</p>
                  </div>
                  <div className="pt-3 border-t border-surface-variant/40 flex items-center justify-between text-label-sm font-label-sm text-tertiary">
                    <span className="">{"Theo dõi đa chặng"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-[16px]">{"arrow_forward"}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
          <section className="w-full bg-surface-container-lowest border-t border-surface-variant/30 py-4">
            <div className="max-w-[1240px] mx-auto px-gutter flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary/60"></span>
                {" "}
                <span className="font-label-sm text-label-sm text-outline tracking-wider uppercase">{" Môi trường thử nghiệm SRS v2.0 • Thuế chưa tính trong demo "}</span>
              </div>
              <p className="font-label-sm text-label-sm text-outline tracking-wide">{" Chứng từ demo — không phải hóa đơn điện tử hợp pháp theo quy định Tổng cục Thuế "}</p>
            </div>
          </section>
        </div>
      </main>
      <footer className="relative z-10 w-full bg-surface-container-lowest border-t border-surface-variant">
        <div className="max-w-[1240px] mx-auto px-gutter py-space-xl flex flex-col gap-space-md">
          <div className="flex flex-col md:flex-row items-center justify-between gap-space-md text-center md:text-left">
            <p className="font-body-sm text-body-sm text-on-surface-variant">{"NEXUS © 2025 • SRS v2.0 Demo"}</p>
            <div className="flex flex-wrap items-center justify-center gap-x-space-xl gap-y-space-xs font-label-md text-label-md">
              <a className="text-on-surface-variant hover:text-primary transition-colors" data-path="chinh-sach-van-chuyen" href="#">{"Chính sách vận chuyển GHN/GHTK Simulator"}</a>
              <a className="text-on-surface-variant hover:text-primary transition-colors" data-path="quy-tac-dau-gia" href="#">{"Quy tắc đấu giá thời gian thực"}</a>
              <a className="text-on-surface-variant hover:text-primary transition-colors" data-path="bao-ve-nguoi-mua" href="#">{"Bảo vệ người mua 7 ngày"}</a>
            </div>
          </div>
          <div className="border-t border-surface-variant/40 pt-space-sm flex justify-center">
            <p className="font-label-sm text-label-sm text-outline tracking-wider uppercase text-center">{"Thuế chưa tính trong bản demo • CHỨNG TỪ DEMO — KHÔNG PHẢI HÓA ĐƠN ĐIỆN TỬ HỢP PHÁP"}</p>
          </div>
        </div>
      </footer>
    </div>);
}
