# Luồng tiền, sổ cái ví và thanh toán

> Thu tiền (nạp ví, thanh toán đơn, hoàn tiền khoản thu VNPAY) chạy qua **VNPAY sandbox**; vận chuyển và rút tiền Seller là mô phỏng DEMO. Không có tiền thật, không rút tiền, không chuyển tiền giữa người dùng, không ví người bán, không ký quỹ/đặt cọc. Tiền luôn là **số nguyên VND** (BE/DB `bigint`, JSON là **chuỗi**).

## 1. Ví Buyer (internal demo wallet)

| Bảng | Vai trò |
|---|---|
| `wallets` | một ví/Buyer; `balance >= 0` (CHECK) là **hình chiếu** của sổ cái |
| `wallet_ledger` | sổ cái **chỉ ghi thêm** (trigger chặn UPDATE/DELETE), `seq` tăng đơn điệu, `operation_key` UNIQUE, `balance_after` sau mỗi dòng; nguồn: `TOPUP` (CREDIT), `ORDER_PAYMENT` (DEBIT), `REFUND` (CREDIT) — mỗi nguồn gắn đúng một `topup_id`/`payment_id`/`refund_id` (CHECK) |
| `wallet_topups` | ý định/lần nạp riêng (`PENDING`, `UNKNOWN`, `SUCCEEDED`, `FAILED`), tách khỏi `payments`; **không tạo đơn giả, không tạo payable** |
| `provider_references`, `provider_transactions` | sổ đăng ký toàn cục: một mã tham chiếu / một mã giao dịch của provider chỉ thuộc **một** luồng (nạp ví hoặc thanh toán đơn) |

**Bất biến** (được DB kiểm bằng trigger *deferred* khi commit, và test `WalletTest`/`WalletSandboxTest`):
1. `wallets.balance = Σ CREDIT − Σ DEBIT` của sổ cái; không âm; mọi thay đổi số dư đi cùng đúng một dòng sổ cái trong cùng giao dịch.
2. Một nạp ví chỉ được cộng **đúng một lần**: dòng `TOPUP` UNIQUE theo `topup_id`; lặp lại IPN/truy vấn thành công không cộng thêm.
3. Một khoản thanh toán đơn chỉ trừ ví **một lần** (`ORDER_PAYMENT` UNIQUE theo `payment_id`); một hoàn tiền chỉ cộng **một lần** (`REFUND` UNIQUE theo `refund_id`) và không vượt số đã trả bằng ví.
4. Khoá theo thứ tự cố định: `FOR KEY SHARE` hàng `users` → ví → đơn/nạp → payment, để các luồng song song (nạp + trả + hoàn) không deadlock.
5. Đặt giá thầu **không** trừ ví (không có đặt cọc); chỉ thanh toán đơn thắng đấu giá mới dùng ví.

API (Buyer, quyền `WALLET.VIEW/TOPUP/PAY`): `GET /wallet`, `GET /wallet/ledger?source=&page=&size=`, `GET /wallet/topups[/{id}]`, `POST /wallet/topups` (`Idempotency-Key`, body `{amount}`), `POST /wallet/topups/{id}/resume`, `POST /orders/{id}/payments` (`Idempotency-Key`, body `{method: WALLET|VNPAY}`).

**Từ vựng provider (một bộ duy nhất, FE và BE dùng chung):** `provider_mode` của ví, lần nạp và lần thanh toán là `SANDBOX` (cổng VNPAY sandbox), `SIMULATED` (không có cổng, Support đóng vai provider) hoặc `WALLET` (trả từ số dư). Màn hình, nhãn và hướng dẫn của Buyer đều suy ra từ giá trị server trả về, không đoán.

## 2. Nạp ví (top-up)

```
Buyer ──POST /wallet/topups (key, amount)──► wallet_topups = PENDING  (số dư chưa đổi)
   │                                              │  mode SANDBOX: trả payment_url → trình duyệt sang VNPAY
   │                                              ▼
   │             VNPAY ──IPN (server→server, chữ ký HMAC)──► máy chủ xác minh chữ ký + số tiền + mã tham chiếu
   │                                              │  hợp lệ & thành công → SUCCEEDED + 1 dòng sổ cái CREDIT (một giao dịch)
   ▼                                              │  thất bại/huỷ → FAILED (số dư không đổi)
Return URL (#/payment-return) ── chỉ HIỂN THỊ trạng thái do server xác nhận; KHÔNG BAO GIỜ cộng tiền
```

