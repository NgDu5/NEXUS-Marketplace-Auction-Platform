package com.group04.platform.platform.auth;

import com.group04.platform.platform.Failure;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
class AccessRepository {
    private final JdbcTemplate jdbc;

    AccessRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    boolean hasPermission(UUID user, String code) {
        return Boolean.TRUE.equals(jdbc.queryForObject("select user_has_permission(?,?)", Boolean.class, user, code));
    }

    void lockUser(UUID id) {
        if (jdbc.queryForList("select id from users where id=? for no key update", UUID.class, id).isEmpty()) throw Failure.missing();
    }

    boolean sessionActive(UUID sessionId) {
        return Boolean.TRUE.equals(jdbc.queryForObject(
            "select exists(select 1 from auth_sessions s join users u on u.id=s.user_id where s.id=? and u.status='ACTIVE' and s.revoked_at is null and s.expires_at>clock_timestamp())",
            Boolean.class, sessionId));
    }
}
