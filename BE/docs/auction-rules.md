# Quy tắc đấu giá, uy tín và tiền Seller (CR 23/10/2026)

Tài liệu này ghi các rule thay thế SRS cũ (hard cap anti-sniping, 60 điểm uy tín, Seller rút qua Admin). Mỗi mục có mã Jira, migration và test.

## Phiên chung theo sự kiện (HCJJ0T-82, migration V20)

- Hai event chung mỗi tuần: **thứ 4 và thứ 6**, bắt đầu 00:00 `Asia/Ho_Chi_Minh`, thời lượng cơ sở **24 giờ** (`nexus.auction.base-duration-hours`). Job tạo trước lịch theo **tháng**: tháng hiện tại và `nexus.auction.event-months-ahead` − 1 tháng kế tiếp (mặc định 2 tháng); tạo lại không nhân đôi (khóa `slot_key`, `ON CONFLICT DO NOTHING`).
- **Lịch theo tháng do Admin quản lý (migration V44).** `POST /api/v1/operations/auction-events/month {"year":2027,"month":1}` mở các phiên thứ 4 và thứ 6 của một tháng (từ tháng này đến 6 tháng tới; phiên đã có giữ nguyên) và gửi một thông báo `AUCTION_CALENDAR` liệt kê các ngày mới mở cho mọi người bán. `POST /api/v1/operations/auction-events/{id}/move {"date":"2026-12-04","reason":"..."}` dời một phiên chưa bắt đầu sang ngày khác (giữ giờ và thời lượng, tối đa 120 ngày tới, không trùng ngày của phiên chung khác, lý do 5–300 ký tự); lot nháp và lot đã lên lịch trong phiên dời theo, người bán có lot nhận thông báo `AUCTION_EVENT_MOVED`. Chỉ quyền `AUCTION.SUSPEND` (Admin). Phiên đã bắt đầu và phiên tùy chỉnh không dời được.
- Việc dời ngày đi qua hàm DB `move_auction_event()`: bảng `auction_events` vẫn không sửa được bằng tay (trigger chỉ cho đổi `starts_at/base_ends_at` bên trong hàm này), mỗi lần dời ghi một dòng bất biến ở `auction_event_changes` (giờ cũ, giờ mới, lý do, người dời, số lot). `GET /auction-events` trả `moved_from` (ngày đầu tiên) cho phiên đã dời.
- Phiên tùy chỉnh: Admin gọi `POST /api/v1/operations/auction-events/demo {"durationMinutes":1..10080,"startsInSeconds":0..2592000}` (mặc định 5 phút, bắt đầu ngay) để tự chọn thời lượng (1 phút đến 7 ngày) và giờ bắt đầu (trong 30 ngày tới); chỉ khi `nexus.auction.demo-events-enabled=true` (tắt ở profile prod). Loại sự kiện trong database vẫn là `DEMO`. Thời gian này không nằm trong rule thật.
- Lot (auction) thuộc một event (`auctions.event_id`) và có `ends_at` **riêng**. Khi tạo lot, `starts_at = max(event.starts_at, now)` và `ends_at = event.base_ends_at`; body không còn `startsAt/endsAt`, thay bằng `eventId`. Event hết hạn nhận lot khi còn < 10 giây (`409 EVENT_CLOSED`). Sửa nháp có thể đổi sang event khác.
- `GET /api/v1/auction-events` (công khai): `phase` (UPCOMING/RUNNING/BASE_ENDED) tính theo giờ server, `lot_count`, `running_lots`. Sau giờ cơ sở, event vẫn hiện nếu còn lot SCHEDULED/ACTIVE (lot đang gia hạn).
- Auction tạo trước V20 giữ nguyên, `event_id = NULL`. Nâng cấp một DB V19 có 36 auction/14 bid/294 đơn lên V20 giữ nguyên dữ liệu.
- Không BIN. Mua ngay sản phẩm riêng giữ nguyên.

## Hạn mức 3 sản phẩm mỗi Seller trong một event (HCJJ0T-83, migration V21)

