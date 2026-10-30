/* GENERATED from designs/stitch/source/acc_005_ti_n_h_s_ng_i_b_n_5_tr_ng_th_i/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 709cc0c9fb743378 */
/* eslint-disable */
export const meta = {"id":"acc_005_ti_n_h_s_ng_i_b_n_5_tr_ng_th_i","label":"Tiến Độ Hồ Sơ Người Bán","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-body-md text-on-surface selection:bg-primary-container selection:text-on-primary-container" data-screen="acc_005_ti_n_h_s_ng_i_b_n_5_tr_ng_th_i">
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
              <div className="flex flex-col gap-space-xl">
                <div className="flex flex-col gap-space-sm relative">
                  <div className="flex items-center gap-space-xs text-on-surface-variant font-label-md text-label-md">
                    <a className="hover:text-primary transition-colors" href="#">{"Tài khoản"}</a>
                    {" "}
                    <span className="material-symbols-outlined text-[14px]">{"chevron_right"}</span>
                    {" "}
                    <span className="text-primary">{"Tiến độ hồ sơ người bán"}</span>
                  </div>
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
                    <div>
                      <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary-container block mb-1">{"Mã đơn: SEL-VN-2024-8839 • SRS v2.0"}</span>
                      <h1 className="font-headline-xl text-headline-xl text-on-surface tracking-tight">{"Tiến Độ Hồ Sơ Người Bán"}</h1>
                      <p className="font-body-md text-body-md text-on-surface-variant mt-1">{"Theo dõi tình trạng phê duyệt và trạng thái vận hành gian hàng độc lập"}</p>
                    </div>
                    <div className="flex items-center gap-space-sm bg-surface-container-low px-space-md py-space-sm rounded-lg self-start lg:self-auto">
                      <span className="w-2.5 h-2.5 rounded-full bg-tertiary animate-pulse"></span>
                      {" "}
                      <span className="font-label-md text-label-md text-on-surface">
                        {"Phiên thẩm định: "}
                        <span className="text-tertiary">{"Hoạt động thời gian thực"}</span>
                      </span>
                    </div>
                  </div>
                </div>
                <div className="bg-surface-container-low p-space-md rounded-xl">
                  <div className="flex items-center justify-between pb-space-sm mb-space-sm">
                    <span className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">{"Quy trình 5 trạng thái vòng đời (Chọn để mô phỏng hiển thị)"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-primary">{"Tiêu chuẩn kiểm duyệt SRS v2.0"}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-space-xs" id="state-selector-tabs">
                    <button className="flex flex-col p-space-sm rounded-lg text-left transition-all bg-surface-container-high text-on-surface" data-state-btn="SUBMITTED" type="button">
                      <span className="font-label-sm text-label-sm text-on-surface-variant mb-1">{"BƯỚC 1"}</span>
                      {" "}
                      <span className="font-label-md text-label-md font-semibold">{"1. Đã nộp hồ sơ"}</span>
                      {" "}
                      <span className="font-body-sm text-body-sm text-on-surface-variant truncate mt-0.5">{"SLA: 1 ngày làm việc"}</span>
                    </button>
                    {" "}
                    <button className="flex flex-col p-space-sm rounded-lg text-left transition-all bg-surface-container text-on-surface-variant hover:text-on-surface" data-state-btn="UNDER_REVIEW" type="button">
                      <span className="font-label-sm text-label-sm text-on-surface-variant mb-1">{"BƯỚC 2"}</span>
                      {" "}
                      <span className="font-label-md text-label-md font-semibold">{"2. Đang thẩm định"}</span>
                      {" "}
                      <span className="font-body-sm text-body-sm text-on-surface-variant truncate mt-0.5">{"Đánh giá danh mục"}</span>
                    </button>
                    {" "}
                    <button className="flex flex-col p-space-sm rounded-lg text-left transition-all bg-surface-container text-on-surface-variant hover:text-on-surface" data-state-btn="NEEDS_INFORMATION" type="button">
                      <span className="font-label-sm text-label-sm text-on-surface-variant mb-1">{"BƯỚC 3"}</span>
                      {" "}
                      <span className="font-label-md text-label-md font-semibold">{"3. Bổ sung thông tin"}</span>
                      {" "}
                      <span className="font-body-sm text-body-sm text-on-surface-variant truncate mt-0.5">{"Hạn chót: 7 ngày"}</span>
                    </button>
                    {" "}
                    <button className="flex flex-col p-space-sm rounded-lg text-left transition-all bg-surface-container text-on-surface-variant hover:text-on-surface" data-state-btn="APPROVED" type="button">
                      <span className="font-label-sm text-label-sm text-on-surface-variant mb-1">{"BƯỚC 4"}</span>
                      {" "}
                      <span className="font-label-md text-label-md font-semibold">{"4. Đã phê duyệt"}</span>
                      {" "}
                      <span className="font-body-sm text-body-sm text-on-surface-variant truncate mt-0.5">{"Cấp huy hiệu & Quyền"}</span>
                    </button>
                    {" "}
                    <button className="flex flex-col p-space-sm rounded-lg text-left transition-all bg-surface-container text-on-surface-variant hover:text-on-surface" data-state-btn="REJECTED" type="button">
                      <span className="font-label-sm text-label-sm text-on-surface-variant mb-1">{"ĐIỀU KIỆN"}</span>
                      {" "}
                      <span className="font-label-md text-label-md font-semibold">{"5. Bị từ chối"}</span>
                      {" "}
                      <span className="font-body-sm text-body-sm text-on-surface-variant truncate mt-0.5">{"Nộp lại sau 30 ngày"}</span>
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl" id="dynamic-state-container">
                  <div className="lg:col-span-8 flex flex-col gap-space-xl">
                    <div className="bg-surface-container p-space-xl rounded-xl relative overflow-hidden shadow-xl transition-all" id="status-card">
                      <div className="absolute -right-8 -top-8 w-44 h-44 rounded-full bg-primary/5 blur-2xl pointer-events-none"></div>
                      <div className="state-view flex flex-col gap-space-lg" id="view-SUBMITTED">
                        <div className="flex items-start justify-between gap-space-md flex-wrap">
                          <div className="flex items-center gap-space-md">
                            <div className="w-12 h-12 rounded-xl bg-surface-container-high flex items-center justify-center text-primary">
                              <span className="material-symbols-outlined text-[28px]">{"mark_email_read"}</span>
                            </div>
                            <div>
                              <div className="flex items-center gap-space-xs">
                                <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label-sm text-label-sm font-semibold uppercase">{"Đang xếp hàng duyệt"}</span>
                                {" "}
                                <span className="font-label-sm text-label-sm text-on-surface-variant">{"• SLA 1 ngày làm việc"}</span>
                              </div>
                              <h2 className="font-headline-md text-headline-md text-on-surface mt-1">{"Đã Nộp Hồ Sơ Đăng Ký"}</h2>
                            </div>
                          </div>
                          <span className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container-low px-space-md py-1 rounded">{"Mã tiếp nhận: #DOC-99120"}</span>
                        </div>
                        <p className="font-body-md text-body-md text-on-surface-variant">{" Hệ thống Midnight Auction đã ghi nhận đầy đủ hồ sơ xin cấp phép vận hành của quý đối tác. Chuyên viên quản lý vận hành sẽ thẩm tra sơ bộ thông tin pháp lý doanh nghiệp/cá nhân theo đúng cam kết thời gian SLA. "}</p>
                        <div className="bg-surface-container-low p-space-lg rounded-xl flex flex-col gap-space-md">
                          <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{"Lộ trình xử lý hồ sơ tự động"}</span>
                          <div className="flex items-center justify-between text-body-sm font-body-sm">
                            <span className="text-on-surface">{"Tiếp nhận dữ liệu mã hóa"}</span>
                            {" "}
                            <span className="text-tertiary flex items-center gap-1">
                              <span className="material-symbols-outlined text-[16px]">{"check_circle"}</span>
                              {" Hoàn tất (14:32:00 Hôm nay)"}
                            </span>
                          </div>
                          <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                            <div className="bg-primary h-full rounded-full transition-all duration-700" style={{"width":"25%"}}></div>
                          </div>
                          <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
                            <span>{"Ước tính phản hồi: Trước 17:00 ngày làm việc tiếp theo"}</span>
                            {" "}
                            <span className="text-primary">{"Tiến độ: 25%"}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-space-md pt-space-xs">
                          <button className="px-space-lg py-2.5 rounded-lg bg-surface-container-high text-on-surface font-label-lg text-label-lg hover:bg-surface-bright transition-all flex items-center gap-2" type="button">
                            <span className="material-symbols-outlined text-[18px]">{"download"}</span>
                            {" Tải bản sao nộp đơn (.PDF) "}
                          </button>
                        </div>
                      </div>
                      <div className="state-view hidden flex flex-col gap-space-lg" id="view-UNDER_REVIEW">
                        <div className="flex items-start justify-between gap-space-md flex-wrap">
                          <div className="flex items-center gap-space-md">
                            <div className="w-12 h-12 rounded-xl bg-surface-container-high flex items-center justify-center text-secondary">
                              <span className="material-symbols-outlined text-[28px]">{"manage_search"}</span>
                            </div>
                            <div>
                              <div className="flex items-center gap-space-xs">
                                <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold uppercase">{"Đang thẩm định chuyên môn"}</span>
                                {" "}
                                <span className="font-label-sm text-label-sm text-on-surface-variant">{"• Ban Giám tuyển Nghệ thuật & Cổ vật"}</span>
                              </div>
                              <h2 className="font-headline-md text-headline-md text-on-surface mt-1">{"Đang Thẩm Định Danh Mục Mẫu"}</h2>
                            </div>
                          </div>
                          <span className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container-low px-space-md py-1 rounded">{"Chuyên viên: Lê Hoàng M."}</span>
                        </div>
                        <p className="font-body-md text-body-md text-on-surface-variant">{" Hội đồng thẩm định đang tiến hành đối soát danh mục cổ vật, giấy chứng nhận xuất xứ (C/O) và điều kiện bảo quản vật phẩm trưng bày của gian hàng. "}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                          <div className="bg-surface-container-low p-space-md rounded-lg flex items-center gap-space-md">
                            <span className="material-symbols-outlined text-secondary text-[24px]">{"verified"}</span>
                            <div>
                              <span className="font-label-sm text-label-sm text-on-surface-variant block">{"Chứng thực danh tính & Pháp lý"}</span>
                              {" "}
                              <span className="font-label-md text-label-md text-tertiary">{"Đã đạt tiêu chuẩn"}</span>
                            </div>
                          </div>
                          <div className="bg-surface-container-low p-space-md rounded-lg flex items-center gap-space-md">
                            <span className="material-symbols-outlined text-primary text-[24px]">{"hourglass_top"}</span>
                            <div>
                              <span className="font-label-sm text-label-sm text-on-surface-variant block">{"Đánh giá danh mục vật phẩm"}</span>
                              {" "}
                              <span className="font-label-md text-label-md text-primary">{"Đang phân tích quang phổ / tư liệu"}</span>
                            </div>
                          </div>
                        </div>
                        <div className="bg-surface-container-low p-space-lg rounded-xl">
                          <div className="flex items-center justify-between text-label-sm font-label-sm text-on-surface-variant mb-2">
                            <span>{"Tiến độ thẩm định tổng thể"}</span>
                            {" "}
                            <span className="text-secondary font-semibold">{"60%"}</span>
                          </div>
                          <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                            <div className="bg-secondary h-full rounded-full transition-all duration-700" style={{"width":"60%"}}></div>
                          </div>
                        </div>
                      </div>
                      <div className="state-view hidden flex flex-col gap-space-lg" id="view-NEEDS_INFORMATION">
                        <div className="flex items-start justify-between gap-space-md flex-wrap">
                          <div className="flex items-center gap-space-md">
                            <div className="w-12 h-12 rounded-xl bg-surface-container-high flex items-center justify-center text-primary">
                              <span className="material-symbols-outlined text-[28px]">{"assignment_late"}</span>
                            </div>
                            <div>
                              <div className="flex items-center gap-space-xs">
                                <span className="px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-label-sm text-label-sm font-semibold uppercase">{"Yêu cầu bổ sung thông tin"}</span>
                                {" "}
                                <span className="font-label-sm text-label-sm text-error font-medium flex items-center gap-1">
                                  <span className="material-symbols-outlined text-[14px]">{"schedule"}</span>
                                  {" Thời hạn: 7 ngày theo lịch "}
                                </span>
                              </div>
                              <h2 className="font-headline-md text-headline-md text-on-surface mt-1">{"Cần Cung Cấp Thêm Giấy Phép / Kho Bãi"}</h2>
                            </div>
                          </div>
                          <div className="px-space-md py-1 rounded bg-error-container/40 text-error font-label-sm text-label-sm uppercase tracking-wider">{" Còn lại 4 ngày 18 giờ "}</div>
                        </div>
                        <div className="p-space-lg rounded-xl bg-surface-container-low flex flex-col gap-space-xs">
                          <div className="flex items-center gap-space-xs text-primary font-label-md text-label-md">
                            <span className="material-symbols-outlined text-[18px]">{"info"}</span>
                            {" Lý do yêu cầu bổ sung từ Ban Thẩm định: "}
                          </div>
                          <p className="font-body-md text-body-md text-on-surface pl-6">{" \"Hình ảnh chụp kho lưu trữ bảo quản tài liệu cổ vật đồng hồ chưa hiển thị rõ cảm biến đo độ ẩm và thiết bị kiểm soát nhiệt độ 24/7. Đồng thời, văn bản ủy quyền kinh doanh vật phẩm ủy thác chưa có dấu giáp lai trang số 03.\" "}</p>
                          <div className="pl-6 text-body-sm font-body-sm text-on-surface-variant">{" Lưu ý: Quá hạn 7 ngày nếu không bổ sung, hệ thống sẽ tự động đóng đơn đăng ký theo quy chuẩn SRS v2.0. "}</div>
                        </div>
                        <form className="flex flex-col gap-space-md">
                          <span className="font-label-lg text-label-lg text-on-surface">{"Tải lên hồ sơ bổ sung trực tiếp"}</span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                            <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col gap-space-xs hover:bg-surface-container-high transition-colors cursor-pointer">
                              <div className="flex items-center gap-space-sm text-on-surface">
                                <span className="material-symbols-outlined text-primary text-[22px]">{"add_a_photo"}</span>
                                {" "}
                                <span className="font-label-md text-label-md">{"Ảnh chụp kho thực tế (kèm ẩm kế)"}</span>
                              </div>
                              <span className="font-body-sm text-body-sm text-on-surface-variant">{"Định dạng JPG, PNG, độ phân giải tối thiểu 1080p"}</span>
                              {" "}
                              <input className="hidden" id="file-kho" type="file"/>
                              {" "}
                              <label className="mt-2 text-primary text-label-sm font-label-sm underline cursor-pointer" htmlFor="file-kho">{"Chọn tệp tải lên..."}</label>
                            </div>
                            <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col gap-space-xs hover:bg-surface-container-high transition-colors cursor-pointer">
                              <div className="flex items-center gap-space-sm text-on-surface">
                                <span className="material-symbols-outlined text-secondary text-[22px]">{"upload_file"}</span>
                                {" "}
                                <span className="font-label-md text-label-md">{"Văn bản ủy quyền giáp lai (PDF)"}</span>
                              </div>
                              <span className="font-body-sm text-body-sm text-on-surface-variant">{"Tập tin scan màu đầy đủ chữ ký số hoặc mộc đỏ"}</span>
                              {" "}
                              <input className="hidden" id="file-giay-phep" type="file"/>
                              {" "}
                              <label className="mt-2 text-primary text-label-sm font-label-sm underline cursor-pointer" htmlFor="file-giay-phep">{"Chọn tệp tải lên..."}</label>
                            </div>
                          </div>
                          <div className="flex flex-col gap-space-xs">
                            <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant" htmlFor="seller-notes">{"Ghi chú giải trình người bán"}</label>
                            {" "}
                            <textarea className="w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant font-body-sm text-body-sm p-3 rounded-lg outline-none focus:bg-surface-container-high transition-colors" id="seller-notes" placeholder="Nhập tóm tắt mô tả bổ sung cho chuyên viên thẩm định..." rows={2}/>
                          </div>
                          <div className="flex items-center gap-space-md mt-space-xs">
                            <button className="px-space-xl py-3 rounded-lg bg-primary-container text-on-primary-container font-label-lg text-label-lg font-bold uppercase tracking-wider hover:bg-primary transition-all flex items-center gap-2" type="submit">
                              <span className="material-symbols-outlined text-[18px]">{"cloud_upload"}</span>
                              {" Gửi Bổ Sung Tài Liệu "}
                            </button>
                            {" "}
                            <button className="px-space-md py-3 rounded-lg bg-transparent text-on-surface font-label-lg text-label-lg hover:bg-surface-container-high transition-colors" type="button">{" Yêu cầu hỗ trợ viên "}</button>
                          </div>
                        </form>
                      </div>
                      <div className="state-view hidden flex flex-col gap-space-lg" id="view-APPROVED">
                        <div className="flex items-start justify-between gap-space-md flex-wrap">
                          <div className="flex items-center gap-space-md">
                            <div className="w-12 h-12 rounded-xl bg-surface-container-high flex items-center justify-center text-tertiary">
                              <span className="material-symbols-outlined text-[28px]">{"verified"}</span>
                            </div>
                            <div>
                              <div className="flex items-center gap-space-xs">
                                <span className="px-2.5 py-0.5 rounded-full bg-tertiary text-on-tertiary font-label-sm text-label-sm font-semibold uppercase">{"Đã Phê Duyệt Chính Thức"}</span>
                                {" "}
                                <span className="font-label-sm text-label-sm text-tertiary">{"Huy hiệu: Nhà bán cấp Silver"}</span>
                              </div>
                              <h2 className="font-headline-md text-headline-md text-on-surface mt-1">{"Chúc Mừng! Gian Hàng Đã Sẵn Sàng"}</h2>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 px-space-md py-1.5 rounded-lg bg-surface-container-low">
                            <span className="w-2 h-2 rounded-full bg-tertiary"></span>
                            {" "}
                            <span className="font-label-sm text-label-sm text-on-surface uppercase tracking-wider">{"Trạng thái: Hoạt động"}</span>
                          </div>
                        </div>
                        <div className="p-space-lg rounded-xl bg-surface-container-low flex flex-col gap-space-xs">
                          <div className="flex items-center gap-space-xs text-tertiary font-label-md text-label-md">
                            <span className="material-symbols-outlined text-[20px]">{"shield"}</span>
                            {" Quyền lợi song hành theo quy chuẩn SRS v2.0: "}
                          </div>
                          <p className="font-body-md text-body-md text-on-surface">
                            {" Tài khoản "}
                            <strong className="text-primary font-semibold">{"An"}</strong>
                            {" hiện đã sở hữu song song quyền Người bán và "}
                            <strong className="text-tertiary">{"vẫn giữ nguyên 100% quyền tài khoản Người mua"}</strong>
                            {". Quý khách hoàn toàn tự do tham gia trả giá, đấu thầu các lô hiện vật khác trong Midnight Auction mà không bị giới hạn. "}
                          </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md text-center">
                          <div className="bg-surface-container-low p-space-md rounded-lg">
                            <span className="font-label-sm text-label-sm text-on-surface-variant block uppercase tracking-wider">{"Hạn mức niêm yết"}</span>
                            {" "}
                            <span className="font-headline-sm text-headline-sm text-primary mt-1 block">{"5 Lô / Tuần"}</span>
                          </div>
                          <div className="bg-surface-container-low p-space-md rounded-lg">
                            <span className="font-label-sm text-label-sm text-on-surface-variant block uppercase tracking-wider">{"Phí sàn ưu đãi"}</span>
                            {" "}
                            <span className="font-headline-sm text-headline-sm text-tertiary mt-1 block">{"4.5%"}</span>
                          </div>
                          <div className="bg-surface-container-low p-space-md rounded-lg">
                            <span className="font-label-sm text-label-sm text-on-surface-variant block uppercase tracking-wider">{"Tỷ lệ uy tín"}</span>
                            {" "}
                            <span className="font-headline-sm text-headline-sm text-on-surface mt-1 block">{"100.0%"}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-space-md pt-space-xs">
                          <a className="px-space-xl py-3 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg font-bold uppercase tracking-wider hover:brightness-110 transition-all flex items-center gap-2" href="#">
                            <span className="material-symbols-outlined text-[18px]">{"storefront"}</span>
                            {" Vào Cổng Quản Lý Người Bán "}
                          </a>
                          {" "}
                          <a className="px-space-lg py-3 rounded-lg bg-surface-container-high text-on-surface font-label-lg text-label-lg hover:bg-surface-bright transition-colors" href="#">{" Tạo lô đấu giá mới "}</a>
                        </div>
                      </div>
                      <div className="state-view hidden flex flex-col gap-space-lg" id="view-REJECTED">
                        <div className="flex items-start justify-between gap-space-md flex-wrap">
                          <div className="flex items-center gap-space-md">
                            <div className="w-12 h-12 rounded-xl bg-surface-container-high flex items-center justify-center text-error">
                              <span className="material-symbols-outlined text-[28px]">{"cancel"}</span>
                            </div>
                            <div>
                              <div className="flex items-center gap-space-xs">
                                <span className="px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-semibold uppercase">{"Đơn Đăng Ký Bị Từ Chối"}</span>
                                {" "}
                                <span className="font-label-sm text-label-sm text-on-surface-variant">{"• Quy chế thẩm định v2.0"}</span>
                              </div>
                              <h2 className="font-headline-md text-headline-md text-on-surface mt-1">{"Hồ Sơ Chưa Đạt Tiêu Chuẩn Thẩm Tuyển"}</h2>
                            </div>
                          </div>
                          <span className="font-label-sm text-label-sm text-error bg-error-container/30 px-space-md py-1 rounded">{"Mã từ chối: #REJ-4029"}</span>
                        </div>
                        <div className="p-space-lg rounded-xl bg-surface-container-low flex flex-col gap-space-xs">
                          <div className="flex items-center gap-space-xs text-error font-label-md text-label-md">
                            <span className="material-symbols-outlined text-[20px]">{"gavel"}</span>
                            {" Lý do thẩm định minh bạch từ Hội đồng: "}
                          </div>
                          <p className="font-body-md text-body-md text-on-surface pl-6">{" \"Các tài liệu giám định niên đại cổ vật đính kèm do đơn vị chưa nằm trong danh mục tổ chức giám định độc lập được Hội đồng Midnight Auction công nhận (theo Phụ lục B, Điều 4 Quy chế Sàn). Đồng thời hình ảnh vi thể bề mặt kim hoàn có dấu hiệu phục chế nhân tạo không khai báo.\" "}</p>
                          <div className="pl-6 text-body-sm font-body-sm text-on-surface-variant">{" Quyết định có hiệu lực tức thì từ ngày 24/10/2024. "}</div>
                        </div>
                        <div className="bg-surface-container-low p-space-lg rounded-xl flex items-start gap-space-md">
                          <span className="material-symbols-outlined text-primary text-[24px]">{"event_repeat"}</span>
                          <div>
                            <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"Quy định nộp lại hồ sơ"}</span>
                            <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                              {" Quý khách có thể hoàn thiện hồ sơ với chứng nhận từ đơn vị đạt chuẩn và nộp lại sau "}
                              <strong className="text-primary">{"30 ngày"}</strong>
                              {" (từ ngày 24/11/2024). Trong suốt thời gian này, tài khoản Người mua của bạn vẫn hoàn toàn hoạt động bình thường. "}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-space-md pt-space-xs">
                          <button className="px-space-lg py-3 rounded-lg bg-surface-container-high text-on-surface font-label-lg text-label-lg hover:bg-surface-bright transition-colors flex items-center gap-2" type="button">
                            <span className="material-symbols-outlined text-[18px]">{"help_center"}</span>
                            {" Khiếu nại kết quả thẩm định "}
                          </button>
                          {" "}
                          <button className="px-space-md py-3 rounded-lg bg-transparent text-on-surface-variant font-label-lg text-label-lg hover:text-on-surface transition-colors" type="button">{" Xem danh sách tổ chức giám định chuẩn "}</button>
                        </div>
                      </div>
                    </div>
                    <div className="bg-surface-container-low p-space-xl rounded-xl flex flex-col gap-space-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Tài Liệu Đã Nộp & Giấy Tờ Lưu Trữ"}</h3>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">{"Chứng thực khóa công khai & Lưu ký an toàn 24/7"}</p>
                        </div>
                        <span className="font-label-sm text-label-sm text-tertiary bg-surface-container px-2 py-1 rounded">{"3 tệp hợp lệ"}</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
                        <div className="bg-surface-container rounded-lg overflow-hidden flex flex-col">
                          <div className="h-28 w-full bg-cover bg-center relative" data-alt="Close up photograph of a vintage leather bound authenticity certificate document with golden embossed seal and luxury typography on obsidian dark velvet fabric in a luxury auction room setting." style={{"backgroundImage":"url('/assets/stitch/remote/3db034ef0df98999.webp')"}}>
                            <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-surface-container-lowest/80 text-primary font-label-sm text-label-sm">{"Bản gốc C/O"}</span>
                          </div>
                          <div className="p-space-sm flex flex-col justify-between flex-1">
                            <span className="font-label-md text-label-md text-on-surface truncate">{"Chung_chi_giam_dinh_vintage.pdf"}</span>
                            {" "}
                            <span className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"2.4 MB • Mã SHA-256"}</span>
                          </div>
                        </div>
                        <div className="bg-surface-container rounded-lg overflow-hidden flex flex-col">
                          <div className="h-28 w-full bg-cover bg-center relative" data-alt="High precision macro shot of a certified vintage swiss horology watch movement with visible rubies, gear train and serial number engraved under directional museum lighting." style={{"backgroundImage":"url('/assets/stitch/remote/00f63332431d3fb6.webp')"}}>
                            <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-surface-container-lowest/80 text-secondary font-label-sm text-label-sm">{"Bộ ảnh mẫu"}</span>
                          </div>
                          <div className="p-space-sm flex flex-col justify-between flex-1">
                            <span className="font-label-md text-label-md text-on-surface truncate">{"Macro_bo_may_patek_5196.zip"}</span>
                            {" "}
                            <span className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"18.1 MB • 12 góc chụp"}</span>
                          </div>
                        </div>
                        <div className="bg-surface-container rounded-lg overflow-hidden flex flex-col">
                          <div className="h-28 w-full bg-cover bg-center relative" data-alt="High-end private antique showroom storage room with humidity controlled glass cabinets, brass hardware, and minimalist dark architectural interior in an exclusive salon." style={{"backgroundImage":"url('/assets/stitch/remote/3cd1d7122d3c02f6.webp')"}}>
                            <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-surface-container-lowest/80 text-on-surface-variant font-label-sm text-label-sm">{"Kho bảo quản"}</span>
                          </div>
                          <div className="p-space-sm flex flex-col justify-between flex-1">
                            <span className="font-label-md text-label-md text-on-surface truncate">{"Thiet_bi_do_am_kho_chinh.jpg"}</span>
                            {" "}
                            <span className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"4.2 MB • Bổ sung lúc 14:10"}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="lg:col-span-4 flex flex-col gap-space-xl">
                    <div className="bg-surface-container p-space-xl rounded-xl relative overflow-hidden flex flex-col gap-space-lg shadow-xl">
                      <div className="flex items-start justify-between">
                        <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-primary">
                          <span className="material-symbols-outlined text-[24px]">{"balance"}</span>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high text-primary font-label-sm text-label-sm uppercase tracking-wider">{"Nguyên Tắc SRS v2.0"}</span>
                      </div>
                      <div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Trạng Thái Vận Hành & Đình Chỉ Độc Lập"}</h3>
                        <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mt-1 block">{"Independent Seller Suspension"}</span>
                      </div>
                      <div className="p-space-md rounded-lg bg-surface-container-low flex flex-col gap-space-xs">
                        <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-semibold">{"Quy chế bảo vệ đặc quyền:"}</span>
                        <p className="font-body-sm text-body-sm text-on-surface italic leading-relaxed">
                          {" \"Việc đình chỉ tư cách Người bán do vi phạm quy chế hoặc tỷ lệ giao trễ vận hành độc lập, không làm mất quyền mua sắm/đấu giá của tài khoản Người mua "}
                          <span className="text-primary not-italic font-semibold">{"An"}</span>
                          {" (trừ khi có vi phạm thanh toán nghiêm trọng).\" "}
                        </p>
                      </div>
                      <div className="flex flex-col gap-space-sm font-body-sm text-body-sm">
                        <div className="flex items-center justify-between p-space-sm rounded bg-surface-container-low">
                          <div className="flex items-center gap-space-xs text-on-surface">
                            <span className="material-symbols-outlined text-primary text-[18px]">{"store"}</span>
                            {" "}
                            <span>{"Tư cách Người bán (Seller):"}</span>
                          </div>
                          <span className="font-label-sm text-label-sm text-tertiary">{"Chế tài riêng biệt"}</span>
                        </div>
                        <div className="flex items-center justify-between p-space-sm rounded bg-surface-container-low">
                          <div className="flex items-center gap-space-xs text-on-surface">
                            <span className="material-symbols-outlined text-tertiary text-[18px]">{"shopping_bag"}</span>
                            {" "}
                            <span>{"Tư cách Người mua (Buyer):"}</span>
                          </div>
                          <span className="font-label-sm text-label-sm text-tertiary">{"Bảo toàn 100%"}</span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-space-sm pt-space-xs">
                        <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{"Chỉ số cảnh báo vận hành"}</span>
                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between text-body-sm font-body-sm mb-1">
                              <span className="text-on-surface-variant">{"Tỷ lệ hủy đơn người bán"}</span>
                              {" "}
                              <span className="text-on-surface font-semibold">{"0.0% / Max 3.0%"}</span>
                            </div>
                            <div className="w-full bg-surface-container-low h-1.5 rounded-full overflow-hidden">
                              <div className="bg-tertiary h-full rounded-full" style={{"width":"0%"}}></div>
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-body-sm font-body-sm mb-1">
                              <span className="text-on-surface-variant">{"Tỷ lệ bàn giao trễ đơn lưu ký"}</span>
                              {" "}
                              <span className="text-on-surface font-semibold">{"0.0% / Max 5.0%"}</span>
                            </div>
                            <div className="w-full bg-surface-container-low h-1.5 rounded-full overflow-hidden">
                              <div className="bg-tertiary h-full rounded-full" style={{"width":"0%"}}></div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="p-space-sm rounded-lg bg-surface-container-low flex items-center gap-space-sm">
                        <span className="material-symbols-outlined text-on-surface-variant text-[20px]">{"policy"}</span>
                        {" "}
                        <a className="text-primary hover:underline font-label-md text-label-md" href="#">{"Đọc Điều lệ Đình chỉ Độc lập (Phụ lục 4.2)"}</a>
                      </div>
                    </div>
                    <div className="bg-surface-container-low p-space-lg rounded-xl flex flex-col gap-space-md">
                      <div className="flex items-center gap-space-md">
                        <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-secondary">
                          <span className="material-symbols-outlined text-[20px]">{"support_agent"}</span>
                        </div>
                        <div>
                          <span className="font-label-lg text-label-lg text-on-surface block">{"Chuyên Viên Thẩm Duyệt Riêng"}</span>
                          {" "}
                          <span className="font-body-sm text-body-sm text-on-surface-variant">{"Hỗ trợ đối soát hồ sơ 09:00 - 21:00"}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-space-sm">
                        <button className="flex-1 py-2 rounded-lg bg-surface-container-high hover:bg-surface-bright text-on-surface font-label-md text-label-md transition-colors text-center" type="button">{" Gửi Tin Nhắn Nội Bộ "}</button>
                        {" "}
                        <button className="px-space-md py-2 rounded-lg bg-surface-container-high hover:bg-surface-bright text-primary font-label-md text-label-md transition-colors" type="button">{" Hotline VIP "}</button>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-surface-container-low p-space-xl rounded-xl flex flex-col gap-space-lg">
                  <div className="flex items-center justify-between">
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Nhật Ký Tác Vụ Thẩm Định Hồ Sơ"}</h3>
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Lưu vết tự động SRS"}</span>
                  </div>
                  <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-surface-container-high">
                    <div className="relative flex items-start gap-space-md">
                      <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-tertiary flex items-center justify-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-surface-container-lowest"></span>
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-space-sm">
                          <span className="font-label-md text-label-md text-on-surface font-semibold">{"Khởi tạo và tiếp nhận hồ sơ trực tuyến"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-on-surface-variant">{"14:32 - 24/10/2024"}</span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{"Người dùng An đã hoàn tất bước tải lên giấy tờ pháp lý và cam kết chất lượng sản phẩm."}</p>
                      </div>
                    </div>
                    <div className="relative flex items-start gap-space-md">
                      <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-surface-container-lowest"></span>
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-space-sm">
                          <span className="font-label-md text-label-md text-on-surface font-semibold">{"Phân bổ chuyên viên phụ trách danh mục"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-on-surface-variant">{"15:10 - 24/10/2024"}</span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{"Hồ sơ được phân công tới Giám tuyển viên cao cấp: Lê Hoàng M. (Ban Cổ vật & Đồng hồ quý hiếm)."}</p>
                      </div>
                    </div>
                    <div className="relative flex items-start gap-space-md">
                      <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-surface-container-high flex items-center justify-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-on-surface-variant"></span>
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-space-sm">
                          <span className="font-label-md text-label-md text-on-surface-variant font-semibold">{"Tự động kích hoạt cơ chế bảo vệ độc quyền (Independent Separation)"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-on-surface-variant">{"Hệ thống"}</span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{"Khóa quyền Người mua độc lập được xác lập: Không chịu ảnh hưởng bởi mọi trạng thái duyệt của đơn đăng ký người bán."}</p>
                      </div>
                    </div>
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
