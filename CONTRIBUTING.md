# Làm việc nhóm với GitLab

Hai repository BE và FE độc lập; mỗi repo có main và pipeline riêng. Không git init ở thư mục workspace cha. Mỗi thành viên clone cả hai nếu làm xuyên suốt luồng.

## Bắt đầu công việc

Chạy trong đúng repo be hoặc fe. Dùng branch ngắn theo loại việc và module, ví dụ feat/catalog-sku, fix/auction-bid, docs/onboarding. Một branch cho một issue, một MR cho một phần thay đổi có thể review.

```sh
git switch main
git pull --ff-only origin main
git switch -c feat/catalog-sku
# Sửa code và chạy kiểm tra của repository.
git add <cac-file-da-review>
git commit -m "feat(catalog): add SKU creation"
git push -u origin feat/catalog-sku
```

Tạo Merge Request về main bằng template có sẵn. Liên kết issue, mã SRS, MR ở repo còn lại và thay đổi API/migration. Nhờ ít nhất một thành viên khác review. Sau khi merge, mọi người git switch main và git pull --ff-only origin main. Không push code thường ngày trực tiếp vào main; không force-push main.

## Cập nhật branch đang làm

Commit phần đang làm trước, hoặc cất tạm bằng git stash push -u. Branch đang chia sẻ nên merge origin/main để giữ lịch sử và tránh phải force-push:

```sh
git fetch origin
git switch feat/catalog-sku
git merge origin/main
# Nếu conflict: sửa từng file, chạy kiểm tra, git add <file>, git commit.
git push
```

Nếu chưa sẵn sàng giải quyết conflict, git merge --abort. Không chọn toàn bộ ours/theirs mà chưa đọc nội dung. Rebase chỉ dùng khi cả nhóm thống nhất branch đó chỉ một người sử dụng; không rebase branch chung.

## Giảm conflict

- Chia ownership theo module ở docs/ownership.md; tên người thực hiện chốt trên issue, không mặc định gán cho ai.
- File chung (routes, API client, security, CI, pom/package-lock, migration) cần báo trước và reviewer phù hợp.
- Migration đã merge là bất biến. Đặt tên V<UTC yyyyMMddHHmmss>__<module>_<description>.sql; kiểm tra số không trùng trước merge. V1 của scaffold chỉ tạo schema.
- Backend merge API tương thích trước, frontend tích hợp sau. Đổi contract gây breaking cần kế hoạch phối hợp hai MR; không âm thầm sửa DTO.
- Không đổi lockfile bằng tay. FE dùng npm ci khi pull; chỉ npm install khi chủ động đổi dependency và commit lockfile cùng package.json.

## Thiết lập GitLab dành cho Maintainer

Trong cả hai project: Settings → Repository → Protected branches, bảo vệ main, Allowed to push = No one, Allowed to merge = Maintainers, tắt force push. Trong Merge requests bật yêu cầu pipeline thành công nếu runner đã hoạt động; dùng ít nhất một reviewer/approval nếu phiên bản GitLab hỗ trợ. Đây là hướng dẫn cấu hình, chưa phải thiết lập đã được áp dụng tự động.

Không commit .env, token, mật khẩu thật, private key, dữ liệu cá nhân, node_modules, target hoặc dist. .env.example chỉ chứa cấu hình local mẫu. CI hiện chỉ verify, không deploy/publish.
