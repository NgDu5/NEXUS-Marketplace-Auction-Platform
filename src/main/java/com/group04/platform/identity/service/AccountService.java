package com.group04.platform.identity.service;

import com.group04.platform.identity.dto.AuthResponses.IdOnly;
import com.group04.platform.identity.dto.AuthResponses.LoggedIn;
import com.group04.platform.identity.dto.AuthResponses.Message;
import com.group04.platform.identity.dto.AuthResponses.OtpChallenge;
import com.group04.platform.identity.dto.AuthResponses.Profile;
import com.group04.platform.identity.dto.AuthResponses.Registered;
import com.group04.platform.identity.dto.AuthResponses.Session;
import com.group04.platform.identity.dto.LoginRequest;
import com.group04.platform.identity.dto.OtpRequests;
import com.group04.platform.identity.dto.ProfileUpdateRequest;
import com.group04.platform.identity.dto.RegisterRequest;
import com.group04.platform.identity.model.OtpPurpose;
import com.group04.platform.identity.model.PendingRegistration;
import com.group04.platform.identity.repository.AuthSessionRepository;
import com.group04.platform.identity.repository.UserRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.idempotency.Payload;
import com.group04.platform.platform.validation.RequestValidator;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

@Service
public class AccountService {
    private static final JsonMapper PENDING = JsonMapper.builder().disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES).build();

    private final UserRepository users;
    private final AuthSessionRepository sessions;
    private final Access access;
    private final AuditLog audit;
    private final RequestValidator validator;
    private final PasswordEncoder passwords;
    private final String unknownAccountHash;
    private final AuthThrottle throttle;
    private final SellerApplicationService sellers;
    private final OtpService otp;
    private final SessionIssuer issuer;
    private final ConsentService consents;

    AccountService(UserRepository users, AuthSessionRepository sessions, Access access, AuditLog audit, RequestValidator validator, PasswordEncoder passwords, AuthThrottle throttle, SellerApplicationService sellers,
                   OtpService otp, SessionIssuer issuer, ConsentService consents) {
        this.consents = consents;
        this.users = users; this.sessions = sessions; this.access = access; this.audit = audit; this.validator = validator; this.passwords = passwords; this.throttle = throttle; this.sellers = sellers;
        this.otp = otp; this.issuer = issuer;
        this.unknownAccountHash = passwords.encode(UUID.randomUUID().toString());
    }

    @Transactional
    public Registered register(Payload body) {
        throttle.guardRegister();
        var raw = body.raw();
        if (raw.containsKey("roles") || raw.containsKey("role") || raw.containsKey("status")) throw Failure.invalid("Không được tự cấp vai trò hoặc trạng thái.");
        RegisterRequest req = body.as(RegisterRequest.class);
        validator.check(req);
        String type = req.accountType() == null ? "BUYER" : req.accountType();
        if (consents.registrationRequired() && !Boolean.TRUE.equals(req.acceptTerms())) throw Failure.invalid("Bạn cần đồng ý Điều khoản sử dụng và Chính sách quyền riêng tư để đăng ký.");
        if (type.equals("SELLER") && req.application() == null) throw Failure.invalid("Đăng ký bán hàng cần thông tin hồ sơ người bán.");
        if (type.equals("BUYER") && req.application() != null) throw Failure.invalid("Tài khoản mua hàng không có hồ sơ bán hàng.");
        String email = req.email().toLowerCase(Locale.ROOT);
        if (!otp.enabled()) return createAccount(new PendingRegistration(email, req.fullName(), req.phone(), passwords.encode(req.password()), type, req.application()), false);
        if (type.equals("SELLER")) sellers.validate(req.application());
        String hash = passwords.encode(req.password());
        boolean taken = users.emailTaken(email);
        var challenge = otp.start(OtpPurpose.REGISTER, email, null, taken ? null : PENDING.writeValueAsString(new PendingRegistration(email, req.fullName(), req.phone(), hash, type, req.application())),
            taken ? OtpService.Delivery.ACCOUNT_EXISTS : OtpService.Delivery.CODE);
        return new Registered(null, "Chúng tôi đã gửi mã xác minh 6 số tới " + challenge.maskedEmail() + ". Nhập mã để hoàn tất đăng ký.", challenge);
    }

    /** Swaps a single-use refresh token for a new access and refresh pair; a replayed token revokes the session. Not transactional here: {@link SessionIssuer#refresh} owns the transaction so the revocation survives the error. */
    public LoggedIn refresh(String refreshToken) { return issuer.refresh(refreshToken); }

    public LoggedIn verifyRegistration(OtpRequests.Verify req) {
        validator.check(req);
        var verified = otp.verify(req.challengeId(), OtpPurpose.REGISTER, req.code());
        if (verified.payload() == null) throw new Failure(422, "OTP_INVALID", "Mã xác minh không đúng.");
        var pending = PENDING.readValue(verified.payload(), PendingRegistration.class);
        var created = createAccount(pending, true);
        return issuer.open(created.id());
    }

    private Registered createAccount(PendingRegistration pending, boolean emailVerified) {
        UUID id = users.insert(pending.email(), pending.fullName(), pending.phone(), pending.passwordHash(), null, pending.accountType(), emailVerified);
        audit.record("register:" + id, id, "USER.REGISTER", pending.accountType() + " account provisioned" + (emailVerified ? ", e-mail verified" : ""));
        // the form was refused without the agreement, so an account that gets this far agreed on it
        if (consents.registrationRequired()) consents.record(id, pending.seller() ? new String[] {"TERMS", "PRIVACY", "SELLER"} : new String[] {"TERMS", "PRIVACY"});
        if (pending.seller()) {
            sellers.createFor(id, pending.application());
            return Registered.created(id, "Đã tạo tài khoản Người bán và gửi hồ sơ. Bạn đăng nhập được ngay để theo dõi hồ sơ; chỉ bán hàng được sau khi nhân viên duyệt.");
        }
        return Registered.created(id, "Đã tạo tài khoản Người mua. Vui lòng đăng nhập.");
    }

    @Transactional
    public LoggedIn login(LoginRequest req) {
        validator.check(req);
        String email = req.email().toLowerCase(Locale.ROOT);
        throttle.guardLogin(email);
        var user = users.lockActiveByEmail(email);
        String password = req.password();
        boolean usable = password != null && !password.isBlank() && password.length() <= 4000;
        boolean matches = passwords.matches(usable ? password : "", user != null ? user.passwordHash() : unknownAccountHash);
        if (!matches || user == null || !usable) {
            throttle.loginFailed(email);
            throw new Failure(401, "INVALID_CREDENTIALS", "Email hoặc mật khẩu không đúng.");
        }
        if (otp.enabled() && !user.otpExempt()) return LoggedIn.otpRequired(otp.start(OtpPurpose.LOGIN, email, user.id(), null, OtpService.Delivery.CODE));
        throttle.loginSucceeded(email);
        return issuer.open(user.id());
    }

    @Transactional
    public LoggedIn verifyLogin(OtpRequests.Verify req) {
        validator.check(req);
        var verified = otp.verify(req.challengeId(), OtpPurpose.LOGIN, req.code());
        if (verified.userId() == null || !users.isActive(verified.userId())) throw new Failure(422, "OTP_INVALID", "Mã xác minh không đúng.");
        throttle.loginSucceeded(verified.email());
        users.markEmailVerified(verified.userId());
        return issuer.open(verified.userId());
    }

    public OtpChallenge resendCode(OtpRequests.Resend req) { return otp.resend(req.challengeId()); }

    @Transactional
    public Message logout() {
        sessions.revoke(access.actor().sessionId());
        return new Message("Đã đăng xuất phiên hiện tại.");
    }

    public List<Session> mySessions() { return sessions.ofUser(access.actor().id()); }

    @Transactional
    public IdOnly revokeSession(UUID id) {
        var actor = access.actor();
        sessions.requireOwned(id, actor.id());
        sessions.revoke(id);
        return new IdOnly(id);
    }

    public Profile me() { return users.profile(access.actor().id()); }

    @Transactional
    public Profile updateProfile(ProfileUpdateRequest req) {
        var actor = access.writing("PROFILE.UPDATE");
        validator.check(req);
        users.updateProfile(actor.id(), req.fullName(), req.phone());
        return users.profile(actor.id());
    }
}
