/* GENERATED from designs/stitch/source/acc_006_mobile_h_p_th_th_ng_b_o/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 695593c2afe676c0 */
/* eslint-disable */
export const meta = {"id":"acc_006_mobile_h_p_th_th_ng_b_o","label":"Thông Báo3","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-body-md text-on-surface antialiased flex flex-col min-h-screen" data-screen="acc_006_mobile_h_p_th_th_ng_b_o">
      <header className="fixed top-0 w-full z-50 bg-surface/85 backdrop-blur-xl pt-safe shadow-[0_1px_8px_rgba(0,0,0,0.25)]">
        <div className="h-14 px-margin-mobile flex items-center justify-between">
          <div className="flex items-center gap-space-xs">
            <button aria-label="Quay lại" className="w-11 h-11 flex items-center justify-center rounded-lg text-on-surface hover:text-primary transition-colors" type="button">
              <span className="material-symbols-outlined text-[20px]">{"arrow_back_ios_new"}</span>
            </button>
            <h1 className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-space-xs">
              <span className="truncate max-w-[170px]">{"Thông Báo"}</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-error-container text-error font-label-sm text-label-sm font-semibold">{"3"}</span>
            </h1>
          </div>
          <div className="flex items-center gap-space-sm">
            <button aria-label="Đánh dấu đã đọc" className="w-11 h-11 flex items-center justify-center rounded-lg text-on-surface-variant hover:text-on-surface transition-colors" type="button">
              <span className="material-symbols-outlined text-[22px]">{"mark_email_read"}</span>
            </button>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary text-[18px]">{"person"}</span>
            </div>
          </div>
        </div>
      </header>
      <main className="flex flex-col relative w-full pt-14 pb-20 bg-surface min-h-screen px-margin-mobile">
        <div className="flex flex-col w-full pb-6 space-y-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Kênh liên lạc bảo mật"}</span>
              <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Hộp Thư Thông Báo"}</h2>
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-container-high text-primary font-label-sm text-label-sm shadow-sm">{" DURABLE LEDGER "}</span>
          </div>
          <div className="w-full bg-surface-container-low p-1 rounded-xl shadow-sm">
            <div className="grid grid-cols-3 gap-1" role="tablist">
              <button className="py-2 rounded-lg text-center font-label-md text-label-md transition-all duration-200 bg-primary text-on-primary shadow-sm font-semibold" id="tab-btn-all" type="button">{" Tất cả (3) "}</button>
              {" "}
              <button className="py-2 rounded-lg text-center font-label-md text-label-md transition-all duration-200 text-on-surface-variant hover:text-on-surface" id="tab-btn-orders" type="button">{" Giao dịch "}</button>
              {" "}
              <button className="py-2 rounded-lg text-center font-label-md text-label-md transition-all duration-200 text-on-surface-variant hover:text-on-surface" id="tab-btn-settings" type="button">{" Cài đặt kênh "}</button>
            </div>
          </div>
          <div className="flex flex-col space-y-3">
            <div className="flex flex-col space-y-3" id="panel-notifications">
              <article className="notification-item flex flex-col p-4 rounded-xl bg-surface-container shadow-md transition-all duration-200 hover:bg-surface-container-high relative overflow-hidden" data-category="orders">
                <div className="absolute top-0 left-0 bottom-0 w-1 bg-error-container"></div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-error-container/20 flex items-center justify-center text-error">
                      <span className="material-symbols-outlined text-[18px]">{"account_balance_wallet"}</span>
                    </div>
                    <span className="font-label-sm text-label-sm uppercase font-semibold text-error tracking-wider">{"Hạn thanh toán 24h"}</span>
                  </div>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">{"22 phút trước"}</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface text-[17px] leading-tight mb-1.5">{" ORD-003 sẵn sàng thanh toán "}</h3>
                <p className="font-body-md text-body-md text-on-surface-variant mb-3">
                  {" Thời hạn 24 giờ bắt đầu tính từ thời điểm đơn hoàn tất niêm yết. Quá hạn hệ thống tự động hủy và trừ "}
                  <span className="text-error font-medium">{"-10 điểm uy tín"}</span>
                  {" của nhà sưu tập. "}
                </p>
                <div className="flex items-center gap-3 p-2.5 rounded-lg bg-surface-container-low mb-3">
                  <img className="w-12 h-12 rounded-lg object-cover flex-shrink-0" data-alt="A rare vintage chronograph luxury watch with an obsidian black dial, polished platinum casing, resting elegantly in a dark velvet auction presentation box under dramatic spotlighting, nocturnal ambiance." src="/assets/stitch/remote/dd3379fd66fdb9ce.webp" alt="A rare vintage chronograph luxury watch with an obsidian black dial, polished platinum casing, resting elegantly in a dark velvet auction presentation box under dramatic spotlighting, nocturnal ambiance." loading="lazy"/>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label-sm text-label-sm text-primary uppercase truncate">{"Lô đấu giá thắng #812"}</span>
                    {" "}
                    <span className="font-label-md text-label-md text-on-surface truncate">{"Montre Chronographe Édition 1954"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-on-surface-variant">{"42.500.000 ₫"}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1.5 text-error">
                    <span className="material-symbols-outlined text-[16px]">{"hourglass_top"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm font-semibold tracking-wide">{"Còn lại: 23:37:14"}</span>
                  </div>
                  <button className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wide hover:brightness-105 active:scale-95 transition-all" type="button">{" Thanh toán ngay "}</button>
                </div>
              </article>
              <article className="notification-item flex flex-col p-4 rounded-xl bg-surface-container shadow-md transition-all duration-200 hover:bg-surface-container-high relative overflow-hidden" data-category="orders">
                <div className="absolute top-0 left-0 bottom-0 w-1 bg-tertiary"></div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-tertiary/15 flex items-center justify-center text-tertiary">
                      <span className="material-symbols-outlined text-[18px]">{"local_shipping"}</span>
                    </div>
                    <span className="font-label-sm text-label-sm uppercase font-semibold text-tertiary tracking-wider">{"Đang vận chuyển niêm phong"}</span>
                  </div>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">{"3 giờ trước"}</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface text-[17px] leading-tight mb-1.5">{" CER-001 đang vận chuyển "}</h3>
                <p className="font-body-md text-body-md text-on-surface-variant mb-3">
                  {" Kiện hàng cổ vật gốm sứ đã rời kho giám định qua "}
                  <span className="text-on-surface font-medium">{"GHN Simulator"}</span>
                  {". Hạn bảo vệ & khiếu nại chất lượng kéo dài "}
                  <span className="text-tertiary font-medium">{"7 ngày"}</span>
                  {" kể từ mốc ghi nhận ký nhận thực tế. "}
                </p>
                <div className="flex flex-col gap-2 p-3 rounded-lg bg-surface-container-low mb-3">
                  <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
                    <span>{"Mã vận đơn: GHN-VN-883012"}</span>
                    {" "}
                    <span className="text-tertiary">{"Trung chuyển Cầu Giấy"}</span>
                  </div>
                  <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                    <div className="bg-tertiary h-full rounded-full w-2/3"></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <img className="w-10 h-10 rounded-lg object-cover flex-shrink-0" data-alt="A delicate antique celadon glazed ceramic vase with intricate crackle pattern, displayed against a dark charcoal stone backdrop with soft rim illumination, archival museum style." src="/assets/stitch/remote/cc9e35d6f95f321f.webp" alt="A delicate antique celadon glazed ceramic vase with intricate crackle pattern, displayed against a dark charcoal stone backdrop with soft rim illumination, archival museum style." loading="lazy"/>
                    <div className="flex flex-col min-w-0">
                      <span className="font-label-md text-label-md text-on-surface truncate">{"Bình Gốm Men Ngọc Triều Lý"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-outline">{"Bảo hiểm trọn gói 100%"}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">{"Dự kiến giao: Ngày mai, 14:00"}</span>
                  {" "}
                  <button className="px-3 py-1.5 rounded-lg bg-surface-container-high text-on-surface font-label-md text-label-md hover:text-primary transition-colors flex items-center gap-1" type="button">
                    <span>{"Tra cứu"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-[16px]">{"open_in_new"}</span>
                  </button>
                </div>
              </article>
              <article className="notification-item flex flex-col p-4 rounded-xl bg-surface-container shadow-md transition-all duration-200 hover:bg-surface-container-high relative overflow-hidden" data-category="security">
                <div className="absolute top-0 left-0 bottom-0 w-1 bg-secondary"></div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-secondary/15 flex items-center justify-center text-secondary">
                      <span className="material-symbols-outlined text-[18px]">{"security"}</span>
                    </div>
                    <span className="font-label-sm text-label-sm uppercase font-semibold text-secondary tracking-wider">{"Cảnh báo bảo mật"}</span>
                  </div>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">{"Hôm qua, 21:18"}</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface text-[17px] leading-tight mb-1.5">{" Cảnh báo đăng nhập mới "}</h3>
                <p className="font-body-md text-body-md text-on-surface-variant mb-3">
                  {" Tài khoản vừa được ủy quyền phiên giao dịch mới trên thiết bị "}
                  <span className="text-on-surface font-medium">{"Chrome macOS"}</span>
                  {" tại "}
                  <span className="text-on-surface font-medium">{"TP. Hồ Chí Minh"}</span>
                  {". Nếu không phải bạn, hãy đình chỉ phiên ngay lập tức. "}
                </p>
                <div className="flex items-center gap-3 p-2.5 rounded-lg bg-surface-container-low mb-3 text-body-sm text-body-sm text-on-surface-variant">
                  <span className="material-symbols-outlined text-outline text-[20px]">{"laptop_mac"}</span>
                  <div className="flex flex-col">
                    <span className="text-on-surface font-medium">{"IP: 118.69.172.94 • Apple Silicon"}</span>
                    {" "}
                    <span className="text-outline">{"Đã xác thực 2 bước (Biometric Passkey)"}</span>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button className="px-3 py-1.5 rounded-lg bg-surface-container-high text-on-surface-variant font-label-md text-label-md hover:text-on-surface transition-colors" type="button">{" Tôi đã thực hiện "}</button>
                  {" "}
                  <button className="px-3 py-1.5 rounded-lg bg-error-container text-error font-label-md text-label-md hover:brightness-110 transition-colors" type="button">{" Khóa tài khoản "}</button>
                </div>
              </article>
            </div>
            <div className="hidden flex flex-col space-y-3" id="panel-settings">
              <div className="p-4 rounded-xl bg-surface-container shadow-md flex flex-col space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-headline-sm text-headline-sm text-[16px] text-on-surface">{"Cấu hình kênh phát tín hiệu"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-outline text-[18px]">{"tune"}</span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant">{" Quy chế phân phối thông báo tuân thủ giao thức lưu vết vĩnh cửu (Durable Messaging SRS v2.0). "}</p>
              </div>
              <div className="p-4 rounded-xl bg-surface-container shadow-md flex items-start justify-between gap-3">
                <div className="flex gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-primary flex-shrink-0 mt-0.5">
                    <span className="material-symbols-outlined text-[20px]">{"inbox"}</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"In-app Durable"}</span>
                      {" "}
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-primary/20 text-primary">{"BẮT BUỘC"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{" Sổ cái lưu trữ thông báo pháp lý giao dịch đấu giá và khiếu nại. Luôn kích hoạt để đảm bảo giá trị chứng thư. "}</p>
                  </div>
                </div>
                <div className="flex items-center flex-shrink-0 pt-1">
                  <div className="w-11 h-6 bg-primary/40 rounded-full flex items-center justify-end px-1 cursor-not-allowed opacity-80" title="Khóa mặc định">
                    <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                      <span className="material-symbols-outlined text-[10px] text-on-primary font-bold">{"lock"}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-surface-container shadow-md flex flex-col space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-secondary-container/40 flex items-center justify-center text-secondary flex-shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-[20px]">{"alternate_email"}</span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"Thư điện tử (Email)"}</span>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{" Nhận biên lai hóa đơn thuế điện tử, chứng thư thẩm định và tóm tắt giao dịch giá trị cao. "}</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer flex-shrink-0 pt-1">
                    <input defaultChecked className="sr-only peer" id="toggle-email" type="checkbox"/>
                    <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-surface after:content-[''] after:absolute after:top-[6px] after:left-[2px] after:bg-on-surface after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary peer-checked:after:bg-on-primary"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-surface-container-high/60">
                  <span className="font-label-sm text-label-sm text-outline truncate">{"auctioneer@midnight-salon.vn"}</span>
                  {" "}
                  <button className="px-2.5 py-1.5 rounded-lg bg-surface-container-high text-primary hover:bg-primary hover:text-on-primary font-label-sm text-label-sm flex items-center gap-1.5 transition-all" type="button">
                    <span className="material-symbols-outlined text-[14px]">{"send"}</span>
                    {" "}
                    <span>{"Thử nghiệm gửi email"}</span>
                  </button>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-surface-container shadow-md flex items-start justify-between gap-3">
                <div className="flex gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-tertiary-container/30 flex items-center justify-center text-tertiary flex-shrink-0 mt-0.5">
                    <span className="material-symbols-outlined text-[20px]">{"notifications_active"}</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"Web Push Thông Báo"}</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{" Cảnh báo nhịp đấu giá tức thời thời gian thực (Real-time Outbid) và thông báo mở sàn phòng VIP. "}</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer flex-shrink-0 pt-1">
                  <input defaultChecked className="sr-only peer" id="toggle-push" type="checkbox"/>
                  <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-surface after:content-[''] after:absolute after:top-[6px] after:left-[2px] after:bg-on-surface after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary peer-checked:after:bg-on-primary"></div>
                </label>
              </div>
              <div className="p-4 rounded-xl bg-surface-container shadow-md flex items-start justify-between gap-3 opacity-75">
                <div className="flex gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-outline flex-shrink-0 mt-0.5">
                    <span className="material-symbols-outlined text-[20px]">{"sms_failed"}</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"SMS Viễn Thông"}</span>
                      {" "}
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-surface-variant text-outline">{"ĐÃ TẮT"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{" Hệ thống không gửi tin nhắn SMS thương mại theo tiêu chuẩn bảo mật & quyền riêng tư SRS v2.0. "}</p>
                  </div>
                </div>
                <div className="flex items-center flex-shrink-0 pt-1">
                  <div className="w-11 h-6 bg-surface-container-lowest rounded-full flex items-center px-1 cursor-not-allowed opacity-60" title="Đã vô hiệu theo SRS v2.0">
                    <div className="w-4 h-4 rounded-full bg-outline"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-2 p-3 rounded-lg bg-surface-container-low flex items-center gap-2.5">
            <span className="material-symbols-outlined text-primary text-[18px] flex-shrink-0">{"verified_user"}</span>
            {" "}
            <span className="font-label-sm text-label-sm text-on-surface-variant leading-snug">{" Demo Compliance: Hệ thống tuân thủ Nghị định 13/2023/NĐ-CP và Quy chuẩn lưu vết thông báo đấu giá vĩnh cửu SRS v2.0. "}</span>
          </div>
          <div className="fixed bottom-20 left-4 right-4 z-50 transform translate-y-24 opacity-0 transition-all duration-300 pointer-events-none flex items-center justify-center" id="toast-notify">
            <div className="px-4 py-2.5 rounded-xl bg-surface-bright text-on-surface shadow-xl flex items-center gap-2 border border-surface-container-highest">
              <span className="material-symbols-outlined text-primary text-[20px]" id="toast-icon">{"check_circle"}</span>
              {" "}
              <span className="font-body-sm text-body-sm" id="toast-text">{"Đã cập nhật cấu hình thông báo"}</span>
            </div>
          </div>
        </div>
      </main>
      <nav className="fixed bottom-0 w-full z-50 pb-safe bg-surface-container-low/90 backdrop-blur-xl shadow-[0_-1px_12px_rgba(0,0,0,0.4)]" data-active-classes="text-primary font-semibold">
        <div className="flex items-center justify-around h-16 px-space-xs">
          <a className="flex flex-col items-center justify-center min-w-[44px] min-h-[44px] px-1 text-on-surface-variant transition-colors" data-path="trang-chu" href="#">
            <span className="material-symbols-outlined text-[22px]">{"home"}</span>
            <span className="font-label-sm text-label-sm tracking-tight">{"Trang chủ"}</span>
          </a>
          <a className="flex flex-col items-center justify-center min-w-[44px] min-h-[44px] px-1 text-on-surface-variant transition-colors" data-path="dau-gia" href="#">
            <span className="material-symbols-outlined text-[22px]">{"gavel"}</span>
            <span className="font-label-sm text-label-sm tracking-tight">{"Đấu giá"}</span>
          </a>
          <a className="flex flex-col items-center justify-center min-w-[44px] min-h-[44px] px-1 text-on-surface-variant transition-colors" data-path="don-hang" href="#">
            <span className="material-symbols-outlined text-[22px]">{"inventory_2"}</span>
            <span className="font-label-sm text-label-sm tracking-tight">{"Đơn hàng"}</span>
          </a>
          <a className="flex flex-col items-center justify-center min-w-[44px] min-h-[44px] px-1 text-on-surface-variant transition-colors relative" data-path="thong-bao" href="#">
            <span className="material-symbols-outlined text-[22px]">{"notifications"}</span>
            <span className="absolute top-1 right-2.5 w-2 h-2 rounded-full bg-error ring-2 ring-surface-container-low"></span>
            <span className="font-label-sm text-label-sm tracking-tight">{"Thông báo"}</span>
          </a>
          <a className="flex flex-col items-center justify-center min-w-[44px] min-h-[44px] px-1 text-on-surface-variant transition-colors" data-path="tai-khoan" href="#">
            <span className="material-symbols-outlined text-[22px]">{"manage_accounts"}</span>
            <span className="font-label-sm text-label-sm tracking-tight">{"Tài khoản"}</span>
          </a>
        </div>
      </nav>
    </div>);
}
