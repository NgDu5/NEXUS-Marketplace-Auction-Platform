# Chạy Nexus bằng Docker trên từng máy

BE và FE phải nằm cạnh nhau, ví dụ `nexus/BE` và `nexus/FE`. Docker build dùng đúng source của hai checkout này.

Các file liên quan: `BE/compose.yml`, `BE/scripts/docker.ps1`, cấu hình từng thành viên ở `BE/docker/members/<member>/.env.example`. Quy tắc nghiệp vụ: [auction-rules.md](auction-rules.md).

## Profile riêng

| Thành viên | `-Member` | Project Docker | PostgreSQL | Backend | Website |
| --- | --- | --- | --- | --- | --- |
| Thái Nguyễn | `thai` | `nexus-thai` | `127.0.0.1:59761` | `http://127.0.0.1:18081` | `http://127.0.0.1:15181` |
| Tạ Đào Thiên Phước | `phuoc` | `nexus-phuoc` | `127.0.0.1:59762` | `http://127.0.0.1:18082` | `http://127.0.0.1:15182` |
| Nguyễn Dư | `du` | `nexus-du` | `127.0.0.1:59763` | `http://127.0.0.1:18083` | `http://127.0.0.1:15183` |
| Đinh Thiên Duy | `duy` | `nexus-duy` | `127.0.0.1:59764` | `http://127.0.0.1:18084` | `http://127.0.0.1:15184` |
| Văn Phương | `phuong` | `nexus-phuong` | `127.0.0.1:59765` | `http://127.0.0.1:18085` | `http://127.0.0.1:15185` |
| An Bình Võ | `binh` | `nexus-binh` | `127.0.0.1:59766` | `http://127.0.0.1:18086` | `http://127.0.0.1:15186` |

Cấu hình công khai của từng người nằm ở `BE/docker/members/<member>/.env.example`. Mỗi máy có container, network, volume dữ liệu và mật khẩu riêng. Các cổng khác nhau giúp tránh nhầm profile ngay cả khi chạy hai profile trên cùng máy; các máy không kết nối DB của nhau.

## Lần đầu trên máy của thành viên

1. Cài và mở Docker Desktop, chọn Linux containers. Chờ Docker báo engine hoạt động.
2. Lấy hai repo BE và FE, đặt hai thư mục cạnh nhau.
3. Mở PowerShell tại thư mục `BE`. Chạy lệnh ứng với mình:

```powershell
.\scripts\docker.ps1 up -Member thai
.\scripts\docker.ps1 up -Member phuoc
.\scripts\docker.ps1 up -Member du
.\scripts\docker.ps1 up -Member duy
.\scripts\docker.ps1 up -Member phuong
.\scripts\docker.ps1 up -Member binh
```

**Mỗi thành viên chỉ chạy một dòng của mình.** Lệnh tự tạo `.env.docker.<member>` chứa mật khẩu ngẫu nhiên, build BE/FE, khởi động PostgreSQL18, chạy Flyway tới V28 và chờ backend healthy. Không cần cài Java, Maven, Node hay PostgreSQL trên host khi chạy toàn bộ bằng Docker.

Ví dụ:

```powershell
cd BE
.\scripts\docker.ps1 up -Member thai
.\scripts\docker.ps1 status -Member thai
```

Mở website theo bảng. Swagger của profile `thai`: `http://127.0.0.1:18081/swagger-ui.html`; health: `http://127.0.0.1:18081/actuator/health`.

Nếu đã có `.env.docker.<member>`, script giữ nguyên mật khẩu và cấu hình. Sửa cổng trong file local nếu máy bị trùng cổng; không thay mật khẩu của một volume đã khởi tạo chỉ bằng cách sửa file env, vì PostgreSQL không tự đổi mật khẩu role đang có.

## Tài khoản demo

| Vai trò | Email |
| --- | --- |
| Buyer | `buyer-a@nexus-demo.invalid` |
| Seller | `seller-a@nexus-demo.invalid` |
| Support | `support@nexus-demo.invalid` |
| Admin | `admin@nexus-demo.invalid` |

Mật khẩu fixture demo: `NexusDemo!2026`. Đây là tài khoản giả do profile demo khởi tạo, không dùng dữ liệu hoặc tiền thật. Có thể đăng ký thêm Buyer hoặc đăng ký Seller rồi duyệt hồ sơ bằng Admin.

Admin tạo event demo5/10phút trong phần quản lý phiên. Seller đăng tối đa3 sản phẩm vào mỗi event. Hạn trả sau chốt là5phút; không cần đổi đồng hồ hoặc sửa DB để demo.

## DB và kết nối pgAdmin/DBeaver

- Host: `127.0.0.1`, port riêng ở bảng, database ứng dụng: `nexus`.
- Runtime user: `nexus_app`; mật khẩu là `NEXUS_APP_PASSWORD` trong `.env.docker.<member>` của chính máy đó.
- Migration owner: `nexus_migrator`; mật khẩu `NEXUS_MIGRATION_PASSWORD`. Flyway chạy bằng role này; backend không chạy bằng superuser.
- `postgres` chỉ dùng khi quản trị local; mật khẩu `POSTGRES_ADMIN_PASSWORD` trong cùng file.
- Volume dữ liệu có tên `<project>_nexus-pgdata`, mount `/var/lib/postgresql` theo bố cục PostgreSQL18. Init script `docker/db-init/01-roles-and-databases.sh` chỉ chạy khi volume trống.
- Test không dùng DB `nexus`. Mỗi lần chạy `docker.ps1 test` tạo một DB mới bắt đầu bằng `nexus_private_test_`, giữ lại sau khi chạy để xem lỗi, không xóa dữ liệu cũ. Cache Spring test được giới hạn2 context để không chiếm hết connection của DB khi app vẫn đang mở.

## Các lệnh hằng ngày

Thay `thai` bằng mã thành viên của mình ở mọi lệnh:

```powershell
.\scripts\docker.ps1 up -Member thai       # build và chạy source hiện tại
.\scripts\docker.ps1 status -Member thai
.\scripts\docker.ps1 logs -Member thai
.\scripts\docker.ps1 test -Member thai     # full BE verify, DB test mới, không phải nghiệm thu browser
.\scripts\docker.ps1 down -Member thai     # dừng stack, GIỮ dữ liệu
.\scripts\docker.ps1 db -Member thai       # chỉ DB, nếu muốn chạy BE/FE từ IDE
```

Sau pull code mới, dùng `up` để build lại image và áp dụng migration mới. Không xóa volume để cập nhật code. E2E browser chạy riêng theo `FE/e2e/run-all.mjs`; kết quả build image không được coi là kết quả test nghiệp vụ.

## Dữ liệu và thanh toán

Thanh toán chạy VNPAY sandbox và cần credentials riêng trên từng máy theo [docker.md](docker.md) (thiếu thì backend không khởi động). Rút tiền Seller vẫn dùng PayoutSimulator nhãn DEMO, không chuyển tiền ngân hàng thật; không dùng chung tunnel/IPN của instance khác.

Chỉ chia sẻ `.env.example`, Compose, migration và source. Không gửi `.env.docker.<member>`, `.local`, pgdata, dump có dữ liệu riêng hoặc credential lên Git/Jira/chat. Không chạy `destroy-data` để khắc phục một lỗi build thông thường.
