/* GENERATED from designs/stitch/source/ful_002_b_ng_ki_m_nh_t_h_ng_c_ch_ch_n_h_y/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 81711b1bc8781ea7 */
/* eslint-disable */
export const meta = {"id":"ful_002_b_ng_ki_m_nh_t_h_ng_c_ch_ch_n_h_y","label":"Quy Trình Nhặt Hàng & Kiểm Tra Đóng Gói #ORD-001","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-background font-body-md text-on-surface antialiased" data-screen="ful_002_b_ng_ki_m_nh_t_h_ng_c_ch_ch_n_h_y">
      <aside className="fixed left-0 top-0 bottom-0 w-72 bg-surface-container-lowest z-50 flex flex-col justify-between shadow-[0_1px_8px_rgba(0,0,0,0.4)]">
        <div className="flex flex-col h-full">
          <div className="h-20 px-space-xl flex items-center justify-between bg-surface-container-low/40">
            <div className="flex items-center gap-space-sm">
              <span className="material-symbols-outlined text-primary text-[28px]">{"token"}</span>
              <div className="flex flex-col">
                <span className="font-headline-sm text-headline-sm tracking-wide text-primary uppercase">{"NEXUS"}</span>
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">{"Midnight Auction"}</span>
              </div>
            </div>
            <span className="px-space-xs py-0.5 rounded bg-surface-container-high text-primary font-label-sm text-label-sm">{"SELLER"}</span>
          </div>
          <nav className="flex-1 px-space-md py-space-lg overflow-y-auto space-y-space-lg" data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg shadow-[0_0_12px_rgba(214,180,119,0.2)]">
            <div className="space-y-space-xs">
              <div className="px-space-sm py-space-xs font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Không gian chính"}</div>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="tong-quan-ban-lam-viec" href="#">
                <span className="material-symbols-outlined text-[20px]">{"grid_view"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Bàn làm việc"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"SEL-001"}</span>
                </div>
              </a>
            </div>
            <div className="space-y-space-xs">
              <div className="px-space-sm py-space-xs font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Quản lý hiện vật"}</div>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="danh-sach-san-pham" href="#">
                <span className="material-symbols-outlined text-[20px]">{"inventory_2"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Danh sách sản phẩm"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"CAT-001"}</span>
                </div>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="tao-san-pham-moi" href="#">
                <span className="material-symbols-outlined text-[20px]">{"add_circle"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Tạo hồ sơ hiện vật"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"CAT-002"}</span>
                </div>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="lich-su-phien-ban" href="#">
                <span className="material-symbols-outlined text-[20px]">{"history_edu"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Lịch sử phiên bản"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"CAT-003"}</span>
                </div>
              </a>
            </div>
            <div className="space-y-space-xs">
              <div className="px-space-sm py-space-xs font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Quản trị kho bảo an"}</div>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="ton-kho-va-vi-the" href="#">
                <span className="material-symbols-outlined text-[20px]">{"warehouse"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Tồn kho & Vị thế"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"INV-001"}</span>
                </div>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="nhap-kho-va-dieu-chinh" href="#">
                <span className="material-symbols-outlined text-[20px]">{"sync_alt"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Nhập & Điều chỉnh"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"INV-002"}</span>
                </div>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="so-cai-va-giu-cho" href="#">
                <span className="material-symbols-outlined text-[20px]">{"lock_clock"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Sổ cái & Giữ chỗ"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"INV-003"}</span>
                </div>
              </a>
            </div>
            <div className="space-y-space-xs">
              <div className="px-space-sm py-space-xs font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Xử lý điều phối đơn"}</div>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="don-hang-cho-xu-ly" href="#">
                <span className="material-symbols-outlined text-[20px]">{"pending_actions"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Đơn chờ xử lý"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"FUL-001"}</span>
                </div>
              </a>
              <a aria-current="page" className="flex items-center gap-space-md px-space-md py-space-sm transition-colors bg-primary-container text-on-primary-container font-semibold rounded-lg shadow-[0_0_12px_rgba(214,180,119,0.2)]" data-path="chuan-bi-va-nhat-hang" href="#">
                <span className="material-symbols-outlined text-[20px]">{"fact_check"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Chuẩn bị & Nhặt hàng"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"FUL-002"}</span>
                </div>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="van-don-ghn-ghtk" href="#">
                <span className="material-symbols-outlined text-[20px]">{"local_shipping"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Vận đơn GHN / GHTK"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"FUL-003"}</span>
                </div>
              </a>
            </div>
            <div className="space-y-space-xs">
              <div className="px-space-sm py-space-xs font-label-sm text-label-sm uppercase tracking-wider text-outline">{"Đấu giá & Tài chính"}</div>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="phien-dau-gia" href="#">
                <span className="material-symbols-outlined text-[20px]">{"gavel"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Phiên đấu giá"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"SAUC-001"}</span>
                </div>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="ma-giam-gia" href="#">
                <span className="material-symbols-outlined text-[20px]">{"confirmation_number"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Đặc quyền & Ưu đãi"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"PRO-001"}</span>
                </div>
              </a>
              <a className="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" data-path="quyet-toan-va-dong-tien" href="#">
                <span className="material-symbols-outlined text-[20px]">{"account_balance_wallet"}</span>
                <div className="flex flex-col flex-1">
                  <span className="font-label-lg text-label-lg">{"Quyết toán & Dòng tiền"}</span>
                  <span className="font-label-sm text-label-sm text-outline">{"FIN-001"}</span>
                </div>
              </a>
            </div>
          </nav>
        </div>
        <div className="px-space-md py-space-md bg-surface-container-low/60 flex flex-col gap-space-xs">
          <div className="flex items-center justify-between font-label-sm text-label-sm text-outline">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span>
              {"Bảo an TLS 1.3"}
            </span>
            <span>{"SRS v2.0"}</span>
          </div>
          <div className="flex items-center gap-1.5 font-label-sm text-label-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-primary text-[14px]">{"verified_user"}</span>
            <span>{"Non-custodial Escrow Active"}</span>
          </div>
        </div>
      </aside>
      <div className="pl-72">
        <header className="fixed top-0 left-72 right-0 h-20 bg-surface/85 backdrop-blur-xl z-40 shadow-[0_1px_8px_rgba(0,0,0,0.3)]">
          <div className="h-20 w-full px-space-xl flex items-center justify-between">
            <div className="flex items-center gap-space-lg">
              <div className="flex items-center gap-space-sm px-space-md py-space-xs rounded-lg bg-surface-container-low">
                <span className="material-symbols-outlined text-primary text-[20px]">{"storefront"}</span>
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm text-outline">{"Không gian Đối tác"}</span>
                  <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"Atelier Mộc (82.00)"}</span>
                </div>
                <span className="material-symbols-outlined text-outline text-[16px]">{"unfold_more"}</span>
              </div>
              <a className="flex items-center gap-space-xs px-space-md py-space-xs rounded-lg bg-surface-container text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-colors font-body-sm text-body-sm" href="#">
                <span className="material-symbols-outlined text-[18px]">{"switch_account"}</span>
                <span>{"Chuyển về vai trò Người mua - An (60.00)"}</span>
              </a>
            </div>
            <div className="flex items-center gap-space-lg">
              <button aria-label="Thông báo" className="relative p-space-xs rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors" type="button">
                <span className="material-symbols-outlined text-[22px]">{"notifications"}</span>
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary"></span>
              </button>
              <div className="flex items-center gap-space-md pl-space-md">
                <div className="flex flex-col text-right">
                  <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"Atelier Mộc"}</span>
                  <span className="font-label-sm text-label-sm text-tertiary">{"Đại lý Giám định Cao cấp"}</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-on-primary text-[18px]">{"person"}</span>
                </div>
              </div>
            </div>
          </div>
        </header>
        <main className="w-full pt-20 bg-surface min-h-screen">
          <div className="flex flex-col w-full">
            <div className="px-space-xl py-space-lg space-y-space-xl max-w-[1400px] mx-auto w-full">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-lg pb-space-md">
                <div className="space-y-space-xs">
                  <div className="flex items-center gap-space-sm font-label-sm text-label-sm uppercase tracking-widest text-outline">
                    <span>{"Điều phối đơn"}</span>
                    {" "}
                    <span className="text-outline-variant">{"/"}</span>
                    {" "}
                    <span className="text-primary font-semibold">{"FUL-002 • Chuẩn bị & Nhặt hàng"}</span>
                    {" "}
                    <span className="text-outline-variant">{"/"}</span>
                    {" "}
                    <span className="text-on-surface-variant">{"Lô xử lý #ORD-001"}</span>
                  </div>
                  <div className="flex items-baseline gap-space-md flex-wrap">
                    <h1 className="font-headline-lg text-headline-lg text-on-surface">
                      {"Quy Trình Nhặt Hàng & Kiểm Tra Đóng Gói "}
                      <span className="text-primary font-semibold">{"#ORD-001"}</span>
                    </h1>
                    <span className="px-space-sm py-0.5 rounded-full bg-secondary-container/60 text-secondary font-label-sm text-label-sm">{"BẢO AN CAO CẤP • CERAMIC SPECIALTY"}</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {" Hiện vật đối chiếu: "}
                    <strong className="text-on-surface font-semibold">{"Chén gốm Chawan men ngọc CER-001"}</strong>
                    {" — Đơn vị ủy thác: "}
                    <span className="text-primary">{"Atelier Mộc (82.00)"}</span>
                  </p>
                </div>
                <div className="flex items-center gap-space-md bg-surface-container-low px-space-lg py-space-sm rounded-xl shadow-sm">
                  <div className="flex flex-col pr-space-md">
                    <span className="font-label-sm text-label-sm text-outline">{"THỜI GIAN SLA XỬ LÝ"}</span>
                    <div className="flex items-center gap-1.5 font-headline-sm text-headline-sm text-tertiary">
                      <span className="material-symbols-outlined text-[20px] text-tertiary">{"timer"}</span>
                      {" "}
                      <span>{"01:42:18"}</span>
                    </div>
                  </div>
                  <div className="w-px h-8 bg-surface-container-highest"></div>
                  <div className="flex flex-col pl-space-xs">
                    <span className="font-label-sm text-label-sm text-outline">{"BẢO HIỂM ĐỀ XUẤT"}</span>
                    {" "}
                    <span className="font-headline-sm text-headline-sm text-primary font-semibold">{"28.500.000 ₫"}</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-12 gap-space-xl items-start">
                <div className="col-span-12 lg:col-span-7 space-y-space-xl">
                  <div className="bg-surface-container rounded-xl p-space-lg shadow-md space-y-space-lg">
                    <div className="flex items-center justify-between pb-space-sm">
                      <div className="flex items-center gap-space-sm">
                        <span className="material-symbols-outlined text-primary text-[24px]">{"verified"}</span>
                        <div className="flex flex-col">
                          <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"Hồ sơ đối chiếu hiện vật độc bản"}</span>
                          {" "}
                          <span className="font-body-sm text-body-sm text-outline">{"Mã kho SKU: CER-001-VN-KYOTO • Đấu giá mã SAUC-884"}</span>
                        </div>
                      </div>
                      <a className="flex items-center gap-1 font-label-md text-label-md text-primary hover:text-primary-fixed transition-colors" href="#">
                        <span>{"Xem CAT-001"}</span>
                        {" "}
                        <span className="material-symbols-outlined text-[16px]">{"open_in_new"}</span>
                      </a>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                      <div className="relative rounded-lg overflow-hidden bg-surface-container-lowest group">
                        <img className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" data-alt="Close up archival studio photograph of an antique Chawan celadon tea bowl with delicate pale jade green crackle glaze on dark textured clay pedestal, soft museum lighting, moody shadows, luxury catalog aesthetic with warm antique gold ambient reflections" src="/assets/stitch/remote/d47dc2625ebb4132.webp" alt="Close up archival studio photograph of an antique Chawan celadon tea bowl with delicate pale jade green crackle glaze on dark textured clay pedestal, soft museum lighting, moody shadows, luxury catalog aesthetic with warm antique gold ambient reflections" loading="lazy"/>
                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/80 to-transparent p-space-sm">
                          <span className="font-label-sm text-label-sm text-secondary uppercase font-semibold">{"ẢNH GỐC NIÊM YẾT (CAT-001)"}</span>
                          <p className="font-body-sm text-body-sm text-on-surface truncate">{"Vân men rạn ngọc tự nhiên • Vành miệng 11.8cm"}</p>
                        </div>
                      </div>
                      <div className="relative rounded-lg overflow-hidden bg-surface-container-lowest group">
                        <img className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" data-alt="High precision inspection camera photograph of handcrafted paulownia wood box with black artisan ink stamp calligraphy, dark indigo blue Sanada Himo ribbon braided tightly around the wooden box on dark slate table under directional lamp" src="/assets/stitch/remote/539cc6a32dcee61e.webp" alt="High precision inspection camera photograph of handcrafted paulownia wood box with black artisan ink stamp calligraphy, dark indigo blue Sanada Himo ribbon braided tightly around the wooden box on dark slate table under directional lamp" loading="lazy"/>
                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/80 to-transparent p-space-sm">
                          <span className="font-label-sm text-label-sm text-tertiary uppercase font-semibold">{"QUY CHUẨN ĐÓNG GÓI HỘP GỖ"}</span>
                          <p className="font-body-sm text-body-sm text-on-surface truncate">{"Hộp gỗ Paulownia • Triện Mộc Thạch & Dây Sanada"}</p>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-space-sm bg-surface-container-low p-space-md rounded-lg font-body-sm text-body-sm">
                      <div>
                        <span className="font-label-sm text-label-sm text-outline block">{"VẬT LIỆU"}</span>
                        {" "}
                        <span className="text-on-surface font-medium">{"Đất sét nung củi, men rạn"}</span>
                      </div>
                      <div>
                        <span className="font-label-sm text-label-sm text-outline block">{"TRỌNG LƯỢNG RÒNG"}</span>
                        {" "}
                        <span className="text-on-surface font-medium">{"415 gram (±5g)"}</span>
                      </div>
                      <div>
                        <span className="font-label-sm text-label-sm text-outline block">{"VỊ TRÍ Ô KHO GỐC"}</span>
                        {" "}
                        <span className="text-primary font-medium">{"KHO-A / KỆ-04 / NGĂN-B2"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-surface-container rounded-xl p-space-lg shadow-md space-y-space-lg">
                    <div className="flex items-center justify-between pb-space-xs">
                      <div className="flex items-center gap-space-sm">
                        <span className="material-symbols-outlined text-primary text-[24px]">{"fact_check"}</span>
                        <div>
                          <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Bảng kiểm tra chất lượng hiện vật & đóng gói"}</h2>
                          <span className="font-label-sm text-label-sm text-outline">{"BẮT BUỘC HOÀN TẤT 4/4 MỤC TRƯỚC KHI TẠO VẬN ĐƠN GHN"}</span>
                        </div>
                      </div>
                      <div className="px-space-md py-1 rounded-full bg-primary/10 text-primary font-label-sm text-label-sm font-semibold" id="checklist-counter">{" ĐÃ XÁC NHẬN 3/4 MỤC "}</div>
                    </div>
                    <div className="space-y-space-md" id="checklist-container">
                      <label className="flex items-start gap-space-md p-space-md rounded-lg bg-surface-container-low hover:bg-surface-container-high transition-colors cursor-pointer select-none">
                        <input defaultChecked className="checklist-item mt-1 w-5 h-5 rounded accent-primary bg-surface-container-highest cursor-pointer" type="checkbox"/>
                        <div className="flex-1 space-y-0.5">
                          <div className="flex items-center justify-between">
                            <span className="font-label-lg text-label-lg text-on-surface font-medium">{"1. Kiểm tra cốt gốm & đường men rạn tự nhiên theo đúng ảnh CAT-001"}</span>
                            {" "}
                            <span className="font-label-sm text-label-sm text-tertiary">{"ĐẠT GIÁM ĐỊNH"}</span>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">{" Xác nhận bề mặt không phát sinh vết rạn nứt ngoài ý muốn, không sứt mẻ thành chén. Lớp men ngọc celadon bóng mờ đồng nhất theo biên bản giám định đầu vào. "}</p>
                        </div>
                      </label>
                      <label className="flex items-start gap-space-md p-space-md rounded-lg bg-surface-container-low hover:bg-surface-container-high transition-colors cursor-pointer select-none">
                        <input defaultChecked className="checklist-item mt-1 w-5 h-5 rounded accent-primary bg-surface-container-highest cursor-pointer" type="checkbox"/>
                        <div className="flex-1 space-y-0.5">
                          <div className="flex items-center justify-between">
                            <span className="font-label-lg text-label-lg text-on-surface font-medium">{"2. Đặt vào Hộp gỗ Paulownia & thắt dây Sanada Himo màu chàm"}</span>
                            {" "}
                            <span className="font-label-sm text-label-sm text-tertiary">{"HOÀN TẤT"}</span>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">{" Có kèm túi vải đay bọc chén (Ukon cloth) và dấu triện nghệ nhân khắc chìm dưới đáy hộp. Dây buộc theo kiểu thắt nút truyền thống 4 góc cố định nắp. "}</p>
                        </div>
                      </label>
                      <label className="flex items-start gap-space-md p-space-md rounded-lg bg-surface-container-low hover:bg-surface-container-high transition-colors cursor-pointer select-none">
                        <input defaultChecked className="checklist-item mt-1 w-5 h-5 rounded accent-primary bg-surface-container-highest cursor-pointer" type="checkbox"/>
                        <div className="flex-1 space-y-0.5">
                          <div className="flex items-center justify-between">
                            <span className="font-label-lg text-label-lg text-on-surface font-medium">{"3. Bọc 4 lớp đệm khí (Bubble wrap) dày ≥ 3.5cm"}</span>
                            {" "}
                            <span className="font-label-sm text-label-sm text-tertiary">{"≥ 3.8CM ĐO ĐẠC"}</span>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">{" Quy chuẩn gia cố gốm sứ mỹ nghệ cao cấp chống rung xóc, áp dụng cho lộ trình vận chuyển liên tỉnh. Lớp đệm ngoài cùng kháng ẩm 100%. "}</p>
                        </div>
                      </label>
                      <label className="flex items-start gap-space-md p-space-md rounded-lg bg-surface-container-high hover:bg-surface-container-highest transition-colors cursor-pointer select-none">
                        <input className="checklist-item mt-1 w-5 h-5 rounded accent-primary bg-surface-container-highest cursor-pointer" id="seal-checkbox" type="checkbox"/>
                        <div className="flex-1 space-y-0.5">
                          <div className="flex items-center justify-between">
                            <span className="font-label-lg text-label-lg text-primary font-semibold">{"4. Dán mã niêm phong bảo an Nexus Seal #NS-99214"}</span>
                            {" "}
                            <span className="font-label-sm text-label-sm text-error bg-error-container/40 text-error-container px-2 py-0.5 rounded">{"CHỜ DÁN TEM"}</span>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">
                            {" Tem bảo an vỡ độc quyền số hiệu "}
                            <code className="text-primary font-semibold">{"#NS-99214"}</code>
                            {" dán chéo mép nắp hộp ngoài. Quét mã QR xác thực lần cuối trước khi kích hoạt FUL-003. "}
                          </p>
                        </div>
                      </label>
                    </div>
                    <div className="pt-space-xs space-y-1.5">
                      <div className="flex justify-between font-label-sm text-label-sm">
                        <span className="text-outline">{"Tiến độ sẵn sàng đóng gói xuất xưởng"}</span>
                        {" "}
                        <span className="text-primary font-semibold" id="progress-percentage">{"75%"}</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-surface-container-lowest overflow-hidden">
                        <div className="h-full bg-primary-container rounded-full transition-all duration-300" id="progress-bar-fill" style={{"width":"75%"}}></div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-span-12 lg:col-span-5 space-y-space-xl">
                  <div className="bg-surface-container rounded-xl p-space-lg shadow-md space-y-space-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-space-sm">
                        <span className="material-symbols-outlined text-primary text-[24px]">{"swap_horizontal_circle"}</span>
                        <div>
                          <h2 className="font-headline-sm text-headline-sm text-on-surface">{"Vị thế kho bảo an"}</h2>
                          <span className="font-label-sm text-label-sm text-outline">{"ATELIER MỘC VAULT TELEMETRY"}</span>
                        </div>
                      </div>
                      <span className="px-space-md py-1 rounded bg-secondary-container text-secondary font-label-sm text-label-sm font-semibold tracking-wider" id="current-state-badge">{" UNAVAILABLE (KHÓA XƯỞNG) "}</span>
                    </div>
                    <div className="bg-surface-container-low p-space-md rounded-lg space-y-space-md">
                      <div className="flex items-center justify-between text-center relative">
                        <div className="flex flex-col items-center z-10 space-y-1 flex-1">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-surface-container-highest text-outline transition-colors" id="node-reserved">
                            <span className="material-symbols-outlined text-[20px]">{"lock_clock"}</span>
                          </div>
                          <span className="font-label-sm text-label-sm font-semibold text-on-surface">{"RESERVED"}</span>
                          {" "}
                          <span className="font-body-sm text-body-sm text-outline">{"Giữ chỗ đơn"}</span>
                        </div>
                        <div className="flex-1 h-0.5 bg-primary/40 -mt-5 relative">
                          <span className="material-symbols-outlined absolute -top-2 left-1/2 -translate-x-1/2 text-primary text-[14px]">{"arrow_forward"}</span>
                        </div>
                        <div className="flex flex-col items-center z-10 space-y-1 flex-1">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-primary text-on-primary font-bold shadow-[0_0_16px_rgba(243,207,144,0.35)] transition-colors" id="node-unavailable">
                            <span className="material-symbols-outlined text-[20px]">{"precision_manufacturing"}</span>
                          </div>
                          <span className="font-label-sm text-label-sm font-semibold text-primary">{"UNAVAILABLE"}</span>
                          {" "}
                          <span className="font-body-sm text-body-sm text-on-surface-variant">{"Khu đóng gói"}</span>
                        </div>
                        <div className="flex-1 h-0.5 bg-surface-container-highest -mt-5 relative">
                          <span className="material-symbols-outlined absolute -top-2 left-1/2 -translate-x-1/2 text-outline text-[14px]">{"arrow_forward"}</span>
                        </div>
                        <div className="flex flex-col items-center z-10 space-y-1 flex-1">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-surface-container-highest text-outline transition-colors" id="node-handoff">
                            <span className="material-symbols-outlined text-[20px]">{"local_shipping"}</span>
                          </div>
                          <span className="font-label-sm text-label-sm font-semibold text-outline">{"HANDOFF"}</span>
                          {" "}
                          <span className="font-body-sm text-body-sm text-outline">{"Vận chuyển"}</span>
                        </div>
                      </div>
                      <div className="p-space-sm rounded bg-surface-container text-on-surface-variant font-body-sm text-body-sm flex items-start gap-space-sm" id="state-description-text">
                        <span className="material-symbols-outlined text-primary text-[18px] shrink-0 mt-0.5">{"info"}</span>
                        {" "}
                        <span>
                          <strong>{"Vật phẩm đã được PICK (Khóa vật lý):"}</strong>
                          {" Hiện vật đã rời giá kệ kho chính, đưa vào bàn đóng gói chuyên biệt của Atelier Mộc nhằm loại trừ nguy cơ nhầm lẫn hoặc trùng đơn."}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-space-md">
                      <button className="flex items-center justify-center gap-space-xs py-space-md px-space-md rounded-lg font-label-lg text-label-lg uppercase tracking-wider transition-all bg-surface-container-highest text-outline cursor-not-allowed opacity-50" disabled id="btn-pick" type="button">
                        <span className="material-symbols-outlined text-[20px]">{"fact_check"}</span>
                        {" "}
                        <span>{"Đã Nhặt (Picked)"}</span>
                      </button>
                      {" "}
                      <button className="flex items-center justify-center gap-space-xs py-space-md px-space-md rounded-lg font-label-lg text-label-lg uppercase tracking-wider transition-all bg-surface-container-high hover:bg-surface-container-highest text-on-surface hover:text-primary active:scale-[0.98]" id="btn-unpick" type="button">
                        <span className="material-symbols-outlined text-[20px]">{"undo"}</span>
                        {" "}
                        <span>{"Bỏ Nhặt (Unpick)"}</span>
                      </button>
                    </div>
                    <div className="font-body-sm text-body-sm text-outline text-center">
                      {" * Thao tác "}
                      <em>{"Unpick"}</em>
                      {" chuyển vị thế từ UNAVAILABLE về RESERVED nếu phát hiện lỗi bao bì trước khi in nhãn. "}
                    </div>
                  </div>
                  <div className="bg-surface-container rounded-xl p-space-lg shadow-md space-y-space-md relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-space-sm">
                        <span className="material-symbols-outlined text-error text-[24px]">{"fitbit_push_ups"}</span>
                        <div>
                          <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Pre-cancel Stop Guard"}</h3>
                          <span className="font-label-sm text-label-sm text-outline">{"CHUẨN ĐẶC TẢ SRS v2.0 • PHÒNG NGỪA TRANH CHẤP"}</span>
                        </div>
                      </div>
                      <span className="px-space-sm py-0.5 rounded bg-surface-container-low text-tertiary font-label-sm text-label-sm">{"ESCROW ACTIVE"}</span>
                    </div>
                    <div className="p-space-md rounded-lg bg-surface-container-lowest space-y-space-sm">
                      <div className="flex items-center gap-space-xs text-error font-label-sm text-label-sm uppercase tracking-wider font-semibold">
                        <span className="material-symbols-outlined text-[16px]">{"shield_with_heart"}</span>
                        {" "}
                        <span>{"CẢNH BÁO BẢO VỆ GIAO DỊCH (CRITICAL RULE)"}</span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface leading-relaxed">
                        {" Nếu người mua gửi "}
                        <strong className="text-primary">{"Yêu cầu hủy đơn đã thanh toán"}</strong>
                        {" trước khi bàn giao shipper ("}
                        <em className="text-secondary">{"Pre-handoff Cancellation Request"}</em>
                        {"), hệ thống lập tức "}
                        <strong>{"KHÓA QUY TRÌNH ĐÓNG GÓI"}</strong>
                        {", "}
                        <strong>{"NGĂN CHẶN IN PHIẾU GỬI MỚI"}</strong>
                        {", yêu cầu Người bán UNPICK giải phóng vị thế tồn kho về "}
                        <em>{"Available"}</em>
                        {" và kích hoạt hoàn tiền tự động qua "}
                        <em>{"Refund Simulator"}</em>
                        {". "}
                      </p>
                      <div className="p-space-xs rounded bg-surface-container-high/60 font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-outline text-[16px]">{"info"}</span>
                        {" "}
                        <span>
                          {"Trường hợp kiện hàng đã bàn giao tài xế GHN, hệ thống lập tức chuyển tiếp thành "}
                          <strong>{"Quy trình khiếu nại trả hàng RET-001"}</strong>
                          {"!"}
                        </span>
                      </div>
                    </div>
                    <div className="bg-surface-container-low p-space-md rounded-lg space-y-space-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-label-sm text-label-sm text-outline">{"GIẢ LẬP SỰ CỐ PRE-HANDOFF CANCEL"}</span>
                        {" "}
                        <button className="px-space-sm py-1 rounded font-label-sm text-label-sm bg-surface-container-high text-primary hover:bg-surface-container-highest transition-colors font-medium flex items-center gap-1" id="toggle-cancel-sim" type="button">
                          <span className="material-symbols-outlined text-[14px]">{"play_circle"}</span>
                          {" "}
                          <span id="sim-btn-text">{"Giả lập Người Mua bấm Hủy"}</span>
                        </button>
                      </div>
                      <div className="hidden p-space-sm rounded bg-error-container/30 text-on-error-container font-body-sm text-body-sm flex items-start gap-space-sm" id="interlock-banner">
                        <span className="material-symbols-outlined text-error text-[20px] shrink-0 mt-0.5">{"block"}</span>
                        <div className="space-y-1">
                          <span className="font-label-sm text-label-sm text-error uppercase font-bold tracking-wider block">{"KHÓA LIÊN ĐỘNG: ĐƠN HÀNG ĐANG CÓ YÊU CẦU HỦY!"}</span>
                          <p className="text-on-surface text-body-sm font-body-sm">{" Thao tác bàn giao FUL-003 đã bị vô hiệu hóa. Vui lòng bấm [Bỏ Nhặt (Unpick)] để trả hiện vật về kho và xác nhận biểu mẫu hoàn tiền tự động 28.500.000 ₫ cho người mua. "}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-surface-container rounded-xl p-space-lg shadow-md space-y-space-md">
                    <div className="space-y-space-xs">
                      <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider block">{"KẾT THÚC CÔNG ĐOẠN ĐÓNG GÓI"}</span>
                      <div className="flex items-center justify-between font-label-lg text-label-lg">
                        <span className="text-on-surface">{"Đơn vị vận chuyển liên kết:"}</span>
                        {" "}
                        <span className="text-primary font-semibold">{"Giao Hàng Nhanh (GHN Express)"}</span>
                      </div>
                    </div>
                    <div className="space-y-space-sm pt-space-xs">
                      <button className="w-full h-12 flex items-center justify-center gap-space-sm rounded-lg bg-primary-container text-on-primary-container font-label-lg text-label-lg font-semibold uppercase tracking-wider hover:brightness-105 active:scale-[0.99] transition-all shadow-md" id="btn-handoff-ghn" type="button">
                        <span className="material-symbols-outlined text-[22px]">{"local_shipping"}</span>
                        {" "}
                        <span>{"In phiếu gửi & Bàn giao GHN FUL-003"}</span>
                      </button>
                      <button className="w-full h-12 flex items-center justify-center gap-space-sm rounded-lg bg-surface-container-high text-on-surface hover:text-primary hover:bg-surface-container-highest font-label-lg text-label-lg font-medium transition-all" type="button">
                        <span className="material-symbols-outlined text-[20px] text-outline">{"pause_circle"}</span>
                        {" "}
                        <span>{"Tạm dừng để đối soát"}</span>
                      </button>
                    </div>
                    <div className="flex items-center justify-between font-label-sm text-label-sm text-outline pt-space-xs">
                      <span className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                        {" Cổng in mã vạch ZPL/PDF sẵn sàng "}
                      </span>
                      {" "}
                      <span>{"Mã bảo lãnh #SEC-9912"}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="fixed bottom-6 right-6 z-50 transform translate-y-24 opacity-0 transition-all duration-300 pointer-events-none" id="toast-notify">
                <div className="bg-surface-container-highest px-space-lg py-space-md rounded-xl shadow-2xl flex items-center gap-space-md text-on-surface">
                  <span className="material-symbols-outlined text-primary text-[24px]" id="toast-icon">{"info"}</span>
                  <div className="flex flex-col">
                    <span className="font-label-lg text-label-lg font-semibold" id="toast-title">{"Thông báo hệ thống"}</span>
                    {" "}
                    <span className="font-body-sm text-body-sm text-on-surface-variant" id="toast-msg">{"Dữ liệu đã được cập nhật"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>);
}
