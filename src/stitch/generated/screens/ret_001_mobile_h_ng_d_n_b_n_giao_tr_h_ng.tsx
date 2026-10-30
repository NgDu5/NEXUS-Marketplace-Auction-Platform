/* GENERATED from designs/stitch/source/ret_001_mobile_h_ng_d_n_b_n_giao_tr_h_ng/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 0019a08d20f479c2 */
/* eslint-disable */
export const meta = {"id":"ret_001_mobile_h_ng_d_n_b_n_giao_tr_h_ng","label":"Hướng Dẫn Bàn Giao Trả Hàng","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-body-md text-on-surface antialiased flex flex-col min-h-screen" data-screen="ret_001_mobile_h_ng_d_n_b_n_giao_tr_h_ng">
      <header className="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl pt-safe shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="h-14 px-margin-mobile flex items-center justify-between gap-space-sm">
          <div className="flex items-center gap-space-xs">
            <button aria-label="Quay lại" className="w-11 h-11 flex items-center justify-center text-on-surface hover:text-primary transition-colors" type="button">
              <span className="material-symbols-outlined text-[20px]">{"arrow_back_ios_new"}</span>
            </button>
            <span className="font-headline-sm text-label-sm uppercase tracking-widest text-primary-container px-space-xs py-0.5 rounded bg-surface-container-high">{"NEXUS"}</span>
          </div>
          <div className="flex-1 text-center truncate px-space-xs">
            <h1 className="font-headline-sm text-body-md font-semibold text-on-surface truncate">{"Hướng Dẫn Bàn Giao Trả Hàng"}</h1>
          </div>
          <div className="flex items-center justify-end gap-space-xs">
            <button aria-label="Trợ giúp CSKH" className="w-11 h-11 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors" type="button">
              <span className="material-symbols-outlined text-[20px]">{"support_agent"}</span>
            </button>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-on-primary text-[18px]">{"person"}</span>
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col w-full max-w-[390px] mx-auto pt-14 pb-safe bg-surface px-margin-mobile">
        <div className="flex flex-col w-full pb-8 space-y-4">
          <div className="relative overflow-hidden rounded-xl bg-surface-container-high p-4 shadow-md">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">{" HỒ SƠ GIẢI QUYẾT "}</span>
                  {" "}
                  <span className="px-2 py-0.5 rounded-full bg-surface-container-highest text-primary font-label-sm text-label-sm tracking-wide">{" #CASE-901 "}</span>
                </div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface pt-1">{" Lệnh Trả Hiện Vật "}</h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {" Yêu cầu trả hàng "}
                  <span className="text-primary font-medium">{"#RET-001"}</span>
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-surface-container flex flex-col items-center justify-center shrink-0 text-primary">
                <span className="material-symbols-outlined text-[24px]">{"verified_user"}</span>
                {" "}
                <span className="font-label-sm text-[8px] uppercase tracking-wider text-on-surface-variant">{"Phán Quyết"}</span>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-3 p-2.5 rounded-lg bg-surface-container-low">
              <div className="w-14 h-14 rounded-md overflow-hidden bg-surface-container shrink-0">
                <img className="w-full h-full object-cover" data-alt="Exquisite antique celadon jade-glazed Chawan tea bowl crafted in traditional Asian ceramic style, photographed with dramatic moody museum lighting on deep velvet obsidian background, golden crackle texture visible, ceremonial elegance." src="/assets/stitch/remote/eb0b02b06e920e1a.webp" alt="Exquisite antique celadon jade-glazed Chawan tea bowl crafted in traditional Asian ceramic style, photographed with dramatic moody museum lighting on deep velvet obsidian background, golden crackle texture visible, ceremonial elegance." loading="lazy"/>
              </div>
              <div className="flex-1 min-w-0">
                <span className="font-label-sm text-label-sm text-primary uppercase">{"Hiện vật hoàn trả"}</span>
                <h3 className="font-headline-sm text-body-md text-on-surface truncate">{"Chén gốm Chawan men ngọc CER-001"}</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                  {" Người nhận: "}
                  <span className="text-on-surface font-medium">{"Atelier Mộc"}</span>
                </p>
              </div>
            </div>
          </div>
          <div className="rounded-xl bg-gradient-to-r from-surface-container-high via-surface-container to-surface-container-high p-3.5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <span className="material-symbols-outlined text-[22px]">{"hourglass_top"}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary">{"Thời hạn bàn giao bưu tá"}</span>
                  {" "}
                  <span className="font-label-sm text-label-sm text-on-surface-variant">{"Quy chuẩn 05 ngày"}</span>
                </div>
                <p className="font-headline-sm text-headline-sm text-primary pt-0.5" id="countdown-timer">{" Còn 03 ngày 14 giờ làm việc "}</p>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{" Quá hạn quy định, phán quyết bảo hộ sẽ tự động đóng và giải ngân cho bên bán. "}</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl bg-surface-container-high p-4 space-y-3.5 shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></div>
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-tertiary">{"VẬN ĐƠN MÔ PHỎNG GHN"}</span>
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant px-2 py-0.5 rounded bg-surface-container">{"HỎA TỐC GỐM SỨ"}</span>
            </div>
            <div className="flex items-center justify-between bg-surface-container-lowest p-3 rounded-lg">
              <div className="min-w-0">
                <p className="font-label-sm text-label-sm text-on-surface-variant">{"Mã vận đơn đối soát GHN Simulator"}</p>
                <p className="font-headline-sm text-body-lg text-primary tracking-wider truncate" id="tracking-code">{"GHN-RET-882910-VN"}</p>
              </div>
              <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container text-on-surface hover:text-primary transition-colors text-label-md font-label-md" id="copy-btn" type="button">
                <span className="material-symbols-outlined text-[16px]">{"content_copy"}</span>
                {" "}
                <span>{"Sao chép"}</span>
              </button>
            </div>
            <div className="bg-surface-container-lowest p-3 rounded-lg flex flex-col items-center justify-center space-y-2">
              <div className="w-full flex items-center justify-center py-2 px-1">
                <svg className="w-full h-14 text-on-surface" fill="currentColor" preserveAspectRatio="none" viewBox="0 0 280 60">
                  <rect height="60" width="3" x="0" y="0"></rect>
                  {" "}
                  <rect height="60" width="2" x="5" y="0"></rect>
                  {" "}
                  <rect height="60" width="4" x="10" y="0"></rect>
                  {" "}
                  <rect height="60" width="1" x="17" y="0"></rect>
                  {" "}
                  <rect height="60" width="3" x="21" y="0"></rect>
                  {" "}
                  <rect height="60" width="5" x="27" y="0"></rect>
                  {" "}
                  <rect height="60" width="2" x="35" y="0"></rect>
                  {" "}
                  <rect height="60" width="1" x="40" y="0"></rect>
                  {" "}
                  <rect height="60" width="4" x="43" y="0"></rect>
                  {" "}
                  <rect height="60" width="2" x="50" y="0"></rect>
                  {" "}
                  <rect height="60" width="6" x="55" y="0"></rect>
                  {" "}
                  <rect height="60" width="2" x="64" y="0"></rect>
                  {" "}
                  <rect height="60" width="3" x="68" y="0"></rect>
                  {" "}
                  <rect height="60" width="1" x="74" y="0"></rect>
                  {" "}
                  <rect height="60" width="5" x="78" y="0"></rect>
                  {" "}
                  <rect height="60" width="2" x="86" y="0"></rect>
                  {" "}
                  <rect height="60" width="3" x="91" y="0"></rect>
                  {" "}
                  <rect height="60" width="4" x="96" y="0"></rect>
                  {" "}
                  <rect height="60" width="2" x="103" y="0"></rect>
                  {" "}
                  <rect height="60" width="1" x="107" y="0"></rect>
                  {" "}
                  <rect height="60" width="5" x="111" y="0"></rect>
                  {" "}
                  <rect height="60" width="3" x="119" y="0"></rect>
                  {" "}
                  <rect height="60" width="1" x="124" y="0"></rect>
                  {" "}
                  <rect height="60" width="4" x="128" y="0"></rect>
                  {" "}
                  <rect height="60" width="2" x="135" y="0"></rect>
                  {" "}
                  <rect height="60" width="3" x="140" y="0"></rect>
                  {" "}
                  <rect height="60" width="5" x="146" y="0"></rect>
                  {" "}
                  <rect height="60" width="1" x="154" y="0"></rect>
                  {" "}
                  <rect height="60" width="2" x="157" y="0"></rect>
                  {" "}
                  <rect height="60" width="4" x="162" y="0"></rect>
                  {" "}
                  <rect height="60" width="2" x="169" y="0"></rect>
                  {" "}
                  <rect height="60" width="5" x="174" y="0"></rect>
                  {" "}
                  <rect height="60" width="3" x="182" y="0"></rect>
                  {" "}
                  <rect height="60" width="1" x="187" y="0"></rect>
                  {" "}
                  <rect height="60" width="4" x="191" y="0"></rect>
                  {" "}
                  <rect height="60" width="2" x="198" y="0"></rect>
                  {" "}
                  <rect height="60" width="5" x="203" y="0"></rect>
                  {" "}
                  <rect height="60" width="2" x="211" y="0"></rect>
                  {" "}
                  <rect height="60" width="3" x="216" y="0"></rect>
                  {" "}
                  <rect height="60" width="1" x="222" y="0"></rect>
                  {" "}
                  <rect height="60" width="4" x="226" y="0"></rect>
                  {" "}
                  <rect height="60" width="2" x="233" y="0"></rect>
                  {" "}
                  <rect height="60" width="5" x="238" y="0"></rect>
                  {" "}
                  <rect height="60" width="2" x="246" y="0"></rect>
                  {" "}
                  <rect height="60" width="3" x="251" y="0"></rect>
                  {" "}
                  <rect height="60" width="1" x="257" y="0"></rect>
                  {" "}
                  <rect height="60" width="4" x="261" y="0"></rect>
                  {" "}
                  <rect height="60" width="2" x="268" y="0"></rect>
                  {" "}
                  <rect height="60" width="5" x="273" y="0"></rect>
                </svg>
              </div>
              <p className="font-label-sm text-label-sm text-on-surface-variant tracking-widest text-center">{" * GHN-RET-882910-VN * "}</p>
              <p className="font-body-sm text-[11px] text-tertiary flex items-center gap-1 text-center">
                <span className="material-symbols-outlined text-[14px]">{"qr_code_scanner"}</span>
                {" Đưa màn hình cho bưu tá GHN quét mã vạch trực tiếp khi lấy kiện "}
              </p>
            </div>
          </div>
          <div className="rounded-xl bg-surface-container p-4 space-y-2 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Cơ chế cước phí hoàn trả"}</span>
              {" "}
              <span className="px-2 py-0.5 rounded-full bg-tertiary-container/20 text-tertiary font-label-sm text-label-sm font-semibold">{" 0 ₫ CHO NGƯỜI MUA "}</span>
            </div>
            <div className="p-3 rounded-lg bg-surface-container-low space-y-1.5">
              <div className="flex items-baseline justify-between">
                <span className="font-body-sm text-body-sm text-on-surface-variant">{"Phí vận chuyển bưu tá GHN:"}</span>
                {" "}
                <span className="font-headline-sm text-body-md text-on-surface line-through">{"45.000 ₫"}</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-body-sm text-body-sm text-primary font-medium">{"Người mua An thanh toán:"}</span>
                {" "}
                <span className="font-headline-sm text-headline-sm text-primary font-bold">{"0 ₫"}</span>
              </div>
              <div className="pt-2">
                <p className="font-body-sm text-[11px] text-on-surface-variant leading-relaxed">
                  {" Cước phí "}
                  <span className="text-on-surface font-semibold">{"0 ₫"}</span>
                  {" cho Người mua An theo phán quyết phỏng định vụ việc "}
                  <span className="text-primary font-medium">{"CASE-901"}</span>
                  {" (Bên chịu cước được phân bổ theo quyết định trọng tài: Sàn/Nhà bán, không phải cam kết mặc định vô điều kiện). "}
                </p>
              </div>
            </div>
          </div>
          <div className="rounded-xl bg-surface-container-high p-4 space-y-3 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">{"store"}</span>
              <h3 className="font-headline-sm text-body-lg text-on-surface">{"Địa chỉ tiếp nhận hoàn trả"}</h3>
            </div>
            <div className="p-3 rounded-lg bg-surface-container-low space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-headline-sm text-body-md text-primary">{"Xưởng Gốm Atelier Mộc"}</h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">{"Đại diện: Quản lý kho tiếp nhận"}</p>
                </div>
                <a className="flex items-center gap-1 px-2.5 py-1 rounded bg-surface-container text-on-surface text-body-sm hover:text-primary transition-colors" href="tel:0918***108">
                  <span className="material-symbols-outlined text-[14px]">{"call"}</span>
                  {" "}
                  <span>{"0918***108"}</span>
                </a>
              </div>
              <div className="flex items-start gap-2 pt-1">
                <span className="material-symbols-outlined text-on-surface-variant text-[18px] shrink-0 mt-0.5">{"pin_drop"}</span>
                <p className="font-body-sm text-body-sm text-on-surface">{" Số 88 Đường Nguyễn Trãi, Phường Bến Thành, Quận 1, TP. Hồ Chí Minh "}</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl bg-surface-container-high p-4 space-y-3.5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">{"inventory_2"}</span>
                <h3 className="font-headline-sm text-body-lg text-on-surface">{"Quy Chuẩn Đóng Gói Mỹ Nghệ"}</h3>
              </div>
              <span className="font-label-sm text-label-sm text-tertiary">{"3 Bước Chuẩn Sàn"}</span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{" Gốm men ngọc dễ tổn thương vi mô. Vui lòng thực hiện trọn vẹn 3 khâu dưới đây để bảo lưu quyền bảo hộ phán quyết: "}</p>
            <div className="space-y-3 pt-1">
              <div className="p-3 rounded-lg bg-surface-container-low space-y-2.5">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-primary/20 text-primary font-headline-sm text-body-md flex items-center justify-center shrink-0">{" 1 "}</div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-headline-sm text-body-md text-on-surface">{" Hộp gỗ Paulownia & Dây Sanada Himo "}</h4>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{" Đặt chén vào hộp gỗ Kiribako ban đầu. Quấn thắt nút dẹt truyền thống bằng dây bện Sanada Himo nguyên bản, cố định tâm chén. "}</p>
                  </div>
                </div>
                <div className="h-28 w-full rounded-md overflow-hidden bg-surface-container">
                  <img className="w-full h-full object-cover" data-alt="Japanese artisan Paulownia wood box Kiribako tied with authentic green and navy Sanada Himo woven cotton ribbon, minimalist traditional craft packaging shot in luxury gallery lighting on dark background." src="/assets/stitch/remote/0b4c4ad6b1fab515.webp" alt="Japanese artisan Paulownia wood box Kiribako tied with authentic green and navy Sanada Himo woven cotton ribbon, minimalist traditional craft packaging shot in luxury gallery lighting on dark background." loading="lazy"/>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low space-y-2.5">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-primary/20 text-primary font-headline-sm text-body-md flex items-center justify-center shrink-0">{" 2 "}</div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-headline-sm text-body-md text-on-surface">{" 4 Lớp Đệm Khí Bọc Quanh Kín Khít "}</h4>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{" Bọc tối thiểu 4 lớp màng bóng khí (bubble wrap) đa chiều quanh hộp gỗ. Đảm bảo triệt tiêu rung chấn động năng mọi góc cạnh. "}</p>
                  </div>
                </div>
                <div className="h-28 w-full rounded-md overflow-hidden bg-surface-container">
                  <img className="w-full h-full object-cover" data-alt="High density transparent multi layer air bubble wrap securely surrounding a wooden craft parcel box, sealed with heavy duty shipping tape for fragile antique ceramics, dark aesthetic studio lighting." src="/assets/stitch/remote/d4fe42f299790c7e.webp" alt="High density transparent multi layer air bubble wrap securely surrounding a wooden craft parcel box, sealed with heavy duty shipping tape for fragile antique ceramics, dark aesthetic studio lighting." loading="lazy"/>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low space-y-2.5">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-primary/20 text-primary font-headline-sm text-body-md flex items-center justify-center shrink-0">{" 3 "}</div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-headline-sm text-body-md text-on-surface">{" Dán Mã Đối Soát Sàn #RET-901-CER "}</h4>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{" Ghi rõ hoặc in nhãn niêm phong định danh dán ngoài mặt thùng carton để kho đối soát không làm rách tem nguyên trạng khi kiểm tra. "}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded bg-surface-container-highest">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">{"Mã dán niêm phong"}</span>
                  {" "}
                  <span className="font-headline-sm text-body-md text-secondary tracking-widest font-semibold">{"#RET-901-CER"}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="pt-2 space-y-2.5">
            <button className="w-full h-12 rounded-lg bg-surface-container-high hover:bg-surface-bright text-on-surface flex items-center justify-center gap-2 font-label-lg text-label-lg transition-colors active:scale-[0.99]" id="print-btn" type="button">
              <span className="material-symbols-outlined text-[20px] text-primary">{"print"}</span>
              {" "}
              <span>{"In Phiếu Gửi Trả Mô Phỏng"}</span>
            </button>
            <button className="w-full h-12 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99]" id="confirm-handoff-btn" type="button">
              <span className="material-symbols-outlined text-[20px]">{"local_shipping"}</span>
              {" "}
              <span>{"Đã Bàn Giao Cho Bưu Tá / Bưu Cục"}</span>
            </button>
          </div>
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[340px] max-w-[90vw] p-3 rounded-lg bg-surface-container-highest text-on-surface shadow-2xl flex items-center gap-2.5 opacity-0 pointer-events-none transition-all duration-300 z-50" id="feedback-toast">
            <span className="material-symbols-outlined text-primary text-[20px]" id="toast-icon">{"check_circle"}</span>
            <p className="font-body-sm text-body-sm flex-1" id="toast-message">{"Đã xử lý tác vụ thành công."}</p>
          </div>
        </div>
      </main>
    </div>);
}