- Seller đã duyệt (quyền `AUCTION.CREATE`) đăng tối đa **3 lot** vào mỗi event; event thứ 4 và thứ 6 tính riêng; Seller khác không ảnh hưởng.
- Slot được lấy **nguyên tử** lúc công bố lot (DRAFT → SCHEDULED, cùng transaction với giữ hàng): bảng `seller_event_slots (event_id, seller_id, used ≤ 3)` được `INSERT … ON CONFLICT DO UPDATE … WHERE used < 3`, nên hai request song song không cùng vượt hạn mức. Lot thứ 4 trả `409 EVENT_QUOTA_EXCEEDED`, vẫn là nháp và không giữ hàng.
- Gọi `schedule` lặp lại không tiêu thêm slot; nháp không tiêu slot; **hủy hoặc sửa sau khi đã công bố không trả slot** (trigger DB cấm giảm hoặc xóa bộ đếm). `auctions.published_at` ghi một lần lúc công bố.
- `GET /api/v1/seller/auction-quota` trả `{event_id, limit, used, remaining}` cho Seller đang đăng nhập (403 với vai trò khác).

## Anti-sniping +60 giây, không giới hạn lần (HCJJ0T-84, migration V22)

- Một bid **mới hợp lệ** nhận lúc `0 < thời gian còn lại ≤ 60 s` đưa `ends_at` của **chính lot đó** tới `ends_at hiện tại + 60 s`. Không giới hạn số lần, không hard end theo event, không lấy rule 2 phút/+5 phút/max 12 của SRS cũ. Lot khác trong cùng event không bị kéo dài.
- Thực hiện trong hàm DB `place_bid` (khóa `FOR UPDATE` đúng thứ tự user → product → auction, **giờ server** `clock_timestamp()` đọc một lần): bid replay (cùng khóa/nội dung) trả lại bid cũ trước bước này; bid sai (dưới mức tối thiểu, đã đóng, quyền…) ném lỗi nên giao dịch rollback → không gia hạn.
- Mỗi lần gia hạn ghi `auction_extensions` (bất biến, một dòng cho mỗi bid, `new = previous + 60 s`). `ends_at` là cột duy nhất của auction được đổi sau khi công bố và chỉ được **tăng** khi lot đang SCHEDULED/ACTIVE (trigger `guard_state_change`). Chi tiết lot trả `extensions[]`; `POST /auctions/{id}/bids` trả `ends_at` mới và `extended`.
- Job `advance` khóa hàng rồi đọc `ends_at` mới nhất, nên không settle theo `ends_at` cũ; người thắng chỉ được chốt một lần (xem HCJJ0T-85).
- Test thật (HTTP + PostgreSQL, ~4,5 phút): ngoài/trong 60 s, bid sai, replay, đổi nội dung cùng khóa, hai bid song song (+60 s đúng một lần), bid sau khi kết thúc (`AUCTION_CLOSED`), 4 lần gia hạn liên tiếp, job không settle ở mốc cũ, một order duy nhất cho người thắng. Mốc đúng 60,000 s/0 s không thể canh bằng đồng hồ thật; biên được kiểm bằng bất biến SQL `previous_ends_at − accepted_at ∈ (0, 60 s]` trên mọi lần gia hạn.

## Chốt lot thật sự kết thúc và hạn trả tiền (HCJJ0T-85, migration V23)

