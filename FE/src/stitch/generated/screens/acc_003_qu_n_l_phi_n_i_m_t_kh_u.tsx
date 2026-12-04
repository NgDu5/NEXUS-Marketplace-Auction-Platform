/* GENERATED from designs/stitch/source/acc_003_qu_n_l_phi_n_i_m_t_kh_u/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 4c625e53ec23705c */
/* eslint-disable */
export const meta = {"id":"acc_003_qu_n_l_phi_n_i_m_t_kh_u","label":"Phiên Đăng Nhập & Bảo Mật","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-body-md text-on-surface selection:bg-primary-container selection:text-on-primary-container" data-screen="acc_003_qu_n_l_phi_n_i_m_t_kh_u">
      <aside className="fixed left-0 top-0 h-full w-72 bg-surface-container-lowest z-50 flex flex-col justify-between shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col">
          <div className="h-16 px-space-xl flex items-center gap-space-md">
            <div className="w-8 h-8 rounded bg-surface-container flex items-center justify-center">
              <span className="font-headline-sm text-headline-sm text-primary font-semibold">{"N"}</span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm text-on-surface leading-tight tracking-tight">{"NEXUS"}</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant tracking-widest uppercase">{"MIDNIGHT SALON"}</span>
            </div>
          </div>
          <div className="px-space-xl py-space-md">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">{"Cổng tài khoản cá nhân"}</span>
          </div>
          <nav className="flex flex-col gap-space-xs px-space-md" data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg">
            <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="ho-so-xac-thuc" href="#">
              <span className="material-symbols-outlined text-[20px]">{"verified_user"}</span>
              <span className="font-body-md text-body-md">{"Hồ sơ & Xác thực"}</span>
            </a>
            <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="so-dia-chi-nhan-hang" href="#">
              <span className="material-symbols-outlined text-[20px]">{"markunread_mailbox"}</span>
              <span className="font-body-md text-body-md">{"Sổ địa chỉ nhận hàng"}</span>
            </a>
            <a aria-current="page" className="flex items-center gap-space-md px-space-md py-space-sm transition-all bg-primary-container text-on-primary-container font-semibold rounded-lg" data-path="phien-dang-nhap-bao-mat" href="#">
              <span className="material-symbols-outlined text-[20px]">{"lock_reset"}</span>
              <span className="font-body-md text-body-md">{"Phiên đăng nhập & Bảo mật"}</span>
            </a>
            <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="don-dang-ky-nguoi-ban" href="#">
              <span className="material-symbols-outlined text-[20px]">{"storefront"}</span>
              <span className="font-body-md text-body-md">{"Đơn đăng ký người bán"}</span>
            </a>
            <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="hop-thu-thong-bao-he-thong" href="#">
              <span className="material-symbols-outlined text-[20px]">{"notifications_active"}</span>
              <span className="font-body-md text-body-md">{"Hộp thư thông báo hệ thống"}</span>
            </a>
            <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="lich-su-diem-uy-tin" href="#">
              <span className="material-symbols-outlined text-[20px]">{"history_edu"}</span>
              <span className="font-body-md text-body-md">{"Lịch sử & Điểm uy tín"}</span>
            </a>
          </nav>
        </div>
        <div className="p-space-lg m-space-md rounded-xl bg-surface-container-low">
          <div className="flex items-center justify-between mb-space-xs">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{"Cơ chế bảo mật SRS"}</span>
            <span className="w-2 h-2 rounded-full bg-tertiary"></span>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant">{"Xác thực khóa công khai & Lưu ký an toàn 24/7"}</p>
        </div>
      </aside>
      <div className="pl-72">
        <header className="fixed top-0 left-72 right-0 h-16 bg-surface/85 backdrop-blur-xl z-40 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
          <div className="h-full w-full px-space-xl flex items-center justify-between gap-space-xl">
            <div className="flex-1 max-w-md">
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-[18px]">{"search"}</span>
                <input className="w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant font-body-sm text-body-sm pl-10 pr-4 py-2 rounded-lg outline-none focus:bg-surface-container-high transition-colors" placeholder="Tìm kiếm các lô đấu giá hiện hành..." type="text"/>
              </div>
            </div>
            <div className="flex items-center gap-space-xl">
              <div className="relative cursor-pointer">
                <span className="material-symbols-outlined text-on-surface-variant hover:text-on-surface text-[22px] transition-colors">{"notifications"}</span>
                <span className="absolute -top-1 -right-1.5 w-4 h-4 rounded-full bg-primary-container text-on-primary-container font-label-sm text-label-sm flex items-center justify-center font-bold">{"3"}</span>
              </div>
              <div className="flex items-center gap-space-md pl-space-md">
                <div className="flex flex-col items-end">
                  <div className="flex items-center gap-space-xs">
                    <span className="font-label-lg text-label-lg text-on-surface">{"An"}</span>
                    <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-primary font-label-sm text-label-sm uppercase tracking-wider">{"Người mua"}</span>
                  </div>
                  <span className="font-body-sm text-body-sm text-tertiary">{"Điểm uy tín: 60.00"}</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-on-primary text-[18px]">{"person"}</span>
                </div>
              </div>
            </div>
          </div>
        </header>
        <main className="w-full pt-16 bg-surface min-h-[calc(100vh-64px)]">
          <div className="w-full px-space-xl py-space-xl">
            <div className="flex flex-col w-full">
              <div className="relative mb-space-xl overflow-hidden rounded-xl bg-surface-container-low p-space-xl">
                <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/5 blur-3xl pointer-events-none"></div>
                <div className="absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-secondary-container/10 blur-3xl pointer-events-none"></div>
                <div className="relative z-10 flex flex-col gap-space-xs">
                  <nav className="flex items-center gap-2 text-on-surface-variant font-label-md text-label-md">
                    <span>{"Tài khoản"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-[14px]">{"chevron_right"}</span>
                    {" "}
                    <span className="text-primary font-semibold">{"Phiên đăng nhập & Bảo mật"}</span>
                  </nav>
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md pt-space-xs">
                    <div>
                      <h1 className="font-headline-xl text-headline-xl text-on-surface font-semibold tracking-tight">{" Phiên Đăng Nhập & Bảo Mật "}</h1>
                      <p className="font-body-md text-body-md text-on-surface-variant mt-1">{" Kiểm soát các thiết bị truy cập danh mục bảo quản và đổi mật khẩu mã hóa tài khoản. "}</p>
                    </div>
                    <div className="flex items-center gap-space-sm bg-surface-container-high px-space-md py-space-xs rounded-lg self-start md:self-auto">
                      <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
                      {" "}
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface">{"Khóa bảo vệ SRS Cấp độ 4"}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl">
                <div className="lg:col-span-5 flex flex-col gap-space-xl">
                  <div className="relative bg-surface-container rounded-xl p-space-xl shadow-xl flex flex-col">
                    <div className="flex items-center justify-between pb-space-md mb-space-md bg-surface-container-high/40 -mx-space-xl px-space-xl -mt-space-xl pt-space-xl rounded-t-xl">
                      <div className="flex items-center gap-space-sm">
                        <span className="material-symbols-outlined text-primary text-[24px]">{"key"}</span>
                        <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Đổi Mật Khẩu"}</h2>
                      </div>
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">{"NEXUS-CRYPT"}</span>
                    </div>
                    <form className="flex flex-col gap-space-md" id="password-form">
                      <div className="flex flex-col gap-space-xs">
                        <div className="flex justify-between items-center">
                          <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="curr-pw">
                            {" Mật khẩu hiện tại "}
                            <span className="text-error">{"*"}</span>
                          </label>
                          {" "}
                          <a className="font-label-sm text-label-sm text-primary hover:underline" href="#">{"Quên mật khẩu?"}</a>
                        </div>
                        <div className="relative flex items-center">
                          <input className="w-full bg-surface-container-high text-on-surface placeholder:text-outline font-body-md text-body-md px-space-md py-3 rounded-lg outline-none focus:ring-1 focus:ring-primary-container pr-10" id="curr-pw" placeholder="••••••••••••" required type="password"/>
                          {" "}
                          <button className="absolute right-3 text-on-surface-variant hover:text-on-surface" type="button">
                            <span className="material-symbols-outlined text-[18px]">{"visibility"}</span>
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-col gap-space-xs">
                        <div className="flex justify-between items-center">
                          <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="new-pw">
                            {" Mật khẩu mới "}
                            <span className="text-error">{"*"}</span>
                          </label>
                          {" "}
                          <span className="font-label-sm text-label-sm text-outline">{"12–128 ký tự Unicode"}</span>
                        </div>
                        <div className="relative flex items-center">
                          <input className="w-full bg-surface-container-high text-on-surface placeholder:text-outline font-body-md text-body-md px-space-md py-3 rounded-lg outline-none focus:ring-1 focus:ring-primary-container pr-10" id="new-pw" placeholder="Nhập mật khẩu an toàn..." required type="password"/>
                          {" "}
                          <button className="absolute right-3 text-on-surface-variant hover:text-on-surface" type="button">
                            <span className="material-symbols-outlined text-[18px]">{"visibility"}</span>
                          </button>
                        </div>
                        <div className="mt-2 flex flex-col gap-1.5 bg-surface-container-low p-space-sm rounded-lg">
                          <div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                            <span>{"Cấp độ an toàn sinh trắc/mã:"}</span>
                            {" "}
                            <span className="font-semibold text-outline" id="entropy-text">{"Chưa kiểm định"}</span>
                          </div>
                          <div className="grid grid-cols-4 gap-1.5 h-1.5 w-full">
                            <div className="rounded-full bg-surface-container-highest transition-all duration-300" id="bar-1"></div>
                            <div className="rounded-full bg-surface-container-highest transition-all duration-300" id="bar-2"></div>
                            <div className="rounded-full bg-surface-container-highest transition-all duration-300" id="bar-3"></div>
                            <div className="rounded-full bg-surface-container-highest transition-all duration-300" id="bar-4"></div>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-space-xs">
                        <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="confirm-pw">
                          {" Xác nhận mật khẩu mới "}
                          <span className="text-error">{"*"}</span>
                        </label>
                        <div className="relative flex items-center">
                          <input className="w-full bg-surface-container-high text-on-surface placeholder:text-outline font-body-md text-body-md px-space-md py-3 rounded-lg outline-none focus:ring-1 focus:ring-primary-container pr-10" id="confirm-pw" placeholder="Nhập lại mật khẩu mới..." required type="password"/>
                          {" "}
                          <button className="absolute right-3 text-on-surface-variant hover:text-on-surface" type="button">
                            <span className="material-symbols-outlined text-[18px]">{"visibility"}</span>
                          </button>
                        </div>
                      </div>
                      <div className="flex gap-space-sm p-space-md rounded-lg bg-surface-container-low text-on-surface-variant mt-space-xs">
                        <span className="material-symbols-outlined text-primary text-[20px] flex-shrink-0">{"warning"}</span>
                        <p className="font-body-sm text-body-sm leading-relaxed">
                          <span className="text-on-surface font-semibold">{"Quy chuẩn bảo mật:"}</span>
                          {" Đổi mật khẩu sẽ lập tức thu hồi và đăng xuất tất cả các phiên hoạt động trên các thiết bị khác ngoài trình duyệt này. "}
                        </p>
                      </div>
                      <button className="mt-space-sm w-full py-3 px-space-xl rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg tracking-wider font-semibold uppercase hover:bg-primary-fixed transition-colors flex items-center justify-center gap-space-sm shadow-md" type="submit">
                        <span className="material-symbols-outlined text-[20px]">{"lock_reset"}</span>
                        {" "}
                        <span>{"CẬP NHẬT MẬT KHẨU"}</span>
                      </button>
                    </form>
                  </div>
                  <div className="bg-surface-container-low rounded-xl p-space-lg flex items-center gap-space-md">
                    <div className="w-12 h-12 rounded-lg bg-secondary-container/30 flex items-center justify-center flex-shrink-0 text-secondary">
                      <span className="material-symbols-outlined text-[26px]">{"passkey"}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-headline-sm text-headline-sm text-on-surface font-medium leading-none">{"Khóa bảo mật phần cứng"}</span>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"Đang kích hoạt FIDO2 qua TPM của thiết bị Apple silicon."}</p>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-7 flex flex-col gap-space-xl">
                  <div className="bg-surface-container rounded-xl p-space-xl shadow-xl flex flex-col">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md pb-space-md mb-space-lg bg-surface-container-high/40 -mx-space-xl px-space-xl -mt-space-xl pt-space-xl rounded-t-xl">
                      <div>
                        <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Phiên Đang Kích Hoạt"}</h2>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">{"Tổng cộng có 3 điểm truy cập ghi nhận trong hệ thống."}</p>
                      </div>
                      <button className="px-space-md py-2 rounded-lg bg-error-container/30 text-error hover:bg-error-container hover:text-on-error font-label-md text-label-md font-semibold tracking-wide flex items-center gap-space-xs transition-colors self-start sm:self-auto" id="revoke-all-btn" type="button">
                        <span className="material-symbols-outlined text-[18px]">{"phonelink_erase"}</span>
                        {" "}
                        <span>{"Đăng xuất tất cả thiết bị khác"}</span>
                      </button>
                    </div>
                    <div className="flex flex-col gap-space-lg">
                      <div className="relative overflow-hidden bg-surface-container-high rounded-xl p-space-lg shadow-md">
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-tertiary"></div>
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-space-md">
                          <div className="flex items-start gap-space-md">
                            <div className="w-12 h-12 rounded-xl bg-surface-container-lowest flex items-center justify-center flex-shrink-0 text-primary">
                              <span className="material-symbols-outlined text-[28px]">{"laptop_mac"}</span>
                            </div>
                            <div className="flex flex-col">
                              <div className="flex flex-wrap items-center gap-space-xs mb-1">
                                <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">{"MacBook Pro (macOS Sonoma)"}</span>
                                {" "}
                                <span className="px-2 py-0.5 rounded-full bg-tertiary/15 text-tertiary font-label-sm text-label-sm font-semibold uppercase tracking-wider flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                                  {" Thiết bị hiện tại "}
                                </span>
                              </div>
                              <span className="font-body-sm text-body-sm text-on-surface-variant">{" Google Chrome 124.0.6367.91 • Cổng bảo mật TLS v1.3 "}</span>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-space-md gap-y-1 mt-space-sm pt-space-sm bg-surface-container-low px-space-md py-space-xs rounded-lg text-on-surface-variant font-body-sm text-body-sm">
                                <div className="flex items-center gap-1.5">
                                  <span className="material-symbols-outlined text-[16px] text-tertiary">{"my_location"}</span>
                                  {" "}
                                  <span>
                                    {"IP: "}
                                    <strong className="text-on-surface font-mono">{"118.69.123.xx"}</strong>
                                    {" (TP. Hồ Chí Minh)"}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span className="material-symbols-outlined text-[16px] text-primary">{"schedule"}</span>
                                  {" "}
                                  <span>
                                    {"Đăng nhập: "}
                                    <strong>{"Hôm nay, 14:10"}</strong>
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="sm:text-right flex sm:flex-col items-center sm:items-end justify-between self-stretch sm:self-auto pt-2 sm:pt-0">
                            <span className="font-label-sm text-label-sm text-tertiary uppercase font-bold tracking-widest flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-tertiary animate-ping inline-block"></span>
                              {" Vừa xong "}
                            </span>
                            {" "}
                            <span className="font-label-sm text-label-sm text-outline mt-1 font-mono">{"ID: SES-8902-VN"}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-space-md" id="other-sessions-container">
                        <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest px-1">{"Phiên đang hoạt động khác"}</span>
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-md p-space-md bg-surface-container-low hover:bg-surface-container-high transition-colors rounded-xl" id="session-card-2">
                          <div className="flex items-center gap-space-md">
                            <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center flex-shrink-0 text-on-surface-variant">
                              <span className="material-symbols-outlined text-[24px]">{"smartphone"}</span>
                            </div>
                            <div className="flex flex-col">
                              <div className="flex items-center gap-space-xs">
                                <span className="font-label-lg text-label-lg text-on-surface font-medium">{"iPhone 15 Pro"}</span>
                                {" "}
                                <span className="font-body-sm text-body-sm text-on-surface-variant">{"• Safari Mobile (iOS 17.4)"}</span>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-space-md gap-y-1 text-on-surface-variant font-body-sm text-body-sm mt-0.5">
                                <span>
                                  {"IP: "}
                                  <code className="text-on-surface">{"14.161.45.xx"}</code>
                                  {" (TP. Hồ Chí Minh)"}
                                </span>
                                {" "}
                                <span>{"• Đăng nhập: 2 ngày trước"}</span>
                              </div>
                            </div>
                          </div>
                          <button className="px-space-md py-1.5 rounded-lg bg-surface-variant hover:bg-error-container hover:text-on-error text-on-surface-variant font-label-sm text-label-sm font-semibold tracking-wider uppercase transition-colors self-end sm:self-auto flex items-center gap-1" type="button">
                            <span className="material-symbols-outlined text-[16px]">{"close"}</span>
                            {" Thu hồi phiên "}
                          </button>
                        </div>
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-md p-space-md bg-surface-container-low hover:bg-surface-container-high transition-colors rounded-xl" id="session-card-3">
                          <div className="flex items-center gap-space-md">
                            <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center flex-shrink-0 text-on-surface-variant">
                              <span className="material-symbols-outlined text-[24px]">{"desktop_windows"}</span>
                            </div>
                            <div className="flex flex-col">
                              <div className="flex items-center gap-space-xs">
                                <span className="font-label-lg text-label-lg text-on-surface font-medium">{"Windows PC Workstation"}</span>
                                {" "}
                                <span className="font-body-sm text-body-sm text-on-surface-variant">{"• Mozilla Firefox 125.0"}</span>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-space-md gap-y-1 text-on-surface-variant font-body-sm text-body-sm mt-0.5">
                                <span>
                                  {"IP: "}
                                  <code className="text-on-surface">{"115.79.88.xx"}</code>
                                  {" (Hà Nội, Việt Nam)"}
                                </span>
                                {" "}
                                <span>{"• Đăng nhập: 5 ngày trước"}</span>
                              </div>
                            </div>
                          </div>
                          <button className="px-space-md py-1.5 rounded-lg bg-surface-variant hover:bg-error-container hover:text-on-error text-on-surface-variant font-label-sm text-label-sm font-semibold tracking-wider uppercase transition-colors self-end sm:self-auto flex items-center gap-1" type="button">
                            <span className="material-symbols-outlined text-[16px]">{"close"}</span>
                            {" Thu hồi phiên "}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-space-xl bg-surface-container rounded-xl p-space-xl shadow-xl flex flex-col gap-space-lg">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md">
                  <div>
                    <div className="flex items-center gap-space-xs">
                      <span className="material-symbols-outlined text-primary text-[24px]">{"policy"}</span>
                      <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Lịch Sử Truy Cập & Quy Chế Khóa Bảo Vệ"}</h2>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{" Nhật ký giám sát kiểm toán tự động các lượt đăng nhập hợp lệ và nỗ lực truy cập bất thành. "}</p>
                  </div>
                  <div className="flex items-center gap-space-md bg-surface-container-high px-space-lg py-space-sm rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-error/15 flex items-center justify-center text-error flex-shrink-0">
                      <span className="material-symbols-outlined text-[20px]">{"security_update_warning"}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Cảnh báo thử sai: 1/5 lần"}</span>
                      {" "}
                      <span className="font-body-sm text-body-sm text-on-surface font-medium">{"Tự động tạm khóa 15 phút nếu đạt 5 lần"}</span>
                    </div>
                  </div>
                </div>
                <div className="overflow-x-auto rounded-lg bg-surface-container-low">
                  <table className="w-full text-left font-body-md text-body-md">
                    <thead>
                      <tr className="bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                        <th className="py-space-md px-space-lg font-semibold">{"Thời điểm (UTC+7)"}</th>
                        <th className="py-space-md px-space-md font-semibold">{"Sự kiện"}</th>
                        <th className="py-space-md px-space-md font-semibold">{"Thiết bị & Môi trường"}</th>
                        <th className="py-space-md px-space-md font-semibold">{"Địa chỉ IP & Tọa độ"}</th>
                        <th className="py-space-md px-space-lg font-semibold text-right">{"Trạng thái"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-container-high/60">
                      <tr className="hover:bg-surface-container-high/40 transition-colors">
                        <td className="py- space-md px-space-lg py-3 font-mono text-on-surface font-label-md text-label-md">{" 24/10/2024 • 14:10:02 "}</td>
                        <td className="py-3 px-space-md font-medium text-on-surface">{" Đăng nhập thành công (Mật khẩu + OTP) "}</td>
                        <td className="py-3 px-space-md text-on-surface-variant font-body-sm text-body-sm">{" MacBook Pro • Chrome 124 (macOS) "}</td>
                        <td className="py-3 px-space-md font-mono text-body-sm text-on-surface-variant">
                          {" 118.69.123.xx "}
                          <span className="text-outline">{"(Hồ Chí Minh, VN)"}</span>
                        </td>
                        <td className="py-3 px-space-lg text-right">
                          <span className="px-2 py-0.5 rounded-full bg-tertiary/15 text-tertiary font-label-sm text-label-sm font-semibold uppercase tracking-wider">{" Thành công "}</span>
                        </td>
                      </tr>
                      <tr className="bg-error-container/10 hover:bg-error-container/20 transition-colors">
                        <td className="py-3 px-space-lg font-mono text-error font-label-md text-label-md">{" 24/10/2024 • 14:08:44 "}</td>
                        <td className="py-3 px-space-md font-medium text-error flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[16px]">{"error"}</span>
                          {" Mật khẩu không chính xác (Thử sai lần 1) "}
                        </td>
                        <td className="py-3 px-space-md text-on-surface-variant font-body-sm text-body-sm">{" MacBook Pro • Chrome 124 (macOS) "}</td>
                        <td className="py-3 px-space-md font-mono text-body-sm text-on-surface-variant">
                          {" 118.69.123.xx "}
                          <span className="text-outline">{"(Hồ Chí Minh, VN)"}</span>
                        </td>
                        <td className="py-3 px-space-lg text-right">
                          <span className="px-2 py-0.5 rounded-full bg-error-container text-on-error font-label-sm text-label-sm font-semibold uppercase tracking-wider">{" Từ chối "}</span>
                        </td>
                      </tr>
                      <tr className="hover:bg-surface-container-high/40 transition-colors">
                        <td className="py-3 px-space-lg font-mono text-on-surface font-label-md text-label-md">{" 22/10/2024 • 09:24:19 "}</td>
                        <td className="py-3 px-space-md font-medium text-on-surface">{" Đăng nhập sinh trắc học FaceID "}</td>
                        <td className="py-3 px-space-md text-on-surface-variant font-body-sm text-body-sm">{" iPhone 15 Pro • Safari Mobile (iOS 17.4) "}</td>
                        <td className="py-3 px-space-md font-mono text-body-sm text-on-surface-variant">
                          {" 14.161.45.xx "}
                          <span className="text-outline">{"(Hồ Chí Minh, VN)"}</span>
                        </td>
                        <td className="py-3 px-space-lg text-right">
                          <span className="px-2 py-0.5 rounded-full bg-tertiary/15 text-tertiary font-label-sm text-label-sm font-semibold uppercase tracking-wider">{" Thành công "}</span>
                        </td>
                      </tr>
                      <tr className="hover:bg-surface-container-high/40 transition-colors">
                        <td className="py-3 px-space-lg font-mono text-on-surface font-label-md text-label-md">{" 19/10/2024 • 20:41:05 "}</td>
                        <td className="py-3 px-space-md font-medium text-on-surface">{" Ủy quyền phiên làm việc định kỳ "}</td>
                        <td className="py-3 px-space-md text-on-surface-variant font-body-sm text-body-sm">{" Windows PC • Firefox 125.0 "}</td>
                        <td className="py-3 px-space-md font-mono text-body-sm text-on-surface-variant">
                          {" 115.79.88.xx "}
                          <span className="text-outline">{"(Hà Nội, VN)"}</span>
                        </td>
                        <td className="py-3 px-space-lg text-right">
                          <span className="px-2 py-0.5 rounded-full bg-tertiary/15 text-tertiary font-label-sm text-label-sm font-semibold uppercase tracking-wider">{" Thành công "}</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md pt-space-xs">
                  <div className="p-space-md rounded-lg bg-surface-container-low flex flex-col gap-1">
                    <div className="flex items-center gap-1.5 text-primary font-label-sm text-label-sm uppercase tracking-wider font-semibold">
                      <span className="material-symbols-outlined text-[16px]">{"lock_clock"}</span>
                      {" "}
                      <span>{"Cơ chế Khóa 15 Phút"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{" Ngăn chặn tấn công Brute-force tự động khi nhập sai quá 5 lần liên tiếp trong 10 phút. "}</p>
                  </div>
                  <div className="p-space-md rounded-lg bg-surface-container-low flex flex-col gap-1">
                    <div className="flex items-center gap-1.5 text-tertiary font-label-sm text-label-sm uppercase tracking-wider font-semibold">
                      <span className="material-symbols-outlined text-[16px]">{"fingerprint"}</span>
                      {" "}
                      <span>{"Xác Thực Đa Tố (MFA)"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{" Yêu cầu mã TOTP Authenticator hoặc tin nhắn SMS khi phát hiện IP truy cập mới lạ. "}</p>
                  </div>
                  <div className="p-space-md rounded-lg bg-surface-container-low flex flex-col gap-1">
                    <div className="flex items-center gap-1.5 text-secondary font-label-sm text-label-sm uppercase tracking-wider font-semibold">
                      <span className="material-symbols-outlined text-[16px]">{"history_toggle_off"}</span>
                      {" "}
                      <span>{"Thời Hạn Phiên Tự Động"}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{" Mỗi phiên làm việc không thao tác sẽ hết hiệu lực sau 14 ngày nhằm bảo vệ tài sản lưu ký. "}</p>
                  </div>
                </div>
              </div>
              <div className="fixed bottom-6 right-6 z-50 transform translate-y-24 opacity-0 transition-all duration-300 pointer-events-none flex items-center gap-space-md bg-surface-container-highest px-space-lg py-space-md rounded-xl shadow-2xl" id="toast-message">
                <span className="material-symbols-outlined text-primary text-[24px]">{"verified"}</span>
                <div className="flex flex-col">
                  <span className="font-label-lg text-label-lg text-on-surface font-semibold" id="toast-title">{"Thành công"}</span>
                  {" "}
                  <span className="font-body-sm text-body-sm text-on-surface-variant" id="toast-desc">{"Thao tác của bạn đã được ghi nhận vào nhật ký."}</span>
                </div>
              </div>
            </div>
          </div>
        </main>
        <footer className="w-full bg-surface-container-lowest py-space-lg">
          <div className="w-full px-space-xl text-center text-on-surface-variant font-label-sm text-label-sm tracking-wide">
            <p>{"Chứng từ demo - không phải hóa đơn điện tử hợp pháp • Thuế chưa tính trong demo • SRS v2.0"}</p>
          </div>
        </footer>
      </div>
    </div>);
}
