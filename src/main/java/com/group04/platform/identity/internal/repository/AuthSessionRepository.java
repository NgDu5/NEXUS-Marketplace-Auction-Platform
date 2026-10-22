package com.group04.platform.identity.internal.repository;

import com.group04.platform.identity.internal.dto.AuthResponses.Session;
import com.group04.platform.platform.exception.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

/** Login sessions (the request filter in the platform module only reads them). Tokens are stored as SHA-256 only. */
@Repository
public class AuthSessionRepository {
    public record Created(UUID id, Instant expiresAt) {}

    private final JdbcTemplate jdbc;

    public AuthSessionRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    /** New 8-hour session. */
    public Created create(UUID user, String tokenHash) {
        return jdbc.queryForObject("insert into identity.auth_sessions(user_id,refresh_token_hash,expires_at) values(?,?,clock_timestamp()+interval '8 hours') returning id,expires_at",
            (rs, n) -> new Created(Sql.uuid(rs, "id"), Sql.instant(rs, "expires_at")), user, tokenHash);
    }

    public List<Session> ofUser(UUID user) {
        return jdbc.query("select id,issued_at,last_seen_at,expires_at,revoked_at from identity.auth_sessions where user_id=? order by issued_at desc",
            (rs, n) -> new Session(Sql.uuid(rs, "id"), Sql.instant(rs, "issued_at"), Sql.instant(rs, "last_seen_at"), Sql.instant(rs, "expires_at"), Sql.instant(rs, "revoked_at")), user);
    }

    /** 404 unless the session belongs to `user`. */
    public void requireOwned(UUID session, UUID user) {
        if (jdbc.queryForList("select id from identity.auth_sessions where id=? and user_id=?", UUID.class, session, user).isEmpty()) throw Failure.missing();
    }

    public void revoke(UUID session) { jdbc.update("update identity.auth_sessions set revoked_at=clock_timestamp(),version=version+1 where id=? and revoked_at is null", session); }

    /** Signs out every session of the user except the one in use (after a password change). */
    public void revokeOthers(UUID user, UUID keep) { jdbc.update("update identity.auth_sessions set revoked_at=clock_timestamp(),version=version+1 where user_id=? and id<>? and revoked_at is null", user, keep); }

    public void revokeAllOf(UUID user) { jdbc.update("update identity.auth_sessions set revoked_at=clock_timestamp(),version=version+1 where user_id=? and revoked_at is null", user); }

    /** True while the session is not revoked, not expired and its owner is ACTIVE (the same rule the request filter applies, without the idle window). */
    public boolean isActive(UUID session) {
        return Boolean.TRUE.equals(jdbc.queryForObject(
            "select exists (select 1 from identity.auth_sessions s join identity.users u on u.id=s.user_id where s.id=? and u.status='ACTIVE' and s.revoked_at is null and s.expires_at>clock_timestamp())",
            Boolean.class, session));
    }
}
