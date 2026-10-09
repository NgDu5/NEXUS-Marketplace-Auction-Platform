# Modular monolith

Một tiến trình Spring Boot, một PostgreSQL, các module được cô lập bằng package và Spring Modulith.

```text
React (feature projects) -> REST /api/v1 -> projects.internal.web
                                         -> application -> domain / infrastructure
reporting.internal --------------------> projects.Projects (public facade)
platform.internal: HTTP security, errors, correlation IDs
```

- `projects`: sở hữu schema `projects`, entity, repository, transaction và use case.
- `reporting`: chỉ dùng interface công khai `Projects`; không truy cập entity/repository/schema của projects.
- `platform`: hạ tầng HTTP; không phụ thuộc module nghiệp vụ.
- Gốc mỗi module là API công khai. Mọi implementation nằm trong `internal`.
- `ArchitectureTest` chạy `ApplicationModules.verify()`: cấm vòng phụ thuộc, cấm truy cập internal, kiểm tra allowlist dependency.
- Không tạo các module rỗng users/orders/payments trước khi có yêu cầu nghiệp vụ.
- Tạo schema riêng cho module mới. Không cross-module SQL join hoặc JPA relationship. Dùng facade hoặc event khi có use case thực sự.
- Service là transaction boundary; DTO tách entity; `open-in-view=false`.
- API GET dùng page/size giới hạn tối đa 100. PUT yêu cầu `version` để phát hiện ghi đè đồng thời, trả 409.
- Dữ liệu mẫu dùng chung trong một workspace. Đây chưa phải mô hình multi-tenant hoặc phân quyền theo từng project.

Frontend tổ chức theo `app`, `features/<business-feature>`, `shared`, `test`. TypeScript strict, TanStack Query quản lý cache và invalidation theo query key, API client có timeout và loading/error/empty states.

## Authentication

Production mặc định dùng OAuth2 Resource Server JWT: kiểm tra signature, issuer, expiration và audience. GET API yêu cầu login; các request ghi yêu cầu scope `projects.write`. Mọi endpoint khác bị từ chối. Actuator health chạy ở cổng nội bộ 8081; metrics chưa được expose công khai và bị deny cho đến khi có cơ chế xác thực quản trị riêng.

React dùng OIDC Authorization Code + PKCE, không có client secret. Token ở sessionStorage (không localStorage); cần kiểm soát XSS, cấu hình CSP theo issuer và tổ chức ở HTTPS ingress. Không bật silent renewal; token hết hạn yêu cầu đăng nhập lại.

`dev` bỏ authentication để phát triển local, chỉ bật bằng explicit profile. Không ghép `dev,prod`. Dev frontend bypass chỉ có tác dụng khi Vite ở dev mode.

## Repository layout

Backend và frontend đã tách thành hai repository trong các subgroup BE/FE. Backend vẫn là một modular monolith với một PostgreSQL. Các đường dẫn package/module Java và feature React giữ nguyên bên trong từng repository.
