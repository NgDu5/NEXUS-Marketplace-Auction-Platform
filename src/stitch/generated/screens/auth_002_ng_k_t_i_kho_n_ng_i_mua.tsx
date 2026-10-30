/* GENERATED from designs/stitch/source/auth_002_ng_k_t_i_kho_n_ng_i_mua/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 ea16e86988d4a375 */
/* eslint-disable */
export const meta = {"id":"auth_002_ng_k_t_i_kho_n_ng_i_mua","label":"Đăng Ký Tài Khoản Nhà Sưu Tập","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-body-md text-on-surface min-h-screen flex flex-col justify-between selection:bg-primary-container selection:text-on-primary-container" data-screen="auth_002_ng_k_t_i_kho_n_ng_i_mua">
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
            <div className="relative w-full overflow-hidden rounded-xl bg-surface-container-low shadow-2xl p-6 sm:p-10 lg:p-12">
              <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-secondary-container/20 blur-3xl pointer-events-none"></div>
              <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-primary/10 blur-3xl pointer-events-none"></div>
              <div className="relative z-10 flex flex-col gap-space-sm mb-10 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-space-sm text-secondary">
                  <span className="material-symbols-outlined text-[18px]">{"verified_user"}</span>
                  {" "}
                  <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary">{"Đặc Quyền Thành Viên"}</span>
                </div>
                <h1 className="font-headline-lg text-headline-lg text-on-surface text-balance">{" Đăng Ký Tài Khoản Nhà Sưu Tập "}</h1>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-xl">{" Tham gia sàn đấu giá giám tuyển & mua sắm tác phẩm độc bản. Quy chuẩn bảo mật ngân hàng tư nhân. "}</p>
                <div className="mt-space-md p-space-md rounded-lg bg-surface-container flex items-start gap-space-md">
                  <span className="material-symbols-outlined text-tertiary text-[20px] mt-0.5 shrink-0" style={{"fontVariationSettings":"'FILL' 1"}}>{"privacy_tip"}</span>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label-md text-label-md text-tertiary font-semibold uppercase tracking-wider">{"Chuẩn SRS v2.0 Miễn Định Danh Thô"}</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{" KHÔNG YÊU CẦU CĂN CƯỚC CÔNG DÂN ĐỐI VỚI TÀI KHOẢN NGƯỜI MUA. Thủ tục tinh gọn, tôn trọng bảo mật danh tính tối đa. "}</p>
                  </div>
                </div>
              </div>
              <form className="relative z-10 flex flex-col gap-space-xl" id="registerForm">
                <div className="flex flex-col gap-space-xs">
                  <label className="flex justify-between items-center font-label-md text-label-md text-on-surface" htmlFor="fullName">
                    <span>
                      {"Họ và tên đầy đủ "}
                      <span className="text-primary">{"*"}</span>
                    </span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-on-surface-variant">{"Unicode Tiếng Việt"}</span>
                  </label>
                  <div className="relative">
                    <input className="w-full h-12 bg-surface-container px-4 pl-11 rounded-lg text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container-high transition-all font-body-md text-body-md shadow-sm" id="fullName" name="fullName" placeholder="Nguyễn Hoàng An" required type="text"/>
                    {" "}
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-[20px] text-outline pointer-events-none">{"badge"}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-space-xs">
                  <label className="flex justify-between items-center font-label-md text-label-md text-on-surface" htmlFor="email">
                    <span>
                      {"Email giao dịch & thông báo lô đấu "}
                      <span className="text-primary">{"*"}</span>
                    </span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-on-surface-variant">{"Bảo mật 2FA"}</span>
                  </label>
                  <div className="relative">
                    <input className="w-full h-12 bg-surface-container px-4 pl-11 rounded-lg text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container-high transition-all font-body-md text-body-md shadow-sm" id="email" name="email" placeholder="an.collector@nexus-demo.vn" required type="email"/>
                    {" "}
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-[20px] text-outline pointer-events-none">{"alternate_email"}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-space-xs">
                  <label className="flex justify-between items-center font-label-md text-label-md text-on-surface" htmlFor="phoneNumber">
                    <span>
                      {"Số điện thoại Việt Nam "}
                      <span className="text-primary">{"*"}</span>
                    </span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-on-surface-variant">{"Định dạng chuẩn VN"}</span>
                  </label>
                  <div className="relative flex items-center">
                    <div className="absolute left-3.5 flex items-center gap-1.5 pointer-events-none text-primary font-label-md text-label-md">
                      <span className="material-symbols-outlined text-[18px]">{"call"}</span>
                      {" "}
                      <span>{"+84"}</span>
                    </div>
                    <input className="w-full h-12 bg-surface-container px-4 pl-20 rounded-lg text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container-high transition-all font-body-md text-body-md shadow-sm" id="phoneNumber" name="phoneNumber" pattern={"^(0|\\+84)(3[2-9]|5[6|8|9]|7[0|6-9]|8[1-5]|9[0-4|6-9])[0-9]{7}$"} placeholder="0908 123 456" required type="tel"/>
                  </div>
                </div>
                <div className="flex flex-col gap-space-xs">
                  <label className="flex justify-between items-center font-label-md text-label-md text-on-surface" htmlFor="password">
                    <span>
                      {"Mật khẩu mới "}
                      <span className="text-primary">{"*"}</span>
                    </span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-on-surface-variant">{"12 - 128 ký tự Unicode"}</span>
                  </label>
                  <div className="relative">
                    <input className="w-full h-12 bg-surface-container px-4 pl-11 pr-11 rounded-lg text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container-high transition-all font-body-md text-body-md shadow-sm" id="password" maxLength={128} minLength={12} name="password" placeholder="••••••••••••••••" required type="password"/>
                    {" "}
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-[20px] text-outline pointer-events-none">{"lock"}</span>
                    {" "}
                    <button aria-label="Hiện mật khẩu" className="absolute right-3.5 top-3 text-on-surface-variant hover:text-on-surface transition-colors" type="button">
                      <span className="material-symbols-outlined text-[20px]">{"visibility_off"}</span>
                    </button>
                  </div>
                  <div className="mt-1 flex flex-col gap-1.5 p-space-sm rounded-lg bg-surface-container-lowest">
                    <div className="flex items-center justify-between font-label-sm text-label-sm">
                      <span className="text-on-surface-variant">{"Độ an toàn mật khẩu:"}</span>
                      {" "}
                      <span className="text-outline font-semibold" id="strengthText">{"Tối thiểu 12 ký tự"}</span>
                    </div>
                    <div className="w-full h-1.5 bg-surface-variant rounded-full overflow-hidden flex gap-1">
                      <div className="h-full flex-1 bg-surface-bright rounded-full transition-colors duration-300" id="bar1"></div>
                      <div className="h-full flex-1 bg-surface-bright rounded-full transition-colors duration-300" id="bar2"></div>
                      <div className="h-full flex-1 bg-surface-bright rounded-full transition-colors duration-300" id="bar3"></div>
                      <div className="h-full flex-1 bg-surface-bright rounded-full transition-colors duration-300" id="bar4"></div>
                    </div>
                    <p className="font-label-sm text-label-sm text-on-surface-variant italic">{" Gợi ý: Đạt mức Siêu Cường (Strong) khi từ 16 ký tự, gồm chữ hoa, thường, số và ký tự đặc biệt. "}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-space-xs">
                  <label className="font-label-md text-label-md text-on-surface" htmlFor="confirmPassword">
                    {" Xác nhận mật khẩu "}
                    <span className="text-primary">{"*"}</span>
                  </label>
                  <div className="relative">
                    <input className="w-full h-12 bg-surface-container px-4 pl-11 pr-11 rounded-lg text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container-high transition-all font-body-md text-body-md shadow-sm" id="confirmPassword" name="confirmPassword" placeholder="••••••••••••••••" required type="password"/>
                    {" "}
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-[20px] text-outline pointer-events-none">{"lock_clock"}</span>
                    {" "}
                    <button aria-label="Hiện mật khẩu xác nhận" className="absolute right-3.5 top-3 text-on-surface-variant hover:text-on-surface transition-colors" type="button">
                      <span className="material-symbols-outlined text-[20px]">{"visibility_off"}</span>
                    </button>
                  </div>
                </div>
                <div className="rounded-xl bg-surface-container p-space-md sm:p-space-lg flex flex-col gap-space-md">
                  <div className="flex items-center justify-between pb-space-xs">
                    <span className="font-label-md text-label-md text-on-surface font-semibold flex items-center gap-space-xs">
                      <span className="material-symbols-outlined text-secondary text-[18px]">{"person_outline"}</span>
                      {" Thông Tin Cá Nhân Hóa (Tùy chọn) "}
                    </span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-secondary bg-secondary-container/40 px-2.5 py-0.5 rounded-full">{"Tùy Chọn"}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                    <div className="flex flex-col gap-space-xs">
                      <label className="font-label-sm text-label-sm text-on-surface-variant" htmlFor="dob">{"Ngày sinh (DD/MM/YYYY)"}</label>
                      <div className="relative">
                        <input className="w-full h-11 bg-surface-container-high px-4 pl-10 rounded-lg text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-bright transition-all font-body-sm text-body-sm shadow-sm" id="dob" maxLength={10} name="dob" placeholder="24/11/1988" type="text"/>
                        {" "}
                        <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-outline pointer-events-none">{"calendar_today"}</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-space-xs">
                      <label className="font-label-sm text-label-sm text-on-surface-variant" htmlFor="gender">{"Xưng hô / Giới tính"}</label>
                      <div className="relative">
                        <select className="w-full h-11 bg-surface-container-high px-4 pl-10 rounded-lg text-on-surface focus:outline-none focus:bg-surface-bright transition-all font-body-sm text-body-sm shadow-sm appearance-none cursor-pointer" id="gender" name="gender">
                          <option className="bg-surface-container-high text-on-surface" value="unspecified">{"Không tiết lộ"}</option>
                          <option className="bg-surface-container-high text-on-surface" value="male">{"Nam"}</option>
                          <option className="bg-surface-container-high text-on-surface" value="female">{"Nữ"}</option>
                          <option className="bg-surface-container-high text-on-surface" value="other">{"Khác"}</option>
                        </select>
                        <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-outline pointer-events-none">{"transgender"}</span>
                        {" "}
                        <span className="material-symbols-outlined absolute right-3 top-2.5 text-[18px] text-outline pointer-events-none">{"expand_more"}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-space-md p-space-md rounded-xl bg-surface-container-lowest">
                  <div className="w-12 h-12 rounded-lg bg-surface-container-high flex flex-col items-center justify-center shrink-0">
                    <span className="font-headline-sm text-headline-sm text-primary leading-none font-semibold">{"60"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-outline leading-tight">{".00"}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label-md text-label-md text-on-surface font-medium">{"Hạn Mức Tín Nhiệm Ban Đầu"}</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      {" Điểm uy tín khởi tạo mặc định: "}
                      <span className="text-primary font-semibold">{"60.00 điểm"}</span>
                      {". Người dùng có thể nâng cao điểm uy tín qua các giao dịch và đấu giá thành công. "}
                    </p>
                  </div>
                </div>
                <label className="flex items-start gap-space-sm cursor-pointer select-none group">
                  <div className="relative flex items-center justify-center mt-1 shrink-0">
                    <input className="peer sr-only" id="terms" name="terms" required type="checkbox"/>
                    <div className="w-5 h-5 rounded bg-surface-container group-hover:bg-surface-container-high peer-checked:bg-primary transition-colors flex items-center justify-center">
                      <span className="material-symbols-outlined text-[16px] text-on-primary opacity-0 peer-checked:opacity-100 font-bold">{"check"}</span>
                    </div>
                  </div>
                  <span className="font-body-sm text-body-sm text-on-surface-variant group-hover:text-on-surface transition-colors leading-relaxed">
                    {" Tôi đồng ý với "}
                    <a className="text-primary underline hover:text-primary-fixed-dim transition-colors" href="#">{"Quy chế hoạt động sàn đấu giá"}</a>
                    {", "}
                    <a className="text-primary underline hover:text-primary-fixed-dim transition-colors" href="#">{"chính sách bảo vệ người mua 7 ngày"}</a>
                    {" và điều khoản dịch vụ "}
                    <span className="font-semibold text-on-surface">{"NEXUS SRS v2.0"}</span>
                    {". "}
                  </span>
                </label>
                <button className="w-full h-12 rounded-lg bg-primary hover:bg-primary-fixed-dim text-on-primary font-label-lg text-label-lg tracking-wider font-semibold uppercase flex items-center justify-center gap-space-sm shadow-xl transition-all duration-200" type="submit">
                  <span>{"Tạo Tài Khoản Mới"}</span>
                  {" "}
                  <span className="material-symbols-outlined text-[20px]">{"arrow_forward"}</span>
                </button>
                <div className="text-center pt-space-xs">
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    {" Đã có tài khoản? "}
                    <a className="text-primary hover:text-primary-fixed-dim font-semibold underline underline-offset-4 ml-1 transition-colors" data-path="auth-dang-nhap" href="#">{" Đăng nhập (AUTH-001) "}</a>
                  </p>
                </div>
              </form>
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
