package com.group04.platform.identity.repository;

import com.group04.platform.platform.jdbc.Sql;
import java.time.Instant;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class PasswordResetRepository {
    public record Usable(UUID id, UUID userId) {}

    private final JdbcTemplate jdbc;

    public PasswordResetRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public Instant issue(UUID user, String tokenHash, int minutes) {
        invalidateAll(user);
        return jdbc.queryForObject("insert into password_reset_tokens(user_id,token_hash,expires_at) values(?,?,clock_timestamp()+make_interval(mins=>?)) returning expires_at", (rs, n) -> Sql.instant(rs, "expires_at"), user, tokenHash, minutes);
    }

    public Usable lockUsable(String tokenHash) {
        var rows = jdbc.query("select id,user_id from password_reset_tokens where token_hash=? and used_at is null and expires_at>clock_timestamp() for update", (rs, n) -> new Usable(Sql.uuid(rs, "id"), Sql.uuid(rs, "user_id")), tokenHash);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public void invalidateAll(UUID user) { jdbc.update("update password_reset_tokens set used_at=clock_timestamp() where user_id=? and used_at is null", user); }
}
