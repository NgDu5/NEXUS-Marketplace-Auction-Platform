/* GENERATED from designs/stitch/source/auth_003_y_u_c_u_kh_i_ph_c_m_t_kh_u/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 20c1c74090ec8e06 */
/* eslint-disable */
export const meta = {"id":"auth_003_y_u_c_u_kh_i_ph_c_m_t_kh_u","label":"Khôi Phục Mật Khẩu","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-body-md text-on-surface min-h-screen flex flex-col justify-between selection:bg-primary-container selection:text-on-primary-container" data-screen="auth_003_y_u_c_u_kh_i_ph_c_m_t_kh_u">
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
          <div className="flex flex-col w-full items-center justify-center relative">
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-secondary-container/20 rounded-full blur-3xl pointer-events-none"></div>
            <div className="relative w-full bg-surface-container rounded-xl shadow-2xl p-space-xl sm:p-margin flex flex-col gap-space-xl">
              <div className="flex flex-col gap-space-sm text-center">
                <div className="inline-flex items-center justify-center mx-auto mb-space-xs w-12 h-12 rounded-full bg-surface-container-high text-primary shadow-inner">
                  <span className="material-symbols-outlined text-[24px]">{"key_vertical"}</span>
                </div>
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary">{"NEXUS PROTOCOL • BẢO MẬT PHIÊN"}</span>
                <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">{"Khôi Phục Mật Khẩu"}</h1>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-sm mx-auto">{" Nhập địa chỉ thư điện tử đã đăng ký với salon để tiếp nhận liên kết ủy quyền đặt lại khóa truy cập. "}</p>
              </div>
              <div className="hidden flex flex-col gap-space-xs p-space-md rounded-lg bg-tertiary/10 text-on-surface shadow-sm" id="statusNotification">
                <div className="flex items-start gap-space-sm">
                  <span className="material-symbols-outlined text-tertiary text-[20px] shrink-0 mt-0.5">{"verified_user"}</span>
                  <div className="flex flex-col gap-1">
                    <span className="font-label-md text-label-md text-tertiary uppercase tracking-wider">{"Thông Báo Điều Phối Mật"}</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{" Nếu email của bạn tồn tại trong hệ thống, hướng dẫn đặt lại mật khẩu đã được gửi đến hộp thư. Vì lý do bảo mật thẩm định, hệ thống không công khai xác nhận tình trạng kích hoạt tài khoản. "}</p>
                  </div>
                </div>
              </div>
              <form className="flex flex-col gap-space-lg" id="resetRequestForm">
                <div className="flex flex-col gap-space-xs">
                  <label className="font-label-md text-label-md text-on-surface-variant flex items-center justify-between" htmlFor="recoveryEmail">
                    <span>{"ĐỊA CHỈ EMAIL THÀNH VIÊN"}</span>
                    {" "}
                    <span className="text-label-sm font-label-sm text-outline">{"BẮT BUỘC"}</span>
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-4 text-on-surface-variant/60 text-[20px] pointer-events-none">{"alternate_email"}</span>
                    {" "}
                    <input className="w-full bg-surface-container-high rounded-lg py-3 pl-11 pr-4 font-body-md text-body-md text-on-surface placeholder:text-outline-variant focus:outline-none focus:bg-surface-container-highest transition-colors shadow-inner" id="recoveryEmail" name="recoveryEmail" placeholder="an.collector@nexus-demo.vn" required type="email" defaultValue="an.collector@nexus-demo.vn"/>
                  </div>
                </div>
                <button className="w-full h-12 bg-primary hover:bg-primary-fixed text-on-primary font-label-lg text-label-lg rounded-lg uppercase tracking-wider flex items-center justify-center gap-space-sm transition-all duration-200 active:scale-[0.99] shadow-md group" id="submitBtn" type="submit">
                  <span id="btnText">{"GỬI LIÊN KẾT KHÔI PHỤC"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-[18px] transition-transform group-hover:translate-x-0.5" id="btnIcon">{"arrow_forward"}</span>
                </button>
              </form>
              <div className="bg-surface-container-low rounded-lg p-space-md flex flex-col gap-space-sm shadow-inner">
                <div className="flex items-center gap-space-xs text-primary font-label-md text-label-md tracking-wider uppercase">
                  <span className="material-symbols-outlined text-[16px]">{"policy"}</span>
                  {" "}
                  <span>{"Nguyên Tắc An Toàn Salon"}</span>
                </div>
                <div className="flex flex-col gap-space-xs text-on-surface-variant font-body-sm text-body-sm">
                  <div className="flex items-start gap-space-sm">
                    <span className="material-symbols-outlined text-[15px] text-tertiary shrink-0 mt-0.5">{"timer"}</span>
                    {" "}
                    <span>
                      {"Thời hạn hiệu lực của liên kết: "}
                      <strong className="text-on-surface font-label-md">{"15 phút"}</strong>
                      {" (Mã dùng một lần - Single-use token)."}
                    </span>
                  </div>
                  <div className="flex items-start gap-space-sm">
                    <span className="material-symbols-outlined text-[15px] text-error shrink-0 mt-0.5">{"security_update_warning"}</span>
                    {" "}
                    <span>
                      {"Khi hoàn tất đổi mật khẩu, toàn bộ các phiên hoạt động trên thiết bị khác sẽ tự động thu hồi ngay lập tức ("}
                      <em className="text-on-surface not-italic">{"Revoke all sessions"}</em>
                      {")."}
                    </span>
                  </div>
                </div>
              </div>
              <div className="pt-space-xs flex justify-center items-center">
                <a className="inline-flex items-center gap-space-xs font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors group" data-path="auth-dang-nhap" href="#">
                  <span className="material-symbols-outlined text-[16px] transition-transform group-hover:-translate-x-1">{"arrow_back"}</span>
                  {" "}
                  <span>{"Quay lại cổng Đăng nhập"}</span>
                </a>
              </div>
            </div>
            <div className="mt-space-lg flex items-center justify-between w-full px-2 text-outline font-label-sm text-label-sm">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span>
                {" "}
                <span className="tracking-widest uppercase">{"ENCRYPTION: RSA-4096"}</span>
              </div>
              <span className="tracking-widest uppercase">{"NODE: SGN-01 MIDNIGHT"}</span>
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
