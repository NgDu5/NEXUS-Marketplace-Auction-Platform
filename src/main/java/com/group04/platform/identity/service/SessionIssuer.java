package com.group04.platform.identity.service;

import com.group04.platform.identity.dto.AuthResponses.LoggedIn;
import com.group04.platform.identity.repository.AuthSessionRepository;
import com.group04.platform.platform.crypto.Hashing;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.UUID;
import org.springframework.stereotype.Component;

@Component
class SessionIssuer {
    private final AuthSessionRepository sessions;
    private final SecureRandom random = new SecureRandom();

    SessionIssuer(AuthSessionRepository sessions) { this.sessions = sessions; }

    LoggedIn open(UUID user) {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        var session = sessions.create(user, Hashing.sha256(token));
        return LoggedIn.session(token, session.id(), session.expiresAt());
    }
}
