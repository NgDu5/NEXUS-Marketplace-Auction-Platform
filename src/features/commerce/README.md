# Commerce

Giỏ hàng, checkout, đơn, thanh toán, khuyến mại, case, refund, ledger và payout.

Chưa có tính năng chạy thật; feature này chưa có thư mục code. Khi triển khai, tạo đúng những gì có code: pages/ (Page.tsx), components/, hooks/ (useXxx.ts), api.ts (hàm endpoint), queries.ts (query keys/options), types.ts, model.ts (hàm thuần), index.ts (public export hẹp); mẫu đầy đủ: feature identity. Đăng ký route tại src/app/routes.tsx khi đã có màn hình và kiểm tra quyền. Không import trực tiếp file bên trong feature khác; dùng index.ts hoặc shared. Quyền tại UI không thay thế kiểm tra tại backend.
