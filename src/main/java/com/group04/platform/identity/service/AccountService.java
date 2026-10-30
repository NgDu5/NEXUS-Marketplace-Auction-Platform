package com.group04.platform.identity.service;

import com.group04.platform.identity.dto.AuthResponses.IdOnly;
import com.group04.platform.identity.dto.AuthResponses.LoggedIn;
import com.group04.platform.identity.dto.AuthResponses.Message;
import com.group04.platform.identity.dto.AuthResponses.Profile;
import com.group04.platform.identity.dto.AuthResponses.Registered;
import com.group04.platform.identity.dto.AuthResponses.Session;
import com.group04.platform.identity.dto.LoginRequest;
import com.group04.platform.identity.dto.ProfileUpdateRequest;
import com.group04.platform.identity.dto.RegisterRequest;
import com.group04.platform.identity.repository.AuthSessionRepository;
import com.group04.platform.identity.repository.UserRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.crypto.Hashing;
import com.group04.platform.platform.idempotency.Payload;
import com.group04.platform.platform.validation.RequestValidator;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AccountService {
    private final UserRepository users;
    private final AuthSessionRepository sessions;
    private final Access access;
    private final AuditLog audit;
    private final RequestValidator validator;
    private final PasswordEncoder passwords;
    private final SecureRandom random = new SecureRandom();
    private final String unknownAccountHash;
    private final AuthThrottle throttle;
    private final SellerApplicationService sellers;

    AccountService(UserRepository users, AuthSessionRepository sessions, Access access, AuditLog audit, RequestValidator validator, PasswordEncoder passwords, AuthThrottle throttle, SellerApplicationService sellers) {
        this.users = users; this.sessions = sessions; this.access = access; this.audit = audit; this.validator = validator; this.passwords = passwords; this.throttle = throttle; this.sellers = sellers;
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
        if (type.equals("SELLER") && req.application() == null) throw Failure.invalid("Đăng ký bán hàng cần thông tin hồ sơ người bán.");
        if (type.equals("BUYER") && req.application() != null) throw Failure.invalid("Tài khoản mua hàng không có hồ sơ bán hàng.");
        UUID id = users.insert(req.email().toLowerCase(Locale.ROOT), req.fullName(), req.phone(), passwords.encode(req.password()), null, type);
        audit.record("register:" + id, id, "USER.REGISTER", type + " account provisioned");
        if (type.equals("SELLER")) {
            sellers.createFor(id, req.application());
            return new Registered(id, "Đã tạo tài khoản Người bán và gửi hồ sơ. Bạn đăng nhập được ngay để theo dõi hồ sơ; chỉ bán hàng được sau khi nhân viên duyệt.");
        }
        return new Registered(id, "Đã tạo tài khoản Người mua. Vui lòng đăng nhập.");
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
        throttle.loginSucceeded(email);
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        var session = sessions.create(user.id(), Hashing.sha256(token));
        return new LoggedIn(token, session.id(), session.expiresAt(), "OPAQUE_BEARER_SESSION");
    }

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
