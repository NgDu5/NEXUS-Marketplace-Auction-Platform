# Đăng ký / đăng nhập: mã OTP qua email, kiểm tra nhập liệu và Google

Tài liệu này ghi lại quyết định thiết kế ngắn gọn và cách cấu hình. Mã nguồn: `identity/service/OtpService`, `AccountService`, `PasswordService`, `GoogleSignInService`, `platform/integration/mail/SmtpMailSender`, `platform/integration/google/*`; giao diện: `FE/src/features/identity/*`.

## Luồng người dùng

| Luồng | Các bước | Điểm kết thúc |
|---|---|---|
| Đăng ký | nhập form → `POST /auth/register` → email chứa mã 6 số → `POST /auth/register/verify` | tài khoản được tạo **sau** khi mã đúng, đăng nhập luôn |
| Đăng nhập | email + mật khẩu → `POST /auth/login` → mã 6 số → `POST /auth/login/verify` | phiên đăng nhập |
| Quên mật khẩu | email → `POST /auth/forgot-password` → mã → `POST /auth/forgot-password/verify` (trả token một lần, 15 phút) → `POST /auth/reset-password` | mật khẩu mới, mọi phiên cũ bị đăng xuất |
| Gửi lại mã | `POST /auth/otp/resend` | mã mới, mã cũ vô hiệu |
| Google | nút "Tiếp tục với Google" → `POST /auth/google` (ID token) | phiên đăng nhập của **Người mua** |
| Khả năng của máy chủ | `GET /auth/providers` | FE biết có hiện nút Google không (client id công khai) |

## Quyết định thiết kế và lý do

**Mã OTP (NIST SP 800-63B mục "out-of-band/OTP", OWASP ASVS V2, OWASP Authentication/Forgot Password Cheat Sheet)**

- 6 chữ số, sinh bằng `SecureRandom`, hết hạn sau 5 phút (`nexus.auth.otp.ttl-seconds`), dùng **một lần**.
- Chỉ lưu HMAC-SHA256 của mã (khóa là `NEXUS_DEMO_SIGNING_KEY`, gắn với id của thử thách); lộ DB không lộ mã dùng được. Mã 6 số không thể "băm thường" vì chỉ có 10^6 khả năng, nên phải có khóa.
- Sai tối đa 5 lần mỗi thử thách (`max-attempts`); sau đó phải gửi lại. Gửi lại tối đa 5 lần, cách nhau ≥ 60 giây; mỗi lần gửi lại sinh mã mới và trả lại số lượt thử. Tổng số lần đoán trên một thử thách ≤ 30 trên 10^6. Thêm giới hạn theo IP (`guess-per-hour`) và giới hạn số email gửi theo người nhận (10/giờ) và theo IP (60/giờ) để không bị lợi dụng làm spam hộp thư.
- Số lần đoán sai được ghi trong một giao dịch riêng (`REQUIRES_NEW`) nên request thất bại vẫn tính.
- **Chống dò email:** email chưa đăng ký nhận đúng phản hồi như email đã đăng ký (một thử thách "mồi" không gửi thư và không thể trả lời đúng). Đăng ký bằng email đã có tài khoản: người dùng thấy phản hồi giống hệt, chủ tài khoản nhận một thư báo "email này đã có tài khoản"; không ghi đè gì cả. Thư gửi sau khi giao dịch commit và (mặc định) trên luồng riêng để thời gian phản hồi không lộ email có tồn tại hay không.
- Tài khoản chỉ được tạo khi mã đúng; dữ liệu đăng ký chờ xác minh (mật khẩu đã băm bcrypt, hồ sơ người bán) nằm trong `auth_otp_challenges.payload` tối đa vài phút rồi bị xóa khi dùng và bị dọn sau 24 giờ.
- Đăng nhập luôn qua bước mã (2FA bằng email) trừ khi `nexus.auth.otp.enabled=false` hoặc tài khoản mẫu `@nexus-demo.invalid` (cột `users.otp_exempt`, đặt bởi migration V31 cho 6 tài khoản mẫu; không ai đăng ký thêm được vì không nhận được mã). Quên mật khẩu **luôn** dùng mã.

