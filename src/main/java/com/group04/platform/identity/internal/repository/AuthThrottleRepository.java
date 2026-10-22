package com.group04.platform.identity.internal.repository;

import com.group04.platform.platform.jdbc.Sql;
import java.time.Instant;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

/** Failed-attempt counters (table identity.auth_throttle). Keys are SHA-256 hashes of an e-mail or an address, never the value itself. */
@Repository
public class AuthThrottleRepository {
    private final JdbcTemplate jdbc;

    public AuthThrottleRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    /** When the key stops being blocked, or null when it is not blocked now. */
    public Instant blockedUntil(String scope, String keyHash) {
        var rows = jdbc.query("select blocked_until from identity.auth_throttle where scope=? and key_hash=? and blocked_until>clock_timestamp()", (rs, n) -> Sql.instant(rs, "blocked_until"), scope, keyHash);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    /**
     * Counts one attempt in a window of `windowSeconds`; at `limit` attempts the key is blocked for `blockSeconds`. One statement, so concurrent
     * attempts cannot lose counts.
     */
    public void hit(String scope, String keyHash, int limit, int windowSeconds, int blockSeconds) {
        jdbc.update("insert into identity.auth_throttle(scope,key_hash,attempts,window_started_at,blocked_until) values(?,?,1,clock_timestamp(),case when 1>=? then clock_timestamp()+make_interval(secs=>?) end) "
            + "on conflict(scope,key_hash) do update set "
            + "attempts=case when identity.auth_throttle.window_started_at<clock_timestamp()-make_interval(secs=>?) or (identity.auth_throttle.blocked_until is not null and identity.auth_throttle.blocked_until<=clock_timestamp()) then 1 else identity.auth_throttle.attempts+1 end,"
            + "window_started_at=case when identity.auth_throttle.window_started_at<clock_timestamp()-make_interval(secs=>?) or (identity.auth_throttle.blocked_until is not null and identity.auth_throttle.blocked_until<=clock_timestamp()) then clock_timestamp() else identity.auth_throttle.window_started_at end,"
            + "blocked_until=case when (case when identity.auth_throttle.window_started_at<clock_timestamp()-make_interval(secs=>?) or (identity.auth_throttle.blocked_until is not null and identity.auth_throttle.blocked_until<=clock_timestamp()) then 1 else identity.auth_throttle.attempts+1 end)>=? then clock_timestamp()+make_interval(secs=>?) else null end",
            scope, keyHash, limit, blockSeconds, windowSeconds, windowSeconds, windowSeconds, limit, blockSeconds);
    }

    public void clear(String scope, String keyHash) { jdbc.update("delete from identity.auth_throttle where scope=? and key_hash=?", scope, keyHash); }
}
