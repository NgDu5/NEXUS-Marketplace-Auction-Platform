# Triển khai

Main hiện là scaffold, chưa sẵn sàng production. Không có pipeline publish/deploy hoặc Compose production. Dockerfile chỉ build artifact của scaffold.

Trước triển khai cần hoàn thiện Identity, bảo vệ tài nguyên, secret management, migration/runtime roles, provider Sandbox, TLS, backup/restore, metrics và kiểm thử nghiệp vụ theo SRS. Không dùng tài khoản local mẫu hoặc health smoke test làm bằng chứng nghiệm thu sản phẩm.
