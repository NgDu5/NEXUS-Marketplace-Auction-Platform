/* GENERATED from designs/stitch/source/auc_002_mobile_live_auction/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 f0b38fc8849c1fb4 */
/* eslint-disable */
export const meta = {"id":"auc_002_mobile_live_auction","label":"Phòng Đấu Trực Tiếp","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-body-md text-on-surface antialiased" data-screen="auc_002_mobile_live_auction">
      <header className="fixed top-0 w-full z-50 bg-surface/85 backdrop-blur-xl pt-safe shadow-[0_1px_8px_rgba(0,0,0,0.3)]">
        <div className="h-16 px-gutter-mobile flex items-center justify-between gap-space-sm">
          <div className="flex items-center gap-space-xs min-w-0 flex-1">
            <button aria-label="Quay lại" className="w-11 h-11 -ml-2 flex items-center justify-center rounded-full text-on-surface hover:text-primary transition-colors" type="button">
              <span className="material-symbols-outlined text-[22px]">{"arrow_back_ios_new"}</span>
            </button>
            <img alt="NEXUS Midnight Auction Logo" className="h-7 w-auto object-contain" src="/assets/stitch/nexus-logo.png" loading="lazy"/>
            <h1 className="font-headline-sm text-headline-sm text-on-surface truncate pr-2">{"Phòng Đấu Trực Tiếp"}</h1>
          </div>
          <div className="flex items-center gap-space-xs shrink-0">
            <button aria-label="Hồ sơ người dùng" className="w-11 h-11 flex items-center justify-center rounded-full hover:ring-1 hover:ring-primary/40 transition-all" type="button">
              <img alt="Profile" className="w-8 h-8 rounded-full object-cover" src="/assets/stitch/remote/f9cbad159d7b699d.webp" loading="lazy"/>
            </button>
          </div>
        </div>
      </header>
      <main className="flex flex-col relative w-full pt-16 pb-safe bg-surface min-h-screen">
        <div className="flex flex-col w-full text-on-surface pb-12">
          <div className="sticky top-0 z-30 flex items-center justify-between px-gutter-mobile py-2.5 bg-surface-container-low/95 backdrop-blur-md shadow-md">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-tertiary-container/20 text-tertiary font-label-sm text-label-sm uppercase tracking-wider font-semibold">
                <span className="w-2 h-2 rounded-full bg-tertiary animate-ping"></span>
                {" AUC-001 • Đang đấu giá "}
              </span>
            </div>
            <div className="flex items-center gap-1.5 bg-surface-container-highest/80 px-2.5 py-1 rounded-lg">
              <span className="material-symbols-outlined text-[16px] text-error animate-pulse">{"timer"}</span>
              {" "}
              <span className="font-headline-sm text-label-lg font-semibold tabular-nums text-error" id="auction-timer">{"00:01:42"}</span>
              {" "}
              <span className="text-[10px] text-on-surface-variant font-label-sm ml-0.5" title="Quy tắc gia hạn">{"(+5p gia hạn)"}</span>
            </div>
          </div>
          <div className="px-gutter-mobile flex flex-col gap-3.5 mt-2.5">
            <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-surface-container-lowest shadow-xl">
              <img alt="Leica M6 Black Chrome Classic 35mm Rangefinder Camera with 50mm Summicron lens" className="w-full h-full object-cover" src="/assets/stitch/remote/b0c9aa1d734ca226.webp" loading="lazy"/>
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-transparent to-transparent"></div>
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                <span className="px-2.5 py-1 rounded bg-surface-container-highest/90 backdrop-blur-md font-label-sm text-label-sm text-on-surface uppercase tracking-wider font-medium">{" Leica M6 Black Chrome SKU CAM-001 "}</span>
              </div>
              <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                <div>
                  <span className="text-secondary font-label-sm text-label-sm block uppercase tracking-wider">{"Phiên đêm số 04 • Tuyển chọn cổ điển"}</span>
                  <h2 className="font-headline-sm text-headline-sm text-on-surface leading-tight">{"Leica M6 Classic 0.72x"}</h2>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-surface-dim/80 text-on-surface-variant text-label-sm font-label-sm">
                  <span className="material-symbols-outlined text-[14px] text-primary">{"verified"}</span>
                  {" Nguyên bản 96% "}
                </span>
              </div>
            </div>
            <div className="rounded-xl bg-surface-container-low p-3.5 shadow-md flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-label-lg font-semibold">{" AH "}</div>
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="font-label-md text-label-md font-semibold text-on-surface">{"Analog House"}</span>
                      {" "}
                      <span className="material-symbols-outlined text-[14px] text-tertiary">{"check_circle"}</span>
                    </div>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      {"Uy tín người bán: "}
                      <strong className="text-tertiary font-semibold">{"76.00 / 100"}</strong>
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-label-sm text-on-surface-variant uppercase tracking-wider block">{"Người dẫn đầu"}</span>
                  {" "}
                  <span className="font-label-md text-label-md text-secondary font-medium">{"#Người đấu 82"}</span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-surface-container flex items-center justify-between">
                <div>
                  <span className="font-label-sm text-label-sm text-on-surface-variant block">{"Giá cao nhất thời điểm này"}</span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="font-headline-md text-headline-md font-bold text-primary tabular-nums" id="current-high-bid">{"18.000.000"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-primary font-medium">{"₫"}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-container-high text-tertiary-fixed-dim text-label-sm font-label-sm">
                    <span className="material-symbols-outlined text-[13px]">{"local_shipping"}</span>
                    {" Phí vận chuyển "}
                  </div>
                  <div className="text-[11px] text-on-surface mt-1 font-body-sm">
                    <span className="font-semibold text-primary">{"20.000 ₫"}</span>
                    {" "}
                    <span className="line-through text-on-surface-variant/70 ml-1">{"50.000 ₫"}</span>
                  </div>
                  <span className="text-[9px] text-tertiary block font-label-sm">{"Sàn hỗ trợ 30.000 ₫"}</span>
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-surface-container-low p-3.5 shadow-md flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm text-on-surface-variant font-medium uppercase tracking-wide">{" Bước giá đề xuất (+100.000 ₫) "}</span>
                {" "}
                <span className="text-[11px] text-secondary font-label-sm">{"Tối thiểu: 18.100.000 ₫"}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button className="quick-pill py-2 px-1 rounded-lg bg-surface-container-high hover:bg-surface-bright active:scale-95 transition-all text-center" type="button">
                  <span className="block font-label-sm text-label-sm text-on-surface-variant">{"+100k"}</span>
                  {" "}
                  <span className="block font-label-md text-label-md font-bold text-on-surface tabular-nums">{"18.100.000 ₫"}</span>
                </button>
                {" "}
                <button className="quick-pill py-2 px-1 rounded-lg bg-surface-container-high hover:bg-surface-bright active:scale-95 transition-all text-center" type="button">
                  <span className="block font-label-sm text-label-sm text-on-surface-variant">{"+200k"}</span>
                  {" "}
                  <span className="block font-label-md text-label-md font-bold text-on-surface tabular-nums">{"18.200.000 ₫"}</span>
                </button>
                {" "}
                <button className="quick-pill py-2 px-1 rounded-lg bg-surface-container-high hover:bg-surface-bright active:scale-95 transition-all text-center" type="button">
                  <span className="block font-label-sm text-label-sm text-on-surface-variant">{"+500k"}</span>
                  {" "}
                  <span className="block font-label-md text-label-md font-bold text-on-surface tabular-nums">{"18.500.000 ₫"}</span>
                </button>
              </div>
              <button className="w-full min-h-[48px] h-12 rounded-lg bg-primary-container hover:bg-primary transition-colors text-on-primary font-label-lg text-label-lg font-bold flex items-center justify-center gap-2 shadow-lg active:scale-[0.99]" type="button">
                <span className="material-symbols-outlined text-[20px]" style={{"fontVariationSettings":"'FILL' 1"}}>{"gavel"}</span>
                {" "}
                <span id="btn-bid-label" className="">{"ĐẶT GIÁ 18.100.000 ₫"}</span>
              </button>
            </div>
            <div className="rounded-xl bg-surface-container-low p-3.5 shadow-md flex flex-col gap-3">
              <div className="flex items-center gap-2 p-1 rounded-lg bg-surface-container-lowest">
                <button className="flex-1 py-1.5 px-2 rounded-md bg-surface-container-high text-primary font-label-sm text-label-sm font-semibold transition-all text-center flex items-center justify-center gap-1" id="tab-btn-1" type="button">
                  <span className="material-symbols-outlined text-[15px]">{"history"}</span>
                  {" Nhật ký giá (5 lượt) "}
                </button>
                {" "}
                <button className="flex-1 py-1.5 px-2 rounded-md text-on-surface-variant hover:text-on-surface font-label-sm text-label-sm font-medium transition-all text-center flex items-center justify-center gap-1" id="tab-btn-2" type="button">
                  <span className="material-symbols-outlined text-[15px] text-error">{"warning"}</span>
                  {" Chỉ số / Cảnh báo "}
                </button>
              </div>
              <div className="flex flex-col gap-2" id="tab-content-1">
                <div className="flex items-center justify-between text-on-surface-variant text-[11px] font-label-sm px-2 pb-1 border-b border-surface-variant">
                  <span className="">{"Thời gian"}</span>
                  {" "}
                  <span className="">{"Người đấu"}</span>
                  {" "}
                  <span className="">{"Mức đặt"}</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between px-2 py-1.5 rounded bg-primary/10 text-on-surface">
                    <span className="font-body-sm text-body-sm text-primary font-medium">{"00:01:58"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-primary font-semibold">{"Người đấu #82"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-primary font-bold tabular-nums">{"18.000.000 ₫"}</span>
                  </div>
                  <div className="flex items-center justify-between px-2 py-1.5 rounded bg-surface-container text-on-surface-variant">
                    <span className="font-body-sm text-body-sm">{"00:02:14"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface">{"Người đấu #19"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface tabular-nums">{"17.900.000 ₫"}</span>
                  </div>
                  <div className="flex items-center justify-between px-2 py-1.5 rounded bg-surface-container text-on-surface-variant">
                    <span className="font-body-sm text-body-sm">{"00:03:02"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface">{"Người đấu #44"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface tabular-nums">{"17.800.000 ₫"}</span>
                  </div>
                  <div className="flex items-center justify-between px-2 py-1.5 rounded bg-surface-container text-on-surface-variant">
                    <span className="font-body-sm text-body-sm">{"00:04:19"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface">{"Người đấu #82"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface tabular-nums">{"17.500.000 ₫"}</span>
                  </div>
                  <div className="flex items-center justify-between px-2 py-1.5 rounded bg-surface-container text-on-surface-variant">
                    <span className="font-body-sm text-body-sm">{"00:05:40"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface">{"Người đấu #03"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface tabular-nums">{"17.000.000 ₫"}</span>
                  </div>
                </div>
              </div>
              <div className="hidden flex flex-col gap-2.5" id="tab-content-2">
                <div className="p-2.5 rounded-lg bg-surface-container flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-tertiary text-[20px] shrink-0 mt-0.5">{"wifi_tethering"}</span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-label-md text-label-md font-semibold text-on-surface">{"Đồng bộ tín hiệu phòng đấu"}</span>
                      {" "}
                      <span className="w-2 h-2 rounded-full bg-tertiary"></span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{"Độ trễ WebSocket: 28ms • Không phát hiện độ trễ cũ (Stale cache sạch)."}</p>
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-surface-container flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-secondary text-[20px] shrink-0 mt-0.5">{"notifications_active"}</span>
                  <div>
                    <span className="font-label-md text-label-md font-semibold text-on-surface">{"Cơ chế Outbid & Trực thăng giá"}</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{"Thông báo tức thời kích hoạt khi người đấu khác chốt mức cao hơn trong 30 giây cuối."}</p>
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-surface-container flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-error text-[20px] shrink-0 mt-0.5">{"sync_problem"}</span>
                  <div>
                    <span className="font-label-md text-label-md font-semibold text-on-surface">{"Tự động kết nối lại (Fallback)"}</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{"Chế độ dự phòng tự động chuyển mạch nếu phát hiện mất gói tin qua mạng di động."}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-surface-container-lowest/80 text-center">
              <p className="text-[11px] font-body-sm text-outline leading-relaxed">{"* Demo thử nghiệm luồng đấu giá • Chứng từ demo — không phải hóa đơn điện tử hợp pháp theo quy định tài chính. MVP không thu tiền cọc trước khi tham gia đấu giá."}</p>
            </div>
          </div>
          <div className="fixed inset-0 z-40 bg-surface-container-lowest/70 backdrop-blur-sm transition-opacity duration-300" id="bid-drawer-overlay">
            <div className="absolute bottom-0 inset-x-0 bg-surface-container-high rounded-t-2xl shadow-2xl p-4 flex flex-col gap-3.5 max-h-[85vh] overflow-y-auto transform transition-transform duration-300 translate-y-0" id="bid-drawer">
              <div className="flex items-center justify-between pb-1">
                <div className="w-10 h-1 rounded-full bg-surface-variant mx-auto absolute left-1/2 -translate-x-1/2 top-2"></div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">{"assignment_turned_in"}</span>
                  {" "}
                  <span className="font-headline-sm text-headline-sm text-on-surface">{"Xác Nhận Đặt Giá"}</span>
                </div>
                <button className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest transition-colors mt-1" type="button">
                  <span className="material-symbols-outlined text-[20px]">{"close"}</span>
                </button>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-container text-center flex flex-col items-center justify-center">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Mức giá bạn đang gửi vào phòng"}</span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="font-headline-xl text-headline-xl font-bold text-primary tabular-nums" id="drawer-bid-val">{"18.100.000"}</span>
                  {" "}
                  <span className="font-headline-sm text-headline-sm text-primary">{"₫"}</span>
                </div>
                <span className="text-[11px] font-body-sm text-tertiary-fixed-dim mt-1">{"Gia số hiện tại: +100.000 ₫ so với giá dẫn đầu"}</span>
              </div>
              <div className="rounded-xl bg-surface-container-low p-3 flex flex-col gap-2 text-body-sm font-body-sm">
                <div className="flex items-center justify-between pb-1.5 border-b border-surface-variant">
                  <span className="text-on-surface-variant">{"Tài khoản đặt giá:"}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-label-md text-label-md font-semibold text-on-surface">{"An"}</span>
                    {" "}
                    <span className="px-1.5 py-0.2 rounded bg-tertiary-container/20 text-tertiary text-[10px] font-semibold">{"Uy tín: 60.00"}</span>
                  </div>
                </div>
                <div className="flex items-start justify-between gap-2 pb-1.5 border-b border-surface-variant">
                  <span className="text-on-surface-variant shrink-0">{"Địa chỉ giao nhận:"}</span>
                  {" "}
                  <span className="text-right text-on-surface font-medium truncate max-w-[200px]">
                    {"Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh "}
                    <span className="text-primary text-[10px]">{"(Đã khóa)"}</span>
                  </span>
                </div>
                <div className="flex items-center justify-between pb-1.5 border-b border-surface-variant">
                  <span className="text-on-surface-variant">{"Mã dự toán:"}</span>
                  {" "}
                  <span className="font-label-md text-label-md text-secondary tabular-nums">{"#DT-2401"}</span>
                </div>
                <div className="flex items-center justify-between pb-1.5 border-b border-surface-variant">
                  <div className="flex flex-col">
                    <span className="text-on-surface-variant">{"Cước vận chuyển mô phỏng (GHN):"}</span>
                    <span className="text-[10px] text-tertiary-fixed-dim">{"(gốc 50k - trợ giá 30k)"}</span>
                  </div>
                  <span className="text-on-surface font-medium tabular-nums">{"+20.000 ₫"}</span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-label-lg text-label-lg font-bold text-on-surface">{"Tổng thanh toán nếu thắng:"}</span>
                  {" "}
                  <span className="font-headline-sm text-headline-sm font-bold text-primary tabular-nums" id="drawer-total-val">{"18.120.000 ₫"}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-surface-container text-on-surface-variant text-[11px] font-body-sm">
                <div className="flex flex-col gap-1.5 w-full">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] text-tertiary shrink-0">{"schedule"}</span>
                    <span className="">
                      {"Thời hạn hoàn tất thanh toán: "}
                      <strong>{"24 giờ"}</strong>
                      {" kể từ lúc tiếng búa gõ chốt phiên."}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 pt-1 border-t border-surface-variant text-tertiary-fixed-dim">
                    <span className="material-symbols-outlined text-[16px] shrink-0">{"info"}</span>
                    <span className="">{"MVP không thu tiền cọc trước khi tham gia đấu giá. Không dịch chuyển dòng tiền khi đặt giá."}</span>
                  </div>
                </div>
              </div>
              <button className="w-full h-12 rounded-lg bg-primary hover:bg-primary-container transition-all text-on-primary font-label-lg text-label-lg font-bold flex items-center justify-center gap-2 shadow-xl active:scale-[0.98]" type="button">
                <span className="material-symbols-outlined text-[20px]" style={{"fontVariationSettings":"\"FILL\" 1"}}>{"verified"}</span>
                <span className="">{"XÁC NHẬN ĐẶT GIÁ"}</span>
              </button>
              <p className="text-center text-[10px] text-outline font-label-sm">{"Người thắng phiên không thanh toán đơn thắng (đơn hàng thắng cuộc) trong thời hạn 24 giờ kể từ lúc chốt phiên sẽ bị trừ -10 điểm uy tín duy nhất 1 lần sau khi đối soát giao dịch xác minh. Không phạt tiền/cọc."}</p>
            </div>
          </div>
        </div>
      </main>
    </div>);
}