- `AuctionService.advance` chỉ settle sau **`ends_at` cuối cùng** (sau mọi gia hạn), dưới khóa hàng; lot không có bid → `NO_BIDS`, nhả hàng **đúng một lần**, không tạo đơn và **không chuyển cho người về nhì**.
- Lot có bid: người trả giá cao nhất thắng; trong **một transaction** chốt người thắng, tạo đơn (`AWAITING_PAYMENT`) và thông báo in-app `AUCTION_WON`. Cũng trong transaction đó lưu **`result_ready_at` một lần** và `payment_window_seconds`; `winner_payment_due_at = result_ready_at + cửa sổ`, đơn mang cùng hạn. CHECK `auctions_deadline_from_result` bắt buộc `due = ready + window`; trigger cấm đổi `result_ready_at`/`payment_window_seconds`. Retry, tick lặp và restart không dời hạn. Worker chậm hơn → `result_ready_at` muộn theo (chấp nhận).
- Cửa sổ theo loại phiên: lot của phiên **thứ Tư / thứ Sáu** có **24 giờ** (`nexus.auction.day-event-payment-window-minutes=1440`, mặc định); lot của phiên Admin mở tay (phiên tùy chỉnh, kiểu `DEMO` trong database) có **5 phút** (`nexus.auction.payment-window-minutes=5`, mặc định; profile prod đặt 24 giờ). Giá trị được chốt vào lot lúc có kết quả. Lot đã settle trước V23 giữ `result_ready_at = NULL`.
- Buyer **không tự hủy** đơn thắng đấu giá: `POST /orders/{id}/cancel` của Buyer trả `409 AUCTION_ORDER_NOT_CANCELLABLE`; quá hạn do job hủy sau khi xác minh không thanh toán (luồng HCJJ0T-88). Operations vẫn hủy được và đó không phải vi phạm của Buyer.
- Giới hạn: `result_ready_at` lấy trong transaction chốt kết quả (cùng lúc commit đơn và thông báo), không phải sau commit.

## Link VNPAY không vượt hạn của đơn (HCJJ0T-86, không migration)

- `vnp_ExpireDate = min(thời điểm tạo lần thanh toán + 15 phút, orders.payment_due_at)`; `vnp_CreateDate` luôn là thời điểm tạo của chính lần thanh toán đó, nên **gọi lại cùng khóa (resume/retry) trả cùng ngày tạo/hết hạn, không kéo dài** cửa sổ gốc và không đổi `payment_due_at` (bất biến trong DB).
- Hết cửa sổ: gọi lại cùng khóa → `409 PAYMENT_WINDOW_CLOSED`, không có link; tạo lần mới → `409` (`INVALID_STATE`), không tạo dòng `payments`. Lần thanh toán còn dở vẫn chờ đối soát (xem HCJJ0T-88), không bị hủy vội.
- Nạp ví Buyer độc lập **không** áp hạn đơn: giữ cửa sổ 15 phút riêng.
- Test dùng chữ ký HMAC giả lập VNPAY (contract test), **không phải bằng chứng sandbox thật**; luồng sandbox thật cần thao tác thanh toán thủ công trên cổng VNPAY.

## Thời điểm thanh toán của provider tách khỏi lúc nhận IPN (HCJJ0T-87, migration V24)

- `payments` lưu riêng: `provider_paid_at` (từ `vnp_PayDate`, giờ Việt Nam `yyyyMMddHHmmss`, đã quy đổi đúng múi giờ), `provider_pay_date_raw` (chuỗi gốc để đối soát), `ipn_received_at` (giờ **server** lúc nhận) và `paid_on_time`. Ghi một lần cùng trạng thái SUCCEEDED; trigger cấm sửa.
- Chỉ lấy `vnp_PayDate` từ IPN/querydr **đã xác minh** chữ ký, số tiền, merchant, mã tham chiếu và trạng thái. Return URL và đồng hồ FE không quyết định gì.
- `paid_on_time = provider_paid_at <= orders.payment_due_at`. Thanh toán đúng hạn nhưng IPN đến muộn **vẫn đúng hạn**; IPN đến sớm nhưng giờ provider sau hạn (trong sai số đồng hồ 2 phút) **không** thành đúng hạn.
- `vnp_PayDate` thiếu, sai định dạng, ngày không tồn tại, sai múi giờ (UTC thay vì Việt Nam → sớm hơn lúc tạo link) hoặc ở tương lai (> 2 phút) → **không ghi nhận đã thu**: IPN được trả `00` (đã nhận), lần thanh toán chuyển `UNKNOWN` để đối soát (job hỏi lại querydr; nhân viên đối soát), có dấu vết `PAYMENT.CALLBACK_REJECTED … PAYDATE_INVALID`; không hủy đơn, không nhả hàng.
- Replay trả `02`; thông báo `FAILED` đến sau `SUCCEEDED` bị bỏ qua. Mô phỏng nội bộ dùng thời điểm sự kiện làm `provider_paid_at`. Nạp ví chưa lưu các cột này.

## Đối soát callback, truy vấn và job quá hạn (HCJJ0T-88, không migration)

