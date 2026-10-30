/* GENERATED from designs/stitch/source/auth_004_t_l_i_m_t_kh_u_3_tr_ng_th_i_token/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 1b98b904ba40e3c2 */
/* eslint-disable */
export const meta = {"id":"auth_004_t_l_i_m_t_kh_u_3_tr_ng_th_i_token","label":"auth 004 t l i m t kh u 3 tr ng th i token","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-body-md text-on-surface min-h-screen flex flex-col justify-between selection:bg-primary-container selection:text-on-primary-container" data-screen="auth_004_t_l_i_m_t_kh_u_3_tr_ng_th_i_token">
      <header className="fixed top-0 left-0 right-0 z-50 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="h-16 max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between">
          <a className="flex items-center gap-space-md group" data-path="auth-dang-nhap" href="#">
            <div className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center">
              <span className="font-headline-sm text-headline-sm text-primary tracking-wider font-semibold">{"N"}</span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm tracking-tight text-on-surface group-hover:text-primary transition-colors">{"NEXUS"}</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant tracking-widest uppercase">{"MIDNIGHT SALON"}</span>
            </div>
          </a>
          <div className="flex items-center gap-space-xl">
            <div className="flex items-center gap-space-xs text-on-surface-variant">
              <span className="material-symbols-outlined text-[16px] text-primary">{"language"}</span>
              <span className="font-label-md text-label-md text-on-surface">{"Tiếng Việt"}</span>
            </div>
            <a className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors flex items-center gap-space-xs" href="#">
              <span className="material-symbols-outlined text-[16px]">{"help"}</span>
              {"Trợ giúp"}
            </a>
          </div>
        </div>
      </header>
      <main className="w-full flex-1 pt-16 flex items-center justify-center p-space-xl bg-surface-container-lowest">
        <div className="w-full max-w-lg mx-auto py-margin">
          <div className="flex flex-col w-full">
            <div className="mb-space-xl p-space-xs bg-surface-container-low rounded-xl flex items-center justify-between gap-1 shadow-sm">
              <button className="state-btn flex-1 py-space-sm px-space-md rounded-lg font-label-md text-label-md text-on-primary bg-primary transition-all flex items-center justify-center gap-1.5 shadow-md" id="tab-valid" type="button">
                <span className="material-symbols-outlined text-[16px]">{"verified_user"}</span>
                {" "}
                <span className="truncate">{"1. Mã Hợp Lệ"}</span>
              </button>
              {" "}
              <button className="state-btn flex-1 py-space-sm px-space-md rounded-lg font-label-md text-label-md text-on-surface-variant hover:text-on-surface transition-all flex items-center justify-center gap-1.5" id="tab-expired" type="button">
                <span className="material-symbols-outlined text-[16px]">{"history_toggle_off"}</span>
                {" "}
                <span className="truncate">{"2. Hết Hạn (>15p)"}</span>
              </button>
              {" "}
              <button className="state-btn flex-1 py-space-sm px-space-md rounded-lg font-label-md text-label-md text-on-surface-variant hover:text-on-surface transition-all flex items-center justify-center gap-1.5" id="tab-revoked" type="button">
                <span className="material-symbols-outlined text-[16px]">{"lock_reset"}</span>
                {" "}
                <span className="truncate">{"3. Đã Sử Dụng"}</span>
              </button>
            </div>
            <div className="relative bg-surface-container rounded-xl shadow-xl overflow-hidden">
              <div className="absolute -top-24 -left-24 w-72 h-72 bg-secondary-container/20 rounded-full blur-3xl pointer-events-none"></div>
              <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
              <div className="state-view p-space-xl md:p-margin flex flex-col relative z-10" id="state-valid">
                <div className="flex items-center justify-between pb-space-lg mb-space-lg">
                  <div>
                    <span className="font-label-sm text-label-sm text-primary uppercase tracking-widest block mb-1">{"Xác thực phiên bảo mật"}</span>
                    <h2 className="font-headline-md text-headline-md text-on-surface font-serif">{"Thiết Lập Mật Khẩu Mới"}</h2>
                  </div>
                  <div className="flex items-center gap-1.5 px-space-md py-1 rounded-full bg-surface-container-high text-tertiary font-label-sm text-label-sm">
                    <span className="material-symbols-outlined text-[14px]">{"timer"}</span>
                    {" "}
                    <span id="countdown-timer">{"14:58"}</span>
                  </div>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant mb-space-xl">{" Khởi tạo chuỗi bảo mật mới cho danh mục đấu giá cá nhân của bạn tại Nexus Midnight Auction. "}</p>
                <form className="flex flex-col gap-space-lg" id="reset-password-form">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-md text-label-md text-on-surface flex items-center justify-between" htmlFor="new-password">
                      <span>{"Mật khẩu mới"}</span>
                      {" "}
                      <span className="text-on-surface-variant font-label-sm text-label-sm">{"12 – 128 ký tự"}</span>
                    </label>
                    <div className="relative flex items-center">
                      <input autoComplete="new-password" className="w-full bg-surface-container-high rounded-lg px-space-lg py-3 pr-12 text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:bg-surface-variant transition-colors" id="new-password" placeholder="Nhập tối thiểu 12 ký tự..." type="password"/>
                      {" "}
                      <button aria-label="Hiện mật khẩu" className="absolute right-3 p-1.5 text-on-surface-variant hover:text-primary transition-colors focus:outline-none" type="button">
                        <span className="material-symbols-outlined text-[20px]" id="eye-icon-1">{"visibility_off"}</span>
                      </button>
                    </div>
                    <div className="mt-2 p-space-md rounded-lg bg-surface-container-low flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="font-label-sm text-label-sm text-on-surface-variant">{"Độ kiên cố bảo mật"}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm text-outline uppercase font-semibold" id="strength-label">{"Chưa nhập"}</span>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5 h-1.5 w-full">
                        <div className="rounded-full bg-surface-variant transition-all duration-300" id="bar-1"></div>
                        <div className="rounded-full bg-surface-variant transition-all duration-300" id="bar-2"></div>
                        <div className="rounded-full bg-surface-variant transition-all duration-300" id="bar-3"></div>
                        <div className="rounded-full bg-surface-variant transition-all duration-300" id="bar-4"></div>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-1">
                        <span className="px-2 py-0.5 rounded text-[11px] font-label-sm bg-surface-variant text-on-surface-variant transition-colors flex items-center gap-1" id="crit-len">
                          <span className="material-symbols-outlined text-[13px]">{"circle"}</span>
                          {" ≥ 12 ký tự "}
                        </span>
                        {" "}
                        <span className="px-2 py-0.5 rounded text-[11px] font-label-sm bg-surface-variant text-on-surface-variant transition-colors flex items-center gap-1" id="crit-case">
                          <span className="material-symbols-outlined text-[13px]">{"circle"}</span>
                          {" Chữ hoa & thường "}
                        </span>
                        {" "}
                        <span className="px-2 py-0.5 rounded text-[11px] font-label-sm bg-surface-variant text-on-surface-variant transition-colors flex items-center gap-1" id="crit-sym">
                          <span className="material-symbols-outlined text-[13px]">{"circle"}</span>
                          {" Ký tự số & đặc biệt "}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-md text-label-md text-on-surface" htmlFor="confirm-password">{"Xác nhận mật khẩu mới"}</label>
                    <div className="relative flex items-center">
                      <input autoComplete="new-password" className="w-full bg-surface-container-high rounded-lg px-space-lg py-3 pr-12 text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:bg-surface-variant transition-colors" id="confirm-password" placeholder="Nhập lại mật khẩu mới..." type="password"/>
                      {" "}
                      <button aria-label="Hiện mật khẩu" className="absolute right-3 p-1.5 text-on-surface-variant hover:text-primary transition-colors focus:outline-none" type="button">
                        <span className="material-symbols-outlined text-[20px]" id="eye-icon-2">{"visibility_off"}</span>
                      </button>
                    </div>
                    <span className="font-label-sm text-label-sm text-error hidden items-center gap-1 mt-1" id="match-error">
                      <span className="material-symbols-outlined text-[14px]">{"cancel"}</span>
                      {" Mật khẩu xác nhận không trùng khớp "}
                    </span>
                  </div>
                  <div className="p-space-md rounded-lg bg-surface-container-low flex items-start gap-space-md mt-1">
                    <span className="material-symbols-outlined text-secondary text-[20px] shrink-0 mt-0.5">{"devices_fold"}</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      <strong className="text-secondary font-medium">{"Lưu ý quản trị:"}</strong>
                      {" Đặt lại mật khẩu sẽ tự động vô hiệu hóa token và đăng xuất tất cả các thiết bị đang hoạt động trên hệ thống. "}
                    </p>
                  </div>
                  <button className="mt-space-sm w-full py-3.5 px-space-xl rounded-lg bg-primary hover:bg-primary-fixed text-on-primary font-label-lg text-label-lg font-semibold tracking-wider uppercase transition-colors shadow-lg flex items-center justify-center gap-2" id="btn-submit" type="submit">
                    <span>{"Xác Nhận Mật Khẩu Mới"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-[18px]">{"arrow_forward"}</span>
                  </button>
                </form>
              </div>
              <div className="state-view hidden p-space-xl md:p-margin flex flex-col items-center text-center relative z-10" id="state-expired">
                <div className="w-16 h-16 rounded-full bg-error-container/40 flex items-center justify-center mb-space-lg shadow-inner">
                  <span className="material-symbols-outlined text-error text-[36px]">{"hourglass_disabled"}</span>
                </div>
                <span className="font-label-sm text-label-sm text-error tracking-widest uppercase mb-1">{"Mã xác thực không còn giá trị"}</span>
                <h2 className="font-headline-md text-headline-md text-on-surface font-serif mb-space-md">{"Liên Kết Đã Hết Hạn"}</h2>
                <div className="w-full bg-surface-container-low p-space-lg rounded-xl mb-space-xl text-left flex flex-col gap-space-sm">
                  <div className="flex items-center gap-2 text-error font-label-md text-label-md font-semibold">
                    <span className="material-symbols-outlined text-[18px]">{"timer_off"}</span>
                    {" "}
                    <span>{"Thời hạn hiệu lực tối đa: 15 phút"}</span>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant">{" Liên kết đặt lại mật khẩu đã hết hạn (Thời hạn tối đa 15 phút). Vì nguyên tắc an toàn tại các sàn giao dịch trực tiếp, các yêu cầu vượt quá giới hạn thời gian đều bị hủy bỏ. Vui lòng yêu cầu liên kết mới để tiếp tục. "}</p>
                  <div className="pt-space-xs flex items-center gap-2 text-outline font-label-sm text-label-sm">
                    <span>{"Phiên gửi trước: 15:42:09 ICT"}</span>
                    {" "}
                    <span>{"•"}</span>
                    {" "}
                    <span>{"Mã phiên: #NXS-8902-EXP"}</span>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-space-md w-full">
                  <a className="flex-1 py-3 px-space-lg rounded-lg bg-primary hover:bg-primary-fixed text-on-primary font-label-lg text-label-lg font-semibold tracking-wider uppercase transition-colors shadow-md flex items-center justify-center gap-2" href="#">
                    <span className="material-symbols-outlined text-[18px]">{"refresh"}</span>
                    {" "}
                    <span>{"Yêu Cầu Liên Kết Mới"}</span>
                  </a>
                  {" "}
                  <a className="py-3 px-space-lg rounded-lg bg-surface-container-high hover:bg-surface-variant text-on-surface font-label-lg text-label-lg transition-colors flex items-center justify-center gap-2" href="#">
                    <span>{"Quay lại trang chủ"}</span>
                  </a>
                </div>
              </div>
              <div className="state-view hidden p-space-xl md:p-margin flex flex-col items-center text-center relative z-10" id="state-revoked">
                <div className="w-16 h-16 rounded-full bg-secondary-container/40 flex items-center justify-center mb-space-lg shadow-inner">
                  <span className="material-symbols-outlined text-secondary text-[36px]">{"gpp_maybe"}</span>
                </div>
                <span className="font-label-sm text-label-sm text-secondary tracking-widest uppercase mb-1">{"Mã xác nhận đã qua sử dụng"}</span>
                <h2 className="font-headline-md text-headline-md text-on-surface font-serif mb-space-md">{"Liên Kết Đã Được Thu Hồi"}</h2>
                <div className="w-full bg-surface-container-low p-space-lg rounded-xl mb-space-xl text-left flex flex-col gap-space-sm">
                  <div className="flex items-center gap-2 text-secondary font-label-md text-label-md font-semibold">
                    <span className="material-symbols-outlined text-[18px]">{"shield_lock"}</span>
                    {" "}
                    <span>{"Chính sách khóa truy cập một lần (Single-Use Token)"}</span>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant">{" Mã xác thực này đã được sử dụng một lần hoặc đã bị thu hồi do có phiên đặt lại gần nhất. Mỗi liên kết chỉ có hiệu lực một lần duy nhất nhằm bảo vệ tài khoản khỏi các cuộc tấn công phát lại (Replay Attacks). "}</p>
                  <div className="pt-space-xs flex items-center gap-2 text-outline font-label-sm text-label-sm">
                    <span>{"Thời gian tiêu thụ: 12 phút trước"}</span>
                    {" "}
                    <span>{"•"}</span>
                    {" "}
                    <span>{"Trạng thái: REVOKED_USED"}</span>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-space-md w-full">
                  <a className="flex-1 py-3 px-space-lg rounded-lg bg-primary hover:bg-primary-fixed text-on-primary font-label-lg text-label-lg font-semibold tracking-wider uppercase transition-colors shadow-md flex items-center justify-center gap-2" href="#">
                    <span className="material-symbols-outlined text-[18px]">{"login"}</span>
                    {" "}
                    <span>{"Quay Lại Đăng Nhập"}</span>
                  </a>
                  {" "}
                  <a className="py-3 px-space-lg rounded-lg bg-surface-container-high hover:bg-surface-variant text-on-surface font-label-lg text-label-lg transition-colors flex items-center justify-center gap-2" href="#">
                    <span className="material-symbols-outlined text-[18px]">{"support_agent"}</span>
                    {" "}
                    <span>{"Hỗ Trợ An Ninh"}</span>
                  </a>
                </div>
              </div>
            </div>
            <div className="fixed bottom-6 right-6 max-w-sm p-space-md rounded-xl bg-surface-container-high shadow-2xl flex items-center gap-3 transition-all duration-300 transform translate-y-20 opacity-0 pointer-events-none z-50" id="toast-success">
              <div className="w-9 h-9 rounded-full bg-tertiary/20 flex items-center justify-center text-tertiary shrink-0">
                <span className="material-symbols-outlined text-[20px]">{"check_circle"}</span>
              </div>
              <div className="flex flex-col">
                <span className="font-label-md text-label-md text-on-surface font-medium">{"Mật khẩu đã cập nhật"}</span>
                {" "}
                <span className="font-body-sm text-body-sm text-on-surface-variant">{"Đang chuyển hướng về cổng đăng nhập..."}</span>
              </div>
            </div>
            <div className="mt-space-lg px-space-md py-space-sm rounded-lg bg-surface-container-low flex items-center justify-between font-label-sm text-label-sm text-outline">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary inline-block"></span>
                {" "}
                <span>{"SRS v2.0 Auth Module • Section 4.3 (Password Reset Lifecycle)"}</span>
              </div>
              <span className="uppercase tracking-wider hidden sm:inline">{"Chế độ Mô phỏng Kiểm thử"}</span>
            </div>
          </div>
        </div>
      </main>
      <footer className="w-full bg-surface-container-lowest py-space-xl">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center text-on-surface-variant font-label-sm text-label-sm tracking-wide">
          <p>{"Chứng từ demo - không phải hóa đơn điện tử hợp pháp • Thuế chưa tính trong demo • SRS v2.0"}</p>
        </div>
      </footer>
    </div>);
}
