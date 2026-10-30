/* GENERATED from designs/stitch/source/acc_004_n_ng_k_ng_i_b_n/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 75abbca0d3e71401 */
/* eslint-disable */
export const meta = {"id":"acc_004_n_ng_k_ng_i_b_n","label":"Đơn Đăng Ký Đối Tác Người Bán","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-body-md text-on-surface selection:bg-primary-container selection:text-on-primary-container" data-screen="acc_004_n_ng_k_ng_i_b_n">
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
            <a aria-current="page" className="flex items-center gap-space-md px-space-md py-space-sm transition-all bg-primary-container text-on-primary-container font-semibold rounded-lg" data-path="don-dang-ky-nguoi-ban" href="#">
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
              <div className="flex items-center gap-space-sm mb-space-md text-on-surface-variant font-label-md">
                <span className="hover:text-primary transition-colors cursor-pointer">{"Tài khoản"}</span>
                {" "}
                <span className="material-symbols-outlined text-[14px]">{"chevron_right"}</span>
                {" "}
                <span className="text-on-surface font-semibold">{"Đăng ký trở thành Người bán"}</span>
              </div>
              <div className="relative overflow-hidden rounded-xl bg-surface-container-low p-space-xl mb-space-xl">
                <div className="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-primary/5 blur-3xl pointer-events-none"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-space-lg">
                  <div className="max-w-2xl">
                    <div className="inline-flex items-center gap-space-xs px-2.5 py-1 rounded bg-surface-container-high text-primary font-label-sm uppercase tracking-wider mb-space-sm">
                      <span className="material-symbols-outlined text-[14px]">{"verified"}</span>
                      {" "}
                      <span>{"Thẩm định Giám tuyển Độc lập"}</span>
                    </div>
                    <h1 className="font-headline-xl text-headline-xl text-on-surface mb-space-xs tracking-tight">{" Đơn Đăng Ký Đối Tác Người Bán "}</h1>
                    <p className="font-body-md text-body-md text-on-surface-variant">{" Trở thành người bán được kiểm duyệt trên sàn đấu giá & giám tuyển NEXUS. Đưa tác phẩm, di sản và hiện vật sưu tầm tới cộng đồng tinh hoa. "}</p>
                  </div>
                  <div className="flex flex-col gap-space-xs p-space-md rounded-lg bg-surface-container-high md:min-w-[240px]">
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Hồ sơ ứng viên"}</span>
                      {" "}
                      <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
                    </div>
                    <span className="font-headline-sm text-headline-sm text-on-surface">{"Mã phiên #SLR-9042"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"Tài khoản: An (Điểm: 60.00)"}</span>
                  </div>
                </div>
              </div>
              <div className="rounded-xl bg-surface-container-low p-space-lg mb-space-xl flex items-start gap-space-md">
                <div className="w-8 h-8 rounded-lg bg-secondary-container flex items-center justify-center flex-shrink-0 text-on-secondary-container">
                  <span className="material-symbols-outlined text-[18px]">{"policy"}</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-space-sm mb-space-xs">
                    <span className="font-label-lg text-label-lg text-secondary">{"Quy chế song hành tài khoản (SRS v2.0)"}</span>
                    {" "}
                    <span className="px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">{"Bảo lưu quyền hạn"}</span>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant">{" Tài khoản Người bán được phê duyệt vẫn giữ nguyên toàn bộ quyền đấu giá và thanh toán của tài khoản Người mua (Buyer). Quy trình kiểm duyệt do Ban Quản trị và Hội đồng Giám định thẩm định độc lập theo chuẩn lưu ký an toàn. "}</p>
                </div>
              </div>
              <form className="flex flex-col gap-space-xl" id="seller-application-form">
                <div className="rounded-xl bg-surface-container-low p-space-xl flex flex-col gap-space-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-space-md">
                      <span className="font-label-sm text-label-sm w-6 h-6 rounded bg-surface-container-high flex items-center justify-center text-primary font-bold">{"01"}</span>
                      <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Loại hình thực thể (Seller Entity Type)"}</h2>
                    </div>
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Bắt buộc"}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
                    <label className="relative flex flex-col p-space-lg rounded-xl bg-surface-container cursor-pointer transition-all hover:bg-surface-container-high group">
                      <div className="flex items-center justify-between mb-space-sm">
                        <span className="font-label-lg text-label-lg text-primary font-semibold">{"Cá nhân độc lập"}</span>
                        {" "}
                        <input defaultChecked className="w-4 h-4 accent-primary cursor-pointer" name="entity_type" type="radio" value="individual"/>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">{" Dành cho nhà sưu tầm tư nhân, nghệ nhân tạo tác và cá nhân ký gửi hiện vật độc bản. "}</p>
                      <div className="mt-auto flex items-center gap-space-xs text-tertiary font-label-sm text-label-sm">
                        <span className="material-symbols-outlined text-[14px]">{"bolt"}</span>
                        {" "}
                        <span>{"Xét duyệt chuẩn 24h"}</span>
                      </div>
                    </label>
                    <label className="relative flex flex-col p-space-lg rounded-xl bg-surface-container-lowest cursor-pointer transition-all hover:bg-surface-container-high group opacity-75 hover:opacity-100">
                      <div className="flex items-center justify-between mb-space-sm">
                        <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"Hộ kinh doanh cá thể"}</span>
                        {" "}
                        <input className="w-4 h-4 accent-primary cursor-pointer" name="entity_type" type="radio" value="household"/>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">{" Phù hợp phòng tranh, tiệm đồ cổ, xưởng phục chế có giấy phép hộ kinh doanh. "}</p>
                      <div className="mt-auto flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm">
                        <span className="material-symbols-outlined text-[14px]">{"schedule"}</span>
                        {" "}
                        <span>{"Xét duyệt 48h"}</span>
                      </div>
                    </label>
                    <label className="relative flex flex-col p-space-lg rounded-xl bg-surface-container-lowest cursor-pointer transition-all hover:bg-surface-container-high group opacity-75 hover:opacity-100">
                      <div className="flex items-center justify-between mb-space-sm">
                        <div className="flex items-center gap-space-xs">
                          <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"Doanh nghiệp"}</span>
                          {" "}
                          <span className="px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">{"Demo"}</span>
                        </div>
                        <input className="w-4 h-4 accent-primary cursor-pointer" name="entity_type" type="radio" value="corporate"/>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">{" Công ty TNHH/Cổ phần, nhà đấu giá liên kết, viện phục chế thương mại. "}</p>
                      <div className="mt-auto flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm">
                        <span className="material-symbols-outlined text-[14px]">{"domain"}</span>
                        {" "}
                        <span>{"Hợp đồng đối tác B2B"}</span>
                      </div>
                    </label>
                  </div>
                </div>
                <div className="rounded-xl bg-surface-container-low p-space-xl flex flex-col gap-space-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-space-md">
                      <span className="font-label-sm text-label-sm w-6 h-6 rounded bg-surface-container-high flex items-center justify-center text-primary font-bold">{"02"}</span>
                      <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Thông tin thương hiệu & Liên hệ"}</h2>
                    </div>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"Hiển thị trong catalogue đấu giá"}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-space-lg">
                    <div className="flex flex-col gap-space-xs">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{" Tên gian hàng / Thương hiệu đại diện * "}</label>
                      {" "}
                      <input className="bg-surface-container-high text-on-surface font-body-md text-body-md px-space-md py-2.5 rounded-lg outline-none focus:bg-surface-variant transition-colors" placeholder="Ví dụ: Analog House hoặc Atelier Mộc" type="text" defaultValue="Analog House"/>
                      {" "}
                      <span className="font-body-sm text-body-sm text-on-surface-variant">{"Sẽ xuất hiện với tư cách nhà ký gửi trên trang chi tiết lô"}</span>
                    </div>
                    <div className="flex flex-col gap-space-xs">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{" Họ tên người đại diện ký gửi * "}</label>
                      {" "}
                      <input className="bg-surface-container-high text-on-surface font-body-md text-body-md px-space-md py-2.5 rounded-lg outline-none focus:bg-surface-variant transition-colors" placeholder="Họ và tên theo căn cước/giấy tờ" type="text" defaultValue="Nguyễn Hoàng An"/>
                    </div>
                    <div className="flex flex-col gap-space-xs md:col-span-2">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{" Mô tả chuyên môn & Danh mục giám tuyển chủ đạo * "}</label>
                      {" "}
                      <textarea className="bg-surface-container-high text-on-surface font-body-md text-body-md p-space-md rounded-lg outline-none focus:bg-surface-variant transition-colors resize-none" rows={3} defaultValue="Chuyên máy ảnh cơ cổ điển (Leica, Hasselblad), ống kính sưu tầm quang học Đức/Nhật và các phụ kiện nhiếp ảnh nguyên bản trước năm 1980."/>
                      <div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                        <span>{"Tối thiểu 30 ký tự để hội đồng thẩm định đánh giá phân khúc"}</span>
                        {" "}
                        <span>{"128 / 500 ký tự"}</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-space-xs">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{" Email đối soát tài chính & Sao kê phiên * "}</label>
                      <div className="relative flex items-center">
                        <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-[18px]">{"alternate_email"}</span>
                        {" "}
                        <input className="w-full bg-surface-container-high text-on-surface font-body-md text-body-md pl-10 pr-space-md py-2.5 rounded-lg outline-none focus:bg-surface-variant transition-colors" type="email" defaultValue="an.nguyen.analog@midnight-nexus.vn"/>
                      </div>
                    </div>
                    <div className="flex flex-col gap-space-xs">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{" Số điện thoại khẩn cấp (Hotline kho) * "}</label>
                      <div className="relative flex items-center">
                        <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-[18px]">{"call"}</span>
                        {" "}
                        <input className="w-full bg-surface-container-high text-on-surface font-body-md text-body-md pl-10 pr-space-md py-2.5 rounded-lg outline-none focus:bg-surface-variant transition-colors" type="tel" defaultValue="0918 392 108"/>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-surface-container-low p-space-xl flex flex-col gap-space-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-space-md">
                      <span className="font-label-sm text-label-sm w-6 h-6 rounded bg-surface-container-high flex items-center justify-center text-primary font-bold">{"03"}</span>
                      <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Địa chỉ kho lấy hàng & Trả hàng"}</h2>
                    </div>
                    <div className="flex items-center gap-space-xs px-2 py-0.5 rounded bg-surface-container text-tertiary font-label-sm text-label-sm">
                      <span className="material-symbols-outlined text-[14px]">{"local_shipping"}</span>
                      {" "}
                      <span>{"Đồng bộ GHN / GHTK Simulator"}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-space-md">
                    <div className="flex flex-col gap-space-xs">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{" Địa chỉ kho lấy hàng mặc định * "}</label>
                      <div className="relative flex items-center">
                        <span className="material-symbols-outlined absolute left-3 text-primary text-[18px]">{"warehouse"}</span>
                        {" "}
                        <input className="w-full bg-surface-container-high text-on-surface font-body-md text-body-md pl-10 pr-space-md py-2.5 rounded-lg outline-none focus:bg-surface-variant transition-colors" type="text" defaultValue="Số 45/2 đường Nguyễn Đình Chiểu, Phường Đa Kao, Quận 1, TP. Hồ Chí Minh"/>
                      </div>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">{"Đơn vị vận chuyển liên kết sẽ điều phối xe bọc nỉ chuyên dụng tới địa chỉ này khi chốt đấu giá"}</span>
                    </div>
                    <div className="relative w-full h-36 rounded-xl overflow-hidden bg-surface-container-highest flex items-end p-space-md" data-location="Số 45/2 đường Nguyễn Đình Chiểu, Phường Đa Kao, Quận 1, TP. Hồ Chí Minh" style={{}}>
                      <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-transparent to-transparent z-10"></div>
                      <div className="relative z-20 flex items-center justify-between w-full">
                        <div className="flex items-center gap-space-sm text-on-surface">
                          <span className="material-symbols-outlined text-primary text-[20px]">{"pin_drop"}</span>
                          <div>
                            <p className="font-label-md text-label-md text-on-surface">{"Tọa độ bưu cục trung chuyển: Sài Gòn Zone 1"}</p>
                            <p className="font-body-sm text-body-sm text-on-surface-variant">{"Thời gian tiếp nhận niêm phong: 08:30 - 17:30 các ngày làm việc"}</p>
                          </div>
                        </div>
                        <span className="px-2 py-1 rounded bg-surface-container-high text-tertiary font-label-sm text-label-sm uppercase">{"Sẵn sàng điều phối"}</span>
                      </div>
                    </div>
                    <label className="flex items-center gap-space-md p-space-md rounded-lg bg-surface-container cursor-pointer select-none">
                      <input defaultChecked className="w-4 h-4 accent-primary cursor-pointer" id="same-return-address" type="checkbox"/>
                      <div className="flex flex-col">
                        <span className="font-body-md text-body-md text-on-surface font-medium">{"Kho nhận hàng hoàn / trả: Cùng địa chỉ với kho lấy hàng"}</span>
                        {" "}
                        <span className="font-body-sm text-body-sm text-on-surface-variant">{"Trong trường hợp giám định không đạt hoặc người mua hoàn trả theo chính sách 48h"}</span>
                      </div>
                    </label>
                  </div>
                </div>
                <div className="rounded-xl bg-surface-container-low p-space-xl flex flex-col gap-space-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-space-md">
                      <span className="font-label-sm text-label-sm w-6 h-6 rounded bg-surface-container-high flex items-center justify-center text-primary font-bold">{"04"}</span>
                      <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Kê khai thuế & Thanh toán mô phỏng (Sandbox)"}</h2>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-surface-container-high text-primary font-label-sm text-label-sm uppercase">{"Payout Simulator"}</span>
                  </div>
                  <div className="rounded-lg bg-surface-container p-space-md flex items-center gap-space-md">
                    <span className="material-symbols-outlined text-secondary text-[20px]">{"account_balance_wallet"}</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      <strong className="text-on-surface">{"Thông báo môi trường thử nghiệm:"}</strong>
                      {" Dữ liệu tài khoản dùng cho tính năng mô phỏng chi trả doanh thu Payout Simulator, không tích hợp lệnh chuyển tiền tự động từ thẻ/ngân hàng thực. "}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-space-lg">
                    <div className="flex flex-col gap-space-xs">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{" Mã số thuế cá nhân / Hộ kinh doanh demo * "}</label>
                      {" "}
                      <input className="bg-surface-container-high text-on-surface font-body-md text-body-md px-space-md py-2.5 rounded-lg outline-none focus:bg-surface-variant font-mono transition-colors" type="text" defaultValue="8492019482"/>
                      {" "}
                      <span className="font-body-sm text-body-sm text-on-surface-variant">{"Dùng để tự động tạo mẫu chứng từ demo khấu trừ thuế thu nhập cá nhân"}</span>
                    </div>
                    <div className="flex flex-col gap-space-xs">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{" Ngân hàng nhận quyết toán đối soát * "}</label>
                      {" "}
                      <input className="bg-surface-container-high text-on-surface-variant font-body-md text-body-md px-space-md py-2.5 rounded-lg outline-none cursor-not-allowed" readOnly type="text" defaultValue="Ngân hàng TMCP Ngoại thương Việt Nam (Vietcombank Sandbox)"/>
                    </div>
                    <div className="flex flex-col gap-space-xs">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{" Số tài khoản thụ hưởng mô phỏng * "}</label>
                      {" "}
                      <input className="bg-surface-container-high text-on-surface font-body-md text-body-md px-space-md py-2.5 rounded-lg outline-none focus:bg-surface-variant font-mono transition-colors" type="text" defaultValue="0071001239841"/>
                      {" "}
                      <span className="font-body-sm text-body-sm text-on-surface-variant">{"Hệ thống che bảo mật thành: 007100123xxxx trên phiếu xuất kho"}</span>
                    </div>
                    <div className="flex flex-col gap-space-xs">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{" Tên chủ tài khoản (Không dấu) * "}</label>
                      {" "}
                      <input className="bg-surface-container-high text-on-surface font-body-md text-body-md px-space-md py-2.5 rounded-lg outline-none focus:bg-surface-variant uppercase font-mono transition-colors" type="text" defaultValue="NGUYEN HOANG AN"/>
                      {" "}
                      <span className="font-body-sm text-body-sm text-tertiary">{"Khớp 100% với tên đại diện pháp lý đã đăng ký"}</span>
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-surface-container-low p-space-xl flex flex-col gap-space-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-space-md">
                      <span className="font-label-sm text-label-sm w-6 h-6 rounded bg-surface-container-high flex items-center justify-center text-primary font-bold">{"05"}</span>
                      <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Cam kết quy chế sàn giám tuyển"}</h2>
                    </div>
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Xác nhận pháp lý"}</span>
                  </div>
                  <div className="flex flex-col gap-space-md">
                    <label className="flex items-start gap-space-md p-space-md rounded-lg bg-surface-container cursor-pointer select-none">
                      <input defaultChecked className="mt-1 w-4 h-4 accent-primary cursor-pointer" required type="checkbox"/>
                      <div className="flex flex-col">
                        <span className="font-body-md text-body-md text-on-surface font-medium">{" Cam kết phí hoa hồng nền tảng 5,0% (NEXUS Platform Commission) "}</span>
                        {" "}
                        <span className="font-body-sm text-body-sm text-on-surface-variant">{" Khấu trừ trực tiếp trên giá gõ búa cuối cùng của lô đấu giá (sau khi trừ các voucher xúc tiến thương mại nếu có do nhà bán thiết lập). "}</span>
                      </div>
                    </label>
                    <label className="flex items-start gap-space-md p-space-md rounded-lg bg-surface-container cursor-pointer select-none">
                      <input defaultChecked className="mt-1 w-4 h-4 accent-primary cursor-pointer" required type="checkbox"/>
                      <div className="flex flex-col">
                        <span className="font-body-md text-body-md text-on-surface font-medium">{" Cam kết chuẩn đóng gói bảo an và bàn giao trong 2 ngày làm việc (2 Business Days SLA) "}</span>
                        {" "}
                        <span className="font-body-sm text-body-sm text-on-surface-variant">{" Hiện vật phải được bọc xốp chống sốc đa lớp, dán tem niêm phong chống giả của NEXUS và giao cho đơn vị vận chuyển mô phỏng đúng hẹn để duy trì điểm tín nhiệm (Uy tín > 50.00). "}</span>
                      </div>
                    </label>
                    <label className="flex items-start gap-space-md p-space-md rounded-lg bg-surface-container cursor-pointer select-none">
                      <input defaultChecked className="mt-1 w-4 h-4 accent-primary cursor-pointer" required type="checkbox"/>
                      <div className="flex flex-col">
                        <span className="font-body-md text-body-md text-on-surface font-medium">{" Chịu trách nhiệm vô điều kiện về tính xác thực và nguồn gốc lịch sử của hiện vật "}</span>
                        {" "}
                        <span className="font-body-sm text-body-sm text-on-surface-variant">{" Sẵn sàng cung cấp chứng từ xuất xứ, hóa đơn mua ban đầu hoặc chứng thư kiểm định độc lập theo yêu cầu của hội đồng chuyên môn NEXUS. "}</span>
                      </div>
                    </label>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-space-lg pt-space-md mb-space-xl">
                  <div className="flex items-center gap-space-sm text-on-surface-variant font-body-sm text-body-sm">
                    <span className="material-symbols-outlined text-tertiary text-[18px]">{"lock"}</span>
                    {" "}
                    <span>{"Hồ sơ được mã hóa AES-256 và lưu ký bảo mật theo SRS v2.0"}</span>
                  </div>
                  <div className="flex items-center gap-space-md w-full sm:w-auto">
                    <button className="flex-1 sm:flex-initial px-space-xl py-3 rounded-lg bg-surface-container-high hover:bg-surface-variant text-on-surface font-label-lg text-label-lg uppercase tracking-wider transition-colors flex items-center justify-center gap-space-xs" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"bookmark_border"}</span>
                      {" "}
                      <span>{"Lưu bản nháp (Draft)"}</span>
                    </button>
                    <button className="flex-1 sm:flex-initial px-space-xl py-3 rounded-lg bg-primary hover:bg-primary-fixed-dim text-on-primary font-label-lg text-label-lg uppercase tracking-wider font-semibold transition-all shadow-md flex items-center justify-center gap-space-xs" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"send"}</span>
                      {" "}
                      <span>{"Nộp đơn xét duyệt (Submit)"}</span>
                    </button>
                  </div>
                </div>
              </form>
              <div className="fixed bottom-6 right-6 max-w-md p-space-lg rounded-xl bg-surface-container-highest shadow-2xl flex items-center gap-space-md transform translate-y-32 opacity-0 transition-all duration-300 pointer-events-none z-50" id="toast-notification">
                <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center" id="toast-icon-wrapper">
                  <span className="material-symbols-outlined text-[18px]" id="toast-icon">{"check_circle"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label-lg text-label-lg text-on-surface" id="toast-title">{"Đã ghi nhận dữ liệu"}</span>
                  {" "}
                  <span className="font-body-sm text-body-sm text-on-surface-variant" id="toast-desc">{"Bản nháp hồ sơ đã được lưu trữ an toàn."}</span>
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
