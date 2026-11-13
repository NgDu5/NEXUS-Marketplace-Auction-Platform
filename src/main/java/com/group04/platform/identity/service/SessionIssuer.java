package com.group04.platform.identity.service;

import com.group04.platform.identity.dto.AuthResponses.LoggedIn;
import com.group04.platform.identity.repository.AuthSessionRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.crypto.Hashing;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Opens a session and renews it. A login returns an access token (sent with every request, {@code nexus.auth.access-token-minutes}, 15 by default) and a refresh token
 * that can be used exactly once: every refresh returns a new pair and the old refresh token stops working. Presenting an old refresh token again means it was copied,
 * so the whole session is revoked.
 */
@Component
class SessionIssuer {
    private final AuthSessionRepository sessions;
    private final AuditLog audit;
    private final int accessMinutes;
    private final SecureRandom random = new SecureRandom();

    SessionIssuer(AuthSessionRepository sessions, AuditLog audit, @Value("${nexus.auth.access-token-minutes:15}") int accessMinutes) {
        this.sessions = sessions; this.audit = audit; this.accessMinutes = accessMinutes;
    }

    private String newToken() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    LoggedIn open(UUID user) {
        String access = newToken(), refresh = newToken();
        var session = sessions.create(user, Hashing.sha256(refresh), Hashing.sha256(access), accessMinutes);
        return LoggedIn.session(access, refresh, session.id(), session.expiresAt(), Instant.now().plus(accessMinutes, ChronoUnit.MINUTES));
    }

    /** Swaps a refresh token for a new access and refresh pair. The revocation after a replay is committed even though the call ends with an error. */
    @Transactional(noRollbackFor = Failure.class)
    LoggedIn refresh(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank() || refreshToken.length() > 200) throw new Failure(401, "REFRESH_INVALID", "Phiên đăng nhập không hợp lệ. Hãy đăng nhập lại.");
        String hash = Hashing.sha256(refreshToken);
        var live = sessions.lockByRefresh(hash);
        if (live == null) {
            UUID replayed = sessions.sessionOfUsedRefresh(hash);
            if (replayed != null) {
                sessions.revoke(replayed);
                audit.record("refresh-reuse:" + replayed + ":" + UUID.randomUUID(), null, "AUTH.REFRESH_REUSED", "A refresh token that was already used was presented again; the session was revoked");
                throw new Failure(401, "REFRESH_REUSED", "Phiên đăng nhập bị thu hồi vì mã làm mới đã được dùng. Hãy đăng nhập lại.");
            }
            throw new Failure(401, "REFRESH_INVALID", "Phiên đăng nhập hết hạn. Hãy đăng nhập lại.");
        }
        String access = newToken(), refresh = newToken();
        sessions.rotate(live.id(), hash, Hashing.sha256(refresh), Hashing.sha256(access), accessMinutes);
        return LoggedIn.session(access, refresh, live.id(), live.expiresAt(), Instant.now().plus(accessMinutes, ChronoUnit.MINUTES));
    }
}
