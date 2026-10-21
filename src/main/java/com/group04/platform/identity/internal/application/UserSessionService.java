package com.group04.platform.identity.internal.application;

import com.group04.platform.identity.UserSessions;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserSessionService implements UserSessions {
    private final JdbcTemplate jdbc;

    public UserSessionService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    @Transactional
    public void revokeAllSessions(UUID userId) {
        jdbc.update(
            "UPDATE identity.auth_sessions SET revoked_at = clock_timestamp(), version = version + 1 " +
            "WHERE user_id = ? AND revoked_at IS NULL",
            userId
        );
    }

    @Override
    @Transactional
    public void revokeSession(UUID sessionId) {
        jdbc.update(
            "UPDATE identity.auth_sessions SET revoked_at = clock_timestamp(), version = version + 1 " +
            "WHERE id = ? AND revoked_at IS NULL",
            sessionId
        );
    }

    @Override
    public boolean isSessionActive(UUID sessionId) {
        return Boolean.TRUE.equals(jdbc.queryForObject(
            "SELECT EXISTS (SELECT 1 FROM identity.auth_sessions s JOIN identity.users u ON u.id = s.user_id " +
            "WHERE s.id = ? AND u.status = 'ACTIVE' AND s.revoked_at IS NULL AND s.expires_at > clock_timestamp())",
            Boolean.class, sessionId
        ));
    }
}
