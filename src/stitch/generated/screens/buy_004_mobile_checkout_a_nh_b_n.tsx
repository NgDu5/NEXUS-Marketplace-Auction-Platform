/* GENERATED from designs/stitch/source/buy_004_mobile_checkout_a_nh_b_n/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 a6be00bb8b09be2a */
/* eslint-disable */
export const meta = {"id":"buy_004_mobile_checkout_a_nh_b_n","label":"Xác nhận đơn hàng","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-body-md text-on-surface antialiased flex flex-col min-h-screen" data-screen="buy_004_mobile_checkout_a_nh_b_n">
      <header className="fixed top-0 w-full z-50 bg-surface/85 backdrop-blur-xl pt-safe shadow-[0_1px_8px_rgba(0,0,0,0.25)]">
        <div className="h-14 px-margin-mobile flex items-center justify-between">
          <button aria-label="Quay lại" className="w-11 h-11 flex items-center justify-center rounded-lg text-on-surface hover:text-primary transition-colors" type="button">
            <span className="material-symbols-outlined text-[20px]">{"arrow_back_ios_new"}</span>
          </button>
          <div className="flex items-center gap-space-xs">
            <span className="font-headline-sm text-headline-sm text-primary tracking-widest">{"N"}</span>
            <span className="font-label-sm text-label-sm text-outline uppercase tracking-[0.2em]">{"Nexus"}</span>
          </div>
          <div className="flex items-center gap-space-sm">
            <div className="h-7 px-space-sm rounded bg-surface-container-high flex items-center justify-center">
              <span className="font-label-sm text-label-sm text-primary uppercase font-semibold">{"VN"}</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary text-[18px]">{"person"}</span>
            </div>
          </div>
        </div>
      </header>
      <main className="flex flex-col relative w-full pt-14 bg-surface min-h-screen px-margin-mobile">
        <div className="flex flex-col w-full pb-safe">
          <div className="sticky top-14 z-30 -mx-margin-mobile px-margin-mobile py-space-sm bg-surface-container-lowest/90 backdrop-blur-md shadow-md flex items-center justify-between">
            <div className="flex items-center gap-space-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tertiary opacity-75"></span>
                {" "}
                <span className="relative inline-flex rounded-full h-2 w-2 bg-tertiary"></span>
              </span>
              {" "}
              <span className="font-label-sm text-label-sm text-tertiary uppercase tracking-wider">{"Phiên checkout"}</span>
              {" "}
              <span className="font-label-md text-label-md text-on-surface font-semibold tabular-nums ml-0.5" id="checkout-timer">{"14:31"}</span>
            </div>
            <div className="flex items-center gap-space-xs bg-surface-container-high px-2 py-0.5 rounded-full">
              <span className="material-symbols-outlined text-[13px] text-primary">{"lock_clock"}</span>
              {" "}
              <span className="font-label-sm text-label-sm text-on-surface-variant">{"Kho nguyên tử:"}</span>
              {" "}
              <span className="font-label-sm text-label-sm text-primary font-semibold tabular-nums" id="lock-timer">{"29:31"}</span>
            </div>
          </div>
          <div className="pt-space-md pb-space-sm flex flex-col gap-1">
            <div className="flex items-center gap-1.5">
              <span className="font-label-sm text-label-sm uppercase tracking-[0.16em] text-primary">{"BUY-004"}</span>
              {" "}
              <span className="h-1 w-1 rounded-full bg-outline"></span>
              {" "}
              <span className="font-label-sm text-label-sm text-on-surface-variant">{"Thanh toán đa điểm"}</span>
            </div>
            <h1 className="font-headline-xl-mobile text-headline-xl-mobile text-on-surface">{"Xác nhận đơn hàng"}</h1>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{"Kiểm tra thông tin giao nhận và phân bổ tài chính từng xưởng chế tác."}</p>
          </div>
          <section className="mt-space-sm rounded-xl bg-surface-container p-space-md shadow-sm relative overflow-hidden">
            <div className="flex items-start justify-between mb-space-sm">
              <div className="flex items-center gap-space-xs text-primary">
                <span className="material-symbols-outlined text-[18px]">{"location_on"}</span>
                {" "}
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-semibold">{"Địa chỉ nhận tác phẩm"}</span>
              </div>
              <button className="text-secondary hover:text-primary transition-colors flex items-center gap-0.5 font-label-sm text-label-sm" type="button">
                {" Thay đổi "}
                <span className="material-symbols-outlined text-[14px]">{"chevron_right"}</span>
              </button>
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex items-baseline gap-2">
                <span className="font-label-lg text-label-lg text-on-surface">{"Nguyễn Hoàng An"}</span>
                {" "}
                <span className="font-body-sm text-body-sm text-outline tabular-nums">{"(+84) 0908 123 456"}</span>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant leading-snug">{" Căn hộ 12B Tháp Diamond, 34 Lê Duẩn, Q.1, TP. Hồ Chí Minh "}</p>
              <div className="mt-space-xs flex items-center gap-space-xs">
                <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">{" Giao hàng tiêu chuẩn hỏa tốc "}</span>
                {" "}
                <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-tertiary-container/20 text-tertiary font-label-sm text-label-sm">{" Đã xác thực chữ ký số "}</span>
              </div>
            </div>
          </section>
          <div className="mt-space-lg mb-space-xs flex items-center justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-outline">{"Phân bổ kiện vật phẩm (2 xưởng)"}</span>
            {" "}
            <span className="font-label-sm text-label-sm text-primary font-medium">{"Tách vận chuyển tự động"}</span>
          </div>
          <div className="flex flex-col gap-space-md">
            <article className="rounded-xl bg-surface-container p-space-md shadow-sm flex flex-col gap-space-sm">
              <div className="flex items-center justify-between pb-space-xs">
                <div className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-[18px] text-primary">{"storefront"}</span>
                  {" "}
                  <span className="font-label-md text-label-md text-on-surface font-semibold">{"Atelier Mộc"}</span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-surface-container-highest text-secondary font-label-sm text-label-sm tabular-nums">{"ORD-001"}</span>
              </div>
              <div className="flex gap-space-md items-start">
                <div className="w-20 h-20 rounded-lg overflow-hidden bg-surface-container-high shrink-0 shadow-inner">
                  <img className="w-full h-full object-cover" data-alt="Chén gốm Chawan men ngọc thủ công truyền thống của nghệ nhân Mộc, bề mặt men rạn ngọc bích celadon tinh xảo lấp lánh dưới ánh sáng dịu, đặt trên bàn gỗ sẫm màu phong cách trà đạo tối giản." src="/assets/stitch/remote/2ebe454787509102.webp" alt="Chén gốm Chawan men ngọc thủ công truyền thống của nghệ nhân Mộc, bề mặt men rạn ngọc bích celadon tinh xảo lấp lánh dưới ánh sáng dịu, đặt trên bàn gỗ sẫm màu phong cách trà đạo tối giản." loading="lazy"/>
                </div>
                <div className="flex flex-col justify-between min-w-0 flex-1">
                  <div>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface truncate">{"Chén gốm Chawan men ngọc"}</h2>
                    <p className="font-body-sm text-body-sm text-outline truncate">{"Gốm nung củi truyền thống • Nghệ nhân độc bản"}</p>
                  </div>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"SL: 01"}</span>
                    {" "}
                    <span className="font-headline-sm text-headline-sm text-primary tabular-nums">{"1.200.000 ₫"}</span>
                  </div>
                </div>
              </div>
              <div className="rounded-lg bg-surface-container-low p-space-sm flex flex-col gap-1.5 mt-space-xs">
                <div className="flex justify-between items-center font-body-sm text-body-sm">
                  <span className="text-on-surface-variant">{"Tiền tác phẩm"}</span>
                  {" "}
                  <span className="text-on-surface tabular-nums">{"1.200.000 ₫"}</span>
                </div>
                <div className="flex justify-between items-center font-body-sm text-body-sm">
                  <div className="flex items-center gap-1 text-tertiary">
                    <span className="material-symbols-outlined text-[14px]">{"sell"}</span>
                    {" "}
                    <span>{"Voucher ưu đãi Atelier"}</span>
                  </div>
                  <span className="text-tertiary tabular-nums">{"-100.000 ₫"}</span>
                </div>
                <div className="flex justify-between items-center font-body-sm text-body-sm">
                  <span className="text-on-surface-variant">{"Phí vận chuyển bảo hiểm"}</span>
                  {" "}
                  <span className="text-on-surface tabular-nums">{"+45.000 ₫"}</span>
                </div>
                <div className="flex justify-between items-center font-body-sm text-body-sm">
                  <div className="flex items-center gap-1 text-secondary">
                    <span className="material-symbols-outlined text-[14px]">{"shield_with_heart"}</span>
                    {" "}
                    <span>{"Trợ giá đóng gói chuyên dụng"}</span>
                  </div>
                  <span className="text-secondary tabular-nums">{"-30.000 ₫"}</span>
                </div>
                <div className="h-[1px] w-full bg-surface-variant my-1"></div>
                <div className="flex justify-between items-center">
                  <span className="font-label-md text-label-md text-on-surface-variant font-medium">{"Tiểu kết kiện ORD-001"}</span>
                  {" "}
                  <span className="font-headline-sm text-headline-sm text-primary font-semibold tabular-nums">{"1.115.000 ₫"}</span>
                </div>
              </div>
            </article>
            <article className="rounded-xl bg-surface-container p-space-md shadow-sm flex flex-col gap-space-sm">
              <div className="flex items-center justify-between pb-space-xs">
                <div className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-[18px] text-primary">{"camera_roll"}</span>
                  {" "}
                  <span className="font-label-md text-label-md text-on-surface font-semibold">{"Analog House"}</span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-surface-container-highest text-secondary font-label-sm text-label-sm tabular-nums">{"ORD-002"}</span>
              </div>
              <div className="flex gap-space-md items-start">
                <div className="w-20 h-20 rounded-lg overflow-hidden bg-surface-container-high shrink-0 shadow-inner">
                  <img className="w-full h-full object-cover" data-alt="Dây đeo máy ảnh bằng da thuộc cao cấp STR-001 màu nâu socola cổ điển với chỉ may tay chỉn chu, chi tiết đinh tán đồng mạ cổ đặt trên mặt vải nỉ nhung đen." src="/assets/stitch/remote/353b87d974c431d5.webp" alt="Dây đeo máy ảnh bằng da thuộc cao cấp STR-001 màu nâu socola cổ điển với chỉ may tay chỉn chu, chi tiết đinh tán đồng mạ cổ đặt trên mặt vải nỉ nhung đen." loading="lazy"/>
                </div>
                <div className="flex flex-col justify-between min-w-0 flex-1">
                  <div>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface truncate">{"Dây da máy ảnh STR-001"}</h2>
                    <p className="font-body-sm text-body-sm text-outline truncate">{"Da thuộc Veg-tan Italia • Khâu thủ công"}</p>
                  </div>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"SL: 01"}</span>
                    {" "}
                    <span className="font-headline-sm text-headline-sm text-primary tabular-nums">{"300.000 ₫"}</span>
                  </div>
                </div>
              </div>
              <div className="rounded-lg bg-surface-container-low p-space-sm flex flex-col gap-1.5 mt-space-xs">
                <div className="flex justify-between items-center font-body-sm text-body-sm">
                  <span className="text-on-surface-variant">{"Tiền phụ kiện"}</span>
                  {" "}
                  <span className="text-on-surface tabular-nums">{"300.000 ₫"}</span>
                </div>
                <div className="flex justify-between items-center font-body-sm text-body-sm">
                  <span className="text-on-surface-variant">{"Phí vận chuyển nội thành"}</span>
                  {" "}
                  <span className="text-on-surface tabular-nums">{"+25.000 ₫"}</span>
                </div>
                <div className="h-[1px] w-full bg-surface-variant my-1"></div>
                <div className="flex justify-between items-center">
                  <span className="font-label-md text-label-md text-on-surface-variant font-medium">{"Tiểu kết kiện ORD-002"}</span>
                  {" "}
                  <span className="font-headline-sm text-headline-sm text-primary font-semibold tabular-nums">{"325.000 ₫"}</span>
                </div>
              </div>
            </article>
          </div>
          <section className="mt-space-lg rounded-2xl bg-surface-container-high p-space-md shadow-md flex flex-col gap-space-sm relative overflow-hidden">
            <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-primary/10 blur-2xl pointer-events-none"></div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-[20px] text-primary">{"account_balance_wallet"}</span>
                {" "}
                <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"Giao dịch hợp nhất"}</span>
              </div>
              <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-primary-container text-on-primary-container font-semibold tracking-wider uppercase">{" Nhóm PG-001 "}</span>
            </div>
            <div className="rounded-xl bg-surface-container-lowest p-space-md flex flex-col gap-space-xs">
              <div className="flex justify-between items-center font-body-sm text-body-sm text-on-surface-variant">
                <span>{"Tổng phụ kiện & tác phẩm"}</span>
                {" "}
                <span className="tabular-nums">{"1.500.000 ₫"}</span>
              </div>
              <div className="flex justify-between items-center font-body-sm text-body-sm text-on-surface-variant">
                <span>{"Tổng phí giao nhận 2 xưởng"}</span>
                {" "}
                <span className="tabular-nums">{"+70.000 ₫"}</span>
              </div>
              <div className="flex justify-between items-center font-body-sm text-body-sm text-tertiary">
                <span>{"Khấu trừ voucher & trợ giá nền tảng"}</span>
                {" "}
                <span className="tabular-nums">{"-130.000 ₫"}</span>
              </div>
              <div className="h-[1px] w-full bg-surface-variant my-1"></div>
              <div className="flex justify-between items-end pt-1">
                <div>
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline block">{"Tổng tiền thanh toán"}</span>
                  {" "}
                  <span className="font-label-sm text-label-sm text-tertiary">{"Đã chiết khấu toàn phần"}</span>
                </div>
                <div className="font-headline-lg text-headline-lg text-primary tabular-nums font-semibold leading-none">{" 1.440.000 ₫ "}</div>
              </div>
            </div>
            <div className="mt-space-xs flex flex-col gap-space-xs">
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">{"Phương thức tích hợp"}</span>
              <div className="rounded-xl bg-surface-container-lowest p-space-sm flex items-center justify-between">
                <div className="flex items-center gap-space-sm min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-primary text-[22px]">{"credit_card"}</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-label-md text-label-md text-on-surface font-semibold truncate">{"VNPAY Sandbox"}</span>
                      {" "}
                      <span className="inline-flex items-center px-1.5 py-0.2 rounded bg-tertiary/15 text-tertiary font-label-sm text-label-sm">{"Bảo mật"}</span>
                    </div>
                    <span className="font-body-sm text-body-sm text-outline truncate">{"Chuyển hướng an toàn • Không lưu thẻ/CVV"}</span>
                  </div>
                </div>
                <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-on-primary text-[14px]">{"check"}</span>
                </div>
              </div>
            </div>
            <div className="flex items-start gap-space-xs p-space-xs text-on-surface-variant">
              <span className="material-symbols-outlined text-[16px] text-tertiary shrink-0 mt-0.5">{"verified_user"}</span>
              <p className="font-body-sm text-body-sm text-outline">{" Giao dịch phân tán được định tuyến qua hợp đồng thanh toán duy nhất PG-001. Hệ thống không lưu trữ thông tin thanh toán nhạy cảm trên máy chủ cục bộ. "}</p>
            </div>
          </section>
          <div className="mt-space-lg flex flex-col gap-space-sm">
            <button className="w-full h-12 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg uppercase tracking-wider font-semibold shadow-md active:opacity-90 flex items-center justify-center gap-2 transition-transform active:scale-[0.99]" id="btn-vnpay-checkout" type="button">
              <span className="material-symbols-outlined text-[20px]">{"lock"}</span>
              {" "}
              <span>{"Chuyển hướng thanh toán VNPAY (1.440.000 ₫)"}</span>
            </button>
            <div className="flex items-center justify-center gap-space-xs text-outline font-label-sm text-label-sm">
              <span className="material-symbols-outlined text-[14px]">{"lock_reset"}</span>
              {" "}
              <span>{"Chứng từ chuẩn hóa thanh toán đa xưởng"}</span>
            </div>
          </div>
          <footer className="mt-space-xl mb-space-md flex flex-col items-center justify-center text-center gap-1">
            <div className="h-1 w-12 rounded-full bg-surface-container-high mb-2"></div>
            <span className="font-label-sm text-label-sm text-outline tracking-wider uppercase">{"Chứng từ demo — SRS v2.0"}</span>
            <p className="font-body-sm text-body-sm text-outline/70 max-w-[280px]">{" Hệ thống đấu giá và xưởng giám định đồ cổ Nexus Vietnam • Bản thử nghiệm chức năng BUY-004. "}</p>
          </footer>
        </div>
      </main>
    </div>);
}
