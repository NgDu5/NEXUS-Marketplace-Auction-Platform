/* GENERATED from designs/stitch/source/acc_002_s_a_ch_nh_n_h_ng/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 e2b8065fe5c54fb4 */
/* eslint-disable */
export const meta = {"id":"acc_002_s_a_ch_nh_n_h_ng","label":"Sổ Địa Chỉ Nhận Hàng","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-body-md text-on-surface selection:bg-primary-container selection:text-on-primary-container" data-screen="acc_002_s_a_ch_nh_n_h_ng">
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
            <a aria-current="page" className="flex items-center gap-space-md px-space-md py-space-sm transition-all bg-primary-container text-on-primary-container font-semibold rounded-lg" data-path="so-dia-chi-nhan-hang" href="#">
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
              <div className="relative w-full">
                <div className="absolute -top-12 left-1/3 w-96 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-lg mb-space-xl">
                  <div className="flex flex-col gap-space-xs">
                    <div className="flex items-center gap-space-xs font-label-md text-label-md text-on-surface-variant">
                      <span>{"Tài khoản"}</span>
                      {" "}
                      <span className="material-symbols-outlined text-[14px]">{"chevron_right"}</span>
                      {" "}
                      <span className="text-primary">{"Sổ địa chỉ nhận hàng"}</span>
                    </div>
                    <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight mt-1">{"Sổ Địa Chỉ Nhận Hàng"}</h1>
                    <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">{" Địa chỉ hợp lệ tại Việt Nam phục vụ giao nhận mô phỏng (GHN / GHTK Simulator) theo chuẩn định danh SRS v2.0. "}</p>
                  </div>
                  <button className="inline-flex items-center justify-center gap-space-sm px-space-xl py-3 rounded-lg bg-primary-container text-on-primary-container font-label-lg text-label-lg uppercase tracking-wider shadow-md hover:bg-primary transition-all" id="btnOpenModal" type="button">
                    <span className="material-symbols-outlined text-[20px]">{"add_location_alt"}</span>
                    {" "}
                    <span>{"+ Thêm địa chỉ mới"}</span>
                  </button>
                </div>
                <div className="bg-surface-container-low rounded-xl p-space-lg mb-space-xl flex items-start gap-space-md shadow-sm">
                  <div className="w-8 h-8 rounded bg-surface-container flex items-center justify-center shrink-0 mt-0.5">
                    <span className="material-symbols-outlined text-primary text-[20px]">{"policy"}</span>
                  </div>
                  <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm">
                    <div>
                      <span className="font-label-md text-label-md text-primary uppercase tracking-wider block mb-0.5">{"Ràng buộc bảo chứng SRS v2.0"}</span>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">{" Địa chỉ nhận hàng cần được xác minh trước khi tham gia đặt giá tại các phiên đấu giá trực tiếp. Địa chỉ đang khóa trong phiên đấu thầu không thể xóa cho đến khi hoàn tất thanh toán & giải phóng lưu ký. "}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 text-tertiary font-label-md text-label-md">
                      <span className="w-2 h-2 rounded-full bg-tertiary"></span>
                      {" "}
                      <span>{"Tự động đồng bộ vệ tinh"}</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl">
                  <div className="lg:col-span-8 flex flex-col gap-space-xl">
                    <article className="bg-surface-container rounded-xl p-space-xl shadow-md relative overflow-hidden flex flex-col justify-between group">
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-tertiary via-primary to-transparent opacity-80"></div>
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-space-sm mb-space-md">
                          <div className="flex flex-wrap items-center gap-space-xs">
                            <span className="px-2.5 py-1 rounded bg-tertiary/15 text-tertiary font-label-sm text-label-sm tracking-wider uppercase flex items-center gap-1">
                              <span className="material-symbols-outlined text-[14px]">{"check_circle"}</span>
                              {" Mặc định "}
                            </span>
                            {" "}
                            <span className="px-2.5 py-1 rounded bg-primary/15 text-primary font-label-sm text-label-sm tracking-wider uppercase flex items-center gap-1">
                              <span className="material-symbols-outlined text-[14px]">{"lock"}</span>
                              {" Đã khóa cho đấu giá "}
                            </span>
                            {" "}
                            <span className="font-label-sm text-label-sm text-on-surface-variant/80 ml-1">{"LÔ KÝ HIỆU #ADDR-01-HCM"}</span>
                          </div>
                          <div className="flex items-center gap-1 text-on-surface-variant font-body-sm text-body-sm">
                            <span className="material-symbols-outlined text-[16px] text-tertiary">{"verified"}</span>
                            {" "}
                            <span>{"Xác thực cấp 2"}</span>
                          </div>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-baseline gap-space-sm sm:gap-space-lg mb-space-sm">
                          <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Nguyễn Hoàng An"}</h2>
                          <span className="font-label-lg text-label-lg text-secondary tracking-wide flex items-center gap-1">
                            <span className="material-symbols-outlined text-[16px]">{"phone_iphone"}</span>
                            {" (+84) 0908 123 456 "}
                          </span>
                        </div>
                        <p className="font-body-lg text-body-lg text-on-surface-variant mb-space-lg">{" Căn hộ 12B, Tháp Diamond, Số 34 Lê Duẩn, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh "}</p>
                        <div className="bg-surface-container-low rounded-lg p-space-md mb-space-lg">
                          <div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider mb-space-xs">
                            <span className="flex items-center gap-1.5 text-on-surface">
                              <span className="material-symbols-outlined text-primary text-[16px]">{"local_shipping"}</span>
                              {" Vận chuyển tương thích (GHN / GHTK Simulator) "}
                            </span>
                            {" "}
                            <span className="text-tertiary">{"Đã lập bản đồ tuyến"}</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm pt-space-xs text-body-sm">
                            <div className="flex flex-col">
                              <span className="text-on-surface-variant text-[11px]">{"Khu vực dịch vụ:"}</span>
                              {" "}
                              <span className="font-label-md text-label-md text-on-surface">{"Trung tâm TP.HCM (Nội thành)"}</span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-on-surface-variant text-[11px]">{"Cước mô phỏng:"}</span>
                              {" "}
                              <span className="font-label-md text-label-md text-primary">{"45.000 ₫ – 50.000 ₫"}</span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-on-surface-variant text-[11px]">{"Chính sách trợ giá:"}</span>
                              {" "}
                              <span className="font-label-md text-label-md text-tertiary">{"Trợ giá salon -30.000 ₫"}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="pt-space-md mt-space-xs flex flex-col sm:flex-row sm:items-center justify-between gap-space-md bg-surface-container-low/50 -mx-space-xl -mb-space-xl px-space-xl py-space-md">
                        <div className="flex items-center gap-space-xs text-on-surface-variant font-body-sm text-body-sm">
                          <span className="material-symbols-outlined text-[16px] text-error">{"info"}</span>
                          {" "}
                          <span className="italic text-[13px]">
                            {"Địa chỉ đang được liên kết với phiên đấu giá "}
                            <strong>{"AUC-001"}</strong>
                            {" và đơn hàng "}
                            <strong>{"ORD-003"}</strong>
                          </span>
                        </div>
                        <div className="flex items-center gap-space-md shrink-0">
                          <button className="px-space-lg py-2 rounded-lg bg-surface-container-high hover:bg-surface-variant text-on-surface font-label-md text-label-md transition-all flex items-center gap-1.5" type="button">
                            <span className="material-symbols-outlined text-[16px]">{"edit"}</span>
                            {" "}
                            <span>{"Chỉnh sửa"}</span>
                          </button>
                          {" "}
                          <button className="px-space-lg py-2 rounded-lg bg-surface-container-lowest text-on-surface-variant/40 font-label-md text-label-md cursor-not-allowed flex items-center gap-1.5 opacity-60" disabled title="Địa chỉ đang khóa cho đấu giá" type="button">
                            <span className="material-symbols-outlined text-[16px]">{"lock_clock"}</span>
                            {" "}
                            <span>{"Xóa (Đã khóa)"}</span>
                          </button>
                        </div>
                      </div>
                    </article>
                    <article className="bg-surface-container rounded-xl p-space-xl shadow-md relative overflow-hidden flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-space-sm mb-space-md">
                          <div className="flex items-center gap-space-xs">
                            <span className="px-2.5 py-1 rounded bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm tracking-wider uppercase">{" Văn phòng phụ "}</span>
                            {" "}
                            <span className="font-label-sm text-label-sm text-on-surface-variant/80 ml-1">{"LÔ KÝ HIỆU #ADDR-02-HN"}</span>
                          </div>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">{"Khả dụng chuyển hướng"}</span>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-baseline gap-space-sm sm:gap-space-lg mb-space-sm">
                          <div className="flex items-center gap-2">
                            <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Hoàng An"}</h2>
                            <span className="px-2 py-0.5 rounded bg-secondary-container text-on-secondary-container font-label-sm text-label-sm uppercase">{"Văn phòng"}</span>
                          </div>
                          <span className="font-label-lg text-label-lg text-secondary tracking-wide flex items-center gap-1">
                            <span className="material-symbols-outlined text-[16px]">{"phone_iphone"}</span>
                            {" (+84) 0908 123 456 "}
                          </span>
                        </div>
                        <p className="font-body-lg text-body-lg text-on-surface-variant mb-space-lg">{" Tầng 8, Tòa nhà Nexus Tower, 18 Hai Bà Trưng, Phường Tràng Tiền, Quận Hoàn Kiếm, Hà Nội "}</p>
                        <div className="bg-surface-container-low rounded-lg p-space-md mb-space-lg">
                          <div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider mb-space-xs">
                            <span className="flex items-center gap-1.5 text-on-surface">
                              <span className="material-symbols-outlined text-secondary text-[16px]">{"local_shipping"}</span>
                              {" Vận chuyển liên tỉnh (GHN / GHTK Simulator) "}
                            </span>
                            {" "}
                            <span className="text-secondary">{"Chuyến bay đêm tiêu chuẩn"}</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm pt-space-xs text-body-sm">
                            <div className="flex flex-col">
                              <span className="text-on-surface-variant text-[11px]">{"Khu vực dịch vụ:"}</span>
                              {" "}
                              <span className="font-label-md text-label-md text-on-surface">{"Hoàn Kiếm, Thủ đô Hà Nội"}</span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-on-surface-variant text-[11px]">{"Cước mô phỏng:"}</span>
                              {" "}
                              <span className="font-label-md text-label-md text-primary">{"68.000 ₫ – 75.000 ₫"}</span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-on-surface-variant text-[11px]">{"Thời gian ước tính:"}</span>
                              {" "}
                              <span className="font-label-md text-label-md text-on-surface">{"24h – 36h bàn giao"}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="pt-space-md mt-space-xs flex flex-col sm:flex-row sm:items-center justify-between gap-space-md bg-surface-container-low/50 -mx-space-xl -mb-space-xl px-space-xl py-space-md">
                        <button className="px-space-md py-2 rounded-lg bg-surface-container-high hover:bg-primary-container hover:text-on-primary-container text-on-surface font-label-md text-label-md transition-all flex items-center gap-1.5" type="button">
                          <span className="material-symbols-outlined text-[16px]">{"star"}</span>
                          {" "}
                          <span>{"Đặt làm mặc định"}</span>
                        </button>
                        <div className="flex items-center gap-space-md">
                          <button className="px-space-lg py-2 rounded-lg bg-surface-container-high hover:bg-surface-variant text-on-surface font-label-md text-label-md transition-all flex items-center gap-1.5" type="button">
                            <span className="material-symbols-outlined text-[16px]">{"edit"}</span>
                            {" "}
                            <span>{"Chỉnh sửa"}</span>
                          </button>
                          {" "}
                          <button className="px-space-lg py-2 rounded-lg bg-error-container/40 hover:bg-error-container text-error hover:text-on-error font-label-md text-label-md transition-all flex items-center gap-1.5" type="button">
                            <span className="material-symbols-outlined text-[16px]">{"delete"}</span>
                            {" "}
                            <span>{"Xóa"}</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  </div>
                  <div className="lg:col-span-4 flex flex-col gap-space-xl">
                    <div className="bg-surface-container rounded-xl p-space-lg shadow-md flex flex-col gap-space-md">
                      <div className="flex items-center justify-between">
                        <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary">{"Tọa độ tiếp nhận mặc định"}</span>
                        {" "}
                        <span className="px-2 py-0.5 rounded-full bg-tertiary/15 text-tertiary font-label-sm text-label-sm">{"Đang kích hoạt"}</span>
                      </div>
                      <div className="w-full h-48 bg-cover bg-center rounded-lg relative overflow-hidden shadow-inner flex items-end p-space-md" data-location="34 Le Duan, Ben Nghe, District 1, Ho Chi Minh City, Vietnam" style={{"backgroundImage":"url('/assets/stitch/remote/e3c1c35c095e4c9a.webp')"}}>
                        <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/30 to-transparent"></div>
                        <div className="relative z-10 flex items-center gap-space-xs text-on-surface">
                          <span className="material-symbols-outlined text-primary text-[20px]">{"pin_drop"}</span>
                          {" "}
                          <span className="font-label-md text-label-md">{"Q1, TP. Hồ Chí Minh • 10.7818° N, 106.6997° E"}</span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-space-xs font-body-sm text-body-sm text-on-surface-variant">
                        <div className="flex justify-between py-1">
                          <span>{"Đơn vị bàn giao:"}</span>
                          {" "}
                          <span className="text-on-surface font-label-md text-label-md">{"Nexus White-Glove Courier"}</span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span>{"Thời gian tiếp quản:"}</span>
                          {" "}
                          <span className="text-on-surface font-label-md text-label-md">{"24/7 Bảo mật cao cấp"}</span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span>{"Bảo hiểm bảo chứng:"}</span>
                          {" "}
                          <span className="text-tertiary font-label-md text-label-md">{"100% Giá trị gõ búa"}</span>
                        </div>
                      </div>
                    </div>
                    <div className="bg-surface-container-low rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
                      <div className="flex items-center gap-space-sm text-on-surface">
                        <span className="material-symbols-outlined text-primary text-[22px]">{"alt_route"}</span>
                        <h3 className="font-headline-sm text-headline-sm">{"Cơ chế Simulator GHN / GHTK"}</h3>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{" Hệ thống tự động tính toán phí vận chuyển dựa trên địa chỉ được kích hoạt trong sổ địa chỉ. Các kiện hàng đấu giá giá trị cao được đóng gói niêm phong sáp và mã hóa vận đơn trước khi bàn giao nhà vận chuyển. "}</p>
                      <div className="bg-surface-container rounded-lg p-space-md mt-1">
                        <div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm uppercase">
                          <span>{"Thẩm định"}</span>
                          {" "}
                          <span className="material-symbols-outlined text-[14px]">{"arrow_forward"}</span>
                          {" "}
                          <span>{"Niêm phong"}</span>
                          {" "}
                          <span className="material-symbols-outlined text-[14px]">{"arrow_forward"}</span>
                          {" "}
                          <span className="text-tertiary">{"Bàn giao"}</span>
                        </div>
                        <div className="w-full bg-surface-container-high h-1.5 rounded-full mt-2.5 overflow-hidden">
                          <div className="bg-primary h-full w-4/5 rounded-full"></div>
                        </div>
                        <span className="block text-[11px] text-on-surface-variant mt-2 text-right">{"Đồng bộ tự động 100% dữ liệu API"}</span>
                      </div>
                      <div className="pt-space-xs">
                        <a className="text-primary hover:text-primary-fixed font-label-md text-label-md flex items-center gap-1 transition-colors" href="#">
                          <span>{"Xem hướng dẫn tiêu chuẩn đóng gói cổ vật"}</span>
                          {" "}
                          <span className="material-symbols-outlined text-[16px]">{"north_east"}</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="fixed inset-0 z-50 bg-surface-container-lowest/80 backdrop-blur-md hidden items-center justify-center p-4" id="addressModal">
                <div className="relative w-full max-w-2xl bg-surface-container-high rounded-xl p-space-xl shadow-2xl flex flex-col max-h-[921px] overflow-y-auto">
                  <div className="flex items-center justify-between pb-space-md mb-space-lg">
                    <div className="flex items-center gap-space-sm">
                      <div className="w-8 h-8 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
                        <span className="material-symbols-outlined text-[20px]">{"add_location"}</span>
                      </div>
                      <div className="flex flex-col">
                        <h3 className="font-headline-sm text-headline-sm text-on-surface" id="modalTitle">{"Thêm Địa Chỉ Nhận Hàng Mới"}</h3>
                        <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Chuẩn vận đơn GHN / GHTK Simulator"}</span>
                      </div>
                    </div>
                    <button className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors" id="btnCloseModal" type="button">
                      <span className="material-symbols-outlined text-[20px]">{"close"}</span>
                    </button>
                  </div>
                  <form className="flex flex-col gap-space-lg" id="addressForm">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-lg">
                      <div className="flex flex-col gap-space-xs">
                        <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="recipientName">
                          {"Họ tên người nhận "}
                          <span className="text-error">{"*"}</span>
                        </label>
                        {" "}
                        <input className="w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/50 font-body-md text-body-md px-4 py-3 rounded-lg outline-none focus:bg-surface-container transition-all" id="recipientName" placeholder="Ví dụ: Nguyễn Hoàng An" required type="text"/>
                      </div>
                      <div className="flex flex-col gap-space-xs">
                        <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="recipientPhone">
                          {"Số điện thoại Việt Nam "}
                          <span className="text-error">{"*"}</span>
                        </label>
                        <div className="relative flex items-center">
                          <span className="absolute left-3.5 text-on-surface-variant font-label-md text-label-md pointer-events-none">{"+84"}</span>
                          {" "}
                          <input className="w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/50 font-body-md text-body-md pl-12 pr-4 py-3 rounded-lg outline-none focus:bg-surface-container transition-all" id="recipientPhone" pattern={"[0-9\\s]{9,12}"} placeholder="0908 123 456" required type="tel"/>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md">
                      <div className="flex flex-col gap-space-xs">
                        <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="selectProvince">
                          {"Tỉnh / Thành phố "}
                          <span className="text-error">{"*"}</span>
                        </label>
                        <select className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md px-3 py-3 rounded-lg outline-none focus:bg-surface-container transition-all appearance-none cursor-pointer" id="selectProvince" required>
                          <option value="TP. Hồ Chí Minh">{"TP. Hồ Chí Minh"}</option>
                          <option value="Hà Nội">{"Hà Nội"}</option>
                          <option value="Đà Nẵng">{"Đà Nẵng"}</option>
                          <option value="Hải Phòng">{"Hải Phòng"}</option>
                          <option value="Cần Thơ">{"Cần Thơ"}</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-space-xs">
                        <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="selectDistrict">
                          {"Quận / Huyện "}
                          <span className="text-error">{"*"}</span>
                        </label>
                        <select className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md px-3 py-3 rounded-lg outline-none focus:bg-surface-container transition-all appearance-none cursor-pointer" id="selectDistrict" required>
                          <option value="Quận 1">{"Quận 1"}</option>
                          <option value="Quận 3">{"Quận 3"}</option>
                          <option value="Quận Hoàn Kiếm">{"Quận Hoàn Kiếm"}</option>
                          <option value="Quận Ba Đình">{"Quận Ba Đình"}</option>
                          <option value="Quận Hải Châu">{"Quận Hải Châu"}</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-space-xs">
                        <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="selectWard">
                          {"Phường / Xã "}
                          <span className="text-error">{"*"}</span>
                        </label>
                        <select className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md px-3 py-3 rounded-lg outline-none focus:bg-surface-container transition-all appearance-none cursor-pointer" id="selectWard" required>
                          <option value="Phường Bến Nghé">{"Phường Bến Nghé"}</option>
                          <option value="Phường Bến Thành">{"Phường Bến Thành"}</option>
                          <option value="Phường Tràng Tiền">{"Phường Tràng Tiền"}</option>
                          <option value="Phường Hàng Bạc">{"Phường Hàng Bạc"}</option>
                          <option value="Phường Thạch Thang">{"Phường Thạch Thang"}</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex flex-col gap-space-xs">
                      <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="streetAddress">
                        {"Địa chỉ chi tiết (Số nhà, tòa nhà, ngõ/ngách) "}
                        <span className="text-error">{"*"}</span>
                      </label>
                      {" "}
                      <input className="w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/50 font-body-md text-body-md px-4 py-3 rounded-lg outline-none focus:bg-surface-container transition-all" id="streetAddress" placeholder="Ví dụ: Căn hộ 12B, Tháp Diamond, Số 34 Lê Duẩn" required type="text"/>
                    </div>
                    <div className="flex flex-col gap-space-xs">
                      <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="shippingNotes">{"Ghi chú giao hàng (Mô phỏng bàn giao)"}</label>
                      {" "}
                      <input className="w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/50 font-body-md text-body-md px-4 py-3 rounded-lg outline-none focus:bg-surface-container transition-all" id="shippingNotes" placeholder="Ví dụ: Gọi trước 30 phút, bàn giao sảnh lễ tân tầng 1" type="text"/>
                    </div>
                    <label className="flex items-center gap-space-md cursor-pointer select-none py-1">
                      <input className="w-5 h-5 rounded bg-surface-container-low text-primary focus:ring-0 cursor-pointer accent-primary-container" id="checkDefault" type="checkbox"/>
                      <div className="flex flex-col">
                        <span className="font-label-md text-label-md text-on-surface">{"Đặt làm địa chỉ nhận hàng mặc định"}</span>
                        {" "}
                        <span className="font-body-sm text-body-sm text-on-surface-variant">{"Tự động điền cho các phiên đấu giá trực tiếp sắp tới"}</span>
                      </div>
                    </label>
                    <div className="flex items-center justify-end gap-space-md pt-space-lg">
                      <button className="px-space-xl py-3 rounded-lg bg-surface-container hover:bg-surface-container-highest text-on-surface font-label-lg text-label-lg transition-all" id="btnCancelModal" type="button">{" Hủy bỏ "}</button>
                      {" "}
                      <button className="px-space-xl py-3 rounded-lg bg-primary-container hover:bg-primary text-on-primary-container font-label-lg text-label-lg uppercase tracking-wider transition-all shadow-md" type="submit">{" Lưu địa chỉ "}</button>
                    </div>
                  </form>
                </div>
              </div>
              <div className="fixed bottom-6 right-6 z-50 transform translate-y-24 opacity-0 transition-all duration-300 pointer-events-none" id="toastNotification">
                <div className="bg-surface-container-high text-on-surface px-space-lg py-space-md rounded-xl shadow-2xl flex items-center gap-space-md">
                  <span className="material-symbols-outlined text-tertiary" id="toastIcon">{"check_circle"}</span>
                  {" "}
                  <span className="font-body-md text-body-md" id="toastMessage">{"Thao tác thành công."}</span>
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
