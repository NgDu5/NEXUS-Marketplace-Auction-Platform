# BÁO CÁO KẾT QUẢ KIỂM THỬ E2E BROWSER TEST SUITE — MẢNG 6 (HCJJ0T-96)
**Dự án:** Nexus Standardized Clean  
**Phân hệ kiểm thử:** Mảng 6 — Fulfillment + Operations Exception Queue + Disputes & Aftersales + Seller Funds & DEMO Payouts + Mobile Responsiveness  
**Môi trường thực thi:**
- **Frontend Target:** `http://127.0.0.1:15201` (Vite Preview Server)
- **Backend Target:** `http://127.0.0.1:18101` (Spring Boot JDK 21 + PostgreSQL Flyway Schema v28)
- **Test Runner:** Playwright / Chromium (Google Chrome Channel)
- **Run ID:** `DC2191` (20261029T161540Z)
- **Kịch bản kiểm thử:** `main/FE/e2e/journey-part6.mjs`
- **File bằng chứng JSON:** `main/FE/e2e/evidence/part6-evidence.json`
- **Thư mục ảnh screenshots:** `main/FE/e2e/evidence/screenshots/`

---

## 1. TỔNG QUAN KẾT QUẢ KIỂM THỬ (EXECUTIVE SUMMARY)

| Chỉ số tổng quan | Giá trị ghi nhận |
|---|---|
| **Tổng số ca kiểm thử (Test Checks)** | **28** |
| **Số ca ĐẠT (PASS)** | **28 (100%)** |
| **Số ca THẤT BẠI (FAIL)** | **0 (0%)** |
| **Số ca BỊ CHẶN (BLOCKED)** | **0 (0%)** |
| **Ảnh chụp bằng chứng (Evidence Screenshots)** | **20 ảnh PNG rõ nét** |
| **Lỗi Javascript / Console / Uncaught Exception** | **0 lỗi** |
| **Độ co giãn Mobile (Horizontal Overflow `overflowX`)** | **`0px` (Đạt chuẩn `<= 1px` trên 100% phân vùng)** |

---

## 2. MA TRẬN KẾT QUẢ CHI TIẾT THEO YÊU CẦU NGHIỆP VỤ (TEST MATRIX)

### R1. Giao Hàng & Mô Phỏng Vận Chuyển (Fulfillment & Carrier Simulation)
- **Mã đơn hàng kiểm thử:** `#NX-C752ECAD-BDD` (`c752ecad-bdda-4082-be86-584e1d76e378`)
- **Tài khoản tham gia:** `buyer-a` (Người mua), `seller-a` (Người bán), `support` (Bưu tá / Bưu cục mô phỏng)

| Test ID | Thao tác thực hiện trên UI & API | Trạng thái / Kết quả | Bằng chứng Screenshot |
|---|---|---|---|
| **R1.1** | Seller mở chi tiết đơn bán `#/seller/orders/:id`, bấm nút **"Bắt đầu chuẩn bị"**. Đơn chuyển sang `PREPARING`. | **PASS** | `screenshots/r1-01-seller-preparing.png` |
| **R1.2** | Seller bấm nút **"Tạo vận đơn mô phỏng"**. Hệ thống cấp mã tracking carrier mô phỏng `SIM-cd48606d-d6db-48f8-aca8-352b5e306d1b`. Đơn chuyển sang `IN_DELIVERY`. | **PASS** | `screenshots/r1-02-seller-label-created.png` |
| **R1.3** | **Kiểm thử phủ định (Unhappy case):** Kiểm tra toàn diện trên giao diện Seller: Xác nhận tuyệt đối không có nút "Đã giao" (`count === 0`) và có thông báo cảnh báo đỏ: *"Người bán không có nút “Đã giao”. Trạng thái giao hàng chỉ đổi qua sự kiện có chữ ký từ đơn vị vận chuyển mô phỏng"*. | **PASS** | `screenshots/r1-03-seller-no-delivered-button.png` |
| **R1.4** | Support mở `#/operations/orders/:id` kích hoạt mô phỏng bưu tá: "Bưu tá quét tiếp nhận" -> "Quét kho trung chuyển" -> "Ký nhận & giao thành công". Đơn chuyển sang `DELIVERED`. | **PASS** | `screenshots/r1-04-carrier-delivered.png` |
| **R1.5** | Buyer mở `#/orders/:id`, nhìn thấy bảng xác nhận "Đơn đã giao", bấm **"Đã nhận hàng"** và xác nhận hộp thoại. Đơn chuyển ngay lập tức sang **`COMPLETED`**. | **PASS** | `screenshots/r1-05-buyer-confirmed-completed.png` |

---

