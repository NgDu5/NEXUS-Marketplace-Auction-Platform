package com.group04.platform.identity.internal.service;

import com.group04.platform.identity.UserSessions;
import com.group04.platform.identity.internal.repository.AuthSessionRepository;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Published session lifecycle primitive ({@link UserSessions}); the SQL lives in {@link AuthSessionRepository}. */
@Service
public class UserSessionService implements UserSessions {
    private final AuthSessionRepository sessions;

    public UserSessionService(AuthSessionRepository sessions) {
        this.sessions = sessions;
    }

    @Override
    @Transactional
    public void revokeAllSessions(UUID userId) {
        sessions.revokeAllOf(userId);
    }

    @Override
    @Transactional
    public void revokeSession(UUID sessionId) {
        sessions.revoke(sessionId);
    }

    @Override
    public boolean isSessionActive(UUID sessionId) {
        return sessions.isActive(sessionId);
    }
}
