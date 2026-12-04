# Giới hạn đã biết

| # | Giới hạn | Ảnh hưởng và cách xử lý |
| --- | --- | --- |
| 1 | Thanh toán và hoàn tiền khoản thu dùng VNPAY sandbox; vận chuyển và rút tiền Seller là mô phỏng DEMO | Không có tiền thật. Rút tiền Seller là PayoutSimulator, gắn nhãn DEMO, không phải chi trả VNPAY hay ngân hàng. Số dư ví Buyer là số liệu thử nghiệm: không rút, không chuyển, không đặt cọc khi đặt giá. |
| 2 | Kết quả hoàn tiền VNPAY chỉ tin phản hồi API refund đã xác thực | `querydr` mô tả giao dịch thu gốc và không tra riêng từng khoản hoàn: khoản hoàn chưa có phản hồi cuối tương ứng (timeout, `05`/`06`, thiếu mã giao dịch hoàn) được giữ `UNKNOWN`/`PROCESSING` — tức BLOCKED, không tự thành công, không có thao tác chọn kết quả bằng tay và không gửi lại. Hoàn về ví vẫn nguyên tử. |
| 3 | VNPAY sandbox cần cấu hình riêng | Cần thông tin merchant sandbox và một URL HTTPS công khai chỉ cho đường IPN (`/api/v1/integrations/payment/VNPAY/ipn`, phương thức `GET`). Mỗi lúc chỉ một backend nhận IPN qua một tunnel. Xem [money-flow-and-payments.md](money-flow-and-payments.md). Khi IPN không tới, job đối soát (`querydr`) chốt giao dịch quá hạn đúng một lần. |
| 4 | Một tài khoản một vai trò | Seller chưa được duyệt không mua hay đấu giá; Seller, Support và Admin không dùng ví hay mua hàng. Muốn mua phải dùng tài khoản Buyer riêng. Xem [accounts-and-roles.md](accounts-and-roles.md). |
| 5 | Nâng cấp cơ sở dữ liệu có tài khoản đa vai trò ngoài dữ liệu mẫu | Migration V17 dừng và liệt kê id tài khoản thay vì tự chọn vai trò. Chạy `scripts/pre-v17-role-check.sql`, quyết định từng tài khoản rồi mới migrate; `scripts/upgrade-check.ps1` kiểm tra đường nâng cấp trên database tạm. |
| 6 | Tài khoản mẫu dùng chung một mật khẩu giả | Chỉ dùng cục bộ; không dùng cho môi trường thật. |
| 7 | Hai yêu cầu giống hệt, cùng khóa sự kiện vận chuyển, gửi đồng thời | Có thể nhận một `409 CONFLICT` thay vì kết quả replay, vì thời điểm sự kiện do server gán khi chưa có bản ghi đầu. Dữ liệu không mất và không nhân đôi. |
| 8 | Lần nạp/thanh toán SIMULATED từ phiên bản cũ | Chỉ còn là lịch sử: không thể xác nhận, không thành công, không chặn Buyer thanh toán mới qua VNPAY sandbox. |
| 9 | Trang chủ lấy tối đa 6 sản phẩm của trang đầu; catalog phía server phân trang 24 sản phẩm | Theo thiết kế. |
| 10 | Tài liệu schema không thể hiện trigger, hàm và quy tắc nghiệp vụ | ERD, DBML và SQL sinh từ database thật; trigger và hàm chỉ liệt kê tên trong data dictionary, partial unique index không được coi là quan hệ 1–1. Xem mục "What this diagram does NOT show" trong [database/ERD.md](database/ERD.md). |
| 11 | Chưa có triển khai production | Xem [production.md](production.md). |
