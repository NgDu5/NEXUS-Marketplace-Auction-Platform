package com.group04.platform.identity.service;

import com.group04.platform.identity.dto.OtpRequests;
import com.group04.platform.identity.model.OtpPurpose;
import com.group04.platform.identity.dto.AuthResponses.Message;
import com.group04.platform.identity.dto.AuthResponses.OtpStarted;
import com.group04.platform.identity.dto.AuthResponses.ResetGrant;
import com.group04.platform.identity.dto.PasswordRequests.Change;
import com.group04.platform.identity.dto.PasswordRequests.Forgot;
import com.group04.platform.identity.dto.PasswordRequests.Reset;
import com.group04.platform.identity.repository.AuthSessionRepository;
import com.group04.platform.identity.repository.PasswordResetRepository;
import com.group04.platform.identity.repository.UserRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.crypto.Hashing;
import com.group04.platform.platform.validation.RequestValidator;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.Locale;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PasswordService {
    private static final int TOKEN_MINUTES = 15;
    private static final String RESET_ANSWER = "Nếu email đã đăng ký, chúng tôi đã gửi mã xác minh 6 số tới hộp thư của bạn.";

    private final UserRepository users;
    private final AuthSessionRepository sessions;
    private final PasswordResetRepository resets;
    private final AuthThrottle throttle;
    private final OtpService otp;
    private final PasswordEncoder passwords;
    private final Access access;
    private final AuditLog audit;
    private final RequestValidator validator;
    private final SecureRandom random = new SecureRandom();

    PasswordService(UserRepository users, AuthSessionRepository sessions, PasswordResetRepository resets, AuthThrottle throttle, OtpService otp, PasswordEncoder passwords, Access access, AuditLog audit,
                    RequestValidator validator) {
        this.users = users; this.sessions = sessions; this.resets = resets; this.throttle = throttle; this.otp = otp; this.passwords = passwords; this.access = access; this.audit = audit; this.validator = validator;
    }

    @Transactional
    public Message change(Change req) {
        var actor = access.writing("PROFILE.UPDATE");
        validator.check(req);
        requireStrong(req.newPassword());
        throttle.guardGuess("password-change");
        if (!passwords.matches(req.currentPassword(), users.passwordHash(actor.id()))) {
            throttle.guessFailed("password-change");
            throw Failure.invalid("Mật khẩu hiện tại không đúng.");
        }
        users.setPassword(actor.id(), passwords.encode(req.newPassword()));
        sessions.revokeOthers(actor.id(), actor.sessionId());
        audit.record("password-change:" + UUID.randomUUID(), actor.id(), "USER.PASSWORD_CHANGED", "Other sessions signed out");
        return new Message("Đã đổi mật khẩu. Các phiên đăng nhập khác đã bị đăng xuất.");
    }

    @Transactional
    public OtpStarted forgot(Forgot req) {
        validator.check(req);
        String email = req.email().toLowerCase(Locale.ROOT);
        UUID user = users.activeIdByEmail(email);
        var challenge = otp.start(OtpPurpose.RESET, email, user, null, user == null ? OtpService.Delivery.NONE : OtpService.Delivery.CODE);
        if (user != null) audit.record("password-reset-request:" + UUID.randomUUID(), user, "USER.PASSWORD_RESET_REQUESTED", "Reset code sent");
        return new OtpStarted(RESET_ANSWER, challenge);
    }

    @Transactional
    public ResetGrant verifyReset(OtpRequests.Verify req) {
        validator.check(req);
        var verified = otp.verify(req.challengeId(), OtpPurpose.RESET, req.code());
        if (verified.userId() == null || !users.isActive(verified.userId())) throw new Failure(422, "OTP_INVALID", "Mã xác minh không đúng.");
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        var expires = resets.issue(verified.userId(), Hashing.sha256(token), TOKEN_MINUTES);
        users.markEmailVerified(verified.userId());
        return new ResetGrant(token, expires);
    }

    @Transactional
    public Message reset(Reset req) {
        validator.check(req);
        throttle.guardGuess("reset-token");
        var usable = resets.lockUsable(Hashing.sha256(req.token()));
        if (usable == null) {
            throttle.guessFailed("reset-token");
            throw Failure.invalid("Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.");
        }
        requireStrong(req.newPassword());
        users.lock(usable.userId());
        users.setPassword(usable.userId(), passwords.encode(req.newPassword()));
        resets.invalidateAll(usable.userId());
        sessions.revokeAllOf(usable.userId());
        audit.record("password-reset:" + usable.id(), usable.userId(), "USER.PASSWORD_RESET", "All sessions signed out");
        return new Message("Đã đặt lại mật khẩu. Hãy đăng nhập bằng mật khẩu mới.");
    }

    private static void requireStrong(String password) {
        if (password == null || password.length() < 12 || password.length() > 64 || password.getBytes(StandardCharsets.UTF_8).length > 72) throw Failure.invalid("Mật khẩu mới cần 12–64 ký tự (tối đa 72 byte UTF-8).");
    }
}
