/* GENERATED from designs/stitch/source/inv_001_ful_002_mobile_kho_nh_t_h_ng/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 b9851906068fd8ca */
/* eslint-disable */
export const meta = {"id":"inv_001_ful_002_mobile_kho_nh_t_h_ng","label":"inv 001 ful 002 mobile kho nh t h ng","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-background font-body-md text-on-surface antialiased flex flex-col min-h-screen" data-screen="inv_001_ful_002_mobile_kho_nh_t_h_ng">
      <header className="fixed top-0 w-full z-50 pt-safe bg-surface/85 backdrop-blur-xl shadow-[0_4px_24px_rgba(0,0,0,0.45)]">
        <div className="h-16 px-gutter-mobile flex items-center justify-between">
          <div className="flex items-center gap-space-sm">
            <div className="flex flex-col">
              <span className="font-headline-sm text-label-lg tracking-widest text-primary uppercase font-bold">{"NEXUS"}</span>
              <span className="font-label-sm text-label-sm text-secondary tracking-widest uppercase">{"Midnight"}</span>
            </div>
            <div className="h-4 w-[1px] bg-outline-variant/40 mx-space-xs"></div>
            <div className="flex items-center gap-space-xs px-space-sm py-1 rounded bg-surface-container-high/70">
              <span className="font-label-md text-label-md text-on-surface font-medium truncate max-w-[110px]">{"Atelier Mộc"}</span>
              <span className="font-label-sm text-label-sm text-primary tabular-nums">{"(82.00)"}</span>
            </div>
          </div>
          <div className="flex items-center gap-space-sm">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-on-primary text-[18px]">{"person"}</span>
            </div>
          </div>
        </div>
      </header>
      <main className="flex flex-col relative w-full pt-16 pb-20 bg-background min-h-screen">
        <div className="flex flex-col w-full text-on-surface">
          <div className="px-gutter-mobile pt-space-md pb-space-xs">
            <div className="flex items-center justify-between mb-space-xs">
              <div className="flex items-center gap-space-xs">
                <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
                {" "}
                <span className="font-label-sm text-label-sm text-tertiary uppercase tracking-wider">{"Trạm kiểm xưởng hoạt động"}</span>
              </div>
              <div className="px-2 py-0.5 rounded bg-surface-container-high text-primary font-label-sm text-label-sm tabular-nums">{" Uy tín: 82.00 / 100 "}</div>
            </div>
            <div className="flex items-baseline justify-between">
              <h2 className="font-headline-sm text-headline-sm text-primary tracking-tight">{"Kho Xưởng & Nhặt Hàng"}</h2>
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">{"Atelier Mộc"}</span>
            </div>
          </div>
          <div className="px-gutter-mobile py-space-xs sticky top-16 z-40 bg-background/95 backdrop-blur-md">
            <div className="flex p-1 rounded-lg bg-surface-container-lowest">
              <button className="flex-1 py-2 px-space-xs rounded font-label-md text-label-md font-semibold text-on-primary bg-primary shadow-sm transition-all text-center truncate" id="tab-btn-inv" type="button">{" Vị thế tồn kho (INV-001) "}</button>
              {" "}
              <button className="flex-1 py-2 px-space-xs rounded font-label-md text-label-md font-medium text-on-surface-variant hover:text-on-surface transition-all text-center truncate" id="tab-btn-ful" type="button">{" Nhặt hàng #ORD-001 "}</button>
            </div>
          </div>
          <div className="flex flex-col gap-space-md px-gutter-mobile py-space-sm transition-opacity duration-300" id="section-inventory">
            <div className="grid grid-cols-2 gap-space-sm">
              <div className="flex flex-col p-space-md rounded-xl bg-surface-container shadow-sm relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 w-16 h-16 rounded-full bg-primary/5 pointer-events-none"></div>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">{"Tổng tồn kho"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-[18px] text-primary">{"warehouse"}</span>
                </div>
                <div className="font-headline-md text-headline-md text-primary tabular-nums font-bold">{"18"}</div>
                <span className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">{"On-hand (Thực tế)"}</span>
              </div>
              <div className="flex flex-col p-space-md rounded-xl bg-surface-container shadow-sm relative overflow-hidden">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-label-sm text-label-sm uppercase text-secondary">{"Đã giữ chỗ"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-[18px] text-secondary">{"bookmark_added"}</span>
                </div>
                <div className="font-headline-md text-headline-md text-secondary tabular-nums font-bold">{"3"}</div>
                <span className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">{"Reserved (Đơn chốt)"}</span>
              </div>
              <div className="flex flex-col p-space-md rounded-xl bg-surface-container shadow-sm relative overflow-hidden">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-label-sm text-label-sm uppercase text-error">{"Cách ly kiểm định"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-[18px] text-error">{"gavel"}</span>
                </div>
                <div className="font-headline-md text-headline-md text-error tabular-nums font-bold">{"1"}</div>
                <span className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">{"Unavailable (Trả về)"}</span>
              </div>
              <div className="flex flex-col p-space-md rounded-xl bg-surface-container shadow-sm relative overflow-hidden">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-label-sm text-label-sm uppercase text-tertiary">{"Sẵn sàng bán"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-[18px] text-tertiary">{"verified"}</span>
                </div>
                <div className="font-headline-md text-headline-md text-tertiary tabular-nums font-bold">{"14"}</div>
                <span className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">{"Available (Đấu giá)"}</span>
              </div>
            </div>
            <div className="p-space-md rounded-xl bg-surface-container flex flex-col gap-space-sm shadow-md">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-space-sm min-w-0">
                  <div className="w-12 h-12 rounded-lg bg-surface-container-high overflow-hidden shrink-0 relative">
                    <img className="w-full h-full object-cover" data-alt="Close up photograph of an antique Japanese Celadon Chawan tea bowl resting on deep black velvet beneath focused warm museum beam spotlighting subtle crackled jade glaze texture" src="/assets/stitch/remote/aaba7a04f019d3d6.webp" alt="Close up photograph of an antique Japanese Celadon Chawan tea bowl resting on deep black velvet beneath focused warm museum beam spotlighting subtle crackled jade glaze texture" loading="lazy"/>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider">{"SKU: CER-001"}</span>
                    <h3 className="font-headline-sm text-body-lg text-on-surface font-semibold truncate">{"Chén Chawan Men Ngọc"}</h3>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"Niên đại Chiêu Hòa • Gốm Kintsugi"}</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded font-label-sm text-label-sm bg-secondary-container text-on-secondary-container uppercase shrink-0">{" Khóa xuất "}</span>
              </div>
              <div className="grid grid-cols-3 gap-space-xs p-space-sm rounded bg-surface-container-lowest">
                <div className="flex flex-col items-center justify-center p-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">{"On-hand"}</span>
                  {" "}
                  <span className="font-label-lg text-label-lg font-bold text-on-surface tabular-nums">{"01"}</span>
                </div>
                <div className="flex flex-col items-center justify-center p-1 bg-surface-container-high rounded">
                  <span className="font-label-sm text-label-sm text-secondary">{"Reserved"}</span>
                  {" "}
                  <span className="font-label-lg text-label-lg font-bold text-secondary tabular-nums">
                    {"01 "}
                    <span className="text-[10px] font-normal">{"#ORD-001"}</span>
                  </span>
                </div>
                <div className="flex flex-col items-center justify-center p-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">{"Available"}</span>
                  {" "}
                  <span className="font-label-lg text-label-lg font-bold text-on-surface-variant tabular-nums">{"00"}</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-body-sm pt-1">
                <span className="text-on-surface-variant">{"Định vị tại kệ:"}</span>
                {" "}
                <span className="font-label-md text-label-md text-primary font-medium">{"Kho bảo mật A-04 • Ô Kính 12"}</span>
              </div>
            </div>
            <div className="p-space-md rounded-xl bg-surface-container-high/90 flex gap-space-sm items-start shadow-sm">
              <span className="material-symbols-outlined text-primary text-[22px] shrink-0 mt-0.5">{"policy"}</span>
              <div className="flex flex-col">
                <h4 className="font-label-lg text-label-lg text-primary font-semibold">{"Quy Chuẩn Hoàn Kho Nexus"}</h4>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 leading-relaxed">
                  {" Hàng trả về ("}
                  <span className="text-on-surface font-medium">{"Returned"}</span>
                  {") phải cách ly 48h kiểm định độc lập dấu vết xước vi thể. Nghiêm cấm tự ý chuyển trạng thái sang "}
                  <span className="text-tertiary font-medium">{"Available"}</span>
                  {" trước khi có chứng thư niêm ấn. "}
                </p>
              </div>
            </div>
            <button className="w-full py-3 px-space-md rounded-lg bg-surface-container-high hover:bg-surface-bright text-primary font-label-lg text-label-lg flex items-center justify-center gap-space-sm transition-colors" type="button">
              <span>{"Mở Lệnh Nhặt Hàng #ORD-001"}</span>
              {" "}
              <span className="material-symbols-outlined text-[18px]">{"arrow_forward"}</span>
            </button>
          </div>
          <div className="flex flex-col gap-space-md px-gutter-mobile py-space-sm transition-opacity duration-300" id="section-fulfillment">
            <div className="p-space-md rounded-xl bg-surface-container flex flex-col gap-space-sm shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-xs">
                  <span className="px-2 py-0.5 rounded font-label-sm text-label-sm bg-primary/20 text-primary font-semibold">{" ĐƠN HÀNG #ORD-001 "}</span>
                  {" "}
                  <span className="font-label-sm text-label-sm text-tertiary flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                    {"Đã thanh toán Escrow "}
                  </span>
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">{"19:42 Hôm nay"}</span>
              </div>
              <div className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container-lowest">
                <div className="flex items-center gap-space-sm">
                  <div className="w-9 h-9 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container font-headline-sm text-label-lg font-bold">{" A "}</div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label-lg text-label-lg text-on-surface font-semibold truncate">{"An (0908***456)"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant truncate">{"Bến Nghé, Quận 1, TP. Hồ Chí Minh"}</span>
                  </div>
                </div>
                <span className="material-symbols-outlined text-primary text-[20px]">{"verified_user"}</span>
              </div>
              <div className="flex items-center gap-space-sm pt-space-xs">
                <button className="flex-1 py-2.5 px-space-xs rounded-lg bg-primary text-on-primary font-label-md text-label-md font-semibold flex items-center justify-center gap-1 transition-all shadow-sm" id="btn-pick" type="button">
                  <span className="material-symbols-outlined text-[16px]">{"inventory"}</span>
                  {" "}
                  <span>{"Xác nhận Nhặt (PICK)"}</span>
                </button>
                {" "}
                <button className="py-2.5 px-3 rounded-lg bg-surface-container-high text-on-surface-variant hover:text-error font-label-md text-label-md transition-all flex items-center justify-center" id="btn-unpick" type="button">
                  <span className="material-symbols-outlined text-[18px]">{"undo"}</span>
                  {" "}
                  <span className="ml-1 font-label-sm text-label-sm">{"Bỏ nhặt"}</span>
                </button>
              </div>
              <div className="px-3 py-1.5 rounded bg-surface-container-lowest flex items-center justify-between text-body-sm" id="pick-status-banner">
                <span className="text-on-surface-variant text-[11px]">{"Trạng thái chuyển dịch:"}</span>
                {" "}
                <span className="font-label-sm text-label-sm text-primary font-medium tracking-wide" id="pick-status-text">{" Reserved ➔ Unavailable (Đang khóa thao tác) "}</span>
              </div>
            </div>
            <div className="flex flex-col gap-space-xs">
              <div className="flex items-center justify-between mb-1">
                <h4 className="font-headline-sm text-body-lg text-primary font-semibold flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]">{"checklist"}</span>
                  {" "}
                  <span>{"Checklist Đóng Gói Nghệ Nhân"}</span>
                </h4>
                <span className="font-label-sm text-label-sm text-tertiary tabular-nums bg-tertiary-container/20 px-2 py-0.5 rounded" id="checklist-counter">{" 3/4 Đạt chuẩn "}</span>
              </div>
              <div className="space-y-2">
                <label className="flex items-start gap-space-sm p-3 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors cursor-pointer select-none">
                  <input defaultChecked className="pack-step mt-0.5 w-4 h-4 rounded bg-surface-container-lowest checked:bg-primary accent-[#d6b477] cursor-pointer" type="checkbox"/>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label-md text-label-md text-on-surface font-medium">{"1. Kiểm tra men rạn & cốt gốm chuẩn ảnh CAT-001"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"Không xuất hiện vết nứt áp lực mới; khớp chi tiết ảnh giám định."}</span>
                  </div>
                </label>
                {" "}
                <label className="flex items-start gap-space-sm p-3 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors cursor-pointer select-none">
                  <input defaultChecked className="pack-step mt-0.5 w-4 h-4 rounded bg-surface-container-lowest checked:bg-primary accent-[#d6b477] cursor-pointer" type="checkbox"/>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label-md text-label-md text-on-surface font-medium">{"2. Đặt vào Hộp gỗ Paulownia & thắt dây Sanada Himo"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"Lót lụa habutai cách nhiệt; thắt nút bảo mật truyền thống."}</span>
                  </div>
                </label>
                {" "}
                <label className="flex items-start gap-space-sm p-3 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors cursor-pointer select-none">
                  <input defaultChecked className="pack-step mt-0.5 w-4 h-4 rounded bg-surface-container-lowest checked:bg-primary accent-[#d6b477] cursor-pointer" type="checkbox"/>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label-md text-label-md text-on-surface font-medium">{"3. Bọc 4 lớp đệm khí chống sốc ≥ 3.5cm"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"Gia cố 8 góc hộp chịu gia tốc rơi tự do tiêu chuẩn bảo tàng."}</span>
                  </div>
                </label>
                {" "}
                <label className="flex items-start gap-space-sm p-3 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors cursor-pointer select-none">
                  <input className="pack-step mt-0.5 w-4 h-4 rounded bg-surface-container-lowest checked:bg-primary accent-[#d6b477] cursor-pointer" id="seal-check" type="checkbox"/>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="font-label-md text-label-md text-primary font-semibold">{"4. Dán tem niêm phong Nexus Seal"}</span>
                      {" "}
                      <span className="px-1.5 py-0.2 rounded font-label-sm text-[10px] bg-primary/20 text-primary">{"#NS-99214"}</span>
                    </div>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"Tem vỡ chống giả Hologram, chụp lại mã vạch trước khi xuất."}</span>
                  </div>
                </label>
              </div>
            </div>
            <div className="p-space-md rounded-xl bg-error-container/20 flex gap-space-sm items-start">
              <span className="material-symbols-outlined text-error text-[20px] shrink-0 mt-0.5">{"shield"}</span>
              <div className="flex flex-col">
                <h5 className="font-label-md text-label-md text-error font-semibold">{"Cơ Chế Bảo Vệ Pre-cancel"}</h5>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5 leading-relaxed">
                  {" Nếu người mua gửi yêu cầu hủy trước giao, quy trình lập tức "}
                  <span className="text-error font-semibold uppercase">{"KHÓA NGAY"}</span>
                  {" và chặn tạo mã vận đơn để bảo vệ an toàn cổ vật. "}
                </p>
              </div>
            </div>
            <div className="pt-space-xs pb-space-sm flex flex-col gap-space-xs">
              <button className="w-full py-3.5 px-space-md rounded-xl bg-primary text-on-primary font-label-lg text-label-lg font-bold flex items-center justify-center gap-space-sm shadow-xl hover:bg-primary-fixed-dim active:scale-[0.99] transition-all" id="cta-waybill" type="button">
                <span className="material-symbols-outlined text-[20px]">{"local_shipping"}</span>
                {" "}
                <span className="tracking-wide uppercase">{"Tạo Vận Đơn GHN Simulator (FUL-003)"}</span>
              </button>
              <div className="hidden p-3 rounded-lg bg-surface-container-high text-center" id="sim-toast">
                <div className="flex items-center justify-center gap-1.5 text-tertiary font-label-md text-label-md">
                  <span className="material-symbols-outlined text-[18px]">{"check_circle"}</span>
                  {" "}
                  <span>
                    {"Đã cấp mã vận đơn GHN: "}
                    <span className="font-mono text-primary font-bold">{"GHN-NX-88231VN"}</span>
                  </span>
                </div>
                <span className="text-[11px] text-on-surface-variant block mt-0.5">{"Cập nhật vị thế: Đã bàn giao đội vận tải bảo an lúc 19:43"}</span>
              </div>
            </div>
          </div>
          <div className="px-gutter-mobile pb-space-lg pt-space-xs text-center">
            <span className="font-label-sm text-label-sm text-on-surface-variant/60 uppercase tracking-widest">{" Hệ thống vận hành phân xưởng • Nexus Vault Mobile "}</span>
          </div>
        </div>
      </main>
      <nav className="fixed bottom-0 w-full z-50 pb-safe bg-surface/90 backdrop-blur-xl shadow-[0_-4px_24px_rgba(0,0,0,0.5)]" data-active-classes="text-primary font-semibold">
        <div className="flex items-center justify-around h-16 px-space-xs">
          <a className="flex flex-col items-center justify-center min-w-[44px] min-h-[44px] px-space-xs text-on-surface-variant transition-colors" data-path="tong-quan" href="#">
            <span className="material-symbols-outlined text-[22px]">{"dashboard"}</span>
            <span className="font-label-sm text-label-sm mt-1">{"Tổng quan"}</span>
          </a>
          <a aria-current="page" className="flex flex-col items-center justify-center min-w-[44px] min-h-[44px] px-space-xs transition-colors text-primary font-semibold" data-path="ton-kho" href="#">
            <span className="material-symbols-outlined text-[22px]">{"inventory_2"}</span>
            <span className="font-label-sm text-label-sm mt-1">{"Tồn kho"}</span>
          </a>
          <a className="flex flex-col items-center justify-center min-w-[44px] min-h-[44px] px-space-xs text-on-surface-variant transition-colors" data-path="don-hang" href="#">
            <span className="material-symbols-outlined text-[22px]">{"local_shipping"}</span>
            <span className="font-label-sm text-label-sm mt-1">{"Đơn hàng"}</span>
          </a>
          <a className="flex flex-col items-center justify-center min-w-[44px] min-h-[44px] px-space-xs text-on-surface-variant transition-colors" data-path="cai-dat" href="#">
            <span className="material-symbols-outlined text-[22px]">{"tune"}</span>
            <span className="font-label-sm text-label-sm mt-1">{"Cài đặt"}</span>
          </a>
        </div>
      </nav>
    </div>);
}