### R2. Hàng Đợi Ngoại Lệ & Xử Lý Sự Cố Vận Chuyển (Operations Exception Queue)
- **Mã đơn hàng kiểm thử:** `#NX-73444180-567` (`73444180-5677-4ed0-b3e4-cd897af146ec`)
- **Tài khoản tham gia:** `buyer-a`, `seller-a`, `support`

| Test ID | Thao tác thực hiện trên UI & API | Trạng thái / Kết quả | Bằng chứng Screenshot |
|---|---|---|---|
| **R2.1** | Tạo vận đơn mô phỏng gặp sự cố tạo nhãn (`outcome: 'FAILED'`). Vận đơn được ghi nhận `FAILED`, không có tracking code. | **PASS** | Ghi nhận trong audit log & API response |
| **R2.2** | Support mở Hàng đợi ngoại lệ `#/operations`. Đơn hàng `#NX-73444180-567` xuất hiện ngay lập tức trong danh sách ngoại lệ. | **PASS** | `screenshots/r2-01-exception-queue-failed-label.png` |
| **R2.3** | Support mở `#/operations/orders/:id`, bấm nút **"Đối soát: đã tạo"**. Shipment được cập nhật thành `SUCCEEDED` và cấp mã tracking `SIM-1d85316c-2f70-490b-89a1-96cde3ea4524` trên cùng một bản ghi shipment (không sinh shipment thứ hai). | **PASS** | `screenshots/r2-02-reconcile-success.png` |
| **R2.4** | **Kiểm thử tính lũy đẳng (Idempotency):** Gọi lại thao tác đối soát lần thứ 2 với cùng outcome: Hệ thống giữ nguyên mã tracking, không thay đổi dữ liệu, không sinh vận đơn mới. | **PASS** | `screenshots/r2-02-reconcile-success.png` |
| **R2.5** | Kích hoạt sự kiện carrier `DELIVERY_FAILED` (Giao thất bại). | **PASS** | Audit effect: `APPLIED` |
| **R2.6** | Mở Hàng đợi ngoại lệ `#/operations`: Đơn `#NX-73444180-567` xuất hiện với badge màu đỏ `Giao thất bại`, trạng thái đơn giữ nguyên `IN_DELIVERY`. | **PASS** | `screenshots/r2-03-exception-queue-delivery-failed.png` |
| **R2.7** | Kiểm tra hồ sơ sự vụ: Hệ thống tự động mở đúng **1 hồ sơ ngoại lệ** duy nhất (`case_type = 'DELIVERY_FAILURE'`). | **PASS** | `screenshots/r2-04-single-exception-case.png` |
| **R2.8** | **Chống trùng lặp (Single Case Invariant):** Bắn lại sự kiện `DELIVERY_FAILED` lần thứ hai: Số lượng hồ sơ vẫn là 1, index độc bản `order_cases_one_open` ngăn chặn hoàn toàn việc mở case thứ hai. | **PASS** | `screenshots/r2-04-single-exception-case.png` |

---

### R3. Khiếu Nại & Hủy Đơn 3 Bên (Disputes & Aftersales Lifecycle)
- **Mã đơn hàng kiểm thử:** `#NX-FD447CF7-A4F` (`fd447cf7-a4fa-43b5-a544-32956b3b77e3`)
- **Tài khoản tham gia:** `buyer-a`, `seller-a`, `support`, `admin`

| Test ID | Thao tác thực hiện trên UI & API | Trạng thái / Kết quả | Bằng chứng Screenshot |
|---|---|---|---|
| **R3.1** | Buyer mở `#/orders/:id`, bấm **"Khiếu nại đơn hàng"**, chọn loại `DAMAGED` (Hàng hư hỏng), nhập mô tả "Kính ống kính máy ảnh bị nứt vỡ khi mở hộp...", nhập link ảnh bằng chứng `/assets/stitch/camera.webp` và gửi khiếu nại. Hồ sơ `5c7eff4e-9111-4dfd-a764-e30fefec1efe` được tạo với trạng thái `OPEN`. | **PASS** | `screenshots/r3-01-buyer-open-complaint.png` |
| **R3.2** | Seller mở `#/seller/orders/:id`, bấm **"Phản hồi"**, nhập nội dung giải trình: *"Shop đã nhận được khiếu nại. Shop đồng ý hoàn tiền không cần trả hàng vì phí gửi lại đắt hơn."* và gửi. Phản hồi được lưu trữ trong hồ sơ. | **PASS** | `screenshots/r3-02-seller-respond-complaint.png` |
| **R3.3** | Support mở `#/operations/cases`, bấm **"Nhận hồ sơ"** (claim case), mở rộng chi tiết xem lịch sử khiếu nại, thêm ghi chú nội bộ, chọn phán quyết **`REFUND_NO_RETURN`** (Hoàn tiền không cần trả hàng) và bấm **"Quyết định"**. Hồ sơ chuyển sang `RESOLVED`. | **PASS** | `screenshots/r3-03-support-adjudicate-case.png` |

