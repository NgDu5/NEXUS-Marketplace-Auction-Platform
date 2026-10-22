package com.group04.platform.platform.security;

import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

/** Bearer-session lookup for the request filter (login/logout/revoke live in the identity module). */
@Repository
class SessionRepository {
    record ActiveSession(UUID sessionId, UUID userId) {}

    private final JdbcTemplate jdbc;

    SessionRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    /** A live session: not revoked, not expired, owner ACTIVE and seen within the 30-minute idle window. */
    ActiveSession findActive(String tokenHash) {
        List<ActiveSession> found = jdbc.query(
            "select s.id,s.user_id from identity.auth_sessions s join identity.users u on u.id=s.user_id where s.refresh_token_hash=? and u.status='ACTIVE' and s.revoked_at is null and s.expires_at>clock_timestamp() and s.last_seen_at>clock_timestamp()-interval '30 minutes'",
            (rs, n) -> new ActiveSession(rs.getObject("id", UUID.class), rs.getObject("user_id", UUID.class)), tokenHash);
        return found.isEmpty() ? null : found.getFirst();
    }

    void touch(UUID sessionId) { jdbc.update("update identity.auth_sessions set last_seen_at=clock_timestamp() where id=?", sessionId); }
}