- **Tắt trình duyệt/đóng tab** sau khi trả tiền: IPN hoặc job truy vấn lại (`queryTopup`, khi quá hạn cửa sổ thanh toán 15 phút) vẫn chốt đúng một lần.
- **UNKNOWN/PENDING**: không cộng, không “thất bại giả”; job truy vấn lại cùng mã tham chiếu (`vnp_TxnRef` = `NXW…`) tới khi có câu trả lời đã xác minh.
- Sai chữ ký, sai số tiền (`PAYMENT_AMOUNT_MISMATCH`), mã tham chiếu lạ, IPN trùng, IPN đến sai thứ tự (thất bại rồi thành công muộn): xử lý idempotent, không cộng hai lần, ghi nhận để đối soát.
- **Tiếp tục sau khi tải lại (R06).** Danh sách/`GET` không bao giờ mang `payment_url`. Lần nạp SANDBOX còn `PENDING` và còn trong cửa sổ cổng (`expires_at` = lúc tạo + `NEXUS_WALLET_TOPUP_WINDOW_MINUTES`, mặc định 15) có `resumable=true`; `POST /wallet/topups/{id}/resume` (chỉ chủ sở hữu) ký lại URL **từ thời điểm tạo gốc và cửa sổ gốc**, cùng tham chiếu — không tạo lần nạp thứ hai, không gia hạn. Hết hạn → `409 TOPUP_EXPIRED` (nếu đã trả tiền, đối soát vẫn chốt một lần); `UNKNOWN` → `409 TOPUP_UNDER_RECONCILIATION` (không mở lại cổng, tránh trả hai lần); đã `SUCCEEDED/FAILED` → `409 TOPUP_FINAL`; chế độ mô phỏng → `409 TOPUP_NOT_RESUMABLE`. Replay `POST /wallet/topups` với cùng khoá cũng dùng cửa sổ gốc.
- **Lịch sử SIMULATED:** lần nạp do bộ mô phỏng cũ tạo chỉ còn là lịch sử (không có nút xác nhận, không thành công/SANDBOX, không chặn Buyer đã nâng cấp). Người dùng chỉ nạp qua VNPAY sandbox.
- **Sự kiện muộn (R03):** `UNKNOWN` chỉ là bước chuyển từ `PENDING`. Gửi `UNKNOWN` cho lần nạp đã `SUCCEEDED/FAILED` trả đúng trạng thái cuối với `effect=REPLAY_OR_TERMINAL`, không đổi dữ liệu; `UNKNOWN` lặp lại cũng là lặp (không `APPLIED`). Số dư và sổ cái chỉ đổi một lần dù các sự kiện đến song song.
- Giới hạn một lần nạp `NEXUS_WALLET_MIN_TOPUP`…`MAX_TOPUP` (mặc định 10.000…50.000.000 ₫). FE giữ **Idempotency-Key** theo số tiền qua reload (sessionStorage) tới khi lần nạp đó ở trạng thái cuối.

## 3. Thanh toán đơn: một phương thức mỗi đơn

`POST /orders/{id}/payments` với `{method}`:
- **WALLET**: trong một giao dịch — khoá ví, kiểm số dư, ghi `payments` (`provider NEXUS_WALLET`, mode `WALLET`, `SUCCEEDED`), dòng sổ cái `DEBIT`, đơn → `PAID`. Thiếu tiền → `409 INSUFFICIENT_WALLET_BALANCE` (thông báo số dư và số còn thiếu), **không đổi gì**. Không cho số dư âm khi hai đơn trả song song.
- **VNPAY**: tạo lần thanh toán (`PENDING`), chuyển sang cổng; kết quả do IPN/truy vấn. Mã tham chiếu `NXP…`. Lần SANDBOX còn `PENDING` trong cửa sổ cổng được mở lại bằng `POST /payments/{id}/resume` theo id bất biến của lần đó (dù tạo bằng Idempotency-Key nào): cùng lần, cùng tham chiếu, link ký lại từ thời điểm tạo gốc nên không gia hạn; chỉ Buyer của đơn (người khác `404`, vai trò khác `403`); hết hạn → `409 PAYMENT_WINDOW_CLOSED`, đang đối soát → `409 PAYMENT_UNDER_RECONCILIATION`, đã có kết quả cuối → `409 PAYMENT_FINAL`. Lần SIMULATED cũ bị bỏ qua khi kiểm tra “đang có lần thanh toán mở”.
- **Khoá idempotency gắn với phương thức (R04).** Cùng đơn + cùng khoá + cùng phương thức → trả lại đúng lần cũ (kể cả sau khi khởi động lại backend); cùng khoá + **khác phương thức** → `409 IDEMPOTENCY_CONFLICT` (không trả lại lần cũ với HTTP 200, không trừ ví, không tạo khoản thu thứ hai). Dấu vân tay lưu trong `payments.request_hash` gồm đơn, phương thức và khoá. Khoá mới khi còn lần thanh toán đang mở vẫn bị chặn bởi quy tắc bên dưới.
- **Không chia đôi** (một phần ví, một phần VNPAY). Khi còn một lần thanh toán đang mở (`INITIATED/PENDING/UNKNOWN`), BE từ chối lần mới (`409 PAYMENT_UNKNOWN`) và FE giải thích; chỉ sau khi lần trước `FAILED` mới tạo lần mới (khoá tất định theo `đơn:phương thức:số lần`, nên bấm đúp/tải lại không tạo lần thứ hai).
- Tiền về muộn/thu thừa trên lần đã thất bại hoặc đơn đã trả: ghi thành sự kiện `payment_events` loại `EXTRA_CAPTURE` → mở “cần đối soát” → hoàn tiền theo luồng nền (không tự bán lại hàng).