- Trạng thái duy nhất quyết định số phận đơn là **kết quả đã xác minh**. `PENDING/UNKNOWN/INITIATED` (kể cả sau khi quá hạn, lỗi provider, `vnp_PayDate` không dùng được) **giữ đơn và giữ hàng**: job quá hạn không hủy, không nhả tồn, không có cơ sở phạt Buyer.
- Chỉ khi provider xác minh "không có giao dịch / thất bại" (`querydr` 91…) lần thanh toán thành `FAILED`; sau hạn job hủy đơn và nhả hàng **đúng một lần**. Chạy lại job/truy vấn/restart không đổi gì.
- Callback IPN, truy vấn đối soát và job hết hạn cùng khóa theo thứ tự đơn → thanh toán, nên khi chạy đồng thời chỉ có **một** capture và đơn `PAID` (hoặc một lần hủy) — không double-sell, không capture thừa.
- Thanh toán **đúng hạn theo giờ provider** nhưng được đối soát sau hạn vẫn làm đơn `PAID`. Thanh toán có `provider_paid_at` **sau hạn** không xác nhận đơn: tạo review tài chính (`REQUIRED`), job hủy đơn chưa thanh toán hợp lệ và nhả hàng một lần; nhân viên quyết định hoàn (`REFUND_ALL`). Tiền về sau khi đơn đã hủy cũng vào review, **không hồi sinh đơn**.
- Điều kiện phạt Buyer (HCJJ0T-89) chỉ xét đơn `CANCELLED` bởi hạn mà không có capture hợp lệ và không có lần thanh toán còn dở.
- Test (chữ ký giả lập VNPAY, không phải sandbox thật): tiền muộn → review + hủy + nhả một lần; UNKNOWN qua hạn giữ đơn; lỗi provider giữ UNKNOWN; xác minh đúng hạn sau hạn → PAID; "unpaid" xác minh → hủy đúng một lần; hai IPN + hai truy vấn + hai job chạy song song → một capture.

## Sổ điểm uy tín Buyer 100 điểm (HCJJ0T-89, migration V25)

- Module mới `reputation` (controller/service/repository/dto). Buyer bắt đầu **100 điểm** (không cần dòng dữ liệu). Mỗi **đơn thắng đấu giá** quá hạn mà **không thanh toán hợp lệ** bị **−10**, clamp **0..100**; `points` trong sổ là thay đổi **thực tế** sau clamp (5 → 0 ghi −5). Không dùng công thức sao đánh giá hay ngưỡng khóa theo điểm.
- Chỉ ghi phạt khi `AuctionService.markPaymentExpired` (cùng transaction, đúng một lần cho mỗi đơn) và `OrderRepository.isVerifiedNonPayment`: đơn thắng đã hủy **vì hết hạn** (`Verified unpaid deadline expired`), không còn lần thanh toán `INITIATED/PENDING/UNKNOWN`, không có capture đúng hạn. **Không phạt**: UNKNOWN/đang đối soát, lỗi provider, đơn do staff hủy, đơn mua ngay, Seller/Admin hủy phiên, người đã trả đúng hạn.
- Mọi thay đổi điểm của một Buyer chạy dưới khóa dòng `buyer_reputation` (không khóa hàng `users`, tránh đảo thứ tự khóa với `place_bid`).
- `reputation_ledger` bất biến (trigger), `UNIQUE` một phạt cho mỗi đơn và một đảo cho mỗi phạt, mỗi dòng có loại, đơn gốc, lý do, giờ, người đảo; trigger DB kiểm đơn phải là đơn đấu giá đã hủy của chính Buyer và không có thanh toán đang dở/hợp lệ; ràng buộc cuối giao dịch: `score = score_after của dòng cuối` và các dòng nối liền (`score_before = score_after` trước đó).
- `POST /operations/reputation/entries/{id}/reverse {reason}` (quyền `REPUTATION.REVERSE`, Admin): đảo **đúng một lần**, +điểm đã trừ thực tế, ghi người đảo; gọi lại trả cùng dòng đảo; không đảo được dòng đảo. `GET /me/reputation` (Buyer), `GET /operations/users/{id}/reputation` (Support/Admin).
- Đây là CR thay rule 60 điểm của SRS; xem HCJJ0T-90 cho khóa bid.

