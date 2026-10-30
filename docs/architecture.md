# Kiến trúc backend

Modular monolith Spring Boot 4 / Java 21 / PostgreSQL 18. Truy cập dữ liệu bằng `JdbcTemplate` (không JPA entity); lược đồ do Flyway quản lý, nghiệp vụ nhạy cảm (đặt giá, ví, sổ cái) có thêm trigger và hàm trong cơ sở dữ liệu, xem [database/data-dictionary.md](database/data-dictionary.md).

```text
com.group04.platform/
  <module>/                  aftersales auctions catalog fulfillment identity inventory media notifications orders payments reputation
    controller/              *Controller: chỉ HTTP, Bean Validation, gọi service
    service/                 *Service: use case, phân quyền, transaction, audit; không viết SQL
    repository/              *Repository: SQL/JdbcTemplate và row mapping; không quyết định quyền
    dto/                     record request/response của HTTP và ràng buộc Bean Validation
    model/                   dòng dữ liệu, snapshot, giá trị mà repository và service dùng
    package-info.java        metadata của module
  platform/                  hạ tầng dùng chung, không phụ thuộc module nghiệp vụ
    auth audit crypto idempotency jdbc validation web
    integration/             cổng ra hệ thống ngoài và simulator: carrier mail payment payout vnpay
  Jobs.java                  chỉ gọi service
```

## Luật package

- Mỗi module nghiệp vụ có đúng năm package trực tiếp `controller`, `dto`, `model`, `repository`, `service`: không thiếu, không thêm, mỗi package có ít nhất một kiểu Java thật. Không có `internal`, `adapter`, package lồng nhau; gốc module chỉ có `package-info`.
- `model` chứa dòng dữ liệu, snapshot và giá trị do repository trả về và service sử dụng (ví dụ `aftersales.model.CaseRecord`, `auctions.model.AuctionRecord`, `payments.model.LockedPayment`, `reputation.model.Violation`). Service map model sang DTO ở ranh giới, nên JSON của API không phụ thuộc cấu trúc nội bộ.
- Cổng ra hệ thống ngoài (vận chuyển, thư, thanh toán, hoàn tiền, chi trả, VNPAY) cùng simulator của chúng nằm ở `platform/integration/<hệ thống>`, vì không chứa nghiệp vụ và không biết module nào.

## Phụ thuộc

- `controller → service → repository`; `dto` và `model` không phụ thuộc tầng nào.
- Giữa các module: chỉ gọi service có `@NamedInterface("api")` và dùng model có `@NamedInterface("model")`. Không module nào dùng controller, dto hay repository của module khác.
- `platform` không phụ thuộc module nghiệp vụ; không có vòng phụ thuộc.
- `JdbcTemplate` chỉ xuất hiện ở repository và hạ tầng `platform`; controller không chạm repository.

## Kiểm tra tự động

`ArchitectureTest` chạy cùng `mvn verify` và giữ: `ApplicationModules.verify()` của Spring Modulith, đúng năm package (cây thư mục và lớp đã biên dịch; có test kiểm chính luật bằng cây thư mục hỏng), model có kiểu thật được dùng, hướng phụ thuộc giữa các tầng và giữa các module, không vòng, không `Impl`/`Base`/`Abstract`, interface chỉ là cổng hệ thống ngoài trong `platform.integration` và phải có cài đặt. Các test nghiệp vụ gọi HTTP thật trên PostgreSQL thật.

## Quy ước thay đổi

- Migration chỉ thêm file mới; không sửa migration đã áp dụng (checksum Flyway).
- Thứ tự khóa của các giao dịch chạm cùng dữ liệu là một: `users → products → auctions → buyer_reputation` cho đặt giá và uy tín; `users → ví → đơn/nạp → payment` cho tiền. Xem [auction-rules.md](auction-rules.md) và [money-flow-and-payments.md](money-flow-and-payments.md).
