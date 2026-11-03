# VNPAY sandbox

Backend chạy với **VNPAY sandbox** theo mặc định cho nạp ví, thanh toán đơn thường, thanh toán đơn thắng đấu giá và hoàn tiền khoản thu VNPAY. Cấu hình **fail-closed**: thiếu hoặc sai `VNPAY_TMN_CODE`/`VNPAY_HASH_SECRET`/`VNPAY_RETURN_URL`, hoặc `NEXUS_PAYMENT_PROVIDER` khác `vnpay`/`simulator`, thì backend **không khởi động** (không bao giờ lặng lẽ rơi về simulator). `NEXUS_PAYMENT_PROVIDER=simulator` chỉ dành cho bộ test tự động và phải đặt tường minh; khi provider là `vnpay` thì các endpoint giả lập thanh toán/nạp ví/hoàn tiền (`/demo/payments`, `/demo/wallet-topups`, `/demo/refunds`, callback simulator) trả 404 **kể cả khi** cờ chung `NEXUS_SIMULATOR_ENABLED=true` (cờ đó vẫn dùng cho giả lập vận chuyển và rút tiền Seller). Không commit, không in khóa ra log hay chat.

## Cấu hình

Sao chép [scripts/vnpay.env.example.ps1](../scripts/vnpay.env.example.ps1) thành `.local/vnpay.env.ps1` (git bỏ qua) và điền `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET`; `NEXUS_PAYMENT_PROVIDER=vnpay` và `VNPAY_RETURN_URL` (địa chỉ frontend, dạng `http://127.0.0.1:<cổng>/#/payment-return`) đã có sẵn trong mẫu. `scripts/run-be.ps1` tự nạp file này khi có; tham số `-Simulator` (chỉ để kiểm thử) đặt `NEXUS_PAYMENT_PROVIDER=simulator` và bỏ khóa VNPAY, `-FrontendPort <p>` đặt Return URL về đúng frontend của backend đang chạy. Với Docker, đặt cùng các biến trong `.env.docker` ([docker.md](docker.md)).

Trình duyệt chỉ hiển thị kết quả ở Return URL; tiền chỉ được ghi nhận qua IPN hoặc job đối soát. Chi tiết luồng tiền: [money-flow-and-payments.md](money-flow-and-payments.md).

## IPN công khai

VNPAY gọi IPN từ Internet nên cần một URL HTTPS công khai chỉ cho đường `GET /api/v1/integrations/payment/VNPAY/ipn`. Không công khai Swagger, actuator hay các API khác.

| Script | Việc làm |
| --- | --- |
| `scripts/run-ipn-tunnel.ps1 -BackendPort <p>` | mở proxy chỉ chuyển `GET …/VNPAY/ipn` (`scripts/ipn-proxy.mjs`) và tunnel SSH ra Internet; ghi pid và log trong `.local/run` |
| `scripts/keep-ipn-tunnel.ps1 -BackendPort <p>` | chạy nền, kiểm tra URL công khai định kỳ, tự dựng lại tunnel và kiểm chứng sau mỗi lần dựng; bỏ cuộc sau `-MaxOutageMinutes` |
| `scripts/verify-ipn-exposure.ps1` | kiểm tra URL trong `.local/ipn-url.txt`: IPN chưa ký trả `RspCode 97` từ backend, mọi đường khác bị từ chối |
| `scripts/stop-ipn-tunnel.ps1 [-Keeper]` | dừng đúng các tiến trình do script ghi pid |
| `scripts/sandbox-ipn-replay.mjs` | gửi IPN lặp hoặc sai chữ ký ký cục bộ để kiểm hợp đồng bảo mật; không phải cuộc gọi của VNPAY |
| `scripts/sandbox-evidence.ps1` | in bản chụp giao dịch sandbox với tham chiếu bị che, kèm cột `settled_by` (IPN hay đối soát) |

Mỗi lúc chỉ một backend nhận IPN qua một tunnel. Nhà cung cấp tunnel mặc định (Serveo) cần đăng ký khóa công khai `.local/serveo_ed25519.pub` để giữ tên cố định; nếu không URL đổi mỗi lần và phải đăng ký lại ở trang merchant. Khi phiên SSH bị cắt đột ngột, nhà cung cấp có thể giữ tên vài phút nên IPN có thể chưa tới; job đối soát chốt giao dịch quá hạn đúng một lần.

