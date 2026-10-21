package com.group04.platform.platform.internal;

import com.group04.platform.platform.Failure;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

/**
 * SQL behind Access: permission lookup, per-user write lock, and live-session check.
 */
@Repository
public class AccessRepository {
    private final JdbcTemplate jdbc;

    public AccessRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public boolean hasPermission(UUID userId, String code) {
        return Boolean.TRUE.equals(jdbc.queryForObject(
            "SELECT identity.user_has_permission(?, ?)", Boolean.class, userId, code
        ));
    }

    public void lockUser(UUID userId) {
        var rows = jdbc.queryForList("SELECT id FROM identity.users WHERE id = ? FOR NO KEY UPDATE", UUID.class, userId);
        if (rows.isEmpty()) {
            throw Failure.missing();
        }
    }

    public boolean sessionActive(UUID sessionId) {
        return Boolean.TRUE.equals(jdbc.queryForObject(
            "SELECT EXISTS (SELECT 1 FROM identity.auth_sessions s JOIN identity.users u ON u.id = s.user_id " +
            "WHERE s.id = ? AND u.status = 'ACTIVE' AND s.revoked_at IS NULL AND s.expires_at > clock_timestamp())",
            Boolean.class, sessionId
        ));
    }
}
