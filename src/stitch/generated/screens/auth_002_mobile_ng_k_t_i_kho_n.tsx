/* GENERATED from designs/stitch/source/auth_002_mobile_ng_k_t_i_kho_n/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 35682b4e6d1239d1 */
/* eslint-disable */
export const meta = {"id":"auth_002_mobile_ng_k_t_i_kho_n","label":"Đăng Ký Tài Khoản","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-body-md text-on-surface antialiased flex flex-col min-h-screen" data-screen="auth_002_mobile_ng_k_t_i_kho_n">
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
          <div className="relative w-full rounded-2xl overflow-hidden mt-space-md mb-space-lg bg-surface-container-low shadow-xl">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary-container/10 to-transparent pointer-events-none"></div>
            <div className="relative px-space-lg pt-space-xl pb-space-lg flex flex-col gap-space-xs">
              <div className="inline-flex items-center gap-space-xs self-start px-space-sm py-1 rounded-full bg-surface-container-high shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                {" "}
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-tertiary">{"Hội Viên Thượng Khách"}</span>
              </div>
              <h1 className="font-headline-xl-mobile text-headline-xl-mobile text-on-surface font-semibold tracking-tight">{"Đăng Ký Tài Khoản"}</h1>
              <p className="font-body-md text-body-md text-on-surface-variant">{"Tạo tài khoản nhà sưu tập NEXUS"}</p>
            </div>
          </div>
          <div className="w-full mb-space-lg bg-surface-container-high rounded-xl p-space-md shadow-md flex items-start gap-space-sm">
            <div className="w-8 h-8 rounded-lg bg-secondary-container flex items-center justify-center shrink-0 text-secondary">
              <span className="material-symbols-outlined text-[18px]">{"verified_user"}</span>
            </div>
            <div className="flex flex-col gap-0.5 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-bold">{"Quy chuẩn SRS v2.0"}</span>
                {" "}
                <span className="px-1.5 py-0.5 rounded bg-surface-container-highest text-tertiary font-label-sm text-label-sm">{"Bảo mật"}</span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{"Không yêu cầu căn cước công dân đối với tài khoản Người Mua."}</p>
            </div>
          </div>
          <form className="flex flex-col gap-space-lg w-full" id="nexus-register-form">
            <div className="flex flex-col gap-space-xs">
              <label className="font-label-md text-label-md text-on-surface-variant flex items-center justify-between" htmlFor="full-name">
                <span>{"Họ và tên đầy đủ"}</span>
                {" "}
                <span className="font-label-sm text-label-sm text-outline">{"Bắt buộc"}</span>
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-outline pointer-events-none material-symbols-outlined text-[18px]">{"badge"}</span>
                {" "}
                <input autoComplete="name" className="w-full h-11 pl-10 pr-4 rounded-lg bg-surface-container text-on-surface placeholder:text-outline/60 font-body-md text-body-md shadow-inner focus:outline-none focus:bg-surface-container-high transition-all" id="full-name" placeholder="Trần Nguyễn Hoàng Nam" required type="text"/>
              </div>
            </div>
            <div className="flex flex-col gap-space-xs">
              <label className="font-label-md text-label-md text-on-surface-variant flex items-center justify-between" htmlFor="trade-email">
                <span>{"Email giao dịch"}</span>
                {" "}
                <span className="font-label-sm text-label-sm text-outline">{"Bắt buộc"}</span>
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-outline pointer-events-none material-symbols-outlined text-[18px]">{"mail"}</span>
                {" "}
                <input autoComplete="email" className="w-full h-11 pl-10 pr-4 rounded-lg bg-surface-container text-on-surface placeholder:text-outline/60 font-body-md text-body-md shadow-inner focus:outline-none focus:bg-surface-container-high transition-all" id="trade-email" placeholder="hoangnam.collector@nexus.vn" required type="email"/>
              </div>
            </div>
            <div className="flex flex-col gap-space-xs">
              <label className="font-label-md text-label-md text-on-surface-variant flex items-center justify-between" htmlFor="phone-number">
                <span>{"Số điện thoại Việt Nam"}</span>
                {" "}
                <span className="font-label-sm text-label-sm text-outline">{"+84"}</span>
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3 flex items-center gap-1 text-on-surface-variant pointer-events-none pr-2 bg-surface-container-high rounded px-1.5 py-0.5">
                  <span className="font-label-sm text-label-sm text-primary font-bold">{"+84"}</span>
                </div>
                <input autoComplete="tel" className="w-full h-11 pl-16 pr-4 rounded-lg bg-surface-container text-on-surface placeholder:text-outline/60 font-body-md text-body-md shadow-inner focus:outline-none focus:bg-surface-container-high transition-all" id="phone-number" inputMode="numeric" placeholder="912 345 678" required type="tel"/>
              </div>
            </div>
            <div className="flex flex-col gap-space-xs bg-surface-container-low p-space-md rounded-xl">
              <div className="flex items-center justify-between">
                <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="password-input">{"Mật khẩu mới"}</label>
                {" "}
                <span className="font-label-sm text-label-sm text-outline">{"12 - 128 ký tự"}</span>
              </div>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-outline pointer-events-none material-symbols-outlined text-[18px]">{"lock"}</span>
                {" "}
                <input autoComplete="new-password" className="w-full h-11 pl-10 pr-10 rounded-lg bg-surface text-on-surface placeholder:text-outline/60 font-body-md text-body-md shadow-inner focus:outline-none focus:bg-surface-container transition-all" id="password-input" placeholder="Nhập chuỗi bảo mật Unicode..." required type="password"/>
                {" "}
                <button aria-label="Ẩn hiện mật khẩu" className="absolute right-2.5 w-7 h-7 flex items-center justify-center text-outline hover:text-primary transition-colors" id="toggle-pwd-btn" type="button">
                  <span className="material-symbols-outlined text-[18px]" id="pwd-icon">{"visibility"}</span>
                </button>
              </div>
              <div className="flex flex-col gap-1.5 pt-2">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">{"Chỉ báo độ mạnh mật khẩu"}</span>
                  {" "}
                  <span className="font-label-sm text-label-sm text-tertiary font-bold tracking-wide flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">{"shield"}</span>
                    {" "}
                    <span id="strength-label">{"Mạnh (Strong)"}</span>
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 h-1.5 w-full">
                  <div className="rounded-full bg-tertiary"></div>
                  <div className="rounded-full bg-tertiary"></div>
                  <div className="rounded-full bg-tertiary"></div>
                  <div className="rounded-full bg-tertiary/40"></div>
                </div>
                <p className="font-body-sm text-body-sm text-outline pt-0.5">{"Bao gồm ký tự hoa, chữ số & biểu tượng hiếm để đạt điểm tối đa."}</p>
              </div>
            </div>
            <div className="flex flex-col gap-space-xs">
              <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="confirm-password">{"Xác nhận mật khẩu"}</label>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-outline pointer-events-none material-symbols-outlined text-[18px]">{"lock_reset"}</span>
                {" "}
                <input autoComplete="new-password" className="w-full h-11 pl-10 pr-4 rounded-lg bg-surface-container text-on-surface placeholder:text-outline/60 font-body-md text-body-md shadow-inner focus:outline-none focus:bg-surface-container-high transition-all" id="confirm-password" placeholder="Nhập lại mật khẩu vừa tạo" required type="password"/>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-space-sm">
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-md text-label-md text-on-surface-variant flex items-center justify-between" htmlFor="birth-date">
                  <span>{"Ngày sinh"}</span>
                  {" "}
                  <span className="font-label-sm text-label-sm text-outline">{"Tùy chọn"}</span>
                </label>
                <div className="relative flex items-center">
                  <input className="w-full h-11 px-3 rounded-lg bg-surface-container text-on-surface font-body-md text-body-md shadow-inner focus:outline-none focus:bg-surface-container-high transition-all" id="birth-date" type="date"/>
                </div>
              </div>
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-md text-label-md text-on-surface-variant flex items-center justify-between" htmlFor="gender-select">
                  <span>{"Giới tính"}</span>
                  {" "}
                  <span className="font-label-sm text-label-sm text-outline">{"Tùy chọn"}</span>
                </label>
                <div className="relative flex items-center">
                  <select className="w-full h-11 px-3 appearance-none rounded-lg bg-surface-container text-on-surface font-body-md text-body-md shadow-inner focus:outline-none focus:bg-surface-container-high transition-all pr-8" id="gender-select">
                    <option className="bg-surface-container-high" value="">{"Không chọn"}</option>
                    <option className="bg-surface-container-high" value="male">{"Nam"}</option>
                    <option className="bg-surface-container-high" value="female">{"Nữ"}</option>
                    <option className="bg-surface-container-high" value="private">{"Kín đáo"}</option>
                  </select>
                  <span className="absolute right-2.5 text-outline pointer-events-none material-symbols-outlined text-[18px]">{"unfold_more"}</span>
                </div>
              </div>
            </div>
            <div className="flex items-start gap-space-sm pt-space-xs">
              <div className="relative flex items-center shrink-0 mt-0.5">
                <input className="peer h-5 w-5 appearance-none rounded bg-surface-container checked:bg-primary checked:text-on-primary transition-all cursor-pointer shadow-inner" id="terms-compliance" required type="checkbox"/>
                {" "}
                <span className="material-symbols-outlined text-[16px] text-on-primary absolute left-0.5 top-0.5 pointer-events-none opacity-0 peer-checked:opacity-100 font-bold">{"check"}</span>
              </div>
              <label className="font-body-sm text-body-sm text-on-surface-variant select-none leading-relaxed cursor-pointer" htmlFor="terms-compliance">
                {" Tôi đồng ý với cam kết "}
                <span className="text-primary hover:underline">{"chính sách thử nghiệm 7 ngày"}</span>
                {" và tuân thủ tuyệt đối quy chế phiên đấu giá kín NEXUS. "}
              </label>
            </div>
            <button className="w-full h-12 mt-space-xs rounded-lg bg-primary text-on-primary font-label-lg text-label-lg font-bold tracking-widest uppercase shadow-lg active:scale-[0.99] transition-transform flex items-center justify-center gap-space-xs hover:bg-primary-fixed" id="submit-btn" type="submit">
              <span>{"TẠO TÀI KHOẢN MỚI"}</span>
              {" "}
              <span className="material-symbols-outlined text-[18px]">{"arrow_forward"}</span>
            </button>
          </form>
          <div className="w-full flex items-center justify-center py-space-xl">
            <a className="font-body-md text-body-md text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1.5 group" href="#">
              <span>{"Đã có tài khoản?"}</span>
              {" "}
              <span className="text-primary font-semibold group-hover:underline">{"Đăng nhập"}</span>
            </a>
          </div>
          <div className="w-full mb-space-lg p-space-sm rounded-lg bg-surface-container-lowest flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
              {" "}
              <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Phiên bản DEMO tuân thủ SRS v2.0"}</span>
            </div>
            <span className="font-label-sm text-label-sm text-secondary font-mono">{"AUTH-002"}</span>
          </div>
        </div>
      </main>
    </div>);
}
