/* GENERATED from designs/stitch/source/ds_001_design_system_component_board/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 7c184a6f3d2482d9 */
/* eslint-disable */
export const meta = {"id":"ds_001_design_system_component_board","label":"Đặc Tả Thành Phần Hệ Thống","title":"NEXUS — Midnight Auction"} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface-container-lowest text-on-surface antialiased min-h-screen relative selection:bg-primary-container selection:text-on-primary-container" data-screen="ds_001_design_system_component_board">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-[480px] bg-[radial-gradient(circle_at_50%_0%,rgba(170,152,232,0.08)_0%,rgba(9,9,15,0)_70%)] z-0"></div>
      <header className="fixed top-0 inset-x-0 z-50 bg-surface/90 backdrop-blur-md border-b border-surface-variant">
        <div className="max-w-[1240px] mx-auto px-gutter h-20 flex items-center justify-between gap-gutter">
          <div className="flex items-center gap-space-md shrink-0">
            <img alt="NEXUS Midnight Auction Logo" className="h-8 w-auto object-contain" src="/assets/stitch/nexus-logo.png" loading="lazy"/>
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm tracking-wider text-primary font-medium leading-none">{"NEXUS"}</span>
              <span className="font-label-sm text-label-sm tracking-[0.2em] text-on-surface-variant uppercase mt-1">{"Midnight Auction"}</span>
            </div>
          </div>
          <nav className="hidden xl:flex items-center gap-margin-mobile" data-active-classes="text-primary font-bold">
            <a aria-current="page" className="transition-colors py-space-sm text-primary font-bold" data-path="kham-pha" href="#">{"Khám phá"}</a>
            <a className="font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors py-space-sm" data-path="phien-dau-gia" href="#">{"Phiên đấu giá"}</a>
            <a className="font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors py-space-sm" data-path="bo-suu-tap" href="#">{"Bộ sưu tập"}</a>
            <a className="font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors py-space-sm" data-path="quy-che-minh-bach" href="#">{"Quy chế & Minh bạch"}</a>
          </nav>
          <div className="flex items-center gap-space-md shrink-0">
            <div className="relative hidden lg:block">
              <span className="material-symbols-outlined absolute left-space-md top-1/2 -translate-y-1/2 text-outline text-[18px]">{"search"}</span>
              <input className="w-56 pl-9 pr-space-md py-1.5 bg-surface-container-low border border-surface-variant rounded text-on-surface placeholder:text-outline font-body-sm text-body-sm focus:outline-none focus:border-primary-container transition-colors" placeholder="Tìm kiếm hiện vật, tác phẩm..." type="text"/>
            </div>
            <div className="flex items-center gap-space-xs">
              <button className="relative p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded transition-colors" title="Thông báo" type="button">
                <span className="material-symbols-outlined text-[20px]">{"notifications"}</span>
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary"></span>
              </button>
              <button className="relative p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded transition-colors" title="Giỏ theo dõi & Lô trúng" type="button">
                <span className="material-symbols-outlined text-[20px]">{"shopping_bag"}</span>
                <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm flex items-center justify-center leading-none">{"2"}</span>
              </button>
            </div>
            <div className="h-6 w-px bg-surface-variant mx-space-xs hidden sm:block"></div>
            <div className="flex items-center gap-space-md bg-surface-container-low border border-surface-variant rounded-full py-1 pl-1 pr-3">
              <img alt="Profile" className="w-8 h-8 rounded-full object-cover shrink-0" src="/assets/stitch/remote/f9cbad159d7b699d.webp" loading="lazy"/>
              <div className="hidden md:flex flex-col text-left leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="font-label-md text-label-md text-on-surface font-medium truncate max-w-[120px]">{"An"}</span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">{"(Uy tín: 60.00)"}</span>
                </div>
                <div className="flex items-center mt-0.5">
                  <span className="px-1.5 py-0.2 bg-secondary-container/60 text-secondary font-label-sm text-label-sm rounded-[2px]">{"Người mua"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
      <main className="relative z-10 w-full pt-20 bg-transparent min-h-[calc(100vh-160px)]">
        <div className="flex flex-col w-full">
          <div className="w-full max-w-[1240px] mx-auto px-gutter py-space-xl flex flex-col gap-16">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-surface-variant">
              <div className="flex flex-col gap-2 max-w-2xl">
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-0.5 rounded bg-surface-container-high text-primary font-label-sm text-label-sm uppercase tracking-widest">{"HỆ THỐNG THIẾT KẾ"}</span>
                  {" "}
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-tertiary/10 text-tertiary font-label-sm text-label-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span>
                    {" Hệ Thống Trực Tuyến "}
                  </span>
                </div>
                <h1 className="font-display-lg text-display-lg text-on-surface">{"Đặc Tả Thành Phần Hệ Thống"}</h1>
                <p className="font-body-lg text-body-lg text-on-surface-variant">{"Sản phẩm được lưu tại kho của người bán; bài đăng đã được duyệt online theo quy định nền tảng."}</p>
              </div>
              <div className="flex flex-col items-start md:items-end gap-1.5 shrink-0 bg-surface-container-low p-4 rounded-xl border border-surface-variant">
                <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">{"Phiên bản quy chuẩn"}</span>
                {" "}
                <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"NEXUS Core Design System v2.04"}</span>
                {" "}
                <span className="font-body-sm text-body-sm text-on-surface-variant">{"Đồng bộ: Khoảng màu sRGB & Native Vietnamese"}</span>
              </div>
            </header>
            <section className="flex flex-col gap-8">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="font-label-sm text-label-sm text-primary tracking-widest uppercase">{"01 / BẢNG MÀU HỆ THỐNG"}</span>
                </div>
                <h2 className="font-headline-lg text-headline-lg text-on-surface">{"Bảng Màu Chủ Đạo (Color Palette Tokens)"}</h2>
                <p className="font-body-md text-body-md text-on-surface-variant">{"Cấu trúc độ sâu tĩnh lặng kết hợp vàng cổ điển và sắc tím huỳnh quang bí ẩn."}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                <div className="bg-surface-container-lowest p-5 rounded-xl border border-surface-variant flex flex-col justify-between h-44 shadow-sm hover:border-outline transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-outline uppercase">{"Khung nền tĩnh"}</span>
                    {" "}
                    <span className="w-4 h-4 rounded-full bg-surface-container-lowest border border-outline-variant"></span>
                  </div>
                  <div>
                    <div className="font-headline-sm text-headline-sm text-on-surface font-medium">{"Void Canvas"}</div>
                    <div className="font-label-md text-label-md text-primary mt-0.5">{"#09090F (98% Obsidian)"}</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"Nền chính ứng dụng, tạo độ tương phản thuần chất."}</p>
                  </div>
                </div>
                <div className="bg-surface-dim p-5 rounded-xl border border-surface-variant flex flex-col justify-between h-44 shadow-sm hover:border-outline transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-outline uppercase">{"Bề mặt cấp 1"}</span>
                    {" "}
                    <span className="w-4 h-4 rounded-full bg-surface-dim border border-outline-variant"></span>
                  </div>
                  <div>
                    <div className="font-headline-sm text-headline-sm text-on-surface font-medium">{"Surface Base"}</div>
                    <div className="font-label-md text-label-md text-primary mt-0.5">{"#12121C (Surface)"}</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"Lớp thẻ sản phẩm, danh mục và cột tác vụ cố định."}</p>
                  </div>
                </div>
                <div className="bg-surface-container-high p-5 rounded-xl border border-surface-variant flex flex-col justify-between h-44 shadow-sm hover:border-outline transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-outline uppercase">{"Lớp nâng cấp 2"}</span>
                    {" "}
                    <span className="w-4 h-4 rounded-full bg-surface-container-high border border-outline"></span>
                  </div>
                  <div>
                    <div className="font-headline-sm text-headline-sm text-on-surface font-medium">{"Container High"}</div>
                    <div className="font-label-md text-label-md text-primary mt-0.5">{"#1B1928 (Elevated)"}</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"Bảng đấu giá trực tiếp, modal và popover nổi bật."}</p>
                  </div>
                </div>
                <div className="bg-primary-container p-5 rounded-xl flex flex-col justify-between h-44 shadow-md text-on-primary-container">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm opacity-80 uppercase">{"Huy hiệu & Quyền lực"}</span>
                    {" "}
                    <span className="w-4 h-4 rounded-full bg-on-primary-container"></span>
                  </div>
                  <div>
                    <div className="font-headline-sm text-headline-sm font-semibold">{"Antique Gold"}</div>
                    <div className="font-label-md text-label-md font-mono mt-0.5">{"#D6B477 • Primary"}</div>
                    <p className="font-body-sm text-body-sm opacity-90 mt-1">{"Nút đặt giá then chốt, giá đấu thắng cuộc và chứng thư."}</p>
                  </div>
                </div>
                <div className="bg-secondary-container p-5 rounded-xl flex flex-col justify-between h-44 shadow-md text-on-secondary-container">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm opacity-80 uppercase">{"Sắc thái huyền ảo"}</span>
                    {" "}
                    <span className="w-4 h-4 rounded-full bg-secondary"></span>
                  </div>
                  <div>
                    <div className="font-headline-sm text-headline-sm font-semibold text-secondary">{"Violet Accent"}</div>
                    <div className="font-label-md text-label-md font-mono mt-0.5 text-secondary-fixed">{"#AA98E8 / #CDBDFF"}</div>
                    <p className="font-body-sm text-body-sm opacity-90 mt-1">{"Chỉ báo thời gian đếm ngược, huy hiệu người sưu tầm."}</p>
                  </div>
                </div>
                <div className="bg-surface-container-low p-5 rounded-xl border border-tertiary-container/30 flex flex-col justify-between h-44 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-tertiary uppercase">{"Thành công & Khả dụng"}</span>
                    {" "}
                    <span className="w-4 h-4 rounded-full bg-tertiary"></span>
                  </div>
                  <div>
                    <div className="font-headline-sm text-headline-sm text-tertiary font-medium">{"Mint Jade"}</div>
                    <div className="font-label-md text-label-md text-tertiary-fixed mt-0.5">{"#72D6AD • Success"}</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"Trạng thái lô hàng trực tiếp, khớp lệnh thành công."}</p>
                  </div>
                </div>
                <div className="bg-surface-container-low p-5 rounded-xl border border-error/30 flex flex-col justify-between h-44 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-error uppercase">{"Cảnh báo & Vượt giá"}</span>
                    {" "}
                    <span className="w-4 h-4 rounded-full bg-error"></span>
                  </div>
                  <div>
                    <div className="font-headline-sm text-headline-sm text-error font-medium">{"Crimson Rose"}</div>
                    <div className="font-label-md text-label-md text-error mt-0.5">{"#FF919F • Alert / Outbid"}</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"Thông báo bị trả giá cao hơn, lỗi thẻ và hủy phiên."}</p>
                  </div>
                </div>
                <div className="bg-surface-container-low p-5 rounded-xl border border-surface-variant flex flex-col justify-between h-44 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-outline uppercase">{"Đường viền vi mô"}</span>
                    {" "}
                    <span className="w-4 h-4 rounded-full bg-outline-variant"></span>
                  </div>
                  <div>
                    <div className="font-headline-sm text-headline-sm text-on-surface font-medium">{"Hairline Borders"}</div>
                    <div className="font-label-md text-label-md text-on-surface-variant mt-0.5">{"#343044 & #70677E"}</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"Đường kẻ phân tách tĩnh và trạng thái hover tương tác."}</p>
                  </div>
                </div>
              </div>
            </section>
            <section className="flex flex-col gap-8">
              <div className="flex flex-col gap-1">
                <span className="font-label-sm text-label-sm text-primary tracking-widest uppercase">{"02 / THANG ĐO ĐIÊU KHẮC CHỮ"}</span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface">{"Thang Đo Kiểu Chữ (Typography Scale)"}</h2>
                <p className="font-body-md text-body-md text-on-surface-variant">{"Sự giao thoa thanh lịch giữa Noto Serif cổ điển và Be Vietnam Pro hiện đại có dấu chuẩn xác."}</p>
              </div>
              <div className="bg-surface-container-low rounded-2xl p-6 md:p-8 border border-surface-variant flex flex-col gap-8">
                <div className="flex flex-col lg:flex-row lg:items-baseline justify-between gap-4 pb-6 border-b border-surface-variant/40">
                  <div className="w-48 shrink-0">
                    <span className="font-label-md text-label-md text-primary block">{"Display Large"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-outline">{"Noto Serif • 56px / -0.02em"}</span>
                  </div>
                  <div className="grow font-display-lg text-display-lg text-on-surface">{" Đấu giá lúc nửa đêm "}</div>
                </div>
                <div className="flex flex-col lg:flex-row lg:items-baseline justify-between gap-4 pb-6 border-b border-surface-variant/40">
                  <div className="w-48 shrink-0">
                    <span className="font-label-md text-label-md text-primary block">{"Headline XL"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-outline">{"Noto Serif • 40px / -0.015em"}</span>
                  </div>
                  <div className="grow font-headline-xl text-headline-xl text-on-surface">{" Kiệt tác thủ công độc bản thế kỷ XIX "}</div>
                </div>
                <div className="flex flex-col lg:flex-row lg:items-baseline justify-between gap-4 pb-6 border-b border-surface-variant/40">
                  <div className="w-48 shrink-0">
                    <span className="font-label-md text-label-md text-primary block">{"Headline Large"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-outline">{"Noto Serif • 30px / 500"}</span>
                  </div>
                  <div className="grow font-headline-lg text-headline-lg text-on-surface">{" Máy ảnh Leica M6 Titanium — Lô đấu giá số 08 "}</div>
                </div>
                <div className="flex flex-col lg:flex-row lg:items-baseline justify-between gap-4 pb-6 border-b border-surface-variant/40">
                  <div className="w-48 shrink-0">
                    <span className="font-label-md text-label-md text-primary block">{"Headline Medium"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-outline">{"Noto Serif • 24px / 500"}</span>
                  </div>
                  <div className="grow font-headline-md text-headline-md text-on-surface">{" Mức giá khởi điểm: 15.000.000 ₫ (Bài đăng đã duyệt online) "}</div>
                </div>
                <div className="flex flex-col lg:flex-row lg:items-baseline justify-between gap-4 pb-6 border-b border-surface-variant/40">
                  <div className="w-48 shrink-0">
                    <span className="font-label-md text-label-md text-primary block">{"Headline Small"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-outline">{"Noto Serif • 20px / 600"}</span>
                  </div>
                  <div className="grow font-headline-sm text-headline-sm text-primary">{" Lịch sử giao dịch mã khóa bảo mật NEX-9921 "}</div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                  <div className="flex flex-col gap-2 p-4 bg-surface-container rounded-xl border border-surface-variant">
                    <span className="font-label-md text-label-md text-secondary">{"Body Large • 16px"}</span>
                    <p className="font-body-lg text-body-lg text-on-surface">{"Sản phẩm được lưu tại kho của người bán; bài đăng đã được duyệt online theo quy định nền tảng."}</p>
                  </div>
                  <div className="flex flex-col gap-2 p-4 bg-surface-container rounded-xl border border-surface-variant">
                    <span className="font-label-md text-label-md text-secondary">{"Body Medium • 14px"}</span>
                    <p className="font-body-md text-body-md text-on-surface-variant">{" Thời gian đếm ngược tự động gia hạn thêm 120 giây nếu xuất hiện lệnh trả giá trong 60 giây cuối cùng để bảo toàn sự công bằng. "}</p>
                  </div>
                  <div className="flex flex-col gap-2 p-4 bg-surface-container rounded-xl border border-surface-variant">
                    <span className="font-label-md text-label-md text-secondary">{"Caption & Code/SKU • 12px"}</span>
                    <p className="font-body-sm text-body-sm text-outline">
                      {" MÃ ĐỊNH DANH: "}
                      <span className="text-primary font-mono font-medium">{"LOT-LEICA-M6-TITAN-VN88"}</span>
                      <br/>
                      {" CHỨNG TỪ: KHÔNG THAY THẾ HÓA ĐƠN GTGT "}
                    </p>
                  </div>
                </div>
              </div>
            </section>
            <section className="flex flex-col gap-8">
              <div className="flex flex-col gap-1">
                <span className="font-label-sm text-label-sm text-primary tracking-widest uppercase">{"03 / TRẠNG THÁI NÚT BẤM"}</span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface">{"Nút Tương Tác & Tình Trạng Kích Hoạt (Button States)"}</h2>
                <p className="font-body-md text-body-md text-on-surface-variant">{"Chiều cao tối thiểu 44px chuẩn hóa, vùng bấm xúc giác mở rộng, hỗ trợ thao tác khẩn cấp."}</p>
              </div>
              <div className="bg-surface-container-low rounded-2xl p-6 md:p-8 border border-surface-variant flex flex-col gap-8">
                <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 items-center font-label-sm text-label-sm text-outline uppercase pb-3 border-b border-surface-variant">
                  <div className="">{"Loại Nút"}</div>
                  <div className="">{"Mặc Định (Default)"}</div>
                  <div className="">{"Lướt Qua (Hover)"}</div>
                  <div className="">{"Tiêu Điểm (Focused ring-2)"}</div>
                  <div className="">{"Đang Tải / Vô Hiệu"}</div>
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 items-center">
                  <div className="flex flex-col">
                    <span className="font-label-lg text-label-lg text-on-surface">{"Primary Gold"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-outline">{"Đặt giá chính thức"}</span>
                  </div>
                  <div>
                    <button className="h-11 px-5 w-full bg-primary-container text-on-primary-container font-label-lg text-label-lg rounded-lg uppercase tracking-wider font-semibold transition-colors flex items-center justify-center gap-2 shadow-sm" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"gavel"}</span>
                      {" Đặt Giá Ngay "}
                    </button>
                  </div>
                  <div>
                    <button className="h-11 px-5 w-full bg-primary text-on-primary font-label-lg text-label-lg rounded-lg uppercase tracking-wider font-semibold flex items-center justify-center gap-2 brightness-110" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"gavel"}</span>
                      {" Đặt Giá Ngay "}
                    </button>
                  </div>
                  <div>
                    <button className="h-11 px-5 w-full bg-primary-container text-on-primary-container font-label-lg text-label-lg rounded-lg uppercase tracking-wider font-semibold flex items-center justify-center gap-2 ring-2 ring-secondary ring-offset-2 ring-offset-background" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"gavel"}</span>
                      {" Đặt Giá Ngay "}
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button className="h-11 px-3 grow bg-primary-container/80 text-on-primary-container font-label-lg text-label-lg rounded-lg uppercase font-semibold flex items-center justify-center gap-1.5" disabled type="button">
                      <svg className="animate-spin h-4 w-4 text-on-primary-container" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        {" "}
                        <path className="opacity-75" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" fill="currentColor"></path>
                      </svg>
                      <span className="text-[11px]">{"Xử lý"}</span>
                    </button>
                    {" "}
                    <button className="h-11 px-3 grow bg-surface-container text-outline font-label-lg text-label-lg rounded-lg uppercase font-semibold cursor-not-allowed border border-surface-variant" disabled type="button">{" Khóa Giá "}</button>
                  </div>
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 items-center">
                  <div className="flex flex-col">
                    <span className="font-label-lg text-label-lg text-on-surface">{"Secondary Ghost"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-outline">{"Giám định & Lưu hồ sơ"}</span>
                  </div>
                  <div>
                    <button className="h-11 px-5 w-full bg-surface-container-high border border-outline-variant text-on-surface font-label-lg text-label-lg rounded-lg flex items-center justify-center gap-2 hover:border-primary transition-colors" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"verified"}</span>
                      {" Yêu Cầu Giám Định "}
                    </button>
                  </div>
                  <div>
                    <button className="h-11 px-5 w-full bg-surface-container-highest border border-primary text-primary font-label-lg text-label-lg rounded-lg flex items-center justify-center gap-2" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"verified"}</span>
                      {" Yêu Cầu Giám Định "}
                    </button>
                  </div>
                  <div>
                    <button className="h-11 px-5 w-full bg-surface-container-high border border-outline-variant text-on-surface font-label-lg text-label-lg rounded-lg flex items-center justify-center gap-2 ring-2 ring-secondary ring-offset-2 ring-offset-background" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"verified"}</span>
                      {" Yêu Cầu Giám Định "}
                    </button>
                  </div>
                  <div>
                    <button className="h-11 px-5 w-full bg-surface-container-lowest border border-surface-variant text-outline font-label-lg text-label-lg rounded-lg flex items-center justify-center gap-2 cursor-not-allowed opacity-50" disabled type="button">{" Đã Niêm Phong "}</button>
                  </div>
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 items-center">
                  <div className="flex flex-col">
                    <span className="font-label-lg text-label-lg text-on-surface">{"Violet Accent"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-outline">{"Lưu bộ sưu tập riêng"}</span>
                  </div>
                  <div>
                    <button className="h-11 px-5 w-full bg-secondary-container text-on-secondary-container font-label-lg text-label-lg rounded-lg flex items-center justify-center gap-2 hover:brightness-110 transition-all" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"bookmark"}</span>
                      {" Ghi Chú Riêng Tư "}
                    </button>
                  </div>
                  <div>
                    <button className="h-11 px-5 w-full bg-secondary text-on-secondary font-label-lg text-label-lg rounded-lg flex items-center justify-center gap-2 brightness-105" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"bookmark"}</span>
                      {" Ghi Chú Riêng Tư "}
                    </button>
                  </div>
                  <div>
                    <button className="h-11 px-5 w-full bg-secondary-container text-on-secondary-container font-label-lg text-label-lg rounded-lg flex items-center justify-center gap-2 ring-2 ring-primary ring-offset-2 ring-offset-background" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"bookmark"}</span>
                      {" Ghi Chú Riêng Tư "}
                    </button>
                  </div>
                  <div>
                    <button className="h-11 px-5 w-full bg-secondary-container/40 text-on-secondary-container/40 font-label-lg text-label-lg rounded-lg flex items-center justify-center gap-2 cursor-not-allowed" disabled type="button">{" Đầy Giới Hạn "}</button>
                  </div>
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 items-center">
                  <div className="flex flex-col">
                    <span className="font-label-lg text-label-lg text-on-surface">{"Destructive / Outbid"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-outline">{"Hủy lệnh / Đè giá nhanh"}</span>
                  </div>
                  <div>
                    <button className="h-11 px-5 w-full bg-surface-container-high border border-error/50 text-error font-label-lg text-label-lg rounded-lg flex items-center justify-center gap-2 hover:bg-error-container/20 transition-colors" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"trending_up"}</span>
                      {" +5.000.000 ₫ "}
                    </button>
                  </div>
                  <div>
                    <button className="h-11 px-5 w-full bg-error text-on-error font-label-lg text-label-lg rounded-lg flex items-center justify-center gap-2" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"cancel"}</span>
                      {" Hủy Trả Giá "}
                    </button>
                  </div>
                  <div>
                    <button className="h-11 px-5 w-full bg-surface-container-high border border-error text-error font-label-lg text-label-lg rounded-lg flex items-center justify-center gap-2 ring-2 ring-error ring-offset-2 ring-offset-background" type="button">{" +10.000.000 ₫ "}</button>
                  </div>
                  <div>
                    <button className="h-11 px-5 w-full bg-surface-container border border-surface-variant text-outline font-label-lg text-label-lg rounded-lg flex items-center justify-center gap-2 cursor-not-allowed opacity-40" disabled type="button">{" Vượt Khung Cho Phép "}</button>
                  </div>
                </div>
              </div>
            </section>
            <section className="flex flex-col gap-8">
              <div className="flex flex-col gap-1">
                <span className="font-label-sm text-label-sm text-primary tracking-widest uppercase">{"04 / BIỂU MẪU & NHẬP LIỆU"}</span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface">{"Phần Tử Biểu Mẫu (Form Controls)"}</h2>
                <p className="font-body-md text-body-md text-on-surface-variant">{"Kiểm soát giá đấu, bước nhảy tự động, định danh số tiền và lựa chọn ủy thác."}</p>
              </div>
              <div className="bg-surface-container-low rounded-2xl p-6 md:p-8 border border-surface-variant grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="font-label-md text-label-md text-on-surface-variant flex items-center justify-between">
                    <span className="">{"Họ & Tên Người Đấu Giá"}</span>
                    {" "}
                    <span className="text-outline text-[11px]">{"Bắt buộc"}</span>
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">{"person"}</span>
                    {" "}
                    <input className="w-full h-11 pl-10 pr-3 bg-surface-container-high border border-outline-variant rounded-lg text-on-surface font-body-md text-body-md focus:outline-none focus:border-primary transition-colors" type="text" defaultValue="Nguyễn Hoàng An"/>
                  </div>
                  <p className="font-body-sm text-body-sm text-outline">{"Tên trên thẻ căn cước gắn chip hoặc hộ chiếu."}</p>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-label-md text-label-md text-primary flex items-center justify-between">
                    <span className="">{"Mức Giá Đặt Mong Muốn (₫)"}</span>
                    {" "}
                    <span className="text-primary text-[11px] font-semibold">{"Đang nhập"}</span>
                  </label>
                  <div className="relative">
                    <input className="w-full h-11 pl-4 pr-12 bg-surface-container-high border border-primary rounded-lg text-primary font-headline-sm text-headline-sm focus:outline-none ring-2 ring-primary/20 transition-all" type="text" defaultValue="485.000.000"/>
                    {" "}
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 font-label-md text-label-md text-on-surface-variant font-bold">{"VND"}</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-secondary">{"Bước nhảy tối thiểu: +5.000.000 ₫"}</p>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-label-md text-label-md text-on-surface-variant flex items-center justify-between">
                    <span className="">{"Hạn Mức Đặt Giá Mong Muốn (VND)"}</span>
                    <span className="text-primary text-[11px] font-semibold">{"Khả dụng"}</span>
                  </label>
                  <div className="relative">
                    <input className="w-full h-11 pl-4 pr-10 bg-surface-container-high border border-outline-variant rounded-lg text-on-surface font-body-md text-body-md focus:outline-none focus:border-primary" type="text" defaultValue="500.000.000"/>
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-tertiary text-[18px]">{"verified"}</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px] text-tertiary">{"check_circle"}</span>
                    {"Yêu cầu điểm uy tín tối thiểu >= 40.00. Không thu tiền cọc trước khi tham gia đấu giá."}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-label-md text-label-md text-on-surface-variant">{"Bộ Tăng Bước Giá Trực Tiếp (Stepper)"}</label>
                  <div className="flex items-center h-11 bg-surface-container-high border border-outline-variant rounded-lg overflow-hidden p-1">
                    <button className="w-10 h-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest rounded transition-colors" title="Giảm bước giá" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"remove"}</span>
                    </button>
                    <div className="grow text-center font-headline-sm text-headline-sm text-primary font-medium tracking-wide">{" +10.000.000 ₫ "}</div>
                    <button className="w-10 h-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest rounded transition-colors" title="Tăng bước giá" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"add"}</span>
                    </button>
                  </div>
                  <p className="font-body-sm text-body-sm text-outline">{"Gia tăng tự động khi bấm lệnh khẩn cấp."}</p>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-label-md text-label-md text-on-surface-variant">{"Phương Thức Vận Chuyển Đặc Biệt"}</label>
                  <div className="relative">
                    <select className="w-full h-11 pl-4 pr-10 bg-surface-container-high border border-outline-variant rounded-lg text-on-surface font-body-md text-body-md appearance-none focus:outline-none focus:border-primary">
                      <option>{"Chuyển phát bảo an đặc biệt (GHN Express)"}</option>
                      <option>{"Hộ tống tận tay nội thành (Concierge White-Glove)"}</option>
                      <option>{"Giao hàng tiết kiệm có bảo hiểm giá trị cao (GHTK)"}</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none text-[20px]">{"expand_more"}</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-outline">{"Tích hợp mô phỏng định tuyến GHN / GHTK."}</p>
                </div>
                <div className="flex flex-col gap-3 justify-center pt-2">
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <input defaultChecked className="mt-0.5 w-4 h-4 rounded border-outline-variant text-primary focus:ring-0 bg-surface-container-highest accent-primary-container" type="checkbox"/>
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md text-on-surface group-hover:text-primary transition-colors">{"Ra giá thủ công (Manual Bid)"}</span>
                      <span className="font-body-sm text-body-sm text-outline">{"SRS v2.0 chỉ hỗ trợ ra giá thủ công trực tiếp theo bước nhảy."}</span>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input defaultChecked className="w-4 h-4 text-primary focus:ring-0 bg-surface-container-highest accent-primary-container" name="auth_mode" type="radio"/>
                    <span className="font-label-md text-label-md text-on-surface group-hover:text-primary transition-colors">{"Xác nhận cước vận chuyển mô phỏng (GHN/GHTK) đã khóa"}</span>
                  </label>
                </div>
              </div>
            </section>
            <section className="flex flex-col gap-8">
              <div className="flex flex-col gap-1">
                <span className="font-label-sm text-label-sm text-primary tracking-widest uppercase">{"05 / HUY HIỆU & TRẠNG THÁI"}</span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface">{"Huy Hiệu & Nhãn Trạng Thái (Status Pills)"}</h2>
                <p className="font-body-md text-body-md text-on-surface-variant">{"Các viên nang tín hiệu thị giác phân biệt thời gian thực và chế độ mô phỏng."}</p>
              </div>
              <div className="bg-surface-container-low rounded-2xl p-6 md:p-8 border border-surface-variant flex flex-wrap gap-4 items-center">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-high border border-primary/40 text-primary font-label-md text-label-md">
                  <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
                  <span className="tracking-wider uppercase font-semibold">{"ĐANG ĐẤU GIÁ"}</span>
                  <span className="font-mono text-secondary ml-1">{"02:45:12"}</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary-container/50 border border-secondary/30 text-secondary font-label-md text-label-md">
                  <span className="material-symbols-outlined text-[16px]">{"schedule"}</span>
                  <span className="tracking-wider uppercase">{"SẮP DIỄN RA"}</span>
                  <span className="text-on-surface-variant text-[11px]">{"(23:00 Đêm nay)"}</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-high border border-outline-variant text-on-surface-variant font-label-md text-label-md">
                  <span className="w-2 h-2 rounded-full bg-primary-container"></span>
                  <span className="tracking-wider uppercase">{"CHỜ THANH TOÁN (24H)"}</span>
                  <span className="text-primary font-mono">{"18:00 còn lại"}</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container border border-surface-variant text-outline font-label-md text-label-md">
                  <span className="material-symbols-outlined text-[16px]">{"done_all"}</span>
                  <span className="tracking-wider uppercase">{"ĐÃ KẾT THÚC"}</span>
                  <span className="text-on-surface-variant text-[11px]">{"840.000.000 ₫"}</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-highest border border-outline text-outline font-label-sm text-label-sm uppercase tracking-widest">
                  <span className="material-symbols-outlined text-[15px]">{"info"}</span>
                  {"CHỨNG TỪ DEMO"}
                </div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-high border border-tertiary-container/40 text-tertiary font-label-md text-label-md">
                  <span className="material-symbols-outlined text-[16px]">{"local_shipping"}</span>
                  <span className="">{"VẬN CHUYỂN MÔ PHỎNG (GHN/GHTK)"}</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-error-container/30 border border-error text-error font-label-md text-label-md">
                  <span className="w-2 h-2 rounded-full bg-error animate-pulse"></span>
                  <span className="">{"BỊ TRẢ GIÁ CAO HƠN (OUTBID)"}</span>
                </div>
              </div>
            </section>
            <section className="flex flex-col gap-8">
              <div className="flex flex-col gap-1">
                <span className="font-label-sm text-label-sm text-primary tracking-widest uppercase">{"06 / HỘP THÔNG BÁO & CẢNH BÁO"}</span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface">{"Hộp Thông Điệp Hệ Thống (Alerts & Banners)"}</h2>
                <p className="font-body-md text-body-md text-on-surface-variant">{"Minh bạch tuyệt đối về phí thẩm định, môi trường thanh toán Sandbox và sự cố đường truyền."}</p>
              </div>
              <div className="flex flex-col gap-4">
                <div className="p-4 rounded-xl bg-surface-container-high border border-secondary/40 flex items-start gap-4">
                  <div className="w-9 h-9 rounded-lg bg-secondary-container flex items-center justify-center shrink-0 text-secondary">
                    <span className="material-symbols-outlined text-[20px]">{"policy"}</span>
                  </div>
                  <div className="flex flex-col gap-1 grow">
                    <div className="flex items-center justify-between">
                      <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"Quy Trình Bảo Vệ Người Mua 7 Ngày"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-secondary uppercase">{"Minh Bạch"}</span>
                    </div>
                    <p className="font-body-md text-body-md text-on-surface-variant">{"Thời hạn mở khiếu nại bảo vệ 7 ngày tính từ max(thời điểm giao hàng thực tế của đơn vị vận chuyển mô phỏng, thời điểm thông báo durable in-app ghi nhận giao hàng). Xác nhận nhận hàng sớm không làm rút ngắn thời hạn 7 ngày."}</p>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-surface-container-high border border-primary/40 flex items-start gap-4">
                  <div className="w-9 h-9 rounded-lg bg-primary-container/20 flex items-center justify-center shrink-0 text-primary">
                    <span className="material-symbols-outlined text-[20px]">{"account_balance_wallet"}</span>
                  </div>
                  <div className="flex flex-col gap-1 grow">
                    <div className="flex items-center justify-between">
                      <span className="font-label-lg text-label-lg text-primary font-semibold">{"Môi Trường VNPAY Sandbox"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-outline">{"Lưu ý tài chính"}</span>
                    </div>
                    <p className="font-body-md text-body-md text-on-surface-variant">{"Thuế chưa tính trong demo. Hoa hồng nền tảng 5% áp dụng cho người bán (Seller/Finance), không thu từ người mua. VNPAY Sandbox được sử dụng cho toàn bộ giao dịch đấu thử nghiệm, không làm phát sinh tiền thật."}</p>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-surface-container-high border border-error/50 flex items-start gap-4">
                  <div className="w-9 h-9 rounded-lg bg-error-container/30 flex items-center justify-center shrink-0 text-error">
                    <span className="material-symbols-outlined text-[20px]">{"warning"}</span>
                  </div>
                  <div className="flex flex-col gap-1 grow">
                    <div className="flex items-center justify-between">
                      <span className="font-label-lg text-label-lg text-error font-semibold">{"Chế Tài Vi Phạm Thanh Toán • Quy Chuẩn SRS v2.0"}</span>
                      <span className="font-label-sm text-label-sm text-error uppercase">{"Trừ Điểm Uy Tín"}</span>
                    </div>
                    <p className="font-body-md text-body-md text-on-surface-variant">{"Hạn thanh toán 24h của người thắng bắt đầu từ khi đơn hàng người thắng được tạo sẵn sàng và có thông báo durable in-app. Không thanh toán trong 24 giờ: Trừ -10 điểm uy tín duy nhất 1 lần sau khi đối soát giao dịch xác minh. Không có chế tài phạt tiền hay giữ cọc."}</p>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-surface-container-high border border-tertiary/40 flex items-start gap-4">
                  <div className="w-9 h-9 rounded-lg bg-tertiary/10 flex items-center justify-center shrink-0 text-tertiary">
                    <span className="material-symbols-outlined text-[20px]">{"verified_user"}</span>
                  </div>
                  <div className="flex flex-col gap-1 grow">
                    <div className="flex items-center justify-between">
                      <span className="font-label-lg text-label-lg text-tertiary font-semibold">{"Xác Nhận Trúng Đấu Giá Thành Công"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-tertiary-fixed">{"Đã Khóa Sổ"}</span>
                    </div>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      {" Hệ thống đã phát hành mã vận đơn mô phỏng "}
                      <span className="text-on-surface font-mono font-medium">{"GHN-NX-882901-VN"}</span>
                      {". Hiện vật đang được chuẩn bị đóng thùng chân không chống va đập. "}
                    </p>
                  </div>
                </div>
              </div>
            </section>
            <section className="flex flex-col gap-8 pb-12">
              <div className="flex flex-col gap-1">
                <span className="font-label-sm text-label-sm text-primary tracking-widest uppercase">{"07 / DỮ LIỆU ĐỐI TÁC & THỰC THỂ"}</span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface">{"Thẻ Dữ Liệu Thực Thể (Fixture Summary & Profiles)"}</h2>
                <p className="font-body-md text-body-md text-on-surface-variant">{"Hồ sơ người bán nghệ nhân, nhà sưu tầm và hiện vật đang lên sàn thực tế."}</p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-surface-container-low rounded-2xl p-6 border border-surface-variant flex flex-col justify-between gap-6 hover:border-primary/50 transition-colors">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start justify-between">
                      <div className="w-14 h-14 rounded-full bg-surface-container-high border border-primary/30 flex items-center justify-center text-primary font-headline-sm text-headline-sm">{" AM "}</div>
                      <span className="px-2.5 py-1 rounded bg-surface-container text-tertiary font-label-sm text-label-sm border border-tertiary/20">{" Nhà Đấu Giá Uy Tín "}</span>
                    </div>
                    <div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Atelier Mộc & Cổ Vật"}</h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"Chuyên phục dựng gốm thủ công men rạn và đồ gỗ mỹ nghệ Nam Bộ thế kỷ XVIII."}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-surface-container flex items-center justify-between">
                      <span className="font-label-sm text-label-sm text-outline">{"Chỉ số uy tín SRS"}</span>
                      {" "}
                      <span className="font-label-lg text-label-lg text-primary font-bold">{"82.00 / 100"}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-surface-variant text-on-surface-variant font-label-sm text-label-sm">
                    <span className="">{"24 Lô thành công"}</span>
                    {" "}
                    <span className="text-secondary">{"Đã đối soát Sandbox"}</span>
                  </div>
                </div>
                <div className="bg-surface-container-low rounded-2xl p-6 border border-surface-variant flex flex-col justify-between gap-6 hover:border-primary/50 transition-colors">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start justify-between">
                      <div className="w-14 h-14 rounded-full bg-surface-container-high border border-secondary/30 flex items-center justify-center text-secondary font-headline-sm text-headline-sm">{" AH "}</div>
                      <span className="px-2.5 py-1 rounded bg-secondary-container/40 text-secondary font-label-sm text-label-sm border border-secondary/20">{" Thẩm Định Cơ Khí "}</span>
                    </div>
                    <div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Analog House Saigon"}</h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"Lưu trữ máy ảnh quang học Đức, ống kính Summicron và phim âm bản hiếm có."}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-surface-container flex items-center justify-between">
                      <span className="font-label-sm text-label-sm text-outline">{"Chỉ số uy tín SRS"}</span>
                      {" "}
                      <span className="font-label-lg text-label-lg text-secondary font-bold">{"76.00 / 100"}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-surface-variant text-on-surface-variant font-label-sm text-label-sm">
                    <span className="">{"19 Lô cơ khí"}</span>
                    {" "}
                    <span className="text-tertiary">{"Cam kết nguyên bản 100%"}</span>
                  </div>
                </div>
                <div className="bg-surface-container-low rounded-2xl p-6 border border-surface-variant flex flex-col justify-between gap-6 hover:border-primary/50 transition-colors">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start justify-between">
                      <div className="w-14 h-14 rounded-full bg-surface-container-high border border-outline-variant overflow-hidden">
                        <img alt="Hoàng An" className="w-full h-full object-cover" src="/assets/stitch/remote/f9cbad159d7b699d.webp" loading="lazy"/>
                      </div>
                      <span className="px-2.5 py-1 rounded bg-primary-container/20 text-primary font-label-sm text-label-sm border border-primary/20">{" Người Mua Xác Thực "}</span>
                    </div>
                    <div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface">{"Nguyễn Hoàng An"}</h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{"Nhà sưu tập độc lập tại TP. Hồ Chí Minh • Đã tham gia 14 phiên lúc nửa đêm."}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-surface-container flex items-center justify-between">
                      <span className="font-label-sm text-label-sm text-outline">{"Điểm tín nhiệm hiện tại"}</span>
                      {" "}
                      <span className="font-label-lg text-label-lg text-primary font-bold">{"60.00 / 100"}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-surface-variant text-on-surface-variant font-label-sm text-label-sm">
                    <span className="">{"Hạn mức nhóm thanh toán: 100.000.000 ₫"}</span>
                    <span className="text-tertiary">{"Hợp lệ"}</span>
                  </div>
                </div>
              </div>
              <div className="mt-4 bg-surface-container rounded-2xl overflow-hidden border border-surface-variant grid grid-cols-1 lg:grid-cols-12 shadow-xl">
                <div className="lg:col-span-7 relative min-h-[340px] flex flex-col justify-end p-6 md:p-8 bg-cover bg-center" data-alt="A moody nocturnal auction hall dimly lit with rich amber spotlights and subtle violet mist. Displayed on pedestals are an antique dark ceramic vase and classic mechanical cameras. Elegant guests in dark formal attire gather in shadows, capturing a discrete, cerebral, ultra-luxurious midnight auction ambiance." style={{"backgroundImage":"url('/assets/stitch/remote/9e79a20c8b2f8008.webp')"}}>
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-surface-container/60 to-transparent"></div>
                  <div className="relative z-10 flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-primary text-on-primary font-label-sm text-label-sm uppercase font-bold">{"Vật Phẩm Tiêu Biểu"}</span>
                      {" "}
                      <span className="font-label-sm text-label-sm text-on-surface-variant">{"Lô 08 • Phiên Giờ Tý"}</span>
                    </div>
                    <h4 className="font-headline-lg text-headline-lg text-on-surface">{"Bộ Máy Ảnh Cơ Học Leica M6 Black Paint & Ống Kính Summicron 50mm"}</h4>
                    <p className="font-body-md text-body-md text-on-surface-variant max-w-xl">{"Hiện vật nguyên bản kèm hộp gỗ mun và biên lai gốc năm 1986 từ Frankfurt. Bài đăng đã duyệt online - Không lưu kho sàn."}</p>
                  </div>
                </div>
                <div className="lg:col-span-5 p-6 md:p-8 flex flex-col justify-between gap-6 bg-surface-container-low">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between pb-3 border-b border-surface-variant">
                      <span className="font-label-sm text-label-sm text-outline uppercase">{"Trạng Thái Búa Gõ"}</span>
                      {" "}
                      <span className="text-tertiary font-label-md text-label-md flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
                        {" Đang nhận lệnh trực tiếp "}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-body-sm text-body-sm text-on-surface-variant">{"Giá đặt hiện tại cao nhất:"}</span>
                      <div className="font-headline-xl text-headline-xl text-primary font-bold tracking-tight">{" 18.100.000 ₫ "}</div>
                      <span className="font-body-sm text-body-sm text-secondary mt-1">{"Được đặt bởi: Hoàng An (Uy tín: 60.00)"}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div className="p-3 rounded-lg bg-surface-container border border-surface-variant">
                        <span className="font-label-sm text-label-sm text-outline block">{"Thời gian còn lại"}</span>
                        {" "}
                        <span className="font-headline-sm text-headline-sm text-on-surface font-mono">{"00:04:19"}</span>
                      </div>
                      <div className="p-3 rounded-lg bg-surface-container border border-surface-variant">
                        <span className="font-label-sm text-label-sm text-outline block">{"Lượt trả giá"}</span>
                        {" "}
                        <span className="font-headline-sm text-headline-sm text-on-surface font-mono">{"37 lượt"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-3">
                    <button className="h-12 w-full bg-primary-container hover:bg-primary text-on-primary-container font-label-lg text-label-lg rounded-lg uppercase tracking-wider font-semibold transition-colors flex items-center justify-center gap-2 shadow-md" type="button">
                      <span className="material-symbols-outlined text-[20px]">{"gavel"}</span>
                      {"XÁC NHẬN ĐẶT GIÁ 18.600.000 ₫"}
                    </button>
                    <div className="text-center font-label-sm text-label-sm text-outline uppercase tracking-wider">{"MVP không thu tiền cọc. Không dịch chuyển dòng tiền khi đặt giá."}</div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
      <footer className="relative z-10 w-full bg-surface-container-lowest border-t border-surface-variant">
        <div className="max-w-[1240px] mx-auto px-gutter py-space-xl flex flex-col gap-space-md">
          <div className="flex flex-col md:flex-row items-center justify-between gap-space-md text-center md:text-left">
            <p className="font-body-sm text-body-sm text-on-surface-variant">{"NEXUS © 2025 • SRS v2.0 Demo"}</p>
            <div className="flex flex-wrap items-center justify-center gap-x-space-xl gap-y-space-xs font-label-md text-label-md">
              <a className="text-on-surface-variant hover:text-primary transition-colors" data-path="chinh-sach-van-chuyen" href="#">{"Chính sách vận chuyển GHN/GHTK Simulator"}</a>
              <a className="text-on-surface-variant hover:text-primary transition-colors" data-path="quy-tac-dau-gia" href="#">{"Quy tắc đấu giá thời gian thực"}</a>
              <a className="text-on-surface-variant hover:text-primary transition-colors" data-path="bao-ve-nguoi-mua" href="#">{"Bảo vệ người mua 7 ngày"}</a>
            </div>
          </div>
          <div className="border-t border-surface-variant/40 pt-space-sm flex justify-center">
            <p className="font-label-sm text-label-sm text-outline tracking-wider uppercase text-center">{"Chứng từ demo — không phải hóa đơn điện tử hợp pháp"}</p>
          </div>
        </div>
      </footer>
    </div>);
}