Thử hai luồng sandbox: đăng nhập Buyer, nạp ví qua VNPAY hoặc thanh toán một đơn đang chờ bằng VNPAY, chọn thẻ nội địa và nhập thẻ test trong email đăng ký sandbox. Không dùng thẻ thật.

## Hoàn tiền khoản thu VNPAY

Duyệt hoàn tiền (Admin, khác người yêu cầu) gửi **đúng một** yêu cầu tới API hoàn tiền chính thức `merchant_webapi/api/transaction` (`vnp_Command=refund`, loại `02` toàn phần hoặc `03` một phần, ký HMAC-SHA512 theo công thức tài liệu VNPAY). Yêu cầu và `OrderInfo` định danh nó (mã `NXR…` duy nhất) được lưu vào `vnpay_refund_requests` **trước** khi gửi (PREPARED → SENT → ANSWERED/UNREADABLE); timeout, crash hay khởi động lại không bao giờ gửi lần hai, khoản hoàn ở `UNKNOWN`/`PROCESSING` cho tới khi có kết quả cuối.

- Kết quả chỉ lấy từ phản hồi VNPAY đã xác thực chữ ký, đúng merchant, tham chiếu, số tiền, loại giao dịch và `OrderInfo` của chính yêu cầu. `ResponseCode 00` một mình chỉ là *đã nhận yêu cầu*; chỉ `00` + `TransactionStatus 00` + tương ứng đúng yêu cầu + mã giao dịch hoàn riêng (khác mã thu) mới là **SUCCEEDED**. `05`/`06`, thiếu trạng thái hay timeout là chưa cuối; `09` hoặc mã từ chối rõ ràng là **FAILED**.
- Mã giao dịch hoàn chỉ được ghi làm danh tính của khoản hoàn khi nó đến từ phản hồi đầu tiên *tương ứng đúng yêu cầu*; phản hồi lạ/sai `OrderInfo` giữ làm bằng chứng nhưng không được dùng để đối chiếu về sau. Một mã giao dịch hoàn không thể thuộc hai khoản hoàn: trùng thì cả hai giữ `UNKNOWN`/mở.
- `querydr` mô tả **giao dịch thu gốc** (loại `01`) và tài liệu không cho tra riêng từng khoản hoàn. Vì vậy `POST /api/v1/operations/refunds/{id}/query` (và job nền mỗi 10 phút) chỉ chốt khi câu trả lời là loại `02`/`03`, đúng số tiền và đúng mã giao dịch hoàn đã nhận ở bước trước; truy vấn thu gốc loại `01`/trạng thái `00` **không bao giờ** là bằng chứng hoàn tiền. Khoản không đủ dữ liệu để đối chiếu **được giữ `UNKNOWN`/BLOCKED**, không có thao tác chọn kết quả bằng tay.
- Hoàn về ví vẫn nguyên tử và idempotent; hoàn tiền `EXTRA_CAPTURE`/`LATE_CAPTURE` không giảm hay giữ doanh thu của đơn chính và không đóng đơn chính.

## Thông báo IPN/return không kết luận

Thông báo ký đúng nhưng cho merchant khác (hoặc thiếu `vnp_TmnCode`) bị từ chối như sai chữ ký. Thông báo cho merchant này được phân loại **SUCCESS** (`00`/`00` kèm mã giao dịch VNPAY), **DECLINED** (từ chối rõ ràng, ví dụ hủy `24`/`02`) hoặc **INCONCLUSIVE** (thiếu/không nhận diện trạng thái, chưa hoàn tất, `00/00` nhưng thiếu mã giao dịch…). INCONCLUSIVE giữ khoản thu ở `UNKNOWN` chờ truy vấn: không thất bại, không nhả tồn kho, không cho trả lần hai và không bao giờ bịa mã giao dịch. Truy vấn thanh toán chỉ nhận loại `01` có mã giao dịch.

## Rút tiền Seller (DEMO)

Rút tiền Seller vẫn dùng PayoutSimulator và được gắn nhãn DEMO riêng; đó **không** phải chi trả VNPAY hay ngân hàng.
