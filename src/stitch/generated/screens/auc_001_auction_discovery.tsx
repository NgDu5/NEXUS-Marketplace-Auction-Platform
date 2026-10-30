/* GENERATED from designs/stitch/source/auc_001_auction_discovery/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 e97fd2cebc11d7ad */
/* eslint-disable */
export const meta = {"id":"auc_001_auction_discovery","label":"Phiên Đấu Giá Đang Mở","title":"NEXUS — Midnight Auction"} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface-container-lowest text-on-surface antialiased min-h-screen relative selection:bg-primary-container selection:text-on-primary-container" data-screen="auc_001_auction_discovery">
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
            <a className="font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors py-space-sm" data-path="kham-pha" href="#">{"Khám phá"}</a>
            <a aria-current="page" className="transition-colors py-space-sm text-primary font-bold" data-path="phien-dau-gia" href="#">{"Phiên đấu giá"}</a>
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
          <div className="relative w-full overflow-hidden pb-16">
            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[380px] bg-secondary-container/20 rounded-full blur-[130px] pointer-events-none"></div>
            <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin mt-4">
              <div className="bg-surface-container-low/80 backdrop-blur-md rounded-lg p-space-md shadow-md flex flex-col md:flex-row items-center justify-between gap-space-md">
                <div className="flex items-center gap-space-md">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary shrink-0">
                    <span className="material-symbols-outlined text-[18px]">{"verified_user"}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-x-space-md gap-y-0.5">
                    <span className="font-label-lg text-label-lg text-primary tracking-wide uppercase">{"Sàn Đấu Giá Giám Tuyển Thời Gian Thực"}</span>
                    {" "}
                    <span className="hidden sm:inline text-outline-variant">{"•"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"Quy chế tự động gia hạn khi có giá phút chót"}</span>
                  </div>
                </div>
                <div className="flex items-center gap-space-xl self-end md:self-center shrink-0">
                  <div className="flex items-center gap-1.5 font-label-sm text-label-sm text-tertiary">
                    <span className="inline-block w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
                    {" "}
                    <span>{"HỆ THỐNG ĐỒNG BỘ: MS 0.04s"}</span>
                  </div>
                  <div className="hidden lg:flex items-center gap-1 font-label-sm text-label-sm text-on-surface-variant">
                    <span>
                      {"Phiên hoạt động: "}
                      <strong className="text-on-surface font-semibold">{"1 Đang mở"}</strong>
                      {" / 14 Sắp tới"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin pt-10 pb-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-lg">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-label-sm text-label-sm tracking-[0.25em] text-secondary uppercase">{"CATALOGUE SỐ 014"}</span>
                    {" "}
                    <span className="text-outline-variant">{"•"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-on-surface-variant">{"HÀ NỘI — SAIGON SALON"}</span>
                  </div>
                  <h1 className="font-headline-xl text-headline-xl text-on-surface tracking-tight">{"Phiên Đấu Giá Đang Mở"}</h1>
                  <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">{" Các tác phẩm và hiện vật sưu tầm quý hiếm đã qua kiểm định độc lập, lưu trữ bảo quản trong điều kiện vô trùng trước giờ gõ búa. "}</p>
                </div>
                <div className="flex items-center gap-1.5 p-1 bg-surface-container rounded-lg self-start md:self-auto overflow-x-auto max-w-full">
                  <button className="px-space-md py-1.5 rounded font-label-md text-label-md bg-surface-container-high text-primary shadow-sm whitespace-nowrap transition-all" type="button">{" Tất cả phiên (15) "}</button>
                  {" "}
                  <button className="px-space-md py-1.5 rounded font-label-md text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/50 whitespace-nowrap transition-all flex items-center gap-1.5" type="button">
                    <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                    {" Đang diễn ra (Live) "}
                  </button>
                  {" "}
                  <button className="px-space-md py-1.5 rounded font-label-md text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/50 whitespace-nowrap transition-all" type="button">{" Sắp mở trong 24h "}</button>
                  {" "}
                  <button className="px-space-md py-1.5 rounded font-label-md text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/50 whitespace-nowrap transition-all" type="button">{" Đã kết thúc lưu trữ "}</button>
                </div>
              </div>
            </div>
            <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin mt-2">
              <div className="relative bg-surface-container rounded-xl overflow-hidden shadow-xl">
                <div className="bg-surface-container-high/90 px-space-lg py-2.5 flex flex-wrap items-center justify-between gap-y-2">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm tracking-wider uppercase">
                      <span className="w-2 h-2 rounded-full bg-error animate-ping"></span>
                      {" ĐANG ĐẤU GIÁ (ACTIVE) "}
                    </span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface-variant">{"LÔ ĐẶC BIỆT #AUC-001"}</span>
                    {" "}
                    <span className="hidden sm:inline text-outline-variant">{"•"}</span>
                    {" "}
                    <span className="hidden sm:inline font-label-md text-label-md text-secondary">{"SKU: CAM-001-LTM6"}</span>
                  </div>
                  <div className="flex items-center gap-space-md font-label-sm text-label-sm">
                    <span className="text-on-surface-variant">{"Thời gian dự kiến kết thúc:"}</span>
                    {" "}
                    <span className="text-on-surface font-semibold bg-surface-container px-2 py-0.5 rounded">{"23:59:00 Hôm nay"}</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
                  <div className="lg:col-span-7 relative min-h-[380px] lg:min-h-[520px] bg-surface-container-lowest flex items-center justify-center p-space-lg overflow-hidden group">
                    <img className="w-full h-full max-h-[480px] object-cover rounded-lg shadow-lg transition-transform duration-700 group-hover:scale-[1.02]" data-alt="Close up photographic shot of a Leica M6 Black Chrome 35mm Rangefinder camera resting on a dark textured slate surface in a moody warm amber lit room, cinematic lighting, editorial horology luxury aesthetic, dark shadows, burnished metallic edges, high resolution studio still life" src="/assets/stitch/remote/c8a208d25829f776.webp" alt="Close up photographic shot of a Leica M6 Black Chrome 35mm Rangefinder camera resting on a dark textured slate surface in a moody warm amber lit room, cinematic lighting, editorial horology luxury aesthetic, dark shadows, burnished metallic edges, high resolution studio still life" loading="lazy"/>
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-transparent to-transparent opacity-60 pointer-events-none"></div>
                    <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between pointer-events-none">
                      <div className="bg-surface-container-lowest/80 backdrop-blur-md p-space-md rounded-lg max-w-sm pointer-events-auto shadow-md">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="material-symbols-outlined text-primary text-[18px]">{"verified"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-on-surface font-semibold uppercase tracking-wider">{"Đã Giám Định Vật Lý"}</span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">{" Bộ cơ khí đo sáng nguyên bản Wetzlar, thấu kính Summicron 50mm f/2 không trầy xước, kèm bao da vintage 1984. "}</p>
                      </div>
                      <div className="hidden sm:flex flex-col items-end gap-1">
                        <span className="px-2.5 py-1 bg-surface-container-high/90 text-on-surface font-label-sm text-label-sm rounded backdrop-blur-sm">{" 12 lượt ra giá "}</span>
                        {" "}
                        <span className="text-on-surface-variant font-label-sm text-label-sm">{"48 người theo dõi"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="lg:col-span-5 p-space-xl flex flex-col justify-between bg-surface-container-low">
                    <div className="space-y-space-lg">
                      <div>
                        <div className="flex items-center justify-between text-outline mb-1">
                          <span className="font-label-sm text-label-sm tracking-widest uppercase">{"MÁY ẢNH & QUANG HỌC CỔ ĐIỂN"}</span>
                          <div className="flex items-center gap-1.5 text-on-surface-variant font-label-sm text-label-sm">
                            <span>{"Nhà bán:"}</span>
                            {" "}
                            <span className="text-on-surface font-semibold">{"Analog House"}</span>
                            {" "}
                            <span className="px-1.5 py-0.2 bg-secondary-container/60 text-secondary rounded font-label-sm text-label-sm">{"(Uy tín: 76.00)"}</span>
                          </div>
                        </div>
                        <h2 className="font-headline-md text-headline-md text-on-surface font-semibold leading-tight">{" Leica M6 Black Chrome 35mm Rangefinder "}</h2>
                      </div>
                      <div className="bg-surface-container rounded-lg p-space-md">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-label-sm text-label-sm uppercase text-on-surface-variant flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-[16px] text-secondary">{"timer"}</span>
                            {" Thời gian còn lại "}
                          </span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-tertiary font-mono">{"Đồng hồ đếm ngược trực tiếp"}</span>
                        </div>
                        <div className="grid grid-cols-4 gap-2 text-center">
                          <div className="bg-surface-container-high py-2 rounded">
                            <span className="block font-headline-sm text-headline-sm text-on-surface font-bold font-mono">{"02"}</span>
                            {" "}
                            <span className="block font-label-sm text-label-sm text-on-surface-variant uppercase">{"Giờ"}</span>
                          </div>
                          <div className="bg-surface-container-high py-2 rounded">
                            <span className="block font-headline-sm text-headline-sm text-on-surface font-bold font-mono">{"45"}</span>
                            {" "}
                            <span className="block font-label-sm text-label-sm text-on-surface-variant uppercase">{"Phút"}</span>
                          </div>
                          <div className="bg-surface-container-high py-2 rounded">
                            <span className="block font-headline-sm text-headline-sm text-primary font-bold font-mono">{"18"}</span>
                            {" "}
                            <span className="block font-label-sm text-label-sm text-on-surface-variant uppercase">{"Giây"}</span>
                          </div>
                          <div className="bg-surface-container-high py-2 rounded flex flex-col justify-center items-center">
                            <span className="block font-label-md text-label-md text-secondary font-bold font-mono">{"LIVE"}</span>
                            {" "}
                            <span className="block font-label-sm text-label-sm text-on-surface-variant">{"Tốc độ"}</span>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-baseline justify-between pt-1">
                          <span className="font-body-sm text-body-sm text-on-surface-variant">{"Giá khởi điểm phiên:"}</span>
                          {" "}
                          <span className="font-label-lg text-label-lg text-on-surface-variant line-through font-mono">{"15.000.000 ₫"}</span>
                        </div>
                        <div className="bg-surface-container-highest/60 rounded-lg p-space-md">
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="block font-label-sm text-label-sm uppercase tracking-wider text-secondary">{"Giá hiện tại cao nhất (Highest Bid)"}</span>
                              {" "}
                              <span className="block font-headline-lg text-headline-lg text-primary font-bold tracking-tight font-mono mt-0.5">{" 18.000.000 ₫ "}</span>
                            </div>
                            <div className="text-right">
                              <span className="inline-block px-2 py-0.5 rounded bg-primary-container text-on-primary-container font-label-sm text-label-sm font-semibold">{" DẪN ĐẦU "}</span>
                              {" "}
                              <span className="block font-label-sm text-label-sm text-on-surface-variant mt-1">{" Ẩn danh #***82 "}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-body-sm text-body-sm px-1 text-on-surface-variant">
                          <span>{"Bước giá tối thiểu (+100.000 ₫):"}</span>
                          {" "}
                          <span className="font-label-lg text-label-lg text-on-surface font-semibold font-mono">{"18.100.000 ₫"}</span>
                        </div>
                      </div>
                      <div className="bg-surface-container rounded-lg p-space-md flex gap-space-md items-start">
                        <span className="material-symbols-outlined text-secondary text-[20px] shrink-0 mt-0.5">{"history_toggle_off"}</span>
                        <div className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                          <strong className="text-on-surface font-semibold">{"Quy tắc gia hạn phút chót:"}</strong>
                          {" Đặt giá trong 2 phút cuối sẽ tự động gia hạn thêm 5 phút (Tối đa 12 lần gia hạn) nhằm đảm bảo công bằng tuyệt đối. "}
                        </div>
                      </div>
                    </div>
                    <div className="space-y-space-sm pt-space-lg">
                      <button className="w-full h-12 bg-primary hover:bg-primary-fixed text-on-primary font-label-lg text-label-lg uppercase font-semibold tracking-wider rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2" type="button">
                        <span className="material-symbols-outlined text-[20px]">{"gavel"}</span>
                        {" "}
                        <span>{"Tham Gia Đấu Giá Trực Tiếp"}</span>
                      </button>
                      <div className="flex items-center justify-between pt-1 text-on-surface-variant font-label-sm text-label-sm px-1">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[15px] text-tertiary">{"check_circle"}</span>
                          {" Hỗ trợ vận chuyển có bảo hiểm "}
                        </span>
                        {" "}
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[15px] text-tertiary">{"lock"}</span>
                          {" Ký quỹ ví an toàn "}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin mt-16">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-label-sm text-label-sm tracking-[0.2em] text-outline uppercase">{"LỊCH TRÌNH TIẾP THEO"}</span>
                    {" "}
                    <span className="text-outline-variant">{"•"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-secondary">{"HÔM NAY & NGÀY MAI"}</span>
                  </div>
                  <h3 className="font-headline-lg text-headline-lg text-on-surface mt-1">{"Các Phiên Sắp Mở Gần Nhất"}</h3>
                </div>
                <a className="hidden sm:flex items-center gap-1 text-primary hover:text-primary-fixed font-label-md text-label-md transition-colors" href="#">
                  <span>{"Xem lịch biểu đầy đủ"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-[18px]">{"arrow_forward"}</span>
                </a>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-lg">
                <div className="bg-surface-container rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 flex flex-col group">
                  <div className="relative h-64 overflow-hidden bg-surface-container-lowest">
                    <img className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" data-alt="Exquisite 19th century blue and white glazed ceramic vase on a velvet pedestal inside a nocturnal luxury auction showroom dimly lit with purple spotlights and classical wood arches, detailed hand-painted floral motifs, antique patina, museum display condition" src="/assets/stitch/remote/b131f4839e5fa1ae.webp" alt="Exquisite 19th century blue and white glazed ceramic vase on a velvet pedestal inside a nocturnal luxury auction showroom dimly lit with purple spotlights and classical wood arches, detailed hand-painted floral motifs, antique patina, museum display condition" loading="lazy"/>
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-transparent to-transparent opacity-40"></div>
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 bg-surface-container-highest/90 backdrop-blur-md rounded font-label-sm text-label-sm text-on-surface font-semibold">{" LÔ #AUC-002 "}</span>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-surface-container-high/90 text-secondary font-label-sm text-label-sm backdrop-blur-sm">{" Sắp mở lúc 20:00 tối nay "}</span>
                      {" "}
                      <span className="text-on-surface-variant font-label-sm text-label-sm bg-surface-container-lowest/70 px-2 py-0.5 rounded">{" Gốm & Đồ cổ "}</span>
                    </div>
                  </div>
                  <div className="p-space-lg flex-1 flex flex-col justify-between space-y-space-md">
                    <div>
                      <div className="flex items-center justify-between text-outline text-label-sm font-label-sm mb-1">
                        <span>{"Nhà bán: Atelier Mộc"}</span>
                        {" "}
                        <span>{"Uy tín: 88.50"}</span>
                      </div>
                      <h4 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors line-clamp-1">{" Bình Gốm Hoa Lam Thế Kỷ 19 Phục Chế "}</h4>
                      <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mt-1">{" Hiện vật men lam thời Nguyễn, cốt gốm dày dặn hoa văn tùng cúc trúc mai phục chế tiêu chuẩn viện bảo tàng. "}</p>
                    </div>
                    <div className="pt-space-sm space-y-3">
                      <div className="flex items-baseline justify-between bg-surface-container-low p-space-md rounded-lg">
                        <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">{"Mở giá dự kiến"}</span>
                        {" "}
                        <span className="font-headline-sm text-headline-sm text-primary font-bold font-mono">{"8.000.000 ₫"}</span>
                      </div>
                      <button className="w-full py-2.5 px-space-md rounded bg-surface-container-high hover:bg-surface-bright text-on-surface font-label-md text-label-md transition-colors flex items-center justify-center gap-1.5" type="button">
                        <span className="material-symbols-outlined text-[18px]">{"bookmark_add"}</span>
                        {" "}
                        <span>{"Đặt Nhắc Nhở Phiên"}</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="bg-surface-container rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 flex flex-col group">
                  <div className="relative h-64 overflow-hidden bg-surface-container-lowest">
                    <img className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" data-alt="Vintage 1968 Omega Seamaster Caliber 565 luxury Swiss wristwatch lying on dark brushed wood table with antique magnifying glass, golden warm rim lighting, rich contrast, midnight atmosphere, collector horology piece, pristine condition" src="/assets/stitch/remote/992200249405ffb8.webp" alt="Vintage 1968 Omega Seamaster Caliber 565 luxury Swiss wristwatch lying on dark brushed wood table with antique magnifying glass, golden warm rim lighting, rich contrast, midnight atmosphere, collector horology piece, pristine condition" loading="lazy"/>
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-transparent to-transparent opacity-40"></div>
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 bg-surface-container-highest/90 backdrop-blur-md rounded font-label-sm text-label-sm text-on-surface font-semibold">{" LÔ #AUC-003 "}</span>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-surface-container-high/90 text-on-surface-variant font-label-sm text-label-sm backdrop-blur-sm">{" Mở ngày mai • 10:00 "}</span>
                      {" "}
                      <span className="text-on-surface-variant font-label-sm text-label-sm bg-surface-container-lowest/70 px-2 py-0.5 rounded">{" Đồng hồ sưu tầm "}</span>
                    </div>
                  </div>
                  <div className="p-space-lg flex-1 flex flex-col justify-between space-y-space-md">
                    <div>
                      <div className="flex items-center justify-between text-outline text-label-sm font-label-sm mb-1">
                        <span>{"Nhà bán: Analog House"}</span>
                        {" "}
                        <span>{"Uy tín: 76.00"}</span>
                      </div>
                      <h4 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors line-clamp-1">{" Đồng Hồ Vintage Omega Seamaster 1968 Caliber 565 "}</h4>
                      <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mt-1">{" Mặt số champagne tia nắng, vỏ vàng 14K nguyên bản không qua đánh bóng, sai số chuẩn chronometer cổ điển. "}</p>
                    </div>
                    <div className="pt-space-sm space-y-3">
                      <div className="flex items-baseline justify-between bg-surface-container-low p-space-md rounded-lg">
                        <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">{"Mở giá dự kiến"}</span>
                        {" "}
                        <span className="font-headline-sm text-headline-sm text-primary font-bold font-mono">{"22.000.000 ₫"}</span>
                      </div>
                      <button className="w-full py-2.5 px-space-md rounded bg-surface-container-high hover:bg-surface-bright text-on-surface font-label-md text-label-md transition-colors flex items-center justify-center gap-1.5" type="button">
                        <span className="material-symbols-outlined text-[18px]">{"bookmark_add"}</span>
                        {" "}
                        <span>{"Đặt Nhắc Nhở Phiên"}</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="bg-surface-container rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 flex flex-col group">
                  <div className="relative h-64 overflow-hidden bg-surface-container-lowest">
                    <img className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" data-alt="Authentic traditional Vietnamese woodblock print art hanging in an exclusive private gallery with dark purple moody ambient lighting and antique frames, rich indigo ink on do paper, tactile mulberry texture, cultural masterpiece" src="/assets/stitch/remote/e37a6b4f7c2f3106.webp" alt="Authentic traditional Vietnamese woodblock print art hanging in an exclusive private gallery with dark purple moody ambient lighting and antique frames, rich indigo ink on do paper, tactile mulberry texture, cultural masterpiece" loading="lazy"/>
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-transparent to-transparent opacity-40"></div>
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 bg-surface-container-highest/90 backdrop-blur-md rounded font-label-sm text-label-sm text-on-surface font-semibold">{" LÔ #AUC-004 "}</span>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-surface-container-high/90 text-on-surface-variant font-label-sm text-label-sm backdrop-blur-sm">{" Sắp duyệt thẩm định "}</span>
                      {" "}
                      <span className="text-on-surface-variant font-label-sm text-label-sm bg-surface-container-lowest/70 px-2 py-0.5 rounded">{" Mỹ thuật giấy Dó "}</span>
                    </div>
                  </div>
                  <div className="p-space-lg flex-1 flex flex-col justify-between space-y-space-md">
                    <div>
                      <div className="flex items-center justify-between text-outline text-label-sm font-label-sm mb-1">
                        <span>{"Nhà bán: Phố Cũ Gallery"}</span>
                        {" "}
                        <span>{"Uy tín: 92.00"}</span>
                      </div>
                      <h4 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors line-clamp-1">{" Tranh Khắc Gỗ Mộc Bản Nghệ Thuật Hà Nội "}</h4>
                      <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mt-1">{" Bản in thủ công từ bản khắc gỗ thị thập niên 1950, mực tàu tự nhiên trên giấy dó điệp lấp lánh nguyên vẹn. "}</p>
                    </div>
                    <div className="pt-space-sm space-y-3">
                      <div className="flex items-baseline justify-between bg-surface-container-low p-space-md rounded-lg">
                        <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">{"Mở giá dự kiến"}</span>
                        {" "}
                        <span className="font-headline-sm text-headline-sm text-primary font-bold font-mono">{"5.500.000 ₫"}</span>
                      </div>
                      <button className="w-full py-2.5 px-space-md rounded bg-surface-container-high hover:bg-surface-bright text-on-surface font-label-md text-label-md transition-colors flex items-center justify-center gap-1.5" type="button">
                        <span className="material-symbols-outlined text-[18px]">{"bookmark_add"}</span>
                        {" "}
                        <span>{"Đặt Nhắc Nhở Phiên"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin mt-16">
              <div className="bg-surface-container-low rounded-xl p-space-xl shadow-lg relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-secondary-container via-primary-container to-secondary"></div>
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-lg mb-8">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-semibold">{"QUY CHẾ VẬN HÀNH"}</span>
                      {" "}
                      <span className="text-outline-variant">{"•"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-on-surface-variant">{"SRS v2.0 Chuẩn Hoá"}</span>
                    </div>
                    <h3 className="font-headline-lg text-headline-lg text-on-surface mt-1">{" 4 Điều Kiện Bắt Buộc Để Tham Gia Đặt Giá "}</h3>
                    <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl mt-1">{" NEXUS áp dụng cơ chế phê duyệt tự động nhằm loại bỏ người dùng ảo và bảo vệ giá trị thực sự của tài sản nghệ thuật. "}</p>
                  </div>
                  <div className="bg-surface-container rounded-lg p-space-md flex items-center gap-space-md shrink-0 self-start lg:self-auto">
                    <div className="w-10 h-10 rounded-full bg-tertiary-container/30 flex items-center justify-center text-tertiary shrink-0">
                      <span className="material-symbols-outlined">{"shield_person"}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-label-md text-label-md text-on-surface font-semibold">{"Tài khoản: An"}</span>
                        {" "}
                        <span className="px-2 py-0.2 bg-tertiary-container/40 text-on-tertiary-fixed font-label-sm text-label-sm rounded font-medium">{"HỢP LỆ"}</span>
                      </div>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        {"Điểm uy tín hệ thống: "}
                        <strong className="text-primary font-mono">{"60.00"}</strong>
                      </span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-lg">
                  <div className="bg-surface-container rounded-lg p-space-lg flex flex-col justify-between space-y-space-md shadow-sm">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="w-7 h-7 rounded bg-surface-container-high text-primary flex items-center justify-center font-label-md text-label-md font-bold">{"01"}</span>
                        {" "}
                        <span className="material-symbols-outlined text-tertiary text-[20px]">{"check_circle"}</span>
                      </div>
                      <h5 className="font-headline-sm text-headline-sm text-on-surface text-[17px] mb-1">{"Điểm Uy Tín Tối Thiểu"}</h5>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        {" Yêu cầu điểm hồ sơ cá nhân đạt từ "}
                        <strong className="text-on-surface font-semibold">{">= 40.00"}</strong>
                        {" trở lên. "}
                      </p>
                    </div>
                    <div className="pt-space-sm bg-surface-container-low p-space-sm rounded text-center">
                      <span className="font-label-sm text-label-sm text-tertiary font-medium">{"Tài khoản hiện tại: 60.00 (Đạt tiêu chuẩn)"}</span>
                    </div>
                  </div>
                  <div className="bg-surface-container rounded-lg p-space-lg flex flex-col justify-between space-y-space-md shadow-sm">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="w-7 h-7 rounded bg-surface-container-high text-primary flex items-center justify-center font-label-md text-label-md font-bold">{"02"}</span>
                        {" "}
                        <span className="material-symbols-outlined text-tertiary text-[20px]">{"check_circle"}</span>
                      </div>
                      <h5 className="font-headline-sm text-headline-sm text-on-surface text-[17px] mb-1">{"Địa Chỉ Nhận Hàng"}</h5>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">{" Đã lưu địa chỉ nhận hàng tại Việt Nam hợp lệ được định danh trên bản đồ vận hành GHN/GHTK. "}</p>
                    </div>
                    <div className="pt-space-sm bg-surface-container-low p-space-sm rounded text-center">
                      <span className="font-label-sm text-label-sm text-on-surface-variant">{"Đã xác thực: Quận 1, TP. Hồ Chí Minh"}</span>
                    </div>
                  </div>
                  <div className="bg-surface-container rounded-lg p-space-lg flex flex-col justify-between space-y-space-md shadow-sm">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="w-7 h-7 rounded bg-surface-container-high text-primary flex items-center justify-center font-label-md text-label-md font-bold">{"03"}</span>
                        {" "}
                        <span className="material-symbols-outlined text-tertiary text-[20px]">{"check_circle"}</span>
                      </div>
                      <h5 className="font-headline-sm text-headline-sm text-on-surface text-[17px] mb-1">{"Khóa Cước Vận Chuyển"}</h5>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">{" Đã xác nhận khóa báo giá vận chuyển bảo hiểm trước khi đặt giá chính thức. "}</p>
                    </div>
                    <div className="pt-space-sm bg-surface-container-low p-space-sm rounded text-center">
                      <span className="font-label-sm text-label-sm text-on-surface-variant font-mono">{"Cước: 50.000 ₫ (Sàn trợ giá 30k)"}</span>
                    </div>
                  </div>
                  <div className="bg-surface-container rounded-lg p-space-lg flex flex-col justify-between space-y-space-md shadow-sm">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="w-7 h-7 rounded bg-surface-container-high text-error flex items-center justify-center font-label-md text-label-md font-bold">{"04"}</span>
                        {" "}
                        <span className="material-symbols-outlined text-error text-[20px]">{"gavel"}</span>
                      </div>
                      <h5 className="font-headline-sm text-headline-sm text-on-surface text-[17px] mb-1">{"Cam Kết Thanh Toán 24H"}</h5>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        {" Người thắng cuộc phải hoàn tất chuyển khoản trong 24 giờ. Trường hợp bỏ đấu sẽ bị khấu trừ "}
                        <strong className="text-error font-semibold">{"-10 điểm uy tín"}</strong>
                        {" và hạn chế tài khoản. "}
                      </p>
                    </div>
                    <div className="pt-space-sm bg-surface-container-low p-space-sm rounded text-center">
                      <span className="font-label-sm text-label-sm text-error font-medium">{"Kỷ luật nghiêm ngặt"}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin mt-12 mb-4">
              <div className="bg-surface-container-lowest/60 rounded-lg p-space-md text-center flex flex-col sm:flex-row items-center justify-center gap-2">
                <span className="material-symbols-outlined text-outline text-[18px]">{"info"}</span>
                <p className="font-label-sm text-label-sm text-outline tracking-wider uppercase">{" Thuế chưa tính trong demo • Chứng từ demo — không phải hóa đơn điện tử hợp pháp "}</p>
              </div>
            </div>
          </div>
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
            <p className="font-label-sm text-label-sm text-outline tracking-wider uppercase text-center">{"Chứng từ demo — không phải hóa đơn điện tử hợp pháp"}</p>
          </div>
        </div>
      </footer>
    </div>);
}
