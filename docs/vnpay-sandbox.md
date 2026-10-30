# VNPAY sandbox

Mặc định backend chạy bằng simulator và không cần khóa. Chế độ VNPAY sandbox chỉ bật khi có thông tin merchant sandbox do VNPAY cấp. Không commit, không in khóa ra log hay chat.

## Cấu hình

Sao chép [scripts/vnpay.env.example.ps1](../scripts/vnpay.env.example.ps1) thành `.local/vnpay.env.ps1` (git bỏ qua) và điền `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET`; `NEXUS_PAYMENT_PROVIDER=vnpay` và `VNPAY_RETURN_URL` (địa chỉ frontend, dạng `http://127.0.0.1:<cổng>/#/payment-return`) đã có sẵn trong mẫu. `scripts/run-be.ps1` tự nạp file này khi có; tham số `-Simulator` bỏ qua nó, `-FrontendPort <p>` đặt Return URL về đúng frontend của backend đang chạy. Với Docker, đặt cùng các biến trong `.env.docker` ([docker.md](docker.md)).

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
