# Tách frontend vào nhóm FE

- Repository mới: `hcm26_cpl_js_java_04/group-04/fe/frontend`.
- Source: thư mục `frontend/` tại commit `84bc47fcf1a769b9c118ad3e76db95ef73ebf604` của repository `group-04/platform`.
- Lịch sử riêng được tạo bằng `git subtree split --prefix=frontend`; commit gốc của phần frontend: `02425373f82e85b0ffb82a3e7ec44da0c5de0c8d`.
- `package.json`, package-lock, `src/`, `public/`, Dockerfile và deploy/nginx được đưa lên gốc repository. React business code giữ nguyên.
- Public production OIDC config chuyển về `deploy/config.js`; ESLint được cấu hình browser globals cho file này.
- Bổ sung README, docs, .gitignore, .gitattributes và CI riêng cho frontend. Nginx tiếp tục proxy `/api` đến service `backend` khi chạy trong Compose tích hợp.
- Kiểm tra sau khi tách: ESLint, 2 Vitest tests, TypeScript và Vite production build; YAML và đường dẫn GitLab CI hợp lệ.

Repository gốc giữ lịch sử và Merge Request cũ để đối chiếu; phát triển frontend mới tại repo FE này.