**Mật khẩu (NIST 800-63B, OWASP ASVS V2.1)**

- Bắt buộc: 12–64 ký tự (giới hạn bcrypt 72 byte UTF-8) và không quá dễ đoán (toàn một ký tự, dãy số/chữ liên tiếp, vài mật khẩu phổ biến). **Không** bắt buộc hoa/thường/ký tự đặc biệt: NIST khuyên không đặt luật thành phần; checklist chỉ gợi ý, thanh độ mạnh tính theo độ dài là chính.
- Không chứa tên hoặc email của người dùng (so sánh bỏ dấu). Cho phép dán, có nút hiện/ẩn, `autocomplete=new-password|current-password` để trình quản lý mật khẩu hoạt động.
- Danh sách mật khẩu lộ lọt (breached passwords) **chưa** được kiểm tra: cần dịch vụ bên ngoài hoặc tệp dữ liệu lớn; ghi nhận là việc có thể làm sau.

**Kiểm tra nhập liệu (đồng nhất kiểu Shopee/Lazada: ít ồn, rõ lý do)**

- Lỗi chỉ hiện sau khi rời ô hoặc khi bấm gửi; khi đã hiện thì tự mất ngay khi sửa đúng. Khi gửi sai, focus vào ô lỗi đầu tiên; mỗi lỗi nối với ô bằng `aria-describedby`, `aria-invalid`, `role="alert"`.
- Họ tên Unicode (chữ cái, dấu cách, `.`, `'`, `-`), không ép "hai từ" vì có tên một từ. Điện thoại VN 10 số bắt đầu bằng 0, chấp nhận gõ `0901 234 567`, `+84…` rồi chuẩn hóa. Email chuẩn hóa chữ thường.
- Ô mã 6 số: dán cả mã, tự chuyển ô, Backspace lùi, mũi tên/Home/End, `autocomplete=one-time-code`, tự gửi khi đủ 6 số; đếm ngược hạn mã và thời gian chờ gửi lại tính theo giây do máy chủ trả (không phụ thuộc đồng hồ máy khách).
- Trạng thái đang xử lý trên nút, thông báo kết quả (`role=status`), bố cục co giãn ở màn hình hẹp, màu theo token hiện có. Trình duyệt tự điền không còn tô nền sáng lên giao diện tối.
- Thông điệp lỗi đăng nhập sai vẫn chung ("Sai tên đăng nhập hoặc mật khẩu.") để không lộ tài khoản.

**Google (OpenID Connect, Google Identity Services)**

- FE hiện nút chính thức của Google (chọn tài khoản Gmail đang đăng nhập trên máy). Máy chủ nhận **ID token** và tự xác minh: chữ ký RS256 bằng khóa công khai của Google (JWKS, có cache theo `Cache-Control`), `alg` đúng RS256 (từ chối `none`/HS256), `iss` là Google, `aud` = client id của ta, `exp`/`iat`, có `sub` và `email`, `email_verified=true`. Không dùng client secret, không cần.
- Tìm tài khoản theo `sub` (ổn định) rồi theo email đã xác minh. Chưa có → tạo tài khoản **Người mua** (mật khẩu ngẫu nhiên không ai biết; số điện thoại để trống, người dùng bổ sung ở hồ sơ). Đã có tài khoản Người mua cùng email → liên kết (bảng `user_identities`). Tài khoản Người bán/nhân viên/Admin → từ chối `GOOGLE_BUYER_ONLY`; Google không tạo hay mở vai trò khác Người mua, nên quy tắc một tài khoản một vai trò giữ nguyên. Một tài khoản đã liên kết với Google A không bị trao cho Google B.
- Nút ẩn hoàn toàn khi chưa cấu hình `GOOGLE_CLIENT_ID` (hoặc không tải được script của Google); form email không bị ảnh hưởng.
- Chưa dùng `nonce` (ID token qua popup JS, `aud` ghim cứng, hạn ≤ 1 giờ). Nếu sau này cần chống phát lại token bị lộ, thêm nonce do máy chủ cấp.

## Cấu hình (chỉ qua biến môi trường)

