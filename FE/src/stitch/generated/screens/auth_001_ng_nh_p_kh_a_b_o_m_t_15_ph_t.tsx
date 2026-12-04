/* GENERATED from designs/stitch/source/auth_001_ng_nh_p_kh_a_b_o_m_t_15_ph_t/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 2a5b3e363e7906ee */
/* eslint-disable */
export const meta = {"id":"auth_001_ng_nh_p_kh_a_b_o_m_t_15_ph_t","label":"Đăng Nhập Tài Khoản","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-body-md text-on-surface min-h-screen flex flex-col justify-between selection:bg-primary-container selection:text-on-primary-container" data-screen="auth_001_ng_nh_p_kh_a_b_o_m_t_15_ph_t">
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
            <div className="relative w-full rounded-2xl bg-surface p-6 sm:p-8 md:p-10 shadow-2xl overflow-hidden">
              <div className="absolute -top-32 -left-32 w-72 h-72 rounded-full bg-secondary-container/20 blur-3xl pointer-events-none"></div>
              <div className="absolute -bottom-24 -right-24 w-60 h-60 rounded-full bg-primary/10 blur-3xl pointer-events-none"></div>
              <div className="relative z-10 flex flex-col items-center text-center space-y-2 mb-8">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-high text-primary font-label-sm text-label-sm tracking-widest uppercase mb-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                  {" Cổng Xác Thực An Toàn "}
                </div>
                <h1 className="font-headline-xl text-headline-xl text-on-surface tracking-tight">{" Đăng Nhập Tài Khoản "}</h1>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-sm">{" Truy cập cổng giao dịch và đấu giá giám tuyển NEXUS "}</p>
              </div>
              <div className="relative z-10 mb-6 p-4 rounded-xl bg-surface-container-high shadow-md">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-error-container/40 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="material-symbols-outlined text-error text-[20px]" style={{"fontVariationSettings":"'FILL' 1"}}>{"security"}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
                      <span className="font-label-lg text-label-lg text-error uppercase tracking-wider">{" Cảnh Báo Giới Hạn Tần Suất "}</span>
                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-surface-container-lowest text-error font-label-md text-label-md tabular-nums font-semibold">
                        <span className="material-symbols-outlined text-[14px]">{"timer"}</span>
                        {" "}
                        <span id="lockout-timer">{"14:28"}</span>
                        {" còn lại "}
                      </div>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{" Đã phát hiện 5 lần thử đăng nhập thất bại trong vòng 15 phút. Hệ thống khóa đăng nhập tạm thời trong 15:00 phút để bảo vệ tài khoản. Vui lòng chờ đếm ngược hoặc sử dụng tính năng đặt lại mật khẩu. "}</p>
                    <div className="w-full bg-surface-container-lowest h-1.5 rounded-full mt-3 overflow-hidden">
                      <div className="bg-error h-full rounded-full transition-all duration-1000" id="lockout-progress" style={{"width":"96.4%"}}></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="relative z-10 mb-6 p-4 rounded-lg bg-surface-container-low flex items-start gap-3 shadow-sm">
                <span className="material-symbols-outlined text-error text-[20px] shrink-0 mt-0.5">{"warning"}</span>
                <div className="flex-1 text-on-surface font-body-sm text-body-sm">{" Thông tin đăng nhập không chính xác hoặc tài khoản tạm thời bị giới hạn. Vui lòng thử lại. "}</div>
              </div>
              <form className="relative z-10 flex flex-col space-y-5">
                <div className="flex flex-col space-y-1.5">
                  <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider flex items-center justify-between" htmlFor="collector-email">
                    <span>{"Địa chỉ Email"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-outline">{"Đã xác thực 2FA"}</span>
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-outline group-focus-within:text-primary transition-colors">
                      <span className="material-symbols-outlined text-[20px]">{"alternate_email"}</span>
                    </div>
                    <input autoComplete="email" className="w-full h-12 bg-surface-container-high rounded-lg pl-10 pr-4 text-on-surface font-body-md text-body-md placeholder-outline focus:outline-none focus:bg-surface-variant transition-colors" id="collector-email" placeholder="ten@nexus-vault.vn" type="email" defaultValue="an.collector@nexus-demo.vn"/>
                  </div>
                </div>
                <div className="flex flex-col space-y-1.5">
                  <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider" htmlFor="collector-password">{" Mật khẩu "}</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-outline group-focus-within:text-primary transition-colors">
                      <span className="material-symbols-outlined text-[20px]">{"lock"}</span>
                    </div>
                    <input autoComplete="current-password" className="w-full h-12 bg-surface-container-high rounded-lg pl-10 pr-12 text-on-surface font-body-md text-body-md placeholder-outline focus:outline-none focus:bg-surface-variant transition-colors" id="collector-password" placeholder="••••••••••••" type="password" defaultValue="ExclusivePatek2024!"/>
                    {" "}
                    <button aria-label="Hiện hoặc ẩn mật khẩu" className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-outline hover:text-primary transition-colors cursor-pointer" id="toggle-password-btn" type="button">
                      <span className="material-symbols-outlined text-[20px]" id="eye-icon">{"visibility"}</span>
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1 text-sm">
                  <label className="flex items-center gap-2.5 cursor-pointer group select-none">
                    <div className="relative flex items-center justify-center w-5 h-5 rounded bg-surface-container-high group-hover:bg-surface-variant transition-colors">
                      <input defaultChecked className="peer sr-only" id="remember-device" type="checkbox"/>
                      {" "}
                      <span className="material-symbols-outlined text-[16px] text-primary opacity-0 peer-checked:opacity-100 transition-opacity">{"check"}</span>
                    </div>
                    <span className="font-body-sm text-body-sm text-on-surface-variant group-hover:text-on-surface transition-colors">{" Ghi nhớ đăng nhập trên thiết bị này "}</span>
                  </label>
                  {" "}
                  <a className="font-label-md text-label-md text-primary hover:underline transition-colors shrink-0" data-path="auth-quen-mat-khau" href="#">{" Quên mật khẩu? "}</a>
                </div>
                <div className="pt-2">
                  <button className="w-full h-12 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg tracking-wider uppercase hover:bg-primary-fixed transition-colors flex items-center justify-center gap-2 shadow-lg group active:scale-[0.99]" type="button">
                    <span>{"ĐĂNG NHẬP"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">{"arrow_forward"}</span>
                  </button>
                </div>
              </form>
              <div className="relative z-10 mt-8 pt-6 flex flex-col items-center justify-center space-y-4">
                <div className="w-full flex items-center gap-3">
                  <div className="flex-1 h-px bg-surface-variant"></div>
                  <span className="font-label-sm text-label-sm text-outline uppercase tracking-widest">{"HOẶC DÀNH CHO KHÁCH HÀNG MỚI"}</span>
                  <div className="flex-1 h-px bg-surface-variant"></div>
                </div>
                <div className="text-center font-body-sm text-body-sm text-on-surface-variant">
                  {" Chưa có tài khoản giám tuyển? "}
                  <a className="font-label-md text-label-md text-primary hover:underline ml-1" data-path="auth-dang-ky" href="#">{" Đăng ký ngay (AUTH-002) "}</a>
                </div>
                <div className="flex items-center gap-2 text-outline font-label-sm text-label-sm pt-2">
                  <span className="material-symbols-outlined text-[16px]">{"verified_user"}</span>
                  {" "}
                  <span>{"Bảo mật hạ tầng khóa cấp độ ngân hàng tiêu chuẩn Thụy Sĩ"}</span>
                </div>
              </div>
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
