# Tách backend vào nhóm BE

- Repository mới: `hcm26_cpl_js_java_04/group-04/be/backend`.
- Source: thư mục `backend/` tại commit `84bc47fcf1a769b9c118ad3e76db95ef73ebf604` của repository `group-04/platform`.
- Lịch sử riêng được tạo bằng `git subtree split --prefix=backend`; commit gốc của phần backend: `896e06dee6f40de08930eeac02dc7ec6e8e3f0f9`.
- `pom.xml`, `src/`, Dockerfile được đưa lên gốc repository. Package Java và module nghiệp vụ giữ nguyên.
- Bổ sung README, docs, .gitignore, .gitattributes, CI riêng cho backend và Compose dùng frontend ở thư mục bên cạnh.
- Kiểm tra sau khi tách: Maven verify đạt 5 tests; cả hai Compose config hợp lệ; YAML và đường dẫn GitLab CI hợp lệ.
- Backend vẫn là modular monolith. Repository frontend riêng không thay đổi ranh giới module trong Java.

Repository gốc giữ lịch sử và Merge Request cũ để đối chiếu; phát triển backend mới tại repo BE này.