Đặt trong `BE/.env.docker` (không commit). `BE/.env.example` liệt kê đủ biến ở dạng trống.

### Gửi email thật (SMTP)

| Biến | Ý nghĩa |
|---|---|
| `NEXUS_MAIL_MODE` | `log` (mặc định: chỉ ghi nội dung thư, gồm mã, vào nhật ký máy chủ), `smtp` (gửi thật), `none` (không gửi) |
| `NEXUS_SMTP_HOST`, `NEXUS_SMTP_PORT` | ví dụ `smtp.gmail.com`, `587` |
| `NEXUS_SMTP_USERNAME`, `NEXUS_SMTP_PASSWORD` | tài khoản gửi; với Gmail dùng **Mật khẩu ứng dụng** (App Password, cần bật xác minh 2 bước), không dùng mật khẩu đăng nhập |
| `NEXUS_SMTP_FROM` | người gửi hiển thị, ví dụ `Nexus <tai-khoan@gmail.com>`; trống = dùng `NEXUS_SMTP_USERNAME` |
| `NEXUS_SMTP_SECURITY` | `starttls` (cổng 587, mặc định) hoặc `ssl` (cổng 465) |

Thiếu host/tài khoản/mật khẩu khi `NEXUS_MAIL_MODE=smtp` thì máy chủ **không khởi động** và báo tên biến thiếu (không in giá trị). Mật khẩu không bao giờ được ghi log. Gửi thất bại chỉ ghi cảnh báo, người dùng bấm "Gửi lại mã".

Chạy lại sau khi đổi `.env.docker`: `docker compose --env-file .env.docker --profile app up -d backend` (hoặc script build của môi trường đang dùng). Ở chế độ `log`, xem mã bằng `docker compose logs backend | findstr "DEMO MAIL"`.

### Đăng nhập bằng Google

1. Google Cloud Console → *APIs & Services → Credentials → Create credentials → OAuth client ID*, loại **Web application**.
2. *Authorized JavaScript origins*: `http://127.0.0.1:15201` (đúng địa chỉ bạn mở FE; thêm origin khác nếu cần, ví dụ `http://localhost:15201`). Không cần *Authorized redirect URIs* với nút của Google Identity Services.
3. Màn hình đồng ý OAuth (OAuth consent screen): loại External, thêm email thử nghiệm vào *Test users* nếu ứng dụng đang ở trạng thái Testing.
4. Chép **Client ID** (dạng `xxxx.apps.googleusercontent.com`) vào `BE/.env.docker`: `GOOGLE_CLIENT_ID=...`. Client secret **không** cần và không nên đưa vào hệ thống.

### Cờ khác

| Biến | Mặc định | Ghi chú |
|---|---|---|
| `NEXUS_AUTH_OTP_ENABLED` | `true` | `false` = đăng ký/đăng nhập chỉ bằng mật khẩu (bộ test tự động, demo bỏ qua OTP). Quên mật khẩu vẫn dùng mã. |
| `NEXUS_AUTH_OTP_TTL_SECONDS` / `_MAX_ATTEMPTS` / `_MAX_RESENDS` / `_RESEND_COOLDOWN_SECONDS` | 300 / 5 / 5 / 60 | |
| `NEXUS_AUTH_OTP_ASYNC_MAIL` | `true` | gửi thư ngoài luồng request |

Lưu ý khi chạy các kịch bản e2e Playwright (`FE/e2e/*`): chúng tạo tài khoản bằng API/biểu mẫu, nên chạy trên một stack có `NEXUS_AUTH_OTP_ENABLED=false`.

## Việc người dùng cần tự làm

1. Điền SMTP (`NEXUS_MAIL_MODE=smtp` và các `NEXUS_SMTP_*`) và `GOOGLE_CLIENT_ID` vào `BE/.env.docker`, khởi động lại backend.
2. Bấm thử đăng ký bằng email thật (mã tới `thaizzz0812@gmail.com` hoặc hộp thư thử khác), đăng nhập 2FA, quên mật khẩu và nút Google. Test tự động **không** gửi thư thật và **không** gọi Google.