## Ba vi phạm trong 30 ngày khóa bid 7 ngày (HCJJ0T-90, migration V26)

- **3 vi phạm hợp lệ (chưa đảo) trong 30 ngày trượt** tính tới vi phạm mới nhất (cửa sổ `(T − 30 ngày, T]`; vi phạm đúng 30 ngày trước **không** tính) → chặn **bid mới 7 ngày** (`buyer_bid_suspensions`, `blocked_until = starts_at + 7 ngày`, giờ server). Quy tắc nằm ở `SuspensionPolicy` (hàm thuần, test biên) và được dùng cả khi có vi phạm mới lẫn khi tính lại sau đảo phạt.
- **Chỉ vi phạm mới** tạo quyết định khóa. Replay/job đọc lại 3 vi phạm cũ, hoặc vi phạm thứ 4 trong lúc đang khóa, **không** tạo hay kéo dài khóa. Hết 7 ngày tự mở (không cần thao tác); `place_bid` chỉ chặn khi `lifted_at IS NULL AND blocked_until > clock_timestamp()`.
- **Chặn ở hai tầng**: service `requireCanBid` trả `403 BID_SUSPENDED` kèm giờ mở lại (UTC) và hàm DB `place_bid` ném `Bidding suspended` (khóa `FOR SHARE` hàng `buyer_reputation` nên khóa đang tạo ở transaction khác hoặc được thấy, hoặc chờ bid xong). Bid replay đã nhận trước đó vẫn trả bid cũ. **Không chặn** thanh toán đơn đã thắng và xem tài khoản.
- Đảo phạt (HCJJ0T-89) tính lại: nếu trong cửa sổ đã kích hoạt khóa còn **< 3** vi phạm hợp lệ thì khóa bị **gỡ** (`lifted_at`, `lift_reason = PENALTY_REVERSED`, trỏ tới dòng đảo; không xóa lịch sử, không tự dựng khóa mới). Khóa đã gỡ là cuối cùng; trigger cấm sửa mọi trường khác.
- `GET /me/reputation` trả `suspension` (khóa đang hiệu lực hoặc `null`), `suspensions` (lịch sử) với `blocked_until`, `reason`, `active`.
- Thứ tự khóa của mọi giao dịch chạm vào một Buyer là MỘT: hàng `users` của Buyer → `products` → `auctions` → `buyer_reputation`. `place_bid` đã khóa theo thứ tự này; ghi phạt (`AuctionService.markPaymentExpired` khóa Buyer trước khi khóa lô) và Admin đảo phạt (`ReputationRepository.lockScore` khóa `users` trước) nay dùng cùng thứ tự nên chỉ chờ nhau, không chờ vòng. Trước đây có deadlock thật (PostgreSQL hủy một giao dịch) giữa lượt đặt giá và ghi phạt/đảo phạt của cùng Buyer; `LockOrderDeadlockTest` ép đúng thứ tự xen kẽ (giữ giao dịch ghi phạt/đảo phạt, chờ lượt đặt giá thật sự bị chặn, rồi thả) và đếm `pg_stat_database.deadlocks`: 3 ca FAIL trước khi sửa, PASS sau khi sửa. Không cần migration.

## Sổ tiền riêng của Seller và điều kiện giải ngân (HCJJ0T-91, migration V27)

