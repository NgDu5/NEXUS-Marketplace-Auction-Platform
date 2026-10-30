/* GENERATED from designs/stitch/source/acc_007_l_ch_s_i_m_uy_t_n/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 e89bd3a3077d225c */
/* eslint-disable */
export const meta = {"id":"acc_007_l_ch_s_i_m_uy_t_n","label":"Lịch Sử Điểm Uy Tín & Đánh Giá","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-body-md text-on-surface selection:bg-primary-container selection:text-on-primary-container" data-screen="acc_007_l_ch_s_i_m_uy_t_n">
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
            <a aria-current="page" className="flex items-center gap-space-md px-space-md py-space-sm transition-all bg-primary-container text-on-primary-container font-semibold rounded-lg" data-path="lich-su-diem-uy-tin" href="#">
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
              <div className="relative w-full overflow-hidden">
                <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[720px] h-[340px] pointer-events-none opacity-40 blur-3xl bg-gradient-to-b from-secondary/15 via-primary-container/10 to-transparent"></div>
                <div className="flex flex-wrap items-center justify-between gap-space-md mb-space-lg">
                  <nav className="flex items-center gap-space-xs text-on-surface-variant font-label-md text-label-md">
                    <a className="hover:text-primary transition-colors flex items-center gap-1" href="#">
                      <span className="material-symbols-outlined text-[16px]">{"account_circle"}</span>
                      {" "}
                      <span>{"Tài khoản"}</span>
                    </a>
                    {" "}
                    <span className="material-symbols-outlined text-[14px] opacity-40">{"chevron_right"}</span>
                    {" "}
                    <span className="text-primary font-semibold tracking-wide">{"Điểm uy tín"}</span>
                  </nav>
                  <div className="flex items-center gap-space-md">
                    <span className="inline-flex items-center gap-space-xs px-3 py-1 rounded-full bg-surface-container-high text-tertiary font-label-sm text-label-sm uppercase tracking-widest shadow-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span>
                      {" "}
                      <span>{"Hệ thống Tín nhiệm Đồng thuận v2.0"}</span>
                    </span>
                    <div className="hidden sm:flex items-center gap-1.5 text-on-surface-variant font-body-sm text-body-sm">
                      <span className="material-symbols-outlined text-[16px] text-primary">{"security"}</span>
                      {" "}
                      <span>
                        {"Mã tài khoản: "}
                        <span className="text-on-surface font-semibold">{"NX-88219-VN"}</span>
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mb-space-xl flex flex-col md:flex-row md:items-end justify-between gap-space-lg">
                  <div>
                    <p className="font-label-sm text-label-sm uppercase tracking-[0.2em] text-primary mb-space-xs flex items-center gap-space-xs">
                      <span>{"Quy chế Minh bạch"}</span>
                      {" "}
                      <span className="inline-block w-8 h-[1px] bg-primary-container/40"></span>
                      {" "}
                      <span>{"Chế tài Khép kín"}</span>
                    </p>
                    <h1 className="font-headline-xl text-headline-xl text-on-surface tracking-tight">{" Lịch Sử Điểm Uy Tín & Đánh Giá "}</h1>
                    <p className="font-body-lg text-body-lg text-on-surface-variant mt-space-xs max-w-2xl leading-relaxed">{" Cơ chế tín nhiệm minh bạch trên sàn đấu giá NEXUS SRS v2.0. Phân tầng rõ rệt giữa tổng hợp xếp hạng công chúng và nhật ký chế tài bí mật. "}</p>
                  </div>
                  <div className="flex items-center p-1 rounded-xl bg-surface-container-low shadow-sm">
                    <button className="px-space-md py-1.5 rounded-lg bg-surface-container-high text-primary font-label-md text-label-md font-semibold transition-all shadow-sm" id="tab-overview" type="button">{" Tổng quan & Nhật ký "}</button>
                    {" "}
                    <button className="px-space-md py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface font-label-md text-label-md transition-all" id="tab-rules" type="button">{" Khung chế tài SRS "}</button>
                  </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg mb-space-xl">
                  <div className="lg:col-span-7 bg-surface-container rounded-2xl p-space-xl relative overflow-hidden flex flex-col justify-between shadow-xl">
                    <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-primary/5 blur-2xl pointer-events-none"></div>
                    <div>
                      <div className="flex items-center justify-between gap-space-md mb-space-lg">
                        <div className="flex items-center gap-space-sm">
                          <span className="p-2 rounded-lg bg-surface-container-high text-primary flex items-center justify-center">
                            <span className="material-symbols-outlined text-[24px]">{"verified"}</span>
                          </span>
                          <div>
                            <span className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant block">{"Chỉ số Danh dự"}</span>
                            {" "}
                            <span className="font-headline-sm text-headline-sm text-on-surface">{"Tài khoản An"}</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-container/15 text-tertiary font-label-sm text-label-sm font-semibold uppercase tracking-wider">
                            <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                            {" "}
                            <span>{"Đủ điều kiện tham gia"}</span>
                          </span>
                          {" "}
                          <span className="font-body-sm text-body-sm text-on-surface-variant mt-1 text-right">
                            {" Yêu cầu tối thiểu sàn: "}
                            <strong className="text-on-surface">{"≥ 40.00 điểm"}</strong>
                          </span>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-space-lg items-center my-space-md">
                        <div className="md:col-span-5 flex flex-col items-center md:items-start">
                          <div className="flex items-baseline gap-space-xs">
                            <span className="font-display-lg text-display-lg text-primary tracking-tight font-semibold">{"60.00"}</span>
                            {" "}
                            <span className="font-headline-md text-headline-md text-on-surface-variant">{"/ 100"}</span>
                          </div>
                          <p className="font-label-md text-label-md text-on-surface-variant mt-1">{" Điểm khởi tạo chuẩn người mua mới "}</p>
                          <div className="mt-space-md flex items-center gap-space-xs text-tertiary font-label-sm text-label-sm">
                            <span className="material-symbols-outlined text-[18px]">{"trending_flat"}</span>
                            {" "}
                            <span>{"0 vi phạm ghi nhận"}</span>
                          </div>
                        </div>
                        <div className="md:col-span-7 flex flex-col justify-center">
                          <div className="relative w-full max-w-[280px] mx-auto flex items-center justify-center">
                            <svg className="w-full" viewBox="0 0 160 90">
                              <path d="M 15 80 A 65 65 0 0 1 145 80" fill="none" stroke="#292934" strokeLinecap="round" strokeWidth="12"></path>
                              <path className="transition-all duration-1000 ease-out" d="M 15 80 A 65 65 0 0 1 145 80" fill="none" stroke="#d6b477" strokeDasharray="204" strokeDashoffset="81.6" strokeLinecap="round" strokeWidth="12"></path>
                              <line stroke="#ffb4ab" strokeLinecap="round" strokeWidth="2.5" x1="62" x2="65" y1="23" y2="15"></line>
                            </svg>
                            <div className="absolute bottom-1 flex flex-col items-center">
                              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Hạn mức hiện hành"}</span>
                              {" "}
                              <span className="font-body-md text-body-md text-primary font-semibold">{"60.0% Công suất đấu giá"}</span>
                            </div>
                          </div>
                          <div className="flex justify-between items-center text-label-sm font-label-sm text-on-surface-variant px-space-md -mt-1">
                            <span>{"0.00 (Chặn tham gia)"}</span>
                            {" "}
                            <span className="text-error font-semibold">{"40.00 (Ngưỡng kích hoạt)"}</span>
                            {" "}
                            <span>{"100.00 (Tuyệt đối)"}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="pt-space-md mt-space-md bg-surface-container-high/60 -mx-space-xl -mb-space-xl px-space-xl py-space-md flex flex-wrap items-center justify-between gap-space-md">
                      <div className="flex items-center gap-space-md text-on-surface-variant font-body-sm text-body-sm">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px] text-tertiary">{"check_circle"}</span>
                          {" Đấu giá viên hợp lệ "}
                        </span>
                        {" "}
                        <span className="opacity-30">{"•"}</span>
                        {" "}
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px] text-primary">{"gavel"}</span>
                          {" Giới hạn giá đặt: "}
                          <span className="text-on-surface font-semibold">{"150.000.000 ₫"}</span>
                        </span>
                      </div>
                      <a className="font-label-sm text-label-sm uppercase tracking-wider text-primary hover:text-on-primary-fixed-variant transition-colors flex items-center gap-1" href="#">
                        <span>{"Chi tiết quy định"}</span>
                        {" "}
                        <span className="material-symbols-outlined text-[14px]">{"arrow_forward"}</span>
                      </a>
                    </div>
                  </div>
                  <div className="lg:col-span-5 bg-surface-container rounded-2xl p-space-xl flex flex-col justify-between shadow-xl">
                    <div>
                      <div className="flex items-center gap-space-sm mb-space-md">
                        <span className="p-2 rounded-lg bg-surface-container-high text-secondary flex items-center justify-center">
                          <span className="material-symbols-outlined text-[24px]">{"visibility_lock"}</span>
                        </span>
                        <div>
                          <span className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant block">{"Nguyên tắc Bảo mật"}</span>
                          <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Cấu trúc Tín nhiệm SRS v2.0"}</h2>
                        </div>
                      </div>
                      <div className="space-y-space-md">
                        <div className="p-space-md rounded-xl bg-surface-container-low transition-all">
                          <div className="flex items-center justify-between gap-space-xs mb-space-xs">
                            <span className="flex items-center gap-1.5 font-label-md text-label-md text-primary font-semibold">
                              <span className="material-symbols-outlined text-[18px]">{"public"}</span>
                              {" Hiển thị Công khai (Public Aggregate) "}
                            </span>
                            {" "}
                            <span className="px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm uppercase">{"Mọi người"}</span>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                            {" Người khác trong phiên đấu chỉ thấy số điểm quy tròn "}
                            <strong className="text-on-surface font-medium">{"\"60.00 / 100\""}</strong>
                            {" và số giao dịch thực thi thắng cử thành công. Hoàn toàn không bộc lộ danh sách vi phạm, loại chế tài hay ghi chú cá nhân. "}
                          </p>
                        </div>
                        <div className="p-space-md rounded-xl bg-surface-container-low transition-all">
                          <div className="flex items-center justify-between gap-space-xs mb-space-xs">
                            <span className="flex items-center gap-1.5 font-label-md text-label-md text-secondary font-semibold">
                              <span className="material-symbols-outlined text-[18px]">{"admin_panel_settings"}</span>
                              {" Sổ theo dõi Riêng tư (Private Ledger) "}
                            </span>
                            {" "}
                            <span className="px-2 py-0.5 rounded bg-secondary-container/40 text-secondary-fixed font-label-sm text-label-sm uppercase">{"Bảo mật cao"}</span>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{" Chỉ duy nhất chủ tài khoản An và Hội đồng Giám sát Đấu giá (Admin) được quyền truy xuất dòng biến động cộng/trừ chi tiết, bằng chứng thanh toán trễ và cảnh báo chế tài thời gian thực. "}</p>
                        </div>
                      </div>
                    </div>
                    <div className="mt-space-lg pt-space-md flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px] text-tertiary">{"lock"}</span>
                        {" Mã hóa chuỗi xác thực SRS-SHA256 "}
                      </span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-outline">{"v2.0-STABLE"}</span>
                    </div>
                  </div>
                </div>
                <div className="mb-space-xl">
                  <div className="flex items-center justify-between mb-space-md">
                    <div>
                      <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary block">{"Tiêu chuẩn Sàn"}</span>
                      <h2 className="font-headline-md text-headline-md text-on-surface">{"Mẫu Chuẩn So Sánh Tín Nhiệm (Benchmark)"}</h2>
                    </div>
                    <span className="font-body-sm text-body-sm text-on-surface-variant hidden md:block">{" Dữ liệu đối sánh từ hệ sinh thái phòng đấu giá thực "}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
                    <div className="p-space-lg rounded-2xl bg-surface-container-high transition-transform duration-200 shadow-md">
                      <div className="flex items-center justify-between mb-space-md">
                        <div className="flex items-center gap-space-sm">
                          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center font-headline-sm text-headline-sm text-on-primary font-bold">{" A "}</div>
                          <div>
                            <h3 className="font-headline-sm text-headline-sm text-on-surface">{"An"}</h3>
                            <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary">{"Tài khoản hiện tại"}</span>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-surface-container text-on-surface font-label-md text-label-md font-bold">{" 60.00 "}</span>
                      </div>
                      <div className="space-y-space-xs font-body-sm text-body-sm text-on-surface-variant">
                        <div className="flex justify-between py-1 bg-surface-container-low/50 px-2 rounded">
                          <span>{"Phân loại chủ thể:"}</span>
                          {" "}
                          <span className="text-on-surface font-medium">{"Người mua khởi tạo"}</span>
                        </div>
                        <div className="flex justify-between py-1 bg-surface-container-low/50 px-2 rounded">
                          <span>{"Lịch sử vi phạm:"}</span>
                          {" "}
                          <span className="text-tertiary font-medium">{"0 vi phạm"}</span>
                        </div>
                        <div className="flex justify-between py-1 bg-surface-container-low/50 px-2 rounded">
                          <span>{"Tỷ lệ hoàn thành lệnh:"}</span>
                          {" "}
                          <span className="text-on-surface font-medium">{"100% (Phiên đầu)"}</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-space-lg rounded-2xl bg-surface-container transition-transform duration-200 shadow-md">
                      <div className="flex items-center justify-between mb-space-md">
                        <div className="flex items-center gap-space-sm">
                          <div className="w-10 h-10 rounded-full bg-surface-variant flex items-center justify-center font-headline-sm text-headline-sm text-tertiary font-bold">{" M "}</div>
                          <div>
                            <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Atelier Mộc"}</h3>
                            <span className="font-label-sm text-label-sm uppercase tracking-wider text-tertiary">{"Nhà thẩm định & Bán"}</span>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-tertiary-container/20 text-tertiary font-label-md text-label-md font-bold">{" 82.00 "}</span>
                      </div>
                      <div className="space-y-space-xs font-body-sm text-body-sm text-on-surface-variant">
                        <div className="flex justify-between py-1 bg-surface-container-low/50 px-2 rounded">
                          <span>{"Tình trạng phê duyệt:"}</span>
                          {" "}
                          <span className="text-tertiary font-medium">{"Đã duyệt kiểm toán"}</span>
                        </div>
                        <div className="flex justify-between py-1 bg-surface-container-low/50 px-2 rounded">
                          <span>{"Khối lượng giao dịch:"}</span>
                          {" "}
                          <span className="text-on-surface font-medium">{"24 đơn thành công"}</span>
                        </div>
                        <div className="flex justify-between py-1 bg-surface-container-low/50 px-2 rounded">
                          <span>{"Chỉ số giao đúng hẹn:"}</span>
                          {" "}
                          <span className="text-on-surface font-medium">{"99.0% bàn giao"}</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-space-lg rounded-2xl bg-surface-container transition-transform duration-200 shadow-md">
                      <div className="flex items-center justify-between mb-space-md">
                        <div className="flex items-center gap-space-sm">
                          <div className="w-10 h-10 rounded-full bg-surface-variant flex items-center justify-center font-headline-sm text-headline-sm text-secondary font-bold">{" H "}</div>
                          <div>
                            <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Analog House"}</h3>
                            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">{"Nhà sưu tập ủy thác"}</span>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-secondary-container/20 text-secondary font-label-md text-label-md font-bold">{" 76.00 "}</span>
                      </div>
                      <div className="space-y-space-xs font-body-sm text-body-sm text-on-surface-variant">
                        <div className="flex justify-between py-1 bg-surface-container-low/50 px-2 rounded">
                          <span>{"Tình trạng phê duyệt:"}</span>
                          {" "}
                          <span className="text-tertiary font-medium">{"Đã duyệt thực địa"}</span>
                        </div>
                        <div className="flex justify-between py-1 bg-surface-container-low/50 px-2 rounded">
                          <span>{"Khối lượng giao dịch:"}</span>
                          {" "}
                          <span className="text-on-surface font-medium">{"19 đơn thành công"}</span>
                        </div>
                        <div className="flex justify-between py-1 bg-surface-container-low/50 px-2 rounded">
                          <span>{"Đánh giá tín nhiệm:"}</span>
                          {" "}
                          <span className="text-on-surface font-medium">{"Uy tín cấp Salon"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mb-space-xl bg-surface-container rounded-2xl p-space-xl shadow-xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md mb-space-lg">
                    <div>
                      <div className="flex items-center gap-space-xs mb-1">
                        <span className="material-symbols-outlined text-primary text-[20px]">{"menu_book"}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary">{"Sổ Nhật Ký Riêng Tư"}</span>
                      </div>
                      <h2 className="font-headline-md text-headline-md text-on-surface">{" Nhật Ký Biến Động & Mô Phỏng Chế Tài Điểm "}</h2>
                    </div>
                    <div className="flex items-center gap-space-sm">
                      <span className="px-3 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">{" Hiển thị 3 bản ghi chuẩn mẫu "}</span>
                      {" "}
                      <button className="px-3 py-1 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface font-label-sm text-label-sm transition-colors flex items-center gap-1" type="button">
                        <span className="material-symbols-outlined text-[14px]">{"file_download"}</span>
                        {" Trích xuất sổ "}
                      </button>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                          <th className="py-space-md px-space-lg rounded-l-lg">{"Thời Gian"}</th>
                          <th className="py-space-md px-space-lg">{"Loại Sự Kiện"}</th>
                          <th className="py-space-md px-space-lg text-right">{"Biến Động"}</th>
                          <th className="py-space-md px-space-lg text-right">{"Điểm Sau Sự Kiện"}</th>
                          <th className="py-space-md px-space-lg rounded-r-lg">{"Ghi Chú Nghiệp Vụ SRS"}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-surface-container-high font-body-sm text-body-sm">
                        <tr className="hover:bg-surface-container-high/40 transition-colors">
                          <td className="py-space-lg px-space-lg text-on-surface font-medium whitespace-nowrap">
                            <div className="flex flex-col">
                              <span>{"24/10/2024"}</span>
                              {" "}
                              <span className="text-on-surface-variant font-label-sm text-label-sm">{"14:32:08 GMT+7"}</span>
                            </div>
                          </td>
                          <td className="py-space-lg px-space-lg">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-container-high text-primary font-label-sm text-label-sm font-semibold">
                              <span className="material-symbols-outlined text-[14px]">{"how_to_reg"}</span>
                              {" Khởi tạo tài khoản "}
                            </span>
                          </td>
                          <td className="py-space-lg px-space-lg text-right font-headline-sm text-headline-sm text-tertiary whitespace-nowrap">{" +60.00 "}</td>
                          <td className="py-space-lg px-space-lg text-right font-headline-sm text-headline-sm text-primary font-bold whitespace-nowrap">{" 60.00 "}</td>
                          <td className="py-space-lg px-space-lg text-on-surface-variant">
                            <p className="max-w-md">{"Thiết lập điểm tín nhiệm mặc định người mua mới theo tiêu chuẩn đặc tả SRS v2.0."}</p>
                          </td>
                        </tr>
                        <tr className="bg-surface-container-lowest/40 hover:bg-surface-container-high/40 transition-colors">
                          <td className="py-space-lg px-space-lg text-on-surface-variant whitespace-nowrap">
                            <div className="flex flex-col">
                              <span className="italic text-on-surface-variant">{"Mô phỏng quy chế"}</span>
                              {" "}
                              <span className="text-label-sm font-label-sm text-outline">{"Quy tắc tự động"}</span>
                            </div>
                          </td>
                          <td className="py-space-lg px-space-lg">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-error-container/20 text-error font-label-sm text-label-sm font-semibold">
                              <span className="material-symbols-outlined text-[14px]">{"warning"}</span>
                              {" Cảnh báo vi phạm hợp đồng "}
                            </span>
                          </td>
                          <td className="py-space-lg px-space-lg text-right font-headline-sm text-headline-sm text-error whitespace-nowrap">{" -10.00 "}</td>
                          <td className="py-space-lg px-space-lg text-right font-headline-sm text-headline-sm text-on-surface-variant whitespace-nowrap">
                            {" 50.00 "}
                            <span className="text-label-sm font-label-sm opacity-60">{"(Dự phóng)"}</span>
                          </td>
                          <td className="py-space-lg px-space-lg text-error">
                            <p className="max-w-md leading-relaxed">{" Không thanh toán đơn thắng phiên đấu giá trong 24 giờ sau khi đối soát giao dịch xác minh sẽ bị trừ -10.00 điểm duy nhất 1 lần. "}</p>
                          </td>
                        </tr>
                        <tr className="hover:bg-surface-container-high/40 transition-colors">
                          <td className="py-space-lg px-space-lg text-on-surface-variant whitespace-nowrap">
                            <div className="flex flex-col">
                              <span className="italic text-on-surface-variant">{"Mô phỏng hoàn tất"}</span>
                              {" "}
                              <span className="text-label-sm font-label-sm text-outline">{"Cơ chế tưởng thưởng"}</span>
                            </div>
                          </td>
                          <td className="py-space-lg px-space-lg">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-tertiary-container/15 text-tertiary font-label-sm text-label-sm font-semibold">
                              <span className="material-symbols-outlined text-[14px]">{"thumb_up"}</span>
                              {" Đánh giá đơn tích cực "}
                            </span>
                          </td>
                          <td className="py-space-lg px-space-lg text-right font-headline-sm text-headline-sm text-tertiary whitespace-nowrap">{" +0.50 ~ +1.00 "}</td>
                          <td className="py-space-lg px-space-lg text-right font-headline-sm text-headline-sm text-on-surface-variant whitespace-nowrap">
                            {" 61.00 "}
                            <span className="text-label-sm font-label-sm opacity-60">{"(Dự phóng)"}</span>
                          </td>
                          <td className="py-space-lg px-space-lg text-on-surface-variant">
                            <p className="max-w-md leading-relaxed">{" Hoàn thành đơn hàng có đối soát chữ ký điện tử nhận hiện vật và nhận phản hồi 5 sao từ người chuyển nhượng ủy thác. "}</p>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
                <div className="mb-space-xl relative overflow-hidden rounded-2xl bg-surface-container-high p-space-xl">
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary"></div>
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-space-lg">
                    <div className="flex items-start gap-space-md">
                      <div className="p-3 rounded-xl bg-surface-container-lowest text-primary mt-1 md:mt-0 flex-shrink-0">
                        <span className="material-symbols-outlined text-[28px]">{"balance"}</span>
                      </div>
                      <div>
                        <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary block mb-1">{" Tuyên Ngôn Đẳng Lập • SRS v2.0 "}</span>
                        <p className="font-headline-sm text-headline-sm text-on-surface font-medium leading-relaxed max-w-3xl">{" “NEXUS không áp dụng phân hạng thành viên VIP hay phân cấp đặc quyền ưu đãi; mọi nhà sưu tập được đối xử công bằng dựa trên điểm uy tín thực tế.” "}</p>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-xs">{" Mỗi bước giá, quyền ưu tiên xem cổ vật và tư cách bảo lãnh tài chính đều được giải mã trực tiếp từ cơ sở dữ liệu tín nhiệm bất khả biến. "}</p>
                      </div>
                    </div>
                    <div className="flex-shrink-0 self-end md:self-center">
                      <button className="px-space-lg py-space-sm rounded-lg bg-surface-container-low hover:bg-surface text-primary font-label-md text-label-md transition-all flex items-center gap-space-xs" type="button">
                        <span className="material-symbols-outlined text-[18px]">{"verified_user"}</span>
                        {" "}
                        <span>{"Đọc Hiến Chương Đấu Giá"}</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="pt-space-md pb-space-lg flex flex-col md:flex-row items-center justify-between gap-space-md text-on-surface-variant font-label-sm text-label-sm opacity-80">
                  <div className="flex items-center gap-space-xs text-center md:text-left">
                    <span className="material-symbols-outlined text-[16px]">{"info"}</span>
                    {" "}
                    <span>{"Mọi thao tác khấu trừ điểm tín nhiệm đều được ký số mã hóa và lưu trữ tại Khối đối soát độc lập NEXUS Ledger."}</span>
                  </div>
                  <div className="flex items-center gap-space-md tracking-wider">
                    <span>{"ISO/IEC 27001 AUDITED"}</span>
                    {" "}
                    <span>{"•"}</span>
                    {" "}
                    <span>{"SMART AUCTION SYSTEM"}</span>
                  </div>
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
