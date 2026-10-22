# Triển khai

Main hiện có module Identity và khung các module còn lại, chưa sẵn sàng production. Không có pipeline publish/deploy hoặc Compose production. Dockerfile chỉ build artifact.

Trước triển khai cần rà soát Identity (đã có đăng nhập, RBAC, phiên), bảo vệ tài nguyên của các module nghiệp vụ, secret management, migration/runtime roles, provider Sandbox, TLS, backup/restore, metrics và kiểm thử nghiệp vụ theo SRS. Không dùng tài khoản local mẫu hoặc health smoke test làm bằng chứng nghiệm thu sản phẩm.
