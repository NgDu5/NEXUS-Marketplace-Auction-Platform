package com.group04.platform.identity.repository;

import com.group04.platform.identity.dto.AuthResponses.Session;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class AuthSessionRepository {
    public record Created(UUID id, Instant expiresAt) {}

    private final JdbcTemplate jdbc;

    public AuthSessionRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    /** A new session: the refresh token lives 8 hours at most, the access token {@code accessMinutes}. */
    public Created create(UUID user, String refreshHash, String accessHash, int accessMinutes) {
        return jdbc.queryForObject("insert into auth_sessions(user_id,refresh_token_hash,access_token_hash,access_expires_at,expires_at) values(?,?,?,clock_timestamp()+make_interval(mins => ?),clock_timestamp()+interval '8 hours') returning id,expires_at",
            (rs, n) -> new Created(Sql.uuid(rs, "id"), Sql.instant(rs, "expires_at")), user, refreshHash, accessHash, accessMinutes);
    }

    public record Refreshable(UUID id, UUID userId, Instant expiresAt) {}

    /** The live session whose CURRENT refresh token this is (locked for the rotation), or null. */
    public Refreshable lockByRefresh(String refreshHash) {
        var rows = jdbc.query("select s.id,s.user_id,s.expires_at from auth_sessions s join users u on u.id=s.user_id where s.refresh_token_hash=? and u.status='ACTIVE' and s.revoked_at is null and s.expires_at>clock_timestamp() and s.last_seen_at>clock_timestamp()-interval '30 minutes' for update of s",
            (rs, n) -> new Refreshable(Sql.uuid(rs, "id"), Sql.uuid(rs, "user_id"), Sql.instant(rs, "expires_at")), refreshHash);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    /** The session that already used up this refresh token (a replay), or null. */
    public UUID sessionOfUsedRefresh(String refreshHash) {
        var rows = jdbc.queryForList("select id from auth_sessions where previous_refresh_hash=?", UUID.class, refreshHash);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public void rotate(UUID session, String oldRefreshHash, String newRefreshHash, String newAccessHash, int accessMinutes) {
        jdbc.update("update auth_sessions set previous_refresh_hash=?,refresh_token_hash=?,access_token_hash=?,access_expires_at=clock_timestamp()+make_interval(mins => ?),rotated_at=clock_timestamp(),last_seen_at=clock_timestamp(),refresh_count=refresh_count+1,version=version+1 where id=?",
            oldRefreshHash, newRefreshHash, newAccessHash, accessMinutes, session);
    }

    public List<Session> ofUser(UUID user) {
        return jdbc.query("select id,issued_at,last_seen_at,expires_at,revoked_at from auth_sessions where user_id=? order by issued_at desc",
            (rs, n) -> new Session(Sql.uuid(rs, "id"), Sql.instant(rs, "issued_at"), Sql.instant(rs, "last_seen_at"), Sql.instant(rs, "expires_at"), Sql.instant(rs, "revoked_at")), user);
    }

    public void requireOwned(UUID session, UUID user) {
        if (jdbc.queryForList("select id from auth_sessions where id=? and user_id=?", UUID.class, session, user).isEmpty()) throw Failure.missing();
    }

    public void revoke(UUID session) { jdbc.update("update auth_sessions set revoked_at=clock_timestamp(),version=version+1 where id=? and revoked_at is null", session); }

    public void revokeOthers(UUID user, UUID keep) { jdbc.update("update auth_sessions set revoked_at=clock_timestamp(),version=version+1 where user_id=? and id<>? and revoked_at is null", user, keep); }

    public void revokeAllOf(UUID user) { jdbc.update("update auth_sessions set revoked_at=clock_timestamp(),version=version+1 where user_id=? and revoked_at is null", user); }
}
