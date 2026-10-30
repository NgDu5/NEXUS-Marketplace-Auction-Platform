package com.group04.platform.identity.service;

import com.group04.platform.platform.integration.mail.MailSender;
import com.group04.platform.identity.dto.AuthResponses.Message;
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
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PasswordService {
    private static final int TOKEN_MINUTES = 30;
    private static final String RESET_ANSWER = "Nếu email đã đăng ký, chúng tôi đã gửi hướng dẫn đặt lại mật khẩu.";

    private final UserRepository users;
    private final AuthSessionRepository sessions;
    private final PasswordResetRepository resets;
    private final AuthThrottle throttle;
    private final MailSender mail;
    private final PasswordEncoder passwords;
    private final Access access;
    private final AuditLog audit;
    private final RequestValidator validator;
    private final String publicUrl;
    private final SecureRandom random = new SecureRandom();

    PasswordService(UserRepository users, AuthSessionRepository sessions, PasswordResetRepository resets, AuthThrottle throttle, MailSender mail, PasswordEncoder passwords, Access access, AuditLog audit,
                    RequestValidator validator, @Value("${nexus.public-url:http://127.0.0.1:5173}") String publicUrl) {
        this.users = users; this.sessions = sessions; this.resets = resets; this.throttle = throttle; this.mail = mail; this.passwords = passwords; this.access = access; this.audit = audit; this.validator = validator;
        this.publicUrl = publicUrl;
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
    public Message forgot(Forgot req) {
        validator.check(req);
        String email = req.email().toLowerCase(Locale.ROOT);
        UUID user = users.activeIdByEmail(email);
        if (throttle.mayRequestReset(email) && user != null) {
            byte[] bytes = new byte[32];
            random.nextBytes(bytes);
            String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
            resets.issue(user, Hashing.sha256(token), TOKEN_MINUTES);
            boolean sent = mail.send(email, "Đặt lại mật khẩu Nexus", "Mở liên kết sau trong " + TOKEN_MINUTES + " phút để đặt mật khẩu mới (dùng một lần):\n" + publicUrl + "/#/reset-password?token=" + token
                + "\nNếu không phải bạn yêu cầu, hãy bỏ qua email này.");
            audit.record("password-reset-request:" + UUID.randomUUID(), user, "USER.PASSWORD_RESET_REQUESTED", sent ? "Reset link sent" : "Reset link NOT sent (mail disabled)");
        }
        return new Message(RESET_ANSWER);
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
