/* GENERATED from designs/stitch/source/pay_001_c_ng_vnpay_sandbox_tr_ng_th_i_pay_002_003_004/code.html by scripts/stitch-convert.mjs — do not edit. Source sha256 9b8a34f1284888cf */
/* eslint-disable */
export const meta = {"id":"pay_001_c_ng_vnpay_sandbox_tr_ng_th_i_pay_002_003_004","label":"Cổng Thanh Toán VNPAY Sandbox (Mô Phỏng)","title":""} as const;
export default function StitchScreen() {
  return (<div className="stitch-screen dark bg-surface font-body-md text-on-surface antialiased selection:bg-primary-container selection:text-on-primary-container" data-screen="pay_001_c_ng_vnpay_sandbox_tr_ng_th_i_pay_002_003_004">
      <aside className="fixed left-0 top-0 h-full w-72 bg-surface-container-low z-50 flex flex-col justify-between py-6 px-4 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[22px]">{"token"}</span>
            </div>
            <div>
              <span className="font-headline-sm text-headline-sm tracking-wider uppercase text-primary block leading-none">{"NEXUS"}</span>
              <span className="font-label-sm text-label-sm text-secondary tracking-widest uppercase block mt-1">{"Midnight Auction"}</span>
            </div>
          </div>
          <div className="px-3">
            <div className="px-3 py-2 rounded-lg bg-surface-container flex items-center justify-between text-on-surface-variant">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-tertiary">{"verified_user"}</span>
                <span className="font-label-md text-label-md">{"Điểm Uy tín"}</span>
              </div>
              <span className="font-label-md text-label-md text-tertiary font-semibold">{"60.00 / 100"}</span>
            </div>
          </div>
          <nav className="flex flex-col gap-1" data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-lg">
            <a className="flex items-center justify-between px-3 py-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="tong-quan-nguoi-mua" href="#">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">{"dashboard"}</span>
                <span className="font-label-lg text-label-lg">{"Tổng quan"}</span>
              </div>
              <span className="font-label-sm text-label-sm px-1.5 py-0.5 rounded bg-surface-container-highest text-on-surface-variant">{"BUY-001"}</span>
            </a>
            <a className="flex items-center justify-between px-3 py-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="gio-hang-va-dat-hang" href="#">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">{"shopping_bag"}</span>
                <span className="font-label-lg text-label-lg">{"Giỏ hàng & Đặt hàng"}</span>
              </div>
              <span className="font-label-sm text-label-sm px-1.5 py-0.5 rounded bg-surface-container-highest text-on-surface-variant">{"BUY-002"}</span>
            </a>
            <a className="flex items-center justify-between px-3 py-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="don-hang-cua-toi" href="#">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">{"receipt_long"}</span>
                <span className="font-label-lg text-label-lg">{"Đơn hàng của tôi"}</span>
              </div>
              <span className="font-label-sm text-label-sm px-1.5 py-0.5 rounded bg-surface-container-highest text-on-surface-variant">{"ORD-001"}</span>
            </a>
            <a className="flex items-center justify-between px-3 py-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="thanh-toan-vnpay" href="#">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">{"payments"}</span>
                <span className="font-label-lg text-label-lg">{"Thanh toán VNPAY"}</span>
              </div>
              <span className="font-label-sm text-label-sm px-1.5 py-0.5 rounded bg-surface-container-highest text-on-surface-variant">{"PAY-001"}</span>
            </a>
            <a className="flex items-center justify-between px-3 py-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="phong-dau-gia-da-thang" href="#">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">{"gavel"}</span>
                <span className="font-label-lg text-label-lg">{"Lô đấu giá đã thắng"}</span>
              </div>
              <span className="font-label-sm text-label-sm px-1.5 py-0.5 rounded bg-surface-container-highest text-on-surface-variant">{"AUC-003"}</span>
            </a>
            <a className="flex items-center justify-between px-3 py-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all" data-path="hop-thu-thong-bao" href="#">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">{"mail"}</span>
                <span className="font-label-lg text-label-lg">{"Hộp thư thông báo"}</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-secondary"></span>
            </a>
          </nav>
        </div>
        <div className="flex flex-col gap-4 px-2">
          <div className="p-3 rounded-lg bg-surface-container flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[18px]">{"policy"}</span>
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">{"Khung Tuân Thủ"}</span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{"NEXUS Midnight Protocol áp dụng chuẩn quy trình đấu giá thời gian thực cho người mua cao cấp."}</p>
          </div>
          <div className="flex items-center justify-between px-2 pt-2 text-on-surface-variant font-label-sm text-label-sm">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
              {"Cổng Người mua"}
            </span>
            <span>{"SRS v2.0"}</span>
          </div>
        </div>
      </aside>
      <div className="pl-72">
        <header className="fixed top-0 left-72 right-0 h-16 bg-surface/85 backdrop-blur-xl z-40 flex items-center justify-between px-gutter shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <div className="relative w-full max-w-md">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">{"search"}</span>
              <input className="w-full h-10 pl-10 pr-4 rounded-lg bg-surface-container-high text-on-surface placeholder:text-outline font-body-sm text-body-sm focus:outline-none focus:ring-1 focus:ring-primary" placeholder="Tìm kiếm lô đấu giá, mã đơn ORD, biên nhận..." type="text"/>
            </div>
          </div>
          <div className="flex items-center gap-5">
            <button className="relative p-2 rounded-lg bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors" type="button">
              <span className="material-symbols-outlined text-[20px]">{"notifications"}</span>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-secondary ring-2 ring-surface"></span>
            </button>
            <div className="flex items-center gap-3 pl-3">
              <div className="flex flex-col items-end">
                <div className="flex items-center gap-1.5">
                  <span className="font-label-lg text-label-lg text-on-surface font-semibold">{"An"}</span>
                  <span className="font-label-sm text-label-sm px-1.5 py-0.2 rounded bg-surface-container text-primary font-medium">{"Người mua"}</span>
                </div>
                <span className="font-label-sm text-label-sm text-secondary font-mono">{"Uy tín: 60.00"}</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-on-primary text-[18px]">{"person"}</span>
              </div>
            </div>
          </div>
        </header>
        <div className="pt-16">
          <div className="w-full bg-surface-container-lowest px-gutter py-2 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-on-surface-variant font-label-md text-label-md">
              <span className="material-symbols-outlined text-[16px]">{"home"}</span>
              <span>{"/"}</span>
              <span className="text-primary">{"Cổng Người mua"}</span>
              <span>{"/"}</span>
              <span className="text-on-surface">{"Quy trình thương mại"}</span>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-high text-primary font-label-sm text-label-sm">
              <span className="material-symbols-outlined text-[14px] text-primary">{"verified"}</span>
              <span>{"Thuế chưa tính trong demo • CHỨNG TỪ DEMO — KHÔNG PHẢI HÓA ĐƠN ĐIỆN TỬ HỢP PHÁP • SRS v2.0"}</span>
            </div>
          </div>
        </div>
        <main className="w-full px-gutter py-space-xl bg-surface min-h-[calc(100vh-5.5rem)]">
          <div className="flex flex-col w-full">
            <div className="relative w-full overflow-hidden pb-8">
              <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[720px] h-[340px] bg-gradient-to-b from-secondary/15 via-primary/5 to-transparent blur-3xl pointer-events-none"></div>
              <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-container-high text-primary font-label-sm text-label-sm tracking-widest uppercase">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                      {" PAY-001 Protocol "}
                    </span>
                    {" "}
                    <span className="text-outline text-label-sm font-label-sm">{"•"}</span>
                    {" "}
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{"Môi trường Kiểm thử Kỹ thuật"}</span>
                  </div>
                  <h1 className="font-headline-xl text-headline-xl text-on-surface tracking-tight">
                    {" Cổng Thanh Toán VNPAY Sandbox "}
                    <span className="font-normal text-primary-container italic">{"(Mô Phỏng)"}</span>
                  </h1>
                  <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">{" Quy chuẩn tích hợp đa đơn hàng SRS v2.0 • Cơ chế kiểm duyệt biên lai và chống trùng lặp dữ liệu (Idempotency Key Verification) "}</p>
                </div>
                <div className="flex items-center gap-3 bg-surface-container-low px-4 py-3 rounded-xl shadow-md">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[24px]">{"verified_user"}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">{"Chuẩn mã hóa"}</span>
                    {" "}
                    <span className="font-label-lg text-label-lg text-tertiary font-mono">{"HMAC-SHA512 SECURE"}</span>
                  </div>
                </div>
              </div>
              <div className="relative z-10 w-full rounded-2xl bg-surface-container p-6 md:p-8 shadow-xl flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 bg-surface-container-low/70 -mx-6 -mt-6 md:-mx-8 md:-mt-8 p-6 md:px-8 rounded-t-2xl">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-surface-container-highest text-primary">
                      <span className="material-symbols-outlined text-[20px]" style={{"fontVariationSettings":"'FILL' 1"}}>{"shield"}</span>
                      {" "}
                      <span className="font-label-lg text-label-lg tracking-wider font-semibold">{"NEXUS VAULT"}</span>
                    </div>
                    <span className="text-outline text-label-md font-label-md">{"⟷"}</span>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#005ba9]/20 text-[#82b8ff]">
                      <span className="material-symbols-outlined text-[20px]">{"account_balance_wallet"}</span>
                      {" "}
                      <span className="font-headline-sm text-headline-sm font-bold tracking-tight">{"VNPAY"}</span>
                      {" "}
                      <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.2 rounded bg-[#005ba9] text-white tracking-widest">{"Sandbox"}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 font-mono text-label-md">
                    <div className="flex items-center gap-1.5 text-on-surface-variant">
                      <span className="material-symbols-outlined text-[16px]">{"pin"}</span>
                      {" "}
                      <span>{"Mã nhóm:"}</span>
                      {" "}
                      <span className="text-primary font-bold px-2 py-0.5 rounded bg-surface-container-highest">{"PG-001"}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-on-surface-variant">
                      <span className="material-symbols-outlined text-[16px]">{"schedule"}</span>
                      {" "}
                      <span>{"Khởi tạo:"}</span>
                      {" "}
                      <span className="text-on-surface">{"2025-05-18 20:15:22 ICT"}</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  <div className="lg:col-span-7 flex flex-col justify-between rounded-xl bg-surface-container-low p-5 md:p-6 shadow-sm">
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center justify-between">
                        <span className="font-label-sm text-label-sm text-secondary uppercase tracking-widest">{"Chi tiết giao dịch gộp"}</span>
                        {" "}
                        <span className="font-label-md text-label-md text-tertiary flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">{"lock"}</span>
                          {" Phiên bảo mật 15:00 "}
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 py-3 bg-surface-container-lowest px-4 rounded-lg">
                        <span className="font-body-md text-body-md text-on-surface-variant">{"Tổng số tiền thanh toán:"}</span>
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-headline-xl text-headline-xl font-bold text-primary tracking-tight">{"1.440.000"}</span>
                          {" "}
                          <span className="font-headline-md text-headline-md text-primary-fixed-dim">{"₫"}</span>
                          {" "}
                          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase ml-1">{"VND"}</span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 pt-1">
                        <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">{"Hóa đơn cấu thành (2 đơn hàng liên kết):"}</span>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-surface-container-high hover:bg-surface-bright transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded bg-surface-container-highest flex items-center justify-center text-secondary">
                              <span className="material-symbols-outlined text-[18px]">{"watch"}</span>
                            </div>
                            <div>
                              <span className="font-label-lg text-label-lg text-on-surface block">{"ORD-001 • Atelier Mộc"}</span>
                              {" "}
                              <span className="font-body-sm text-body-sm text-on-surface-variant">{"Hộp xoay đồng hồ thủ công gỗ óc chó"}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="font-label-lg text-label-lg text-primary font-mono block">{"1.115.000 ₫"}</span>
                            {" "}
                            <span className="font-label-sm text-label-sm text-secondary">{"Chờ thanh toán"}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-surface-container-high hover:bg-surface-bright transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded bg-surface-container-highest flex items-center justify-center text-secondary">
                              <span className="material-symbols-outlined text-[18px]">{"photo_camera"}</span>
                            </div>
                            <div>
                              <span className="font-label-lg text-label-lg text-on-surface block">{"ORD-002 • Analog House"}</span>
                              {" "}
                              <span className="font-body-sm text-body-sm text-on-surface-variant">{"Thước trắc vi phim cổ điển 35mm"}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="font-label-lg text-label-lg text-primary font-mono block">{"325.000 ₫"}</span>
                            {" "}
                            <span className="font-label-sm text-label-sm text-secondary">{"Chờ thanh toán"}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 pt-3 flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm">
                      <span className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px] text-tertiary">{"offline_pin"}</span>
                        {" Khóa giao dịch duy nhất: "}
                        <code className="text-on-surface font-mono text-[11px] bg-surface-container px-1 py-0.5 rounded">{"IDEMP-PG001-9824"}</code>
                      </span>
                      {" "}
                      <span className="font-mono text-label-sm text-outline">{"vnp_Command: pay"}</span>
                    </div>
                  </div>
                  <div className="lg:col-span-5 flex flex-col justify-between rounded-xl bg-surface-container-low p-5 md:p-6 shadow-sm">
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-2 text-primary">
                        <span className="material-symbols-outlined text-[20px]">{"gavel"}</span>
                        {" "}
                        <span className="font-label-lg text-label-lg font-semibold tracking-wide uppercase">{"Chính Sách Thanh Khoản Bảo Mật"}</span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed bg-surface-container-highest/60 p-3.5 rounded-lg">
                        <strong className="text-on-surface">{"Nexus tuyệt đối không thu thập"}</strong>
                        {" số thẻ tín dụng, mã bảo mật CVV hay mật khẩu Internet Banking. Quý khách đang được chuyển hướng an toàn tới giao diện sandbox giả lập của VNPAY. Mọi luồng tiền tại đây đều là tiền thử nghiệm (Test Mode). "}
                      </p>
                      <div className="flex flex-col gap-1.5 pt-2 font-body-sm text-body-sm text-on-surface-variant">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[16px] text-tertiary">{"check_circle"}</span>
                          {" "}
                          <span>{"Tự động đối soát QueryDR khi trễ tín hiệu"}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[16px] text-tertiary">{"check_circle"}</span>
                          {" "}
                          <span>{"Khóa phân bổ đồng thời để tránh race condition"}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2.5 mt-6 pt-4">
                      <span className="font-label-sm text-label-sm text-secondary uppercase tracking-wider block">{"Thao tác Mô phỏng phản hồi (Sandbox Sim):"}</span>
                      {" "}
                      <button className="w-full h-12 rounded-lg bg-primary-container text-on-primary-container hover:bg-primary font-label-lg text-label-lg uppercase tracking-wider font-semibold flex items-center justify-center gap-2.5 shadow-md transition-all active:scale-[0.99]" type="button">
                        <span className="material-symbols-outlined text-[20px]" style={{"fontVariationSettings":"'FILL' 1"}}>{"task_alt"}</span>
                        {" "}
                        <span>{"MÔ PHỎNG THANH TOÁN THÀNH CÔNG (CALLBACK VNPAY)"}</span>
                      </button>
                      {" "}
                      <button className="w-full h-11 rounded-lg bg-surface-container-highest text-error hover:bg-error-container hover:text-on-error-container font-label-lg text-label-lg uppercase tracking-wider font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.99]" type="button">
                        <span className="material-symbols-outlined text-[18px]">{"cancel"}</span>
                        {" "}
                        <span>{"MÔ PHỎNG THANH TOÁN THẤT BẠI / HỦY BỎ"}</span>
                      </button>
                      {" "}
                      <button className="w-full py-1 text-center font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center gap-1.5" type="button">
                        <span className="material-symbols-outlined text-[14px]">{"sync_problem"}</span>
                        {" "}
                        <span>{"Thử nghiệm kịch bản mất kết nối (Không nhận callback - QueryDR)"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3 mt-10 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-secondary">
                    <span className="material-symbols-outlined text-[20px]">{"account_tree"}</span>
                  </div>
                  <div>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface">{"3 Trạng Thái Kỹ Thuật SRS v2.0 (Verification States)"}</h2>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{"Ma trận xử lý rủi ro giao dịch bất đồng bộ và tự động điều phối nguồn thu"}</span>
                  </div>
                </div>
                <div className="inline-flex p-1 rounded-xl bg-surface-container-low shadow-inner">
                  <button className="px-3.5 py-1.5 rounded-lg font-label-md text-label-md text-primary font-semibold bg-surface-container-high transition-all" id="tab-all" type="button">{"Toàn bộ (3)"}</button>
                  {" "}
                  <button className="px-3.5 py-1.5 rounded-lg font-label-md text-label-md text-on-surface-variant hover:text-on-surface transition-all" id="tab-unknown" type="button">{"PAY-002 Đối Soát"}</button>
                  {" "}
                  <button className="px-3.5 py-1.5 rounded-lg font-label-md text-label-md text-on-surface-variant hover:text-on-surface transition-all" id="tab-failed" type="button">{"PAY-003 Thất Bại"}</button>
                  {" "}
                  <button className="px-3.5 py-1.5 rounded-lg font-label-md text-label-md text-on-surface-variant hover:text-on-surface transition-all" id="tab-succeeded" type="button">{"PAY-004 Thành Công"}</button>
                </div>
              </div>
              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="state-card flex flex-col justify-between rounded-xl bg-surface-container-low p-6 shadow-md transition-all duration-300" id="card-unknown">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-col">
                        <span className="font-mono text-label-sm text-primary tracking-wider uppercase font-semibold">{"GIAO THỨC PAY-002"}</span>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface leading-snug mt-0.5">{"KHÔNG XÁC ĐỊNH (UNKNOWN)"}</h3>
                        <span className="font-label-sm text-label-sm text-on-surface-variant">{"Trạng thái: Đang chờ đối soát tự động"}</span>
                      </div>
                      <div className="p-2 rounded-lg bg-surface-container-highest text-primary">
                        <span className="material-symbols-outlined text-[24px]">{"hourglass_top"}</span>
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-surface-container-high flex flex-col gap-2.5">
                      <div className="flex items-center gap-2 text-primary">
                        <span className="material-symbols-outlined text-[18px]">{"warning"}</span>
                        {" "}
                        <span className="font-label-md text-label-md font-semibold uppercase tracking-wider">{"Cảnh Báo Rủi Ro Treo Giao Dịch"}</span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                        {" Giao dịch chưa nhận được callback xác nhận từ VNPAY. Hệ thống tự động kích hoạt tiến trình đối soát ("}
                        <strong className="text-on-surface font-mono">{"QueryDR"}</strong>
                        {") sau 10 phút (Tối đa 3 lần thử). Nghiêm cấm thu tiền lần 2 hoặc tự ý hủy/giải phóng tồn kho khi chưa có kết quả đối soát chính thức. "}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 py-2">
                      <div className="flex items-center justify-between text-body-sm font-body-sm">
                        <span className="text-on-surface-variant">{"Lịch trình tự động:"}</span>
                        {" "}
                        <span className="text-on-surface font-mono font-medium">{"Cron QueryDR #1: +10m"}</span>
                      </div>
                      <div className="flex items-center justify-between text-body-sm font-body-sm">
                        <span className="text-on-surface-variant">{"Trạng thái tồn kho:"}</span>
                        {" "}
                        <span className="text-primary font-medium">{"Đang phong tỏa (Locked)"}</span>
                      </div>
                      <div className="flex items-center justify-between text-body-sm font-body-sm">
                        <span className="text-on-surface-variant">{"Số lần đối soát:"}</span>
                        {" "}
                        <span className="text-on-surface font-mono">{"0 / 3 lần thử"}</span>
                      </div>
                    </div>
                    <div className="bg-surface-container-lowest p-3 rounded-lg flex items-center justify-between font-mono text-[11px] text-on-surface-variant">
                      <span className="flex items-center gap-1 text-primary">
                        <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
                        {" NEXUS "}
                      </span>
                      {" "}
                      <span className="text-outline">{"──────── QueryDR ────────>"}</span>
                      {" "}
                      <span className="text-[#82b8ff]">{"VNPAY"}</span>
                    </div>
                  </div>
                  <div className="mt-6 pt-4">
                    <button className="w-full h-11 rounded-lg bg-surface-container-highest hover:bg-surface-bright text-on-surface font-label-md text-label-md font-semibold tracking-wider uppercase flex items-center justify-center gap-2 transition-all active:scale-[0.98]" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"find_in_page"}</span>
                      {" "}
                      <span id="querydr-text">{"Kiểm tra trạng thái đối soát"}</span>
                    </button>
                  </div>
                </div>
                <div className="state-card flex flex-col justify-between rounded-xl bg-surface-container-low p-6 shadow-md transition-all duration-300" id="card-failed">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-col">
                        <span className="font-mono text-label-sm text-error tracking-wider uppercase font-semibold">{"GIAO THỨC PAY-003"}</span>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface leading-snug mt-0.5">{"THẤT BẠI / HẾT HẠN"}</h3>
                        <span className="font-label-sm text-label-sm text-on-surface-variant">{"FAILED / EXPIRED • Mã lỗi: VNP_24"}</span>
                      </div>
                      <div className="p-2 rounded-lg bg-error-container/40 text-error">
                        <span className="material-symbols-outlined text-[24px]">{"block"}</span>
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-surface-container-high flex flex-col gap-2.5">
                      <div className="flex items-center gap-2 text-error">
                        <span className="material-symbols-outlined text-[18px]">{"highlight_off"}</span>
                        {" "}
                        <span className="font-label-md text-label-md font-semibold uppercase tracking-wider">{"Giao Dịch Đã Bị Hủy Bỏ"}</span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{" Giao dịch thất bại (Lý do: Người dùng hủy giao dịch hoặc quá thời hạn thanh toán 15 phút). Hệ thống cho phép người mua tạo phiên thanh toán mới an toàn. "}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-surface-container-lowest flex flex-col gap-2">
                      <div className="flex items-center gap-1.5 text-secondary">
                        <span className="material-symbols-outlined text-[16px]">{"history_toggle_off"}</span>
                        {" "}
                        <span className="font-label-sm text-label-sm uppercase font-semibold">{"Kịch bản Tiền về muộn (Late Capture)"}</span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        {" Tiền về muộn nhưng tồn kho đã bị chiếm bởi phiên đấu giá kế tiếp → Hệ thống tự động kích hoạt "}
                        <span className="text-tertiary font-semibold">{"hoàn tiền Sandbox 100%"}</span>
                        {", dứt khoát không giao hàng lỗi hoặc xuất hóa đơn khống. "}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 pt-1 font-body-sm text-body-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-on-surface-variant">{"Giải phóng giữ kho:"}</span>
                        {" "}
                        <span className="text-tertiary font-medium">{"Hoàn tất (Released to Pool)"}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-on-surface-variant">{"Tác vụ bồi hoàn:"}</span>
                        {" "}
                        <span className="text-on-surface font-mono">{"Auto-Refund: ENABLED"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 pt-4 flex gap-2">
                    <button className="flex-1 h-11 rounded-lg bg-surface-container-highest hover:bg-surface-bright text-on-surface font-label-md text-label-md font-semibold tracking-wider uppercase flex items-center justify-center gap-2 transition-all active:scale-[0.98]" type="button">
                      <span className="material-symbols-outlined text-[18px]">{"replay"}</span>
                      {" "}
                      <span>{"Khởi Tạo Lại Lệnh"}</span>
                    </button>
                  </div>
                </div>
                <div className="state-card flex flex-col justify-between rounded-xl bg-surface-container-low p-6 shadow-md transition-all duration-300" id="card-succeeded">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-col">
                        <span className="font-mono text-label-sm text-tertiary tracking-wider uppercase font-semibold">{"GIAO THỨC PAY-004"}</span>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface leading-snug mt-0.5">{"THÀNH CÔNG (SUCCEEDED)"}</h3>
                        <span className="font-label-sm text-label-sm text-on-surface-variant">{"Hoàn tất phân bổ tiền theo đơn hàng"}</span>
                      </div>
                      <div className="p-2 rounded-lg bg-surface-container-highest text-tertiary">
                        <span className="material-symbols-outlined text-[24px]">{"verified"}</span>
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-surface-container-high flex flex-col gap-1.5">
                      <div className="flex items-center gap-2 text-tertiary">
                        <span className="material-symbols-outlined text-[18px]" style={{"fontVariationSettings":"'FILL' 1"}}>{"check_circle"}</span>
                        {" "}
                        <span className="font-label-md text-label-md font-bold uppercase tracking-wider">{"Xác Nhận Thanh Toán Hoàn Tất"}</span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        {" Đã ghi nhận thanh toán thành công "}
                        <strong className="text-tertiary font-mono">{"1.440.000 ₫"}</strong>
                        {" cho nhóm thanh toán "}
                        <strong className="text-on-surface font-mono">{"PG-001"}</strong>
                        {" qua VNPAY QR Sandbox. "}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <span className="font-label-sm text-label-sm text-secondary uppercase tracking-wider">{"Bảng Phân Bổ Tiền & Điều Phối Xử Lý:"}</span>
                      <div className="rounded-lg bg-surface-container-lowest p-3 flex flex-col gap-2.5">
                        <div className="flex items-center justify-between pb-2">
                          <div className="flex flex-col">
                            <span className="font-label-md text-label-md text-on-surface font-mono">{"ORD-001 • Atelier Mộc"}</span>
                            {" "}
                            <span className="font-body-sm text-body-sm text-tertiary flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                              {" ĐÃ THANH TOÁN (Awaiting Preparation) "}
                            </span>
                          </div>
                          <span className="font-label-md text-label-md text-primary font-mono font-bold">{"1.115.000 ₫"}</span>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <div className="flex flex-col">
                            <span className="font-label-md text-label-md text-on-surface font-mono">{"ORD-002 • Analog House"}</span>
                            {" "}
                            <span className="font-body-sm text-body-sm text-tertiary flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                              {" ĐÃ THANH TOÁN (Awaiting Preparation) "}
                            </span>
                          </div>
                          <span className="font-label-md text-label-md text-primary font-mono font-bold">{"325.000 ₫"}</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-surface-container-highest/60 flex items-start gap-2.5">
                      <span className="material-symbols-outlined text-secondary text-[18px] shrink-0 mt-0.5">{"security"}</span>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-label-sm text-label-sm text-on-surface font-semibold">{"Khóa giao dịch chống trùng lặp:"}</span>
                        <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                          {" Idempotent Callback Handled — Đã khóa chặt chẽ mã giao dịch "}
                          <span className="font-mono text-tertiary font-medium">{"VNP_TRAN_982410"}</span>
                          {". Mọi callback gửi lại sẽ bị loại bỏ an toàn. "}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 pt-4">
                    <a className="w-full h-11 rounded-lg bg-surface-container-highest hover:bg-surface-bright text-tertiary font-label-md text-label-md font-semibold tracking-wider uppercase flex items-center justify-center gap-2 transition-all active:scale-[0.98]" data-path="don-hang-cua-toi" href="#">
                      <span className="material-symbols-outlined text-[18px]">{"receipt_long"}</span>
                      {" "}
                      <span>{"Xem Đơn Hàng Của Tôi"}</span>
                    </a>
                  </div>
                </div>
              </div>
              <div className="relative z-10 mt-8 p-4 rounded-xl bg-surface-container-lowest flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4 text-on-surface-variant font-label-sm text-label-sm">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-tertiary"></span>
                    {" "}
                    <span>{"Cổng IPN Callback: https://api.nexus-auction.vn/vnpay/ipn"}</span>
                  </span>
                  {" "}
                  <span className="text-outline">{"•"}</span>
                  {" "}
                  <span>{"Thuật toán Ký: HmacSHA512"}</span>
                  {" "}
                  <span className="text-outline">{"•"}</span>
                  {" "}
                  <span>{"Tỷ lệ hoàn tiền: 100% trong Sandbox"}</span>
                </div>
                <div className="flex items-center gap-2 text-on-surface-variant font-label-sm text-label-sm">
                  <span className="material-symbols-outlined text-[16px] text-primary">{"terminal"}</span>
                  {" "}
                  <span>{"Version: PAY-ENGINE-2025.5"}</span>
                </div>
              </div>
              <div className="relative z-10 mt-6 pt-4 text-center">
                <p className="font-body-sm text-body-sm text-outline tracking-wider">{" Thuế chưa tính trong demo • CHỨNG TỪ DEMO — KHÔNG PHẢI HÓA ĐƠN ĐIỆN TỬ HỢP PHÁP • SRS v2.0 "}</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>);
}
