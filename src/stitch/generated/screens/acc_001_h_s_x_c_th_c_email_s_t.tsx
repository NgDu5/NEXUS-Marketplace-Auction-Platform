/* GENERATED from designs/stitch/source/acc_001_h_s_x_c_th_c_email_s_t/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 cadd88cf9ec7c9cc */
/* eslint-disable */
export const meta = {"id":"acc_001_h_s_x_c_th_c_email_s_t","label":"Hồ Sơ Nhà Sưu Tập","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-body-md text-on-surface selection:bg-primary-container selection:text-on-primary-container" data-screen="acc_001_h_s_x_c_th_c_email_s_t">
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
            <a aria-current="page" className="flex items-center gap-space-md px-space-md py-space-sm transition-all bg-primary-container text-on-primary-container font-semibold rounded-lg" data-path="ho-so-xac-thuc" href="#">
              <span className="material-symbols-outlined text-[20px]">{"verified_user"}</span>
              <span className="font-body-md text-body-md">{"Hồ sơ & Xác thực"}</span>
            </a>
            <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="so-dia-chi-nhan-hang" href="#">
              <span className="material-symbols-outlined text-[20px]">{"markunread_mailbox"}</span>
              <span className="font-body-md text-body-md">{"Sổ địa chỉ nhận hàng"}</span>
            </a>
            <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="phien-dang-nhap-bao-mat" href="#">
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
              <div className="relative w-full overflow-hidden pb-12">
                <div className="absolute -top-32 right-12 w-96 h-96 rounded-full bg-secondary-container/20 blur-[120px] pointer-events-none"></div>
                <div className="absolute top-48 left-1/3 w-80 h-80 rounded-full bg-primary-container/10 blur-[100px] pointer-events-none"></div>
                <div className="flex flex-col gap-space-xs mb-8">
                  <div className="flex items-center gap-space-xs text-on-surface-variant font-label-md text-label-md tracking-wider">
                    <span>{"Tài khoản"}</span>
                    {" "}
                    <span className="material-symbols-outlined text-[14px]">{"chevron_right"}</span>
                    {" "}
                    <span className="text-primary">{"Hồ sơ cá nhân"}</span>
                  </div>
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md pt-space-xs">
                    <div>
                      <h1 className="font-headline-xl text-headline-xl text-on-surface tracking-tight">{"Hồ Sơ Nhà Sưu Tập"}</h1>
                      <p className="font-body-md text-body-md text-on-surface-variant mt-1">{"Quản lý thông tin định danh và dữ liệu liên lạc bảo mật theo tiêu chuẩn Midnight Auction"}</p>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-container-high self-start md:self-auto">
                      <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-tertiary uppercase tracking-widest">{"Giao thức an ninh SRS v2.0 Hoạt động"}</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-4 flex flex-col gap-6">
                    <div className="relative rounded-xl bg-surface-container-low p-6 shadow-xl overflow-hidden group">
                      <div className="absolute inset-0 bg-gradient-to-br from-secondary-container/10 via-transparent to-primary/5 pointer-events-none"></div>
                      <div className="relative z-10 flex flex-col items-center text-center">
                        <div className="relative mb-4">
                          <div className="w-28 h-28 rounded-full overflow-hidden bg-surface-container-high shadow-2xl relative">
                            <img className="w-full h-full object-cover" data-alt="Nocturnal editorial studio portrait of a sophisticated Vietnamese male collector in his thirties, wearing a deep obsidian tailored turtleneck, cinematic chiaroscuro warm amber spotlighting, high luxury fine art style, muted tones." src="/assets/stitch/remote/8a2736af624380a3.webp" alt="Nocturnal editorial studio portrait of a sophisticated Vietnamese male collector in his thirties, wearing a deep obsidian tailored turtleneck, cinematic chiaroscuro warm amber spotlighting, high luxury fine art style, muted tones." loading="lazy"/>
                          </div>
                          <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-lg hover:bg-primary-fixed transition-all" title="Cập nhật chân dung" type="button">
                            <span className="material-symbols-outlined text-[18px]">{"photo_camera"}</span>
                          </button>
                        </div>
                        <h2 className="font-headline-sm text-headline-sm text-on-surface tracking-tight">{"Nguyễn Hoàng An"}</h2>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-secondary font-label-sm text-label-sm uppercase tracking-wider">{"Người mua (Buyer)"}</span>
                          {" "}
                          <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">{"Hội viên Hạng Bạc"}</span>
                        </div>
                        <div className="w-full mt-6 pt-6 bg-surface-container/60 rounded-lg p-4 flex items-center justify-between">
                          <div className="flex flex-col text-left">
                            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Điểm uy tín tích luỹ"}</span>
                            {" "}
                            <span className="font-headline-md text-headline-md text-primary mt-0.5">
                              {"60.00 "}
                              <span className="font-body-sm text-body-sm text-on-surface-variant font-normal">{"/ 100"}</span>
                            </span>
                            {" "}
                            <span className="font-body-sm text-body-sm text-tertiary flex items-center gap-1 mt-1">
                              <span className="material-symbols-outlined text-[14px]">{"trending_up"}</span>
                              {" Đủ điều kiện ký gửi lô hàng "}
                            </span>
                          </div>
                          <div className="relative w-16 h-16 flex items-center justify-center">
                            <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                              <path className="text-surface-container-high" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3.5"></path>
                              {" "}
                              <path className="text-primary" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeDasharray="60, 100" strokeLinecap="round" strokeWidth="3.5"></path>
                            </svg>
                            <span className="absolute font-label-md text-label-md text-primary font-bold">{"60%"}</span>
                          </div>
                        </div>
                        <div className="mt-4 p-3 rounded-lg bg-surface-container-lowest text-left w-full flex items-start gap-2.5">
                          <span className="material-symbols-outlined text-primary text-[18px] shrink-0 mt-0.5">{"verified"}</span>
                          <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                            <strong className="text-on-surface font-medium">{"SRS v2.0:"}</strong>
                            {" Không yêu cầu căn cước công dân (CCCD) đối với tài khoản Người Mua nhằm tối đa hóa quyền riêng tư bảo mật danh mục. "}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-xl bg-surface-container-low p-5 shadow-lg relative overflow-hidden">
                      <div className="flex items-center gap-2.5 mb-3 text-secondary">
                        <span className="material-symbols-outlined text-[20px]">{"shield_person"}</span>
                        {" "}
                        <span className="font-label-lg text-label-lg tracking-wide uppercase">{"Cơ Chế Che Danh Tính (Masking)"}</span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{" Họ tên và phương thức liên hệ của quý khách được mã hóa hoàn toàn trong suốt quá trình đấu giá. Các đối tác bán lẻ chỉ được ủy quyền giải mã sau khi hợp đồng ký gửi hoàn tất chốt phiên. "}</p>
                      <div className="mt-4 pt-3 flex items-center justify-between font-label-sm text-label-sm text-outline">
                        <span>{"Phiên bản bảo mật: SRS-2.04-VN"}</span>
                        {" "}
                        <span className="text-tertiary">{"Bảo vệ chủ động"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="lg:col-span-8 flex flex-col gap-6">
                    <div className="rounded-xl bg-surface-container-low p-6 shadow-xl relative">
                      <div className="flex items-center justify-between pb-4 mb-5">
                        <div>
                          <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Thông Tin Định Danh Cơ Bản"}</h2>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">{"Tùy biến hiển thị chứng từ biên lai điện tử và phòng điều phối bảo mật"}</p>
                        </div>
                        <span className="material-symbols-outlined text-on-surface-variant">{"badge"}</span>
                      </div>
                      <form className="flex flex-col gap-5" id="profile-form">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <div className="flex flex-col gap-1.5 md:col-span-2">
                            <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="fullName">
                              {"Họ và tên đầy đủ "}
                              <span className="text-primary">{"*"}</span>
                            </label>
                            <div className="relative flex items-center">
                              <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[18px]">{"person"}</span>
                              {" "}
                              <input className="w-full bg-surface-container text-on-surface placeholder:text-on-surface-variant font-body-md text-body-md pl-11 pr-4 py-2.5 rounded-lg outline-none focus:bg-surface-container-high transition-colors" id="fullName" type="text" defaultValue="Nguyễn Hoàng An"/>
                            </div>
                            <span className="font-label-sm text-label-sm text-on-surface-variant">{"Tên pháp lý sẽ xuất hiện trên biên nhận tài sản trúng đấu giá"}</span>
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="dob">
                              {"Ngày sinh "}
                              <span className="text-outline font-normal">{"(Tùy chọn)"}</span>
                            </label>
                            <div className="relative flex items-center">
                              <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[18px]">{"calendar_today"}</span>
                              {" "}
                              <input className="w-full bg-surface-container text-on-surface placeholder:text-on-surface-variant font-body-md text-body-md pl-11 pr-4 py-2.5 rounded-lg outline-none focus:bg-surface-container-high transition-colors" id="dob" placeholder="DD/MM/YYYY" type="text" defaultValue="24/11/1988"/>
                            </div>
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="gender">
                              {"Giới tính "}
                              <span className="text-outline font-normal">{"(Tùy chọn)"}</span>
                            </label>
                            <div className="relative flex items-center">
                              <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[18px]">{"face"}</span>
                              <select className="w-full bg-surface-container text-on-surface font-body-md text-body-md pl-11 pr-8 py-2.5 rounded-lg outline-none focus:bg-surface-container-high transition-colors appearance-none cursor-pointer" id="gender" defaultValue="male">
                                <option value="male">{"Nam"}</option>
                                <option value="female">{"Nữ"}</option>
                                <option value="other">{"Bảo mật / Khác"}</option>
                              </select>
                              <span className="material-symbols-outlined absolute right-3 pointer-events-none text-on-surface-variant text-[18px]">{"expand_more"}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-4 mt-2">
                          <span className="font-body-sm text-body-sm text-tertiary opacity-0 transition-opacity flex items-center gap-1.5" id="save-status-msg">
                            <span className="material-symbols-outlined text-[16px]">{"check_circle"}</span>
                            {" Đã cập nhật hồ sơ thành công "}
                          </span>
                          {" "}
                          <button className="px-6 py-2.5 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg tracking-wider uppercase hover:bg-primary-fixed transition-colors flex items-center gap-2 shadow-lg" type="submit">
                            <span className="material-symbols-outlined text-[18px]">{"save"}</span>
                            {" Lưu thay đổi thông tin "}
                          </button>
                        </div>
                      </form>
                    </div>
                    <div className="rounded-xl bg-surface-container-low p-6 shadow-xl relative">
                      <div className="flex items-center justify-between pb-4 mb-5">
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Kênh Liên Lạc & Quy Trình Xác Thực Lại"}</h2>
                            <span className="px-2 py-0.5 rounded bg-surface-container-high text-primary font-label-sm text-label-sm uppercase">{"Cấp độ 2FA"}</span>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{"Thay đổi hòm thư hoặc số điện thoại yêu cầu chữ ký xác thực hai chiều qua mã OTP"}</p>
                        </div>
                        <span className="material-symbols-outlined text-secondary">{"phonelink_lock"}</span>
                      </div>
                      <div className="flex flex-col gap-6">
                        <div className="p-5 rounded-lg bg-surface-container flex flex-col gap-4">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center shrink-0 text-primary">
                                <span className="material-symbols-outlined text-[20px]">{"mail"}</span>
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">{"Hòm thư điện tử chính thức"}</span>
                                  {" "}
                                  <span className="px-2 py-0.5 rounded-full bg-tertiary-container/30 text-tertiary font-label-sm text-label-sm flex items-center gap-1">
                                    <span className="material-symbols-outlined text-[12px]">{"check"}</span>
                                    {" Đã xác thực 2FA "}
                                  </span>
                                </div>
                                <p className="font-headline-sm text-headline-sm text-on-surface mt-0.5">{"an.collector@nexus-demo.vn"}</p>
                              </div>
                            </div>
                            <button className="self-start sm:self-center px-4 py-2 rounded-lg bg-surface-container-high hover:bg-surface-bright text-on-surface font-label-md text-label-md tracking-wide transition-all flex items-center gap-1.5" type="button">
                              <span className="material-symbols-outlined text-[16px]">{"history_edu"}</span>
                              {" Yêu cầu đổi Email "}
                            </button>
                          </div>
                          <div className="hidden pt-4 mt-2 bg-surface-container-lowest/80 p-5 rounded-lg flex flex-col gap-4 animate-fadeIn" id="email-verification-panel">
                            <div className="flex items-start justify-between">
                              <div>
                                <span className="font-label-lg text-label-lg text-primary uppercase tracking-wider flex items-center gap-1.5">
                                  <span className="material-symbols-outlined text-[16px]">{"mark_email_unread"}</span>
                                  {" Giao thức đổi Email an toàn "}
                                </span>
                                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"Đổi Email yêu cầu xác minh qua mã OTP gửi đến email cũ và email mới để kích hoạt."}</p>
                              </div>
                              <button className="text-on-surface-variant hover:text-on-surface" type="button">
                                <span className="material-symbols-outlined text-[20px]">{"close"}</span>
                              </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                              <div className="flex flex-col gap-1.5">
                                <label className="font-label-sm text-label-sm text-on-surface-variant" htmlFor="newEmail">{"Nhập địa chỉ Email mới"}</label>
                                {" "}
                                <input className="w-full bg-surface-container text-on-surface placeholder:text-on-surface-variant font-body-sm text-body-sm px-3.5 py-2 rounded outline-none focus:bg-surface-container-high" id="newEmail" placeholder="vd: hoangan.collector@luxury.vn" type="email"/>
                              </div>
                              <div className="flex flex-col gap-1.5">
                                <label className="font-label-sm text-label-sm text-on-surface-variant" htmlFor="emailOtp">{"Mã OTP gửi về hòm thư cũ (6 số)"}</label>
                                <div className="flex gap-2">
                                  <input className="flex-1 bg-surface-container text-on-surface placeholder:text-on-surface-variant font-body-sm text-body-sm px-3.5 py-2 rounded outline-none focus:bg-surface-container-high tracking-widest text-center" id="emailOtp" maxLength={6} placeholder="684910" type="text"/>
                                  {" "}
                                  <button className="px-3 py-1.5 bg-secondary-container hover:bg-secondary text-on-secondary rounded font-label-sm text-label-sm whitespace-nowrap" type="button">{"Gửi OTP"}</button>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center justify-end gap-3 pt-2">
                              <button className="px-4 py-1.5 text-on-surface-variant hover:text-on-surface font-label-md text-label-md" type="button">{"Hủy thao tác"}</button>
                              {" "}
                              <button className="px-5 py-2 bg-primary text-on-primary font-label-md text-label-md rounded-lg uppercase tracking-wider" type="button">{"Xác nhận chuyển đổi"}</button>
                            </div>
                          </div>
                        </div>
                        <div className="p-5 rounded-lg bg-surface-container flex flex-col gap-4">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center shrink-0 text-secondary">
                                <span className="material-symbols-outlined text-[20px]">{"phone_iphone"}</span>
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">{"Số điện thoại liên lạc VN"}</span>
                                  {" "}
                                  <span className="px-2 py-0.5 rounded-full bg-tertiary-container/30 text-tertiary font-label-sm text-label-sm flex items-center gap-1">
                                    <span className="material-symbols-outlined text-[12px]">{"check"}</span>
                                    {" Đã xác thực "}
                                  </span>
                                </div>
                                <p className="font-headline-sm text-headline-sm text-on-surface mt-0.5 tracking-wider">{"0908 123 456"}</p>
                              </div>
                            </div>
                            <button className="self-start sm:self-center px-4 py-2 rounded-lg bg-surface-container-high hover:bg-surface-bright text-on-surface font-label-md text-label-md tracking-wide transition-all flex items-center gap-1.5" type="button">
                              <span className="material-symbols-outlined text-[16px]">{"sync_lock"}</span>
                              {" Cập nhật SĐT "}
                            </button>
                          </div>
                          <div className="hidden pt-4 mt-2 bg-surface-container-lowest/80 p-5 rounded-lg flex flex-col gap-4 animate-fadeIn" id="phone-verification-panel">
                            <div className="flex items-start justify-between">
                              <div>
                                <span className="font-label-lg text-label-lg text-secondary uppercase tracking-wider flex items-center gap-1.5">
                                  <span className="material-symbols-outlined text-[16px]">{"sms"}</span>
                                  {" Khung xác thực lại với mã OTP qua tin nhắn SMS "}
                                </span>
                                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"Một mã ký tự số bảo mật 6 chữ số sẽ được gửi tới số thuê bao mới để hoàn tất xác lập."}</p>
                              </div>
                              <button className="text-on-surface-variant hover:text-on-surface" type="button">
                                <span className="material-symbols-outlined text-[20px]">{"close"}</span>
                              </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                              <div className="flex flex-col gap-1.5">
                                <label className="font-label-sm text-label-sm text-on-surface-variant" htmlFor="newPhone">{"Số điện thoại mới (+84)"}</label>
                                {" "}
                                <input className="w-full bg-surface-container text-on-surface placeholder:text-on-surface-variant font-body-sm text-body-sm px-3.5 py-2 rounded outline-none focus:bg-surface-container-high" id="newPhone" placeholder="vd: 0912 345 678" type="tel"/>
                              </div>
                              <div className="flex flex-col gap-1.5">
                                <label className="font-label-sm text-label-sm text-on-surface-variant" htmlFor="smsOtp">{"Mã xác nhận bảo mật SMS"}</label>
                                <div className="flex gap-2">
                                  <input className="flex-1 bg-surface-container text-on-surface placeholder:text-on-surface-variant font-body-sm text-body-sm px-3.5 py-2 rounded outline-none focus:bg-surface-container-high tracking-widest text-center" id="smsOtp" maxLength={6} placeholder="000000" type="text"/>
                                  {" "}
                                  <button className="px-3 py-1.5 bg-primary-container text-on-primary-container rounded font-label-sm text-label-sm whitespace-nowrap" type="button">{"Gửi SMS OTP"}</button>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center justify-end gap-3 pt-2">
                              <button className="px-4 py-1.5 text-on-surface-variant hover:text-on-surface font-label-md text-label-md" type="button">{"Hủy bỏ"}</button>
                              {" "}
                              <button className="px-5 py-2 bg-secondary text-on-secondary font-label-md text-label-md rounded-lg uppercase tracking-wider" type="button">{"Xác thực SĐT mới"}</button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-xl bg-gradient-to-r from-surface-container-low via-surface-container to-surface-container-low p-6 shadow-md flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-surface-container-high flex items-center justify-center shrink-0 text-primary shadow-inner">
                        <span className="material-symbols-outlined text-[26px]">{"visibility_off"}</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Giải thích quyền truy cập dữ liệu"}</h3>
                        <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                          {" Thông tin cá nhân của bạn được "}
                          <span className="text-primary font-medium">{"che mặt nạ (masked)"}</span>
                          {" đối với cộng đồng. Người bán chỉ thấy tên và địa chỉ giao hàng được chỉ định sau khi giao dịch phát sinh và phiên đấu giá kết thúc thành công với biên lai hợp lệ. "}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="fixed bottom-8 right-8 z-50 transform translate-y-24 opacity-0 transition-all duration-300 pointer-events-none" id="toast-notification">
                <div className="bg-surface-container-highest px-5 py-3 rounded-lg shadow-2xl flex items-center gap-3">
                  <span className="material-symbols-outlined text-tertiary">{"check_circle"}</span>
                  {" "}
                  <span className="font-body-sm text-body-sm text-on-surface" id="toast-text">{"Cập nhật dữ liệu thành công."}</span>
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
