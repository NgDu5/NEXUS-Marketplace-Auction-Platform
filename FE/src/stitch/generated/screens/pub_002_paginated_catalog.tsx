/* GENERATED from designs/stitch/source/pub_002_paginated_catalog/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 520e57a354c68a34 */
/* eslint-disable */
export const meta = {"id":"pub_002_paginated_catalog","label":"Bộ Sưu Tập Giám Tuyển — Sản Phẩm Cố Định","title":"NEXUS — Midnight Auction"} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface-container-lowest text-on-surface antialiased min-h-screen relative selection:bg-primary-container selection:text-on-primary-container" data-screen="pub_002_paginated_catalog">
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
          <div className="max-w-[1440px] mx-auto w-full px-gutter md:px-margin py-space-xl flex flex-col gap-space-xl">
            <div className="flex flex-wrap items-center justify-between gap-y-space-sm">
              <nav aria-label="Breadcrumb" className="flex items-center gap-space-xs font-label-md text-label-md text-on-surface-variant">
                <a className="hover:text-primary transition-colors" href="#">{"Trang chủ"}</a>
                {" "}
                <span className="material-symbols-outlined text-[14px] text-outline">{"chevron_right"}</span>
                {" "}
                <a className="hover:text-primary transition-colors" href="#">{"Danh mục sản phẩm"}</a>
                {" "}
                <span className="material-symbols-outlined text-[14px] text-outline">{"chevron_right"}</span>
                {" "}
                <span className="text-on-surface font-medium">{"Tất cả tác phẩm đang mở bán"}</span>
              </nav>
              <div className="flex items-center gap-space-sm bg-surface-container-low px-3 py-1.5 rounded-full shadow-sm">
                <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
                {" "}
                <span className="font-label-sm text-label-sm text-tertiary tracking-wider uppercase">{"Kho lưu trữ mở • Giao ngay"}</span>
              </div>
            </div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md pb-space-lg">
              <div className="flex flex-col gap-space-xs max-w-3xl">
                <div className="flex items-center gap-2">
                  <span className="font-label-sm text-label-sm uppercase tracking-[0.2em] text-primary">{"Mua ngay cố định • Đợt A"}</span>
                  {" "}
                  <span className="px-2 py-0.5 rounded bg-surface-container-high text-outline text-[11px] font-label-sm">{"Bảo hộ 7 ngày"}</span>
                </div>
                <h1 className="font-headline-xl text-headline-xl text-on-surface tracking-tight">{" Bộ Sưu Tập Giám Tuyển — Sản Phẩm Cố Định "}</h1>
                <p className="font-body-md text-body-md text-on-surface-variant">{"Hiện vật thủ công và thiết bị quang học cổ điển. Thông tin và ảnh do người bán cung cấp; bài đăng đã được duyệt online."}</p>
              </div>
              <div className="flex items-center gap-space-xs text-right shrink-0">
                <span className="font-label-md text-label-md text-outline">{"Hiển thị"}</span>
                {" "}
                <span className="font-label-lg text-label-lg text-primary font-bold">{"12 tác phẩm"}</span>
                {" "}
                <span className="font-label-md text-label-md text-outline">{"(Bài đăng duyệt online)"}</span>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-md items-center bg-surface-container-low p-space-md rounded-xl shadow-md">
              <div className="lg:col-span-8 relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline text-[20px]">{"search"}</span>
                {" "}
                <input className="w-full pl-12 pr-4 py-3 bg-surface-container rounded-lg font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container-high transition-colors" placeholder="Tìm kiếm theo tên tác phẩm, mã SKU hoặc nhà bán..." type="text" defaultValue=""/>
              </div>
              <div className="lg:col-span-4 flex items-center justify-end gap-space-sm">
                <span className="font-label-md text-label-md text-on-surface-variant shrink-0">{"Sắp xếp:"}</span>
                <div className="relative w-full sm:w-60">
                  <select className="w-full appearance-none bg-surface-container text-on-surface font-label-md text-label-md py-3 pl-3.5 pr-9 rounded-lg focus:outline-none cursor-pointer" defaultValue="newest">
                    <option value="newest">{"Mới nhất"}</option>
                    <option value="price_asc">{"Giá tăng dần"}</option>
                    <option value="price_desc">{"Giá giảm dần"}</option>
                    <option value="seller_rep">{"Điểm uy tín nhà bán"}</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-outline text-[18px]">{"expand_more"}</span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-space-xs font-label-sm text-label-sm">
              <span className="text-outline uppercase tracking-wider py-1 mr-1">{"Bộ lọc kích hoạt:"}</span>
              {" "}
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-high text-on-surface">
                <span className="">{"Gốm nghệ thuật"}</span>
                {" "}
                <button className="text-outline hover:text-on-surface" type="button">
                  <span className="material-symbols-outlined text-[14px]">{"close"}</span>
                </button>
              </span>
              {" "}
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-high text-on-surface">
                <span className="">{"Atelier Mộc + Analog House"}</span>
                {" "}
                <button className="text-outline hover:text-on-surface" type="button">
                  <span className="material-symbols-outlined text-[14px]">{"close"}</span>
                </button>
              </span>
              {" "}
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-high text-on-surface">
                <span className="">{"Kèm chứng thư giám định"}</span>
                {" "}
                <button className="text-outline hover:text-on-surface" type="button">
                  <span className="material-symbols-outlined text-[14px]">{"close"}</span>
                </button>
              </span>
              {" "}
              <button className="text-primary hover:underline ml-2" type="button">{"Xóa tất cả bộ lọc"}</button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
              <aside className="lg:col-span-3 flex flex-col gap-space-lg bg-surface-container-low p-space-lg rounded-xl shadow-sm">
                <div className="flex items-center justify-between pb-space-sm">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[20px]">{"tune"}</span>
                    {" "}
                    <span className="font-headline-sm text-headline-sm text-on-surface">{"Bộ lọc tác phẩm"}</span>
                  </div>
                  <span className="font-label-sm text-label-sm text-primary uppercase cursor-pointer hover:underline">{"Mặc định"}</span>
                </div>
                <div className="flex flex-col gap-space-xs">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline mb-1">{"Phân loại tác phẩm"}</span>
                  {" "}
                  <button className="flex items-center justify-between w-full p-2 rounded-lg bg-surface-container text-primary font-label-md text-label-md text-left transition-colors" type="button">
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px]">{"verified"}</span>
                      {" Gốm nghệ thuật "}
                    </span>
                    {" "}
                    <span className="text-xs px-2 py-0.5 rounded bg-surface-container-highest text-primary">{"06"}</span>
                  </button>
                  {" "}
                  <button className="flex items-center justify-between w-full p-2 rounded-lg hover:bg-surface-container/60 text-on-surface-variant font-label-md text-label-md text-left transition-colors" type="button">
                    <span className="flex items-center gap-2 pl-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-outline"></span>
                      {" Thiết bị nhiếp ảnh cổ "}
                    </span>
                    {" "}
                    <span className="text-xs text-outline">{"04"}</span>
                  </button>
                  {" "}
                  <button className="flex items-center justify-between w-full p-2 rounded-lg hover:bg-surface-container/60 text-on-surface-variant font-label-md text-label-md text-left transition-colors" type="button">
                    <span className="flex items-center gap-2 pl-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-outline"></span>
                      {" Phụ kiện thủ công & Đồ da "}
                    </span>
                    {" "}
                    <span className="text-xs text-outline">{"02"}</span>
                  </button>
                </div>
                <div className="flex flex-col gap-space-sm">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Nhà bán xác thực"}</span>
                  {" "}
                  <label className="flex items-center justify-between cursor-pointer group p-1">
                    <div className="flex items-center gap-space-sm">
                      <input defaultChecked className="w-4 h-4 rounded bg-surface-container text-primary focus:ring-0 focus:outline-none accent-primary cursor-pointer" type="checkbox"/>
                      {" "}
                      <span className="font-body-sm text-body-sm text-on-surface group-hover:text-primary transition-colors">{"Atelier Mộc"}</span>
                    </div>
                    <span className="font-label-sm text-label-sm text-primary-container bg-primary-container/10 px-1.5 py-0.5 rounded">{"82.00 đ"}</span>
                  </label>
                  {" "}
                  <label className="flex items-center justify-between cursor-pointer group p-1">
                    <div className="flex items-center gap-space-sm">
                      <input defaultChecked className="w-4 h-4 rounded bg-surface-container text-primary focus:ring-0 focus:outline-none accent-primary cursor-pointer" type="checkbox"/>
                      {" "}
                      <span className="font-body-sm text-body-sm text-on-surface group-hover:text-primary transition-colors">{"Analog House"}</span>
                    </div>
                    <span className="font-label-sm text-label-sm text-secondary bg-secondary-container/40 px-1.5 py-0.5 rounded">{"76.00 đ"}</span>
                  </label>
                </div>
                <div className="flex flex-col gap-space-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Khoảng giá (VND)"}</span>
                    {" "}
                    <span className="font-label-xs text-label-sm text-primary">{"Tự chọn"}</span>
                  </div>
                  <div className="flex flex-col gap-2 py-2">
                    <div className="relative w-full h-1.5 bg-surface-container-highest rounded-full">
                      <div className="absolute left-0 right-1/4 h-full bg-primary rounded-full"></div>
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-primary shadow cursor-pointer"></div>
                      <div className="absolute right-1/4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-primary shadow cursor-pointer"></div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col bg-surface-container p-2 rounded">
                      <span className="text-[10px] uppercase font-label-sm text-outline">{"Từ"}</span>
                      {" "}
                      <input className="bg-transparent font-label-md text-label-md text-on-surface focus:outline-none w-full" type="text" defaultValue="200.000 ₫"/>
                    </div>
                    <div className="flex flex-col bg-surface-container p-2 rounded">
                      <span className="text-[10px] uppercase font-label-sm text-outline">{"Đến"}</span>
                      {" "}
                      <input className="bg-transparent font-label-md text-label-md text-on-surface focus:outline-none w-full" type="text" defaultValue="20.000.000 ₫"/>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-space-sm">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Ưu đãi độc quyền"}</span>
                  {" "}
                  <label className="flex items-start gap-space-sm cursor-pointer group p-1">
                    <input className="w-4 h-4 mt-0.5 rounded bg-surface-container text-primary accent-primary cursor-pointer" type="checkbox"/>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface group-hover:text-primary transition-colors">
                      {"Trợ giá vận chuyển sàn 30k "}
                      <span className="text-on-surface-variant block text-xs">{"(đơn hàng từ 1.000.000 ₫)"}</span>
                    </span>
                  </label>
                </div>
                <div className="flex flex-col gap-space-sm">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Tình trạng & Chứng thư"}</span>
                  {" "}
                  <label className="flex items-center gap-space-sm cursor-pointer group p-1">
                    <input defaultChecked className="w-4 h-4 rounded bg-surface-container text-primary accent-primary cursor-pointer" type="checkbox"/>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface group-hover:text-primary transition-colors">{"Tác phẩm đơn bản nguyên bản"}</span>
                  </label>
                  {" "}
                  <label className="flex items-center gap-space-sm cursor-pointer group p-1">
                    <input defaultChecked className="w-4 h-4 rounded bg-surface-container text-primary accent-primary cursor-pointer" type="checkbox"/>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface group-hover:text-primary transition-colors">{"Kèm tài liệu xác thực từ người bán"}</span>
                  </label>
                </div>
                <div className="p-space-md rounded-lg bg-surface-container-highest/40 flex flex-col gap-space-xs mt-2">
                  <div className="flex items-center gap-2 text-primary">
                    <span className="material-symbols-outlined text-[18px]">{"lock_clock"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm font-semibold uppercase">{"Lưu ý đấu giá"}</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{"LƯU Ý ĐẤU GIÁ: Hiện vật AUC-001 (Leica M6) đang trong phiên đấu giá trực tiếp, không hỗ trợ mua ngay cố định."}</p>
                </div>
              </aside>
              <section className="lg:col-span-9 flex flex-col gap-space-xl">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-space-lg">
                  <article className="flex flex-col bg-surface-container rounded-xl overflow-hidden group shadow-md hover:shadow-xl transition-all duration-300">
                    <div className="relative w-full aspect-square bg-surface-container-high overflow-hidden">
                      <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" data-alt="A dark and moody studio photograph of an authentic Japanese wabi-sabi tea bowl chawan named CER-001. Deep turquoise and mottled crackle glaze with earthy raw clay foot. Shot on a dark slate stone surface under subtle warm spotlight highlighting texture and ceramic crackles, dramatic midnight auction salon aesthetic." src="/assets/stitch/remote/425921fad26ab82c.webp" alt="A dark and moody studio photograph of an authentic Japanese wabi-sabi tea bowl chawan named CER-001. Deep turquoise and mottled crackle glaze with earthy raw clay foot. Shot on a dark slate stone surface under subtle warm spotlight highlighting texture and ceramic crackles, dramatic midnight auction salon aesthetic." loading="lazy"/>
                      <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-transparent to-transparent opacity-80"></div>
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                        <span className="px-2 py-0.5 rounded bg-surface-container-lowest/80 backdrop-blur text-primary font-label-sm text-label-sm">{"SKU: CER-001"}</span>
                        {" "}
                        <span className="px-2 py-0.5 rounded bg-tertiary-container/30 text-tertiary font-label-sm text-label-sm">{"Bài đăng duyệt online"}</span>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-on-surface">
                        <span className="font-label-sm text-label-sm bg-primary/20 text-primary px-2 py-0.5 rounded">{"Mã MOC100 (-100k)"}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm text-outline">{"Kho nhà bán (Default Warehouse HCM, 01 chiếc)"}</span>
                      </div>
                    </div>
                    <div className="p-space-lg flex flex-col flex-1 justify-between gap-space-md">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                          <span className="text-primary-container font-medium">{"Atelier Mộc"}</span>
                          {" "}
                          <span className="flex items-center gap-1 text-outline">
                            <span className="material-symbols-outlined text-[14px]">{"star"}</span>
                            {" 82.00"}
                          </span>
                        </div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface line-clamp-1 group-hover:text-primary transition-colors">{"Chén gốm Chawan men ngọc"}</h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">{" Tác phẩm nung củi truyền thống, lớp men rạn ngọc lam sẫm phủ trên thân gốm dày dặn mang triết lý wabi-sabi. "}</p>
                      </div>
                      <div className="pt-space-sm flex flex-col gap-space-sm">
                        <div className="flex items-baseline justify-between">
                          <span className="font-label-sm text-label-sm text-outline">{"Giá niêm yết:"}</span>
                          {" "}
                          <span className="font-headline-sm text-headline-sm text-primary font-semibold">{"1.200.000 ₫"}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button className="py-2.5 px-3 rounded-lg bg-surface-container-highest hover:bg-surface-bright text-on-surface font-label-md text-label-md flex items-center justify-center gap-1 transition-colors" type="button">
                            <span className="material-symbols-outlined text-[16px]">{"visibility"}</span>
                            {" Chi tiết "}
                          </button>
                          {" "}
                          <button className="py-2.5 px-3 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md uppercase tracking-wider font-semibold flex items-center justify-center gap-1 transition-colors" type="button">
                            <span className="material-symbols-outlined text-[16px]">{"shopping_bag"}</span>
                            {" Mua ngay "}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                  <article className="flex flex-col bg-surface-container rounded-xl overflow-hidden group shadow-md hover:shadow-xl transition-all duration-300">
                    <div className="relative w-full aspect-square bg-surface-container-high overflow-hidden">
                      <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" data-alt="Extreme close-up shot of an artisanal camera strap STR-001 made of rich cognac full-grain saddle leather with solid brass ring and waxed hand-stitched detailing. Laid diagonally on a dark textured charcoal background with subtle chiaroscuro light reflection on the leather patina." src="/assets/stitch/remote/b2bc2dc90d89bfdc.webp" alt="Extreme close-up shot of an artisanal camera strap STR-001 made of rich cognac full-grain saddle leather with solid brass ring and waxed hand-stitched detailing. Laid diagonally on a dark textured charcoal background with subtle chiaroscuro light reflection on the leather patina." loading="lazy"/>
                      <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-transparent to-transparent opacity-80"></div>
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                        <span className="px-2 py-0.5 rounded bg-surface-container-lowest/80 backdrop-blur text-primary font-label-sm text-label-sm">{"SKU: STR-001"}</span>
                        {" "}
                        <span className="px-2 py-0.5 rounded bg-secondary-container/40 text-secondary font-label-sm text-label-sm">{"Thủ công"}</span>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-on-surface">
                        <span className="font-label-sm text-label-sm text-tertiary">{"Phí vận chuyển mô phỏng GHN: 25.000 ₫"}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm text-outline">{"Kho nhà bán"}</span>
                      </div>
                    </div>
                    <div className="p-space-lg flex flex-col flex-1 justify-between gap-space-md">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                          <span className="text-secondary font-medium">{"Analog House"}</span>
                          {" "}
                          <span className="flex items-center gap-1 text-outline">
                            <span className="material-symbols-outlined text-[14px]">{"star"}</span>
                            {" 76.00"}
                          </span>
                        </div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface line-clamp-1 group-hover:text-primary transition-colors">{"Dây đeo Da Saddle Full-grain"}</h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">{" Da thuộc thực vật khâu tay chỉ sáp Nhật Bản, móc khoen đồng thau chống xước thân máy ảnh rangefinder. "}</p>
                      </div>
                      <div className="pt-space-sm flex flex-col gap-space-sm">
                        <div className="flex items-baseline justify-between">
                          <span className="font-label-sm text-label-sm text-outline">{"Giá niêm yết:"}</span>
                          {" "}
                          <span className="font-headline-sm text-headline-sm text-primary font-semibold">{"300.000 ₫"}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button className="py-2.5 px-3 rounded-lg bg-surface-container-highest hover:bg-surface-bright text-on-surface font-label-md text-label-md flex items-center justify-center gap-1 transition-colors" type="button">
                            <span className="material-symbols-outlined text-[16px]">{"visibility"}</span>
                            {" Chi tiết "}
                          </button>
                          {" "}
                          <button className="py-2.5 px-3 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md uppercase tracking-wider font-semibold flex items-center justify-center gap-1 transition-colors" type="button">
                            <span className="material-symbols-outlined text-[16px]">{"shopping_bag"}</span>
                            {" Mua ngay "}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                  <article className="flex flex-col bg-surface-container rounded-xl overflow-hidden group shadow-md hover:shadow-xl transition-all duration-300">
                    <div className="relative w-full aspect-square bg-surface-container-high overflow-hidden">
                      <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" data-alt="Editorial still life of an antique 20th century Bat Trang brown glazed ceramic tea cup with fine crackle glaze pattern. Dark moody lighting, resting on burnt wood tabletop with gentle steam rising in the shadowy background, antique Asian ceramic craftsmanship." src="/assets/stitch/remote/2751a035a30f6689.webp" alt="Editorial still life of an antique 20th century Bat Trang brown glazed ceramic tea cup with fine crackle glaze pattern. Dark moody lighting, resting on burnt wood tabletop with gentle steam rising in the shadowy background, antique Asian ceramic craftsmanship." loading="lazy"/>
                      <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-transparent to-transparent opacity-80"></div>
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                        <span className="px-2 py-0.5 rounded bg-surface-container-lowest/80 backdrop-blur text-primary font-label-sm text-label-sm">{"SKU: CER-002"}</span>
                        {" "}
                        <span className="px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">{"Cổ vật"}</span>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-on-surface">
                        <span className="font-label-sm text-label-sm text-outline">{"Giám định: Đạt"}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm text-outline">{"Kho: 01 chiếc"}</span>
                      </div>
                    </div>
                    <div className="p-space-lg flex flex-col flex-1 justify-between gap-space-md">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                          <span className="text-primary-container font-medium">{"Atelier Mộc"}</span>
                          {" "}
                          <span className="flex items-center gap-1 text-outline">
                            <span className="material-symbols-outlined text-[14px]">{"star"}</span>
                            {" 82.00"}
                          </span>
                        </div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface line-clamp-1 group-hover:text-primary transition-colors">{" Tách trà men rạn hoa nâu CER-002 "}</h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">{" Dòng gốm Bát Tràng phục hưng thế kỷ 20, họa tiết cúc dây viền nâu trầm, độ nguyên vẹn 99% kèm hộp nhung. "}</p>
                      </div>
                      <div className="pt-space-sm flex flex-col gap-space-sm">
                        <div className="flex items-baseline justify-between">
                          <span className="font-label-sm text-label-sm text-outline">{"Giá niêm yết:"}</span>
                          {" "}
                          <span className="font-headline-sm text-headline-sm text-primary font-semibold">{"850.000 ₫"}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button className="py-2.5 px-3 rounded-lg bg-surface-container-highest hover:bg-surface-bright text-on-surface font-label-md text-label-md flex items-center justify-center gap-1 transition-colors" type="button">
                            <span className="material-symbols-outlined text-[16px]">{"visibility"}</span>
                            {" Chi tiết "}
                          </button>
                          {" "}
                          <button className="py-2.5 px-3 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md uppercase tracking-wider font-semibold flex items-center justify-center gap-1 transition-colors" type="button">
                            <span className="material-symbols-outlined text-[16px]">{"shopping_bag"}</span>
                            {" Mua ngay "}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                  <article className="flex flex-col bg-surface-container rounded-xl overflow-hidden group shadow-md hover:shadow-xl transition-all duration-300">
                    <div className="relative w-full aspect-square bg-surface-container-high overflow-hidden">
                      <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" data-alt="A vintage black Summicron-M 50mm f2 lens resting on black velvet in a moody antique collector display case. Multi-coated optical glass reflecting faint purple and amber tones, sharp metallic knurled focus ring, luxury optical instrument collector aesthetics." src="/assets/stitch/remote/693e3414294336ef.webp" alt="A vintage black Summicron-M 50mm f2 lens resting on black velvet in a moody antique collector display case. Multi-coated optical glass reflecting faint purple and amber tones, sharp metallic knurled focus ring, luxury optical instrument collector aesthetics." loading="lazy"/>
                      <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-transparent to-transparent opacity-80"></div>
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                        <span className="px-2 py-0.5 rounded bg-surface-container-lowest/80 backdrop-blur text-primary font-label-sm text-label-sm">{"SKU: CAM-002"}</span>
                        {" "}
                        <span className="px-2 py-0.5 rounded bg-primary-container/20 text-primary font-label-sm text-label-sm">{"Hiếm"}</span>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-on-surface">
                        <span className="font-label-sm text-label-sm text-primary">{"Thông tin do người bán cung cấp"}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm text-outline">{"Kho: 01 chiếc"}</span>
                      </div>
                    </div>
                    <div className="p-space-lg flex flex-col flex-1 justify-between gap-space-md">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                          <span className="text-secondary font-medium">{"Analog House"}</span>
                          {" "}
                          <span className="flex items-center gap-1 text-outline">
                            <span className="material-symbols-outlined text-[14px]">{"star"}</span>
                            {" 76.00"}
                          </span>
                        </div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface line-clamp-1 group-hover:text-primary transition-colors">{" Ống kính Summicron-M 50mm f/2 "}</h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">{" Phiên bản v4 black anodized, kính hoàn hảo không mốc xước, đi kèm nắp trước sau nguyên bản & hood rút. "}</p>
                      </div>
                      <div className="pt-space-sm flex flex-col gap-space-sm">
                        <div className="flex items-baseline justify-between">
                          <span className="font-label-sm text-label-sm text-outline">{"Giá niêm yết:"}</span>
                          {" "}
                          <span className="font-headline-sm text-headline-sm text-primary font-semibold">{"24.500.000 ₫"}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button className="py-2.5 px-3 rounded-lg bg-surface-container-highest hover:bg-surface-bright text-on-surface font-label-md text-label-md flex items-center justify-center gap-1 transition-colors" type="button">
                            <span className="material-symbols-outlined text-[16px]">{"visibility"}</span>
                            {" Chi tiết "}
                          </button>
                          {" "}
                          <button className="py-2.5 px-3 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md uppercase tracking-wider font-semibold flex items-center justify-center gap-1 transition-colors" type="button">
                            <span className="material-symbols-outlined text-[16px]">{"shopping_bag"}</span>
                            {" Mua ngay "}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                  <article className="flex flex-col bg-surface-container rounded-xl overflow-hidden group shadow-md hover:shadow-xl transition-all duration-300">
                    <div className="relative w-full aspect-square bg-surface-container-high overflow-hidden">
                      <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" data-alt="An artisanal hand-thrown wood-fired ceramic plate CER-003 with organic natural wood ash glaze dripping patterns. Textured coarse stoneware with dark mineral spots, captured on a dark matte concrete background with soft raking side lighting." src="/assets/stitch/remote/dff998dd2e7921a6.webp" alt="An artisanal hand-thrown wood-fired ceramic plate CER-003 with organic natural wood ash glaze dripping patterns. Textured coarse stoneware with dark mineral spots, captured on a dark matte concrete background with soft raking side lighting." loading="lazy"/>
                      <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-transparent to-transparent opacity-80"></div>
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                        <span className="px-2 py-0.5 rounded bg-surface-container-lowest/80 backdrop-blur text-primary font-label-sm text-label-sm">{"SKU: CER-003"}</span>
                        {" "}
                        <span className="px-2 py-0.5 rounded bg-tertiary-container/30 text-tertiary font-label-sm text-label-sm">{"Vuốt tay"}</span>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-on-surface">
                        <span className="font-label-sm text-label-sm text-outline">{"Đường kính: 24cm"}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm text-outline">{"Kho: 01 chiếc"}</span>
                      </div>
                    </div>
                    <div className="p-space-lg flex flex-col flex-1 justify-between gap-space-md">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                          <span className="text-primary-container font-medium">{"Atelier Mộc"}</span>
                          {" "}
                          <span className="flex items-center gap-1 text-outline">
                            <span className="material-symbols-outlined text-[14px]">{"star"}</span>
                            {" 82.00"}
                          </span>
                        </div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface line-clamp-1 group-hover:text-primary transition-colors">{" Đĩa gốm mộc vuốt tay men tro CER-003 "}</h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">{" Tạo hình bất đối xứng tự nhiên, tinh thể tro gỗ đọng hạt tạo hiệu ứng tuyết sương huyền bí trên nền đất sẫm. "}</p>
                      </div>
                      <div className="pt-space-sm flex flex-col gap-space-sm">
                        <div className="flex items-baseline justify-between">
                          <span className="font-label-sm text-label-sm text-outline">{"Giá niêm yết:"}</span>
                          {" "}
                          <span className="font-headline-sm text-headline-sm text-primary font-semibold">{"1.650.000 ₫"}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button className="py-2.5 px-3 rounded-lg bg-surface-container-highest hover:bg-surface-bright text-on-surface font-label-md text-label-md flex items-center justify-center gap-1 transition-colors" type="button">
                            <span className="material-symbols-outlined text-[16px]">{"visibility"}</span>
                            {" Chi tiết "}
                          </button>
                          {" "}
                          <button className="py-2.5 px-3 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md uppercase tracking-wider font-semibold flex items-center justify-center gap-1 transition-colors" type="button">
                            <span className="material-symbols-outlined text-[16px]">{"shopping_bag"}</span>
                            {" Mua ngay "}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                  <article className="flex flex-col bg-surface-container rounded-xl overflow-hidden group shadow-md hover:shadow-xl transition-all duration-300">
                    <div className="relative w-full aspect-square bg-surface-container-high overflow-hidden">
                      <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" data-alt="Handcrafted custom veg-tan leather half case for vintage Leica camera SKU STR-002. Deep espresso brown leather with fine edge finishing, embossed signature stamp, placed beside brass vintage camera tools on dark charred oak table." src="/assets/stitch/remote/cdaed606e7677ed6.webp" alt="Handcrafted custom veg-tan leather half case for vintage Leica camera SKU STR-002. Deep espresso brown leather with fine edge finishing, embossed signature stamp, placed beside brass vintage camera tools on dark charred oak table." loading="lazy"/>
                      <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-transparent to-transparent opacity-80"></div>
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                        <span className="px-2 py-0.5 rounded bg-surface-container-lowest/80 backdrop-blur text-primary font-label-sm text-label-sm">{"SKU: STR-002"}</span>
                        {" "}
                        <span className="px-2 py-0.5 rounded bg-secondary-container/40 text-secondary font-label-sm text-label-sm">{"Custom"}</span>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-on-surface">
                        <span className="font-label-sm text-label-sm text-tertiary">{"Bảo vệ đáy máy 100%"}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm text-outline">{"Kho: 01 chiếc"}</span>
                      </div>
                    </div>
                    <div className="p-space-lg flex flex-col flex-1 justify-between gap-space-md">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                          <span className="text-secondary font-medium">{"Analog House"}</span>
                          {" "}
                          <span className="flex items-center gap-1 text-outline">
                            <span className="material-symbols-outlined text-[14px]">{"star"}</span>
                            {" 76.00"}
                          </span>
                        </div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface line-clamp-1 group-hover:text-primary transition-colors">{" Bao da Veg-tan Leica M STR-002 "}</h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">{" Thiết kế ôm sát thân máy Leica M2/M3/M4/M6, lót nhung mềm chống cọ xát và ốc vặn tripod bằng đồng nguyên khối. "}</p>
                      </div>
                      <div className="pt-space-sm flex flex-col gap-space-sm">
                        <div className="flex items-baseline justify-between">
                          <span className="font-label-sm text-label-sm text-outline">{"Giá niêm yết:"}</span>
                          {" "}
                          <span className="font-headline-sm text-headline-sm text-primary font-semibold">{"650.000 ₫"}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button className="py-2.5 px-3 rounded-lg bg-surface-container-highest hover:bg-surface-bright text-on-surface font-label-md text-label-md flex items-center justify-center gap-1 transition-colors" type="button">
                            <span className="material-symbols-outlined text-[16px]">{"visibility"}</span>
                            {" Chi tiết "}
                          </button>
                          {" "}
                          <button className="py-2.5 px-3 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md uppercase tracking-wider font-semibold flex items-center justify-center gap-1 transition-colors" type="button">
                            <span className="material-symbols-outlined text-[16px]">{"shopping_bag"}</span>
                            {" Mua ngay "}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-space-md pt-space-lg">
                  <div className="flex items-center gap-2">
                    <button className="px-4 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-outline hover:text-on-surface font-label-md text-label-md transition-colors flex items-center gap-1" type="button">
                      <span className="material-symbols-outlined text-[16px]">{"chevron_left"}</span>
                      {" Trang trước "}
                    </button>
                    <div className="flex items-center gap-1">
                      <button className="w-9 h-9 rounded-lg bg-primary text-on-primary font-label-md text-label-md font-bold" type="button">{"1"}</button>
                      {" "}
                      <button className="w-9 h-9 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface-variant font-label-md text-label-md" type="button">{"2"}</button>
                      {" "}
                      <button className="w-9 h-9 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface-variant font-label-md text-label-md" type="button">{"3"}</button>
                    </div>
                    <button className="px-4 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface font-label-md text-label-md transition-colors flex items-center gap-1" type="button">
                      {" Trang sau "}
                      <span className="material-symbols-outlined text-[16px]">{"chevron_right"}</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-space-xs text-outline text-right">
                    <span className="material-symbols-outlined text-[18px] text-primary">{"verified_user"}</span>
                    <p className="font-body-sm text-body-sm">
                      {"Thời hạn mở khiếu nại bảo vệ 7 ngày từ khi nhận hàng. "}
                      <span className="text-on-surface-variant">{"Thuế chưa tính trong demo. CHỨNG TỪ DEMO — KHÔNG PHẢI HÓA ĐƠN ĐIỆN TỬ HỢP PHÁP."}</span>
                    </p>
                  </div>
                </div>
              </section>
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
