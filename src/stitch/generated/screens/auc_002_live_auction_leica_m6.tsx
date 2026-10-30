/* GENERATED from designs/stitch/source/auc_002_live_auction_leica_m6/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 3e83a3dda8ab715b */
/* eslint-disable */
export const meta = {"id":"auc_002_live_auction_leica_m6","label":"Leica M6 Classic (Black Chrome)","title":"NEXUS — Midnight Auction"} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface-container-lowest text-on-surface antialiased min-h-screen relative selection:bg-primary-container selection:text-on-primary-container" data-screen="auc_002_live_auction_leica_m6">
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
          <div className="max-w-[1440px] mx-auto w-full px-gutter py-space-xl flex flex-col gap-space-xl">
            <header className="w-full bg-surface-container-low rounded-xl p-space-lg shadow-md flex flex-col lg:flex-row items-start lg:items-center justify-between gap-space-lg">
              <div className="flex flex-wrap items-center gap-space-md">
                <div className="flex items-center gap-space-sm bg-surface-container-highest px-3 py-1.5 rounded">
                  <span className="material-symbols-outlined text-primary text-[16px]">{"sensors"}</span>
                  <span className="font-label-lg text-label-lg text-primary font-bold tracking-wider uppercase">{"Phiên Trực Tiếp"}</span>
                </div>
                <div className="flex items-center gap-space-sm bg-surface-container-highest px-3 py-1.5 rounded">
                  <span className="font-label-sm text-label-sm uppercase text-outline tracking-wider">{"SKU"}</span>
                  {" "}
                  <span className="font-label-lg text-label-lg text-on-surface">{"CAM-001"}</span>
                </div>
                <div className="inline-flex items-center gap-2 bg-tertiary-container/20 px-3 py-1.5 rounded">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tertiary opacity-75"></span>
                    {" "}
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-tertiary"></span>
                  </span>
                  {" "}
                  <span className="font-label-sm text-label-sm text-tertiary uppercase font-semibold tracking-wider">{"Đang đấu giá (Active)"}</span>
                </div>
                <div className="flex items-center gap-2 pl-2">
                  <span className="material-symbols-outlined text-outline text-[18px]">{"verified_user"}</span>
                  {" "}
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    {"Nhà bán: "}
                    <strong className="text-on-surface font-medium">{"Analog House"}</strong>
                  </span>
                  {" "}
                  <span className="font-label-sm text-label-sm text-primary-container bg-surface-container px-2 py-0.5 rounded">{"Uy tín: 76.00"}</span>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-space-md w-full lg:w-auto bg-surface-container px-4 py-2.5 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary text-[22px]">{"timer"}</span>
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm uppercase text-on-surface-variant leading-none">{"Thời gian còn lại"}</span>
                    {" "}
                    <span className="font-headline-md text-headline-md text-primary font-bold tracking-widest tabular-nums mt-0.5" id="countdown-timer">{"00:01:41"}</span>
                  </div>
                </div>
                <div className="sm:border-l sm:border-surface-variant/40 sm:pl-space-md flex items-center gap-2 text-primary-fixed-dim">
                  <span className="material-symbols-outlined text-[16px] text-primary">{"security_update_warning"}</span>
                  <p className="font-label-sm text-label-sm text-on-surface-variant max-w-[280px] leading-tight">
                    {" Kích hoạt gia hạn khi có giá phút chót "}
                    <strong className="text-primary">{"+5 phút"}</strong>
                    {" nếu có lượt ra giá mới ở 120s cuối. "}
                  </p>
                </div>
              </div>
            </header>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
              <section className="lg:col-span-7 flex flex-col gap-space-xl">
                <div className="relative bg-surface-container-low rounded-xl overflow-hidden shadow-xl group">
                  <div className="relative w-full aspect-[4/3] bg-surface-container-lowest flex items-center justify-center overflow-hidden">
                    <img className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" data-alt="Vintage Leica M6 classic black chrome rangefinder camera with 50mm Summicron lens resting on a dark tactile slate surface surrounded by analog film canisters in soft cinematic moody studio lighting." id="main-lot-image" src="/assets/stitch/remote/68adc2a586d62ceb.webp" alt="Vintage Leica M6 classic black chrome rangefinder camera with 50mm Summicron lens resting on a dark tactile slate surface surrounded by analog film canisters in soft cinematic moody studio lighting." loading="lazy"/>
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-container-low via-transparent to-black/30 pointer-events-none"></div>
                    <div className="absolute top-4 left-4 flex flex-col gap-2">
                      <span className="bg-surface/90 backdrop-blur-md px-3 py-1 rounded font-label-sm text-label-sm text-on-surface uppercase tracking-widest flex items-center gap-1.5 shadow">
                        <span className="material-symbols-outlined text-[14px] text-tertiary">{"verified"}</span>
                        {" Thông tin và ảnh do người bán cung cấp; bài đăng đã được duyệt online. Tài liệu kèm theo do người bán xác thực."}
                      </span>
                      {" "}
                      <span className="bg-surface-container-highest/80 backdrop-blur-md px-2.5 py-0.5 rounded font-label-sm text-label-sm text-outline tracking-wider">{" Số máy: #2198042 • Khắc Wetzlar "}</span>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                      <div>
                        <span className="font-label-sm text-label-sm text-primary uppercase tracking-widest">{"LÔ 01 • THIẾT BỊ QUANG HỌC"}</span>
                        <h1 className="font-headline-lg text-headline-lg text-on-surface font-semibold drop-shadow">{"Leica M6 Classic (Black Chrome)"}</h1>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">{"Kèm ống kính Summicron-M 50mm f/2 & Hộp da gốc 1984"}</p>
                      </div>
                      <button className="bg-surface/80 hover:bg-surface text-on-surface p-2 rounded-full backdrop-blur-md transition-colors" title="Phóng to ảnh" type="button">
                        <span className="material-symbols-outlined text-[20px]">{"zoom_in"}</span>
                      </button>
                    </div>
                  </div>
                  <div className="p-space-md bg-surface-container flex items-center justify-between gap-space-sm">
                    <div className="flex items-center gap-space-sm overflow-x-auto pb-1">
                      <button className="w-16 h-12 rounded overflow-hidden shadow-sm relative shrink-0 ring-1 ring-primary/40" type="button">
                        <img className="w-full h-full object-cover" data-alt="Front view angle of Leica M6 showing rangefinder windows and iconic red dot emblem in dramatic dark ambient setting" src="/assets/stitch/remote/ee2a7decadbf7c50.webp" alt="Front view angle of Leica M6 showing rangefinder windows and iconic red dot emblem in dramatic dark ambient setting" loading="lazy"/>
                      </button>
                      {" "}
                      <button className="w-16 h-12 rounded overflow-hidden shadow-sm relative shrink-0 opacity-70 hover:opacity-100 transition-opacity" type="button">
                        <img className="w-full h-full object-cover" data-alt="Top plate engraved shutter speed dial and film advance lever of Leica M6 in macro luxury lighting" src="/assets/stitch/remote/22c84409a2d97f5e.webp" alt="Top plate engraved shutter speed dial and film advance lever of Leica M6 in macro luxury lighting" loading="lazy"/>
                      </button>
                      {" "}
                      <button className="w-16 h-12 rounded overflow-hidden shadow-sm relative shrink-0 opacity-70 hover:opacity-100 transition-opacity" type="button">
                        <img className="w-full h-full object-cover" data-alt="Rear view film ISO selector and viewfinder window of vintage Leica M6 body on black stone" src="/assets/stitch/remote/c8ff740853a23127.webp" alt="Rear view film ISO selector and viewfinder window of vintage Leica M6 body on black stone" loading="lazy"/>
                      </button>
                      {" "}
                      <button className="w-16 h-12 rounded overflow-hidden shadow-sm relative shrink-0 opacity-70 hover:opacity-100 transition-opacity" type="button">
                        <img className="w-full h-full object-cover" data-alt="Original leather case and authenticity certificate paperwork for Leica M6 collector lot" src="/assets/stitch/remote/b096c26348572d60.webp" alt="Original leather case and authenticity certificate paperwork for Leica M6 collector lot" loading="lazy"/>
                      </button>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-label-sm text-label-sm text-outline">{"Luồng hình ảnh"}</span>
                      <p className="font-label-md text-label-md text-tertiary flex items-center justify-end gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-tertiary inline-block"></span>
                        {" 4K Ultra HD "}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-surface-container-low rounded-xl p-space-lg shadow-md flex flex-col gap-space-md">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-space-sm">
                      <span className="material-symbols-outlined text-primary text-[20px]">{"reorder"}</span>
                      <h2 className="font-headline-sm text-headline-sm text-on-surface font-medium">{"Nhật Ký Trả Giá Trực Tiếp"}</h2>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tertiary opacity-75"></span>
                        {" "}
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-tertiary"></span>
                      </span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-on-surface-variant font-mono">{"WSS://LIVE-FEED CONNECTED"}</span>
                    </div>
                  </div>
                  <div className="w-full overflow-hidden rounded-lg bg-surface-container-lowest">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-surface-container-highest/60 text-outline font-label-sm text-label-sm uppercase">
                          <th className="py-2.5 px-4 font-medium">{"Thời gian"}</th>
                          <th className="py-2.5 px-4 font-medium">{"Mã đấu giá viên"}</th>
                          <th className="py-2.5 px-4 text-right font-medium">{"Mức giá ra"}</th>
                          <th className="py-2.5 px-4 text-center font-medium">{"Trạng thái"}</th>
                        </tr>
                      </thead>
                      <tbody className="font-body-md text-body-md divide-y-0" id="bid-history-rows">
                        <tr className="bg-primary/10 transition-colors">
                          <td className="py-3 px-4 font-mono text-on-surface-variant text-body-sm">{"23:43:10"}</td>
                          <td className="py-3 px-4 font-medium text-on-surface flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary text-[16px]">{"account_circle"}</span>
                            {" Khách #82 "}
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-primary tabular-nums">{"18.000.000 ₫"}</td>
                          <td className="py-3 px-4 text-center">
                            <span className="px-2 py-0.5 rounded font-label-sm text-label-sm bg-primary text-on-primary font-semibold uppercase tracking-wider">{" Dẫn đầu hiện tại "}</span>
                          </td>
                        </tr>
                        <tr className="hover:bg-surface-container-high transition-colors">
                          <td className="py-3 px-4 font-mono text-outline text-body-sm">{"23:41:05"}</td>
                          <td className="py-3 px-4 text-on-surface-variant">{"Khách #14"}</td>
                          <td className="py-3 px-4 text-right text-on-surface tabular-nums">{"17.900.000 ₫"}</td>
                          <td className="py-3 px-4 text-center">
                            <span className="font-label-sm text-label-sm text-outline">{"Bị vượt"}</span>
                          </td>
                        </tr>
                        <tr className="hover:bg-surface-container-high transition-colors">
                          <td className="py-3 px-4 font-mono text-outline text-body-sm">{"23:38:22"}</td>
                          <td className="py-3 px-4 text-on-surface-variant">{"Khách #90"}</td>
                          <td className="py-3 px-4 text-right text-on-surface tabular-nums">{"17.800.000 ₫"}</td>
                          <td className="py-3 px-4 text-center">
                            <span className="font-label-sm text-label-sm text-outline">{"Bị vượt"}</span>
                          </td>
                        </tr>
                        <tr className="hover:bg-surface-container-high transition-colors">
                          <td className="py-3 px-4 font-mono text-outline text-body-sm">{"23:30:00"}</td>
                          <td className="py-3 px-4 text-on-surface-variant">{"Khách #82"}</td>
                          <td className="py-3 px-4 text-right text-on-surface tabular-nums">{"17.500.000 ₫"}</td>
                          <td className="py-3 px-4 text-center">
                            <span className="font-label-sm text-label-sm text-outline">{"Bị vượt"}</span>
                          </td>
                        </tr>
                        <tr className="hover:bg-surface-container-high transition-colors bg-surface-container-low/50">
                          <td className="py-3 px-4 font-mono text-outline text-body-sm">{"23:00:00"}</td>
                          <td className="py-3 px-4 text-outline italic">{"Hệ thống mở phiên"}</td>
                          <td className="py-3 px-4 text-right text-on-surface-variant tabular-nums">{"15.000.000 ₫"}</td>
                          <td className="py-3 px-4 text-center">
                            <span className="font-label-sm text-label-sm text-outline">{"Khởi điểm"}</span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="flex items-center justify-between font-label-sm text-label-sm text-outline px-1">
                    <span className="">{"Tổng cộng 14 lượt trả giá từ 6 người tham gia"}</span>
                    {" "}
                    <span className="">{"Tần suất chốt: 100.000 ₫ / bước"}</span>
                  </div>
                </div>
              </section>
              <section className="lg:col-span-5 flex flex-col gap-space-lg sticky top-24">
                <div className="bg-surface-container-low rounded-xl p-space-md shadow-md flex flex-col gap-space-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-space-sm">
                        <span className="material-symbols-outlined text-tertiary text-[20px]">{"verified_user"}</span>
                        <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"Điều Kiện Tham Gia Đặt Giá"}</span>
                      </div>
                      <span className="font-label-sm text-label-sm text-outline mt-0.5">{"Không thu tiền cọc trước khi tham gia đấu giá"}</span>
                    </div>
                    <span className="font-label-sm text-label-sm text-tertiary bg-tertiary-container/20 px-2 py-0.5 rounded font-medium">{"Sẵn sàng ra giá"}</span>
                  </div>
                  <div className="bg-surface-container rounded-lg p-3 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-body-sm">
                      <span className="text-on-surface-variant">
                        {"Người mua: "}
                        <strong className="text-on-surface font-medium">{"An"}</strong>
                      </span>
                      <span className="text-primary font-mono font-medium">
                        {"Uy tín: 60.00 / Yêu cầu ≥ 40.00 ("}
                        <span className="text-tertiary font-bold">{"Đạt"}</span>
                        {")"}
                      </span>
                    </div>
                    <div className="flex items-start gap-2 pt-1">
                      <span className="material-symbols-outlined text-outline text-[16px] mt-0.5 shrink-0">{"pin_drop"}</span>
                      <p className="font-body-sm text-body-sm text-on-surface-variant leading-tight">
                        <span className="text-outline uppercase font-label-sm text-label-sm block">{"Địa chỉ nhận hàng đã khóa:"}</span>
                        {"Số 12 Đường Lê Thánh Tôn, Bến Nghé, Quận 1, TP. HCM"}
                      </p>
                    </div>
                  </div>
                  <div className="bg-surface-container-high rounded-lg p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-secondary text-[18px]">{"local_shipping"}</span>
                      <div>
                        <p className="font-label-sm text-label-sm uppercase text-outline">{"Báo giá vận chuyển mô phỏng GHN (đã khóa)"}</p>
                        <p className="font-body-sm text-body-sm text-on-surface">
                          {"Cước gốc 50.000 ₫ — "}
                          <span className="text-tertiary">{"Nexus trợ giá 30.000 ₫"}</span>
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-label-sm text-label-sm text-outline block">{"Cước người mua trả"}</span>
                      <span className="font-label-lg text-label-lg text-primary font-bold">{"20.000 ₫"}</span>
                    </div>
                  </div>
                </div>
                <div className="bg-surface-container rounded-xl p-space-xl shadow-xl flex flex-col gap-space-lg">
                  <div className="grid grid-cols-2 gap-space-md">
                    <div className="bg-surface-container-low p-3.5 rounded-lg">
                      <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider block">{"Giá cao nhất hiện tại"}</span>
                      {" "}
                      <span className="font-headline-sm text-headline-sm text-on-surface font-bold tracking-tight block mt-1 tabular-nums" id="current-lead-price">{" 18.000.000 ₫ "}</span>
                      {" "}
                      <span className="font-body-sm text-body-sm text-outline block mt-0.5">{"Bởi Khách #82"}</span>
                    </div>
                    <div className="bg-primary/10 p-3.5 rounded-lg">
                      <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider block">{"Giá đặt tối thiểu tiếp theo"}</span>
                      {" "}
                      <span className="font-headline-sm text-headline-sm text-primary font-bold tracking-tight block mt-1 tabular-nums">{" 18.100.000 ₫ "}</span>
                      {" "}
                      <span className="font-body-sm text-body-sm text-primary-fixed-dim block mt-0.5">{"Bước giá: +100.000 ₫"}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-space-sm">
                    <label className="font-label-lg text-label-lg text-on-surface flex items-center justify-between" htmlFor="bid-input">
                      <span className="">{"Mức giá bạn đề xuất"}</span>
                      {" "}
                      <span className="text-outline font-label-sm text-label-sm">{"Đơn vị: Việt Nam Đồng"}</span>
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      <button className="bg-surface-container-highest hover:bg-surface-bright py-2 rounded text-center transition-colors" type="button">
                        <span className="font-label-sm text-label-sm text-on-surface">{"+100.000 ₫"}</span>
                      </button>
                      {" "}
                      <button className="bg-surface-container-highest hover:bg-surface-bright py-2 rounded text-center transition-colors" type="button">
                        <span className="font-label-sm text-label-sm text-on-surface">{"+200.000 ₫"}</span>
                      </button>
                      {" "}
                      <button className="bg-surface-container-highest hover:bg-surface-bright py-2 rounded text-center transition-colors" type="button">
                        <span className="font-label-sm text-label-sm text-on-surface">{"+500.000 ₫"}</span>
                      </button>
                    </div>
                    <div className="relative mt-1">
                      <input className="w-full bg-surface-container-lowest text-primary font-headline-sm text-headline-sm font-bold tracking-wide py-3.5 px-4 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary shadow-inner" id="bid-input" type="text" defaultValue="18.100.000"/>
                      {" "}
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-outline font-headline-sm text-headline-sm">{"₫"}</span>
                    </div>
                  </div>
                  <div className="bg-surface-container-lowest rounded-lg p-space-md flex flex-col gap-space-sm">
                    <div className="flex items-center gap-2 text-primary">
                      <span className="material-symbols-outlined text-[18px]">{"gavel"}</span>
                      <span className="font-label-lg text-label-lg font-semibold uppercase tracking-wider">{"XÁC NHẬN ĐẶT GIÁ"}</span>
                    </div>
                    <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                      {"Bạn đang chuẩn bị đặt mức giá "}
                      <strong className="text-primary font-semibold" id="preview-bid-val">{"18.100.000 ₫"}</strong>
                      {". Nếu thắng, bạn sẽ hoàn tất "}
                      <span className="text-on-surface font-semibold underline decoration-dotted">{"đơn hàng đã chốt"}</span>
                      {" với tổng thanh toán "}
                      <strong className="text-on-surface font-semibold" id="preview-total-val">{"18.120.000 ₫"}</strong>
                      {" (đã gồm 20.000 ₫ ship mô phỏng) trong vòng "}
                      <strong className="text-error">{"24 giờ"}</strong>
                      {" kể từ lúc chốt phiên."}
                    </p>
                    <div className="bg-surface-container-low/50 p-2.5 rounded border border-surface-variant/40">
                      <p className="font-label-sm text-label-sm text-outline leading-normal">{"MVP không thu tiền cọc. Không dịch chuyển dòng tiền khi đặt giá. Người thắng không thanh toán đơn thắng trong hạn 24h đã xác minh sẽ bị trừ -10 điểm uy tín duy nhất 1 lần sau khi đối soát giao dịch."}</p>
                    </div>
                    <button className="mt-2 w-full bg-primary hover:bg-primary-fixed-dim text-on-primary py-3.5 rounded-lg font-label-lg text-label-lg font-bold tracking-widest uppercase transition-colors shadow-lg flex items-center justify-center gap-2" id="confirm-bid-button" type="button">
                      <span className="material-symbols-outlined text-[20px]">{"how_to_reg"}</span>
                      <span id="cta-button-text" className="">{"XÁC NHẬN ĐẶT GIÁ 18.100.000 ₫"}</span>
                    </button>
                  </div>
                </div>
              </section>
            </div>
            <section className="w-full mt-space-md flex flex-col gap-space-lg">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[22px]">{"tune"}</span>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">{"Bảng Kịch Bản & Trạng Thái Mô Phỏng (SRS v2.0 State Matrix)"}</h3>
                </div>
                <p className="font-body-sm text-body-sm text-outline">{"Theo dõi 4 tình huống đấu giá trực tiếp: Trả giá bị vượt, Sai lệch đồng bộ, Sự cố mạng và Quy chế thanh toán."}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-md">
                <article className="bg-surface-container-low rounded-xl p-space-md flex flex-col justify-between gap-space-md shadow">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm uppercase font-bold text-outline">{"Biến Thể A"}</span>
                      <span className="px-2 py-0.5 rounded font-label-sm text-label-sm bg-error-container text-on-error-container font-semibold">{"Bị Trả Giá Cao Hơn"}</span>
                    </div>
                    <h4 className="font-label-lg text-label-lg text-on-surface font-medium">{"Outbid Warning"}</h4>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-normal">{"Bị trả giá cao hơn — Mức giá 18.000.000 ₫ của bạn đã bị vượt bởi Khách #82 lúc 23:43:10."}</p>
                  </div>
                  <button className="w-full py-2 bg-surface-container-highest hover:bg-surface-bright text-error font-label-sm text-label-sm rounded uppercase tracking-wider font-semibold transition-colors flex items-center justify-center gap-1.5" type="button">
                    <span className="material-symbols-outlined text-[16px]">{"trending_up"}</span>
                    {"Lấy lại vị trí dẫn đầu (+100k)"}
                  </button>
                </article>
                <article className="bg-surface-container-low rounded-xl p-space-md flex flex-col justify-between gap-space-md shadow">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm uppercase font-bold text-outline">{"Biến Thể B"}</span>
                      <span className="px-2 py-0.5 rounded font-label-sm text-label-sm bg-primary-container text-on-primary-container font-semibold">{"Lệch Đồng Bộ"}</span>
                    </div>
                    <h4 className="font-label-lg text-label-lg text-on-surface font-medium">{"Stale Price Error"}</h4>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-normal">
                      {"Lệch giá do đồng bộ trễ — Đã có người đặt 18.100.000 ₫. Cập nhật mức giá tối thiểu mới của sàn: "}
                      <strong>{"18.200.000 ₫"}</strong>
                      {"."}
                    </p>
                  </div>
                  <button className="w-full py-2 bg-surface-container-highest hover:bg-surface-bright text-primary font-label-sm text-label-sm rounded uppercase tracking-wider font-semibold transition-colors flex items-center justify-center gap-1.5" type="button">
                    <span className="material-symbols-outlined text-[16px]">{"sync"}</span>
                    {"Cập nhật mức giá mới"}
                  </button>
                </article>
                <article className="bg-surface-container-low rounded-xl p-space-md flex flex-col justify-between gap-space-md shadow">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm uppercase font-bold text-outline">{"Biến Thể C"}</span>
                      <span className="px-2 py-0.5 rounded font-label-sm text-label-sm bg-secondary-container text-on-secondary-container font-semibold">{"Đang Tái Kết Nối"}</span>
                    </div>
                    <h4 className="font-label-lg text-label-lg text-on-surface font-medium">{"Reconnecting Socket"}</h4>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-normal">{"Mất kết nối WebSocket — Mạng trễ > 350ms. Đang tự động kết nối lại và đồng bộ heartbeat cụm HCMC-01."}</p>
                  </div>
                  <div className="w-full bg-surface-container px-3 py-2 rounded flex items-center gap-2 text-secondary font-label-sm text-label-sm">
                    <span className="material-symbols-outlined text-[16px] animate-spin">{"autorenew"}</span>
                    <span className="">{"Đang tự động kết nối lại..."}</span>
                  </div>
                </article>
                <article className="bg-surface-container-low rounded-xl p-space-md flex flex-col justify-between gap-space-md shadow">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm uppercase font-bold text-outline">{"Biến Thể D"}</span>
                      <span className="px-2 py-0.5 rounded font-label-sm text-label-sm bg-surface-container-highest text-outline font-semibold">{"Quy Chế Thắng Đấu"}</span>
                    </div>
                    <h4 className="font-label-lg text-label-lg text-on-surface font-medium">{"Không thanh toán đơn thắng trong 24h"}</h4>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-normal">{"Người thắng có 24 giờ để hoàn tất thanh toán đơn hàng đã chốt. Trường hợp không thanh toán trong hạn sau khi đối soát giao dịch xác minh: Bị trừ -10 điểm uy tín duy nhất 1 lần và giải phóng hiện vật. Không có hình thức phạt tiền/ký quỹ."}</p>
                  </div>
                  <div className="flex items-center justify-between text-outline font-label-sm text-label-sm pt-1">
                    <span className="">{"Đối soát tự động"}</span>
                    <span className="text-tertiary font-medium">{"Quy chế đấu giá sàn"}</span>
                  </div>
                </article>
              </div>
            </section>
            <div className="w-full pt-space-lg text-center">
              <p className="font-label-sm text-label-sm text-outline tracking-wider uppercase">{" Chứng từ demo — không phải hóa đơn điện tử hợp pháp • Thuế chưa tính trong demo • SRS v2.0 Midnight Engine "}</p>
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