- Seller có tài khoản tiền **riêng** với ví Buyer (Seller không mua, bid hay nạp ví). Số tiền VND nguyên (bigint), **DEMO**, không chuyển tiền thật. Năm trạng thái: **pending** (đơn đã trả nhưng chưa xong), **held** (bị case/hoàn tiền/review thanh toán chặn), **available**, **withdrawing**, **withdrawn**. `pending`/`held` suy ra từ đơn; `available/withdrawing/withdrawn` là số dư thật trong `seller_funds`, được giải thích bởi `seller_fund_ledger`.
- Duyệt sản phẩm chỉ đủ để niêm yết. Tiền chỉ vào **available** khi đơn `COMPLETED`, có thanh toán `SUCCEEDED` đã xác minh và **không còn** case mở (`order_cases`), hoàn tiền `REQUESTED/PROCESSING/UNKNOWN`, `payment_review_status = REQUIRED` hay lần thanh toán dang dở. Job `SellerFundsService.release` chỉ lấy các payable không bị chặn (không để payable bị chặn lấp đầy batch).
- Snapshot mỗi đơn trong `seller_payables`: `goods_amount` (gross) − `platform_fee` (fee theo bps đã sao lên đơn) = `net_amount`; `refund_amount` (hoàn thành công tại lúc ghi có) và `released_amount = max(net − refund, 0)`. Ghi có **một lần**: `released_at` ghi cùng một dòng `ORDER_RELEASE` (khóa `release:<order>`, UNIQUE theo đơn); sau đó payable bị đóng băng.
- Ledger bất biến; ràng buộc cuối giao dịch: `seller_funds` = dòng ledger cuối và các dòng nối liền đúng tác động của từng loại (`ORDER_RELEASE`, `WITHDRAW_HOLD`, `WITHDRAW_SETTLE`, `WITHDRAW_RELEASE`). Trigger từ chối `ORDER_RELEASE` không khớp đơn đã hoàn tất và đã thu tiền của đúng Seller.
- `GET /api/v1/seller/funds` → `funds` {pending, held, available, withdrawing, withdrawn, demo:true} + 50 dòng ledger gần nhất (quyền `PAYABLE.VIEW`). Khoản chi trả Admin theo từng đơn của V14 (`POST /admin/payables/{id}/payout`) **đã bị gỡ**; các dòng `PAID_OUT` cũ giữ làm lịch sử và không bao giờ được ghi có lại.
- Rút tiền: xem HCJJ0T-92.

## Seller tự rút tiền bằng PayoutSimulator (HCJJ0T-92, migration V28)

- `POST /api/v1/seller/withdrawals` (header `Idempotency-Key`, body `{"amount":"50000"}`, quyền `WITHDRAWAL.CREATE` chỉ cho Seller **đã duyệt**) — **không cần Admin duyệt từng lần**. Chỉ gọi adapter `PayoutAdapter` do **PayoutSimulator** (DEMO) cài đặt: không ngân hàng thật, **không dùng VNPAY collection** làm API rút; DB chỉ cho `provider = PAYOUT_SIMULATOR`, `demo = true`; mọi phản hồi mang `notice: "MÔ PHỎNG — không chuyển tiền thật"`.
- Ba giao dịch ngắn, không giữ transaction quanh lời gọi simulator: (1) **giữ tiền nguyên tử** dưới khóa hàng `seller_funds` (available → withdrawing, ledger `WITHDRAW_HOLD`; thiếu số dư → `409 INSUFFICIENT_FUNDS`, số tiền ngoài 1.000–100.000.000 → 422); (2) hỏi simulator; (3) ghi kết quả đúng một lần: **SUCCEEDED** → `WITHDRAW_SETTLE` (withdrawing → withdrawn); **FAILED** → `WITHDRAW_RELEASE` trả lại available **một lần**; **UNKNOWN** (không trả lời/timeout) → giữ nguyên withdrawing, **không gửi lại**, chờ kết quả xác minh.
- Idempotent theo `(seller, Idempotency-Key)`: cùng khóa + cùng số tiền → trả lại yêu cầu cũ (không giữ thêm); khác số tiền → `409 IDEMPOTENCY_CONFLICT`. Song song không rút quá số dư (khóa hàng quỹ + `CHECK >= 0`).
- Yêu cầu đã giữ tiền nhưng chưa có kết quả (sập giữa chừng) quá 30 giây → job chuyển `UNKNOWN`, không gửi lại. Nhân viên (quyền `PAYMENT.REVIEW`) đưa kết quả đã xác minh: `POST /demo/withdrawals/{id}/resolve {outcome: SUCCEEDED|FAILED}`; kết quả cuối không đổi được (trigger). Kịch bản mô phỏng đổi bằng `PUT /demo/payout-simulator {outcome}` (chỉ khi `nexus.simulator-enabled`).
- `GET /api/v1/seller/withdrawals` liệt kê yêu cầu của Seller; UI phải ghi rõ "mô phỏng" và trạng thái.