Trạng thái payment (giữ nguyên tên của bản Duy): `INITIATED → PENDING → SUCCEEDED | FAILED | UNKNOWN`; đơn: `AWAITING_PAYMENT → PAID → PREPARING → IN_DELIVERY → DELIVERED → COMPLETED` (+ `CANCELLED`, `REFUNDED`). Biên lai/chứng từ giữ nhãn cũ.

## 4. Hoàn tiền

- Thanh toán bằng **ví** → hoàn **về đúng ví gốc**, một lần, tối đa số đã trả bằng ví (four-eyes: người yêu cầu ≠ người duyệt; một giao dịch duyệt + ghi `REFUND` + đóng hoàn tiền).
- Thanh toán bằng **VNPAY** → hoàn qua **API hoàn tiền chính thức của VNPAY sandbox** (xem [vnpay-sandbox.md](vnpay-sandbox.md)): một yêu cầu, lưu trước khi gửi, không gửi lại, kết quả chỉ từ phản hồi đã xác thực và đúng yêu cầu, không có thao tác chọn kết quả bằng tay. Khoản thu lịch sử SIMULATED không có tiền ở VNPAY nên không hoàn được qua VNPAY.
- Đóng đơn `REFUNDED` và thông báo “đơn đã hoàn” chỉ tính theo các khoản hoàn của **giao dịch bán chính**; hoàn `EXTRA_CAPTURE`/`LATE_CAPTURE` không đóng đơn chính và không giữ/giảm doanh thu Seller (Seller được giải phóng đúng một lần).
- Hoàn tiền **không** nhập lại kho (giữ quy tắc nền). Nạp ví không tạo khoản phải trả cho người bán (payable chỉ sinh từ đơn COMPLETED).

## 5. Cấu hình provider (không có bí mật trong repo/log)

| Chế độ | Khi nào | Hành vi |
|---|---|---|
| `vnpay` (mặc định) | `VNPAY_TMN_CODE` + `VNPAY_HASH_SECRET` + `VNPAY_RETURN_URL`; thiếu/sai → backend không khởi động | chuyển hướng sang cổng sandbox; IPN `GET /api/v1/integrations/payment/VNPAY/ipn` (định tuyến theo tiền tố `NXW`/`NXP`); return `GET …/VNPAY/return`; hoàn tiền qua API refund; không có endpoint giả lập thanh toán/nạp/hoàn tiền (kể cả khi `NEXUS_SIMULATOR_ENABLED=true`) |
| `simulator` (chỉ test tự động) | `NEXUS_PAYMENT_PROVIDER=simulator` đặt tường minh | bộ test đóng vai provider qua `/demo/payments/{id}/events`, `/demo/wallet-topups/{id}/events` và hoàn tiền mô phỏng; không bao giờ là chế độ dự phòng |

**IPN cần URL HTTPS công khai** (cách mở tunnel: [vnpay-sandbox.md](vnpay-sandbox.md)). Không công khai cả backend/Swagger/admin và không tắt xác thực để nhận callback: dùng reverse proxy/tunnel **chỉ cho đường dẫn IPN** (`/api/v1/integrations/payment/VNPAY/ipn`, chỉ `GET`), đăng ký URL đó ở trang merchant sandbox. Credentials chỉ truyền bằng biến môi trường (hoặc file git-ignored `BE\.local\vnpay.env.ps1`), không ghi vào chat, log, báo cáo hay git.

**Nhận biết ai đã chốt một giao dịch:** `wallet_topups`/`payments.reconciliation_note` bắt đầu bằng `VNPAY querydr` thì giao dịch được chốt bằng truy vấn đối soát; ngược lại là IPN đã xác minh chữ ký (`scripts/sandbox-evidence.ps1` in cột `settled_by`). Đường IPN công khai chỉ chuyển `GET …/VNPAY/ipn`, mọi đường khác trả 404 (`scripts/verify-ipn-exposure.ps1` kiểm tra điều này). Return (`GET …/VNPAY/return`) chỉ trả sự thật đã xác minh chữ ký để hiển thị, không đổi dữ liệu.

Ba loại kiểm chứng được tách bạch: **(1) sandbox thật** (giao dịch qua `sandbox.vnpayment.vn`; IPN thật hoặc truy vấn thật), **(2) contract/security** (chữ ký sinh cục bộ: `VnpaySandboxTest`, `WalletSandboxTest`, `BE/scripts/sandbox-ipn-replay.mjs`), **(3) simulator/stub** (chỉ bộ test tự động: stub `VnpayApi` ký bằng khóa thử `NEXUSTST`, nhãn là bằng chứng test, không phải VNPAY thật). Một yêu cầu hoàn tiền VNPAY thật chưa được thực hiện trong bộ test; kết quả cuối của hoàn tiền sandbox không thể kiểm chứng ngoài các phản hồi đã tài liệu hóa.
