package com.group04.platform.identity.repository;

import com.group04.platform.platform.jdbc.Sql;
import java.time.Instant;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class OtpChallengeRepository {
    public record Row(UUID id, String purpose, String email, UUID userId, String codeHash, String payload, int attempts, int maxAttempts, int resendCount, Instant createdAt, Instant lastSentAt, Instant expiresAt,
                      Instant consumedAt) {
        public boolean deliverable() { return userId != null || payload != null; }
    }

    private static final String COLUMNS = "id,purpose,email,user_id,code_hash,payload,attempts,max_attempts,resend_count,created_at,last_sent_at,expires_at,consumed_at";
    private static final RowMapper<Row> ROW = (rs, n) -> new Row(Sql.uuid(rs, "id"), rs.getString("purpose"), rs.getString("email"), Sql.uuid(rs, "user_id"), rs.getString("code_hash"), rs.getString("payload"),
        rs.getInt("attempts"), rs.getInt("max_attempts"), rs.getInt("resend_count"), Sql.instant(rs, "created_at"), Sql.instant(rs, "last_sent_at"), Sql.instant(rs, "expires_at"), Sql.instant(rs, "consumed_at"));

    private final JdbcTemplate jdbc;

    public OtpChallengeRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public Row insert(UUID id, String purpose, String email, UUID userId, String codeHash, String payload, int maxAttempts, int ttlSeconds) {
        return jdbc.queryForObject("insert into auth_otp_challenges(id,purpose,email,user_id,code_hash,payload,max_attempts,expires_at) values(?,?,?,?,?,?,?,clock_timestamp()+make_interval(secs=>?)) returning " + COLUMNS, ROW,
            id, purpose, email, userId, codeHash, payload, maxAttempts, ttlSeconds);
    }

    public Row lock(UUID id) {
        var rows = jdbc.query("select " + COLUMNS + " from auth_otp_challenges where id=? for update", ROW, id);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public Row find(UUID id) {
        var rows = jdbc.query("select " + COLUMNS + " from auth_otp_challenges where id=?", ROW, id);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    /** Spends one attempt atomically and returns the row, or null when the challenge is unknown, of another purpose, used, expired or out of attempts. */
    public Row claimAttempt(UUID id, String purpose) {
        var rows = jdbc.query("update auth_otp_challenges set attempts=attempts+1 where id=? and purpose=? and consumed_at is null and expires_at>clock_timestamp() and attempts<max_attempts returning " + COLUMNS, ROW, id, purpose);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public boolean consume(UUID id) {
        return jdbc.update("update auth_otp_challenges set consumed_at=clock_timestamp(),payload=null where id=? and consumed_at is null", id) == 1;
    }

    public Row reissue(UUID id, String codeHash, int ttlSeconds) {
        return jdbc.queryForObject("update auth_otp_challenges set code_hash=?,attempts=0,resend_count=resend_count+1,last_sent_at=clock_timestamp(),expires_at=clock_timestamp()+make_interval(secs=>?) where id=? returning " + COLUMNS, ROW,
            codeHash, ttlSeconds, id);
    }

    public void purgeOlderThanHours(int hours) { jdbc.update("delete from auth_otp_challenges where created_at<clock_timestamp()-make_interval(hours=>?)", hours); }
}
