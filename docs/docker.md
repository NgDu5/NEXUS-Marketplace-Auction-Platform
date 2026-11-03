# Docker: PostgreSQL riêng cho từng thành viên

Cấu hình riêng cho từng thành viên (cổng và project Docker khác nhau): [team-docker.md](team-docker.md), ví dụ `.\scripts\docker.ps1 up -Member thai`. Các lệnh không có `-Member` dùng cấu hình chung.

Mỗi thành viên chạy **PostgreSQL 18 của riêng mình** trên máy mình bằng Docker Compose. Git chỉ chứa `compose.yml`, `docker/db-init/`, migration và seed; **không** chứa dữ liệu (`pgdata`), mật khẩu hay `.env.docker`.

## Yêu cầu

Docker Desktop (Windows) đang chạy, PowerShell. FE nằm cạnh BE (`../FE`) hoặc đặt `FRONTEND_CONTEXT=<đường dẫn FE>` trong `.env.docker`.

## Lệnh Windows

```powershell
cd be
.\scripts\docker.ps1 db        # chỉ PostgreSQL, chạy backend bằng Maven/IDE ở máy (DB tại 127.0.0.1:55432)
.\scripts\docker.ps1 up        # PostgreSQL + backend + frontend (build image, chờ healthy)
.\scripts\docker.ps1 status    # trạng thái và health
.\scripts\docker.ps1 test      # mvn verify trong container, trên database nexus_private_test riêng
.\scripts\docker.ps1 logs
.\scripts\docker.ps1 down      # dừng và gỡ container, GIỮ volume dữ liệu
.\scripts\docker.ps1 destroy-data   # xóa volume (phải gõ DELETE) — chỉ khi muốn database trống hoàn toàn
```

Lần đầu script tạo `.env.docker` (git-ignored) với mật khẩu ngẫu nhiên và khóa ký demo. Không in mật khẩu ra màn hình. Tùy chọn trong `.env.docker`: `DB_PORT` (55432), `BACKEND_PORT` (18080), `FRONTEND_PORT` (15173), `COMPOSE_PROJECT_NAME` (nexus-mvp-dev; bản main dùng nexus-main-dev nên hai baseline không chung volume), `NEXUS_PAYMENT_PROVIDER` (vnpay). Chọn cổng khác nếu cổng mặc định đã dùng; đừng dùng cổng của stack demo đang chạy của người khác.

Sau `up`: frontend http://127.0.0.1:15173, API qua cùng origin `/api`, backend http://127.0.0.1:18080.

## Thiết kế

| Hạng mục | Quyết định |
| --- | --- |
| Image DB | `postgres:18-alpine`; volume có tên `nexus-pgdata` mount ở `/var/lib/postgresql` (bố cục PG 18) |
| Cổng DB | chỉ bind `127.0.0.1:${DB_PORT}`; backend/FE trong Docker gọi nhau bằng tên service (`db`, `backend`) |
| Healthcheck | `pg_isready` và truy vấn `select 1` vào database `nexus`; backend và FE chỉ khởi động khi dependency healthy |
| Role | `postgres` chỉ tạo role/DB; `nexus_migrator` sở hữu schema và chạy Flyway; `nexus_app` (NOSUPERUSER, không owner) là role runtime của backend và của test |
| Database | `nexus` cho ứng dụng; `nexus_private_test` riêng cho test tích hợp (không bao giờ trỏ test vào `nexus`) |
| Dữ liệu | Migration chạy tự động khi backend khởi động; dữ liệu nằm trong volume, `down` không xóa |
| Bí mật | sinh ngẫu nhiên vào `.env.docker`; không có mật khẩu thật hay VNPAY trong Git |
| Test | container `be-test` mount source chỉ đọc; `target` nằm trong volume riêng `nexus-test-target`, không dùng chung với Windows. `docker.ps1 test` tạo DB `nexus_private_test_*` mới mỗi lượt, giữ DB sau chạy; Spring cache tối đa2 context. Script dừng ngay khi một bước thất bại |
| Upload ảnh | nginx của FE cho body tối đa 3 MB (BE giới hạn ảnh 2 MB và vẫn từ chối file lớn hơn); ảnh tải lên đọc lại qua `/api/v1/media/{id}` cùng origin |
| Init | `docker/db-init/01-roles-and-databases.sh` chỉ chạy khi volume trống |

Backend chạy VNPAY sandbox: đặt `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET`, `VNPAY_RETURN_URL` **trong `.env.docker` của máy bạn** (compose chuyển các biến này vào service `backend`; giá trị không được in hay commit). Thiếu hoặc sai thì backend không khởi động; compose không còn rơi về simulator. Đường IPN đã đăng ký tại VNPAY phải trỏ tới chính instance này; không dùng chung tunnel/DB với stack demo khác.

## Nâng cấp từ database cũ

Sao lưu trước (`pg_dump` từ container `db`) và giữ volume cũ; khi backend khởi động, chỉ các migration mới được áp dụng. Không sửa migration đã áp dụng.
