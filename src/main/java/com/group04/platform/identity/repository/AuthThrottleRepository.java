package com.group04.platform.identity.repository;

import com.group04.platform.platform.jdbc.Sql;
import java.time.Instant;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class AuthThrottleRepository {
    private final JdbcTemplate jdbc;

    public AuthThrottleRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public Instant blockedUntil(String scope, String keyHash) {
        var rows = jdbc.query("select blocked_until from auth_throttle where scope=? and key_hash=? and blocked_until>clock_timestamp()", (rs, n) -> Sql.instant(rs, "blocked_until"), scope, keyHash);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public void hit(String scope, String keyHash, int limit, int windowSeconds, int blockSeconds) {
        jdbc.update("insert into auth_throttle(scope,key_hash,attempts,window_started_at,blocked_until) values(?,?,1,clock_timestamp(),case when 1>=? then clock_timestamp()+make_interval(secs=>?) end) "
            + "on conflict(scope,key_hash) do update set "
            + "attempts=case when auth_throttle.window_started_at<clock_timestamp()-make_interval(secs=>?) or (auth_throttle.blocked_until is not null and auth_throttle.blocked_until<=clock_timestamp()) then 1 else auth_throttle.attempts+1 end,"
            + "window_started_at=case when auth_throttle.window_started_at<clock_timestamp()-make_interval(secs=>?) or (auth_throttle.blocked_until is not null and auth_throttle.blocked_until<=clock_timestamp()) then clock_timestamp() else auth_throttle.window_started_at end,"
            + "blocked_until=case when (case when auth_throttle.window_started_at<clock_timestamp()-make_interval(secs=>?) or (auth_throttle.blocked_until is not null and auth_throttle.blocked_until<=clock_timestamp()) then 1 else auth_throttle.attempts+1 end)>=? then clock_timestamp()+make_interval(secs=>?) else null end",
            scope, keyHash, limit, blockSeconds, windowSeconds, windowSeconds, windowSeconds, limit, blockSeconds);
    }

    public void clear(String scope, String keyHash) { jdbc.update("delete from auth_throttle where scope=? and key_hash=?", scope, keyHash); }
}