## HCJJ0T-93 — Seller sales report

`GET /api/v1/seller/reports/sales?from=yyyy-MM-dd&to=yyyy-MM-dd&page=0&size=25` (permission `PAYABLE.VIEW`, the signed-in Seller only).

- The period is calendar dates in **Asia/Ho_Chi_Minh**, both ends inclusive, chosen by the day of the verified payment (`orders.paid_at`). Default: the last 30 days; at most 366 days; `size` 1..100. Invalid input is `422 VALIDATION_ERROR`.
- Revenue = orders in PAID / PREPARING / IN_DELIVERY / DELIVERED / COMPLETED with a SUCCEEDED payment. Unpaid, expired and cancelled orders are not revenue.
- One CTE row per order; items, refunds and payments are aggregated in sub-selects or `exists`, so several items or payment attempts never count an order twice.
- Per order: `gross` = goods without shipping, `fee` = platform fee (`platform_fee_bps`), `refund` = SUCCEEDED refunds, `net` = gross − fee − refund (never below 0), `money_state` PENDING / HELD / RELEASED.
- `totals` cover the whole period (not only the page); `released` equals the sum of the `ORDER_RELEASE` ledger entries. `balances` is the same snapshot as `GET /seller/funds` (pending / held / available / withdrawing / withdrawn), read in one REPEATABLE READ transaction.
- Amounts are whole VND as strings. Test: `SellerSalesReportTest` (4 tests).

## Refunds and the Seller's net (HCJJ0T-91 review fix R01)

* The Seller earns `goods − platform fee − the refunds of the ACCEPTED sale`. Refunds with reason `EXTRA_CAPTURE` or `LATE_CAPTURE` return money the provider captured twice or after the order was cancelled: it never belonged to the sale, so it neither reduces nor holds the Seller's money (even while that refund is still REQUESTED/PROCESSING/UNKNOWN). An open payment review still holds the order until staff decide.
* A refund of the sale (COMPLAINT, DELIVERY_FAILED, SELLER_UNAVAILABLE, ORDER_CANCELLED) is paid out of the whole order amount (goods + shipping). The Seller bears `floor(refund × goods ÷ order total)` per refund, never more than the goods (`seller_payables_refund_check` stays: `refund_amount <= goods_amount`). A full refund therefore costs the Seller exactly its goods.
* One SQL definition (`SellerFundsRepository.SALE_REFUND` / `SALE_REFUND_OPEN`) feeds the release, the pending/held figures and the sales report, so the three cannot disagree.
* Test: `ExtraCaptureSellerFundsTest` (surplus on the same attempt, a second captured attempt, surplus refund still open) through the real API.

## VNPAY query classification (HCJJ0T-88 review fix R04)

`querydr` is read conservatively. CAPTURED = response `00` and transaction status `00`, for OUR merchant code, OUR `vnp_TxnRef`, a positive whole-VND amount that equals the attempt. DEFINITE FAILURE (only after the payment window) = response `91` (no such transaction) or response `00` with status `02` (error/declined). Everything else stays UNKNOWN for reconciliation, so nothing is cancelled, released or penalised on a mere "not success": status `01` (the Buyer may still pay), `04`/`05`/`06`/`09` (reversal and refund states), `07` (suspected fraud), an empty or unknown status, another response code, a missing or different merchant/reference, a malformed, negative or non-whole amount. The same rule serves payment attempts and wallet top-ups. Signed contract tests (`ProviderQueryClassificationTest`, `WalletSandboxTest` S05b), not sandbox evidence.

## Generated documents (HCJJ0T-96 review round)

`docs/database/*` (schema.sql, DBML, ERD, data dictionary, permission matrix) and `docs/api/openapi.json` + `docs/api-endpoints.md` are regenerated from a database at V28 and the running jar (51 tables, 99 foreign keys, 131 operations); `gen-schema-docs.py --check` reports no drift. `gen-schema-docs.py` now also works against the Docker `db` service (`NEXUS_DOCS_DOCKER=1`). `PAYOUT.APPROVE` is kept only for the read-only Admin list `GET /admin/payables`: nobody approves a payout, the Seller withdraws by themselves.