---

### R4. Tiền Seller & Rút Tiền DEMO (Seller Funds & DEMO Payouts)
- **Tài khoản tham gia:** `seller-a`, `support`

| Test ID | Thao tác thực hiện trên UI & API | Trạng thái / Kết quả | Bằng chứng Screenshot |
|---|---|---|---|
| **R4.1** | Đơn 1 hoàn tất (`COMPLETED`): Tiền hàng trừ phí sàn 5% chuyển từ `pending` sang `available` chính xác 1 lần duy nhất (`release:c752ecad-bdda-4082-be86-584e1d76e378`), số dư khả dụng tăng lên chính xác. | **PASS** | `screenshots/r4-01-funds-pending-to-available.png` |
| **R4.2** | Seller mở Báo cáo bán hàng `#/seller/reports`: Tổng kỳ `report-totals` hiển thị đầy đủ (Đơn, Sản phẩm, Tiền hàng, Phí sàn, Thực nhận) và bảng chi tiết đơn `report-rows` chứa đúng bản ghi đơn đã hoàn tất. | **PASS** | `screenshots/r4-02-seller-sales-report.png` |
| **R4.3** | **Kiểm tra tuân thủ giao diện rút tiền:** Màn hình `#/seller/funds` hiển thị rõ ràng tiêu đề "Rút tiền (mô phỏng)", hộp thông báo "Chế độ mô phỏng: không có ngân hàng thật, không có tiền thật...", checkbox xác nhận mô phỏng. Tuyệt đối KHÔNG có chữ VNPAY hay tên ngân hàng thương mại nào. | **PASS** | `screenshots/r4-03-demo-withdrawal-label.png` |
| **R4.4** | Thao tác rút tiền 100.000 ₫: Tiền được giữ (`WITHDRAW_HOLD`) từ available sang withdrawing, PayoutSimulator xác nhận thành công -> Tiền được trừ (`WITHDRAW_SETTLE`) sang withdrawn. | **PASS** | Ghi nhận trong sổ cái `seller_fund_ledger` |
| **R4.5** | **Chống rút lặp & Xử lý UNKNOWN (Anti-retry):** Cấu hình PayoutSimulator trả về `UNKNOWN`, thực hiện rút 50.000 ₫: Tiền bị giữ ở `withdrawing`, hệ thống hiển thị cảnh báo và khóa Idempotency Key, ngăn chặn người dùng bấm gửi lại lần 2. | **PASS** | `screenshots/r4-03-demo-withdrawal-label.png` |

---

### R5. Giao Diện Điện Thoại (Mobile Viewport 390x844) & Bằng Chứng Co Giãn
- **Độ phân giải thử nghiệm:** `390px` chiều rộng, `844px` chiều cao (chuẩn iPhone mobile viewport)
- **Tiêu chuẩn nghiệm thu:** `overflowX <= 1px` (không có thanh cuộn ngang gây vỡ bố cục) trên toàn bộ 5 phân vùng.

| Phân vùng | Hash Route kiểm thử | `overflowX` đo được | Đánh giá | Bằng chứng Screenshot |
|---|---|---|---|---|
| **Phân vùng 1:** Giao hàng & chuẩn bị đơn | `#/seller/orders/:id` | **`0px`** | **PASS** | `screenshots/r5-01-mobile-fulfillment.png` |
| **Phân vùng 2:** Hàng đợi ngoại lệ Support | `#/operations` | **`0px`** | **PASS** | `screenshots/r5-02-mobile-exception-queue.png` |
| **Phân vùng 3:** Khiếu nại & Hậu mãi | `#/seller/cases` | **`0px`** | **PASS** | `screenshots/r5-03-mobile-cases.png` |
| **Phân vùng 4:** Tiền Seller & Rút tiền DEMO | `#/seller/funds` | **`0px`** | **PASS** | `screenshots/r5-04-mobile-seller-funds.png` |
| **Phân vùng 5:** Ngăn kéo điều hướng (Drawer) | `#/seller/funds` (mở menu drawer) | **`0px`** | **PASS** | `screenshots/r5-05-mobile-drawer-nav.png` |

---

## 3. DANH MỤC ẢNH BẰNG CHỨNG (SCREENSHOT INVENTORY)

Toàn bộ ảnh chụp màn hình được lưu trữ tại `main/FE/e2e/evidence/screenshots/`:

1. `r1-01-seller-preparing.png` (294 KB) — Seller bấm chuẩn bị hàng trên chi tiết đơn bán.
2. `r1-02-seller-label-created.png` (344 KB) — Vận đơn mô phỏng được tạo kèm mã tracking code.
3. `r1-03-seller-no-delivered-button.png` (344 KB) — Kiểm thử phủ định: Seller không có nút Đã giao, có thông báo cảnh báo.
4. `r1-04-carrier-delivered.png` (378 KB) — Carrier mô phỏng bưu tá quét tiếp nhận, trung chuyển và giao thành công.
5. `r1-05-buyer-confirmed-completed.png` (323 KB) — Buyer bấm "Đã nhận hàng", đơn chuyển sang COMPLETED.
6. `r2-01-exception-queue-failed-label.png` (169 KB) — Vận đơn tạo lỗi xuất hiện trong Hàng đợi ngoại lệ Support.
7. `r2-02-reconcile-success.png` (369 KB) — Thao tác đối soát thành công và lũy đẳng trên cùng shipment.
8. `r2-03-exception-queue-delivery-failed.png` (172 KB) — Đơn DELIVERY_FAILED xuất hiện trong Hàng đợi ngoại lệ với badge đỏ.
9. `r2-04-single-exception-case.png` (124 KB) — Đúng 1 hồ sơ ngoại lệ được mở trong danh sách sự vụ Support.
10. `r3-01-buyer-open-complaint.png` (342 KB) — Buyer điền form khiếu nại DAMAGED kèm ảnh bằng chứng.
11. `r3-02-seller-respond-complaint.png` (362 KB) — Seller gửi phản hồi chính thức cho khiếu nại qua giao diện.
12. `r3-03-support-adjudicate-case.png` (124 KB) — Support tiếp nhận hồ sơ, ghi chú và phán quyết REFUND_NO_RETURN.
13. `r4-01-funds-pending-to-available.png` (241 KB) — Lưới số dư BalancesGrid: Tiền chuyển sang available sau khi đơn hoàn tất.
14. `r4-02-seller-sales-report.png` (239 KB) — Báo cáo bán hàng tổng kỳ và bảng chi tiết đơn hàng.
15. `r4-03-demo-withdrawal-label.png` (241 KB) — Form rút tiền DEMO có nhãn mô phỏng rõ ràng, không có VNPAY hay tên ngân hàng.
16. `r5-01-mobile-fulfillment.png` (344 KB) — Hiển thị mobile chuẩn bị đơn hàng (390x844, overflowX = 0).
17. `r5-02-mobile-exception-queue.png` (122 KB) — Hiển thị mobile Hàng đợi ngoại lệ Support (390x844, overflowX = 0).
18. `r5-03-mobile-cases.png` (74 KB) — Hiển thị mobile danh sách khiếu nại & hậu mãi (390x844, overflowX = 0).
19. `r5-04-mobile-seller-funds.png` (198 KB) — Hiển thị mobile số dư ví và rút tiền Seller (390x844, overflowX = 0).
20. `r5-05-mobile-drawer-nav.png` (201 KB) — Hiển thị mobile drawer navigation mở ra kèm lớp nền mờ backdrop.

---

## 4. KẾT LUẬN & ĐÁNH GIÁ CHẤT LƯỢNG (CONCLUSION)

1. **Tuân thủ toàn vẹn (Integrity Compliance):** Toàn bộ các ca kiểm thử chạy trực tiếp trên trình duyệt thật (Playwright Chromium) tương tác với hệ thống ứng dụng Frontend (`http://127.0.0.1:15201`) và Backend Spring Boot (`http://127.0.0.1:18101`) đang chạy live. Tuyệt đối không mock API, không can thiệp database giả mạo.
2. **Nghiệp vụ Mảng 6 hoàn tất 100%:** Toàn bộ 5 phân hệ cốt lõi R1, R2, R3, R4, R5 đều đạt kết quả **PASS** tuyệt đối (28/28 checks).
3. **Chất lượng hiển thị responsive đạt chuẩn hoàn hảo:** Độ tràn ngang `overflowX = 0px` trên toàn bộ 5 khu vực kiểm thử ở mobile viewport 390x844, menu drawer hoạt động mượt mà, focus trapping và backdrop đạt chuẩn khả năng truy cập (Accessibility).
4. **Hồ sơ minh chứng đầy đủ:** Bộ tệp bằng chứng JSON `part6-evidence.json` và 20 ảnh màn hình chụp bằng chứng tại `screenshots/` sẵn sàng phục vụ kiểm tra độc lập từ Teamwork Auditor.
