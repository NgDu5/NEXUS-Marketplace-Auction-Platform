# Hạ tầng dùng chung

Xác thực/quyền theo phiên, lỗi API, validation, ánh xạ JDBC và các helper HTTP dùng chung cho mọi module.

Schema sở hữu: `platform`. Tham chiếu SRS v2 mục 11–14.

```text
platform/
  security/     Access, Actor, SessionFilter (+ AccessRepository, SessionRepository nội bộ gói)
  exception/    Failure, ApiExceptionHandler
  validation/   Required, Messages, RequestValidator, Text
  jdbc/         Sql (ánh xạ ResultSet)
  web/          ClientAddress, Payload (body thô + hash idempotency), RequestIdFilter
  util/         Hashing, Canonical
  config/       SecurityConfiguration (nội bộ module)
```

- Mỗi gói trừ `config` là `@NamedInterface`; module nghiệp vụ khai `allowedDependencies = {"platform :: *"}`. Platform không phụ thuộc module nghiệp vụ.
- Không thêm facade/interface/Impl/Base chỉ để tạo hình. Thêm lớp mới vào gói đúng trách nhiệm; chỉ tạo gói khi có code thật.
- `Access` là điểm duy nhất đọc `SecurityContext` và kiểm quyền; controller và repository không dùng nó.
