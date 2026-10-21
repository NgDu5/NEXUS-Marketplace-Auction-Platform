package com.group04.platform.identity.internal.repository;

import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

/** Append-only account history (identity.account_audit_logs): who registered and who submitted a seller application. */
@Repository
public class AccountAuditRepository {
    private final JdbcTemplate jdbc;

    public AccountAuditRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    /** Records `action` for `user`, performed by `actor`; `detail` is a short non-personal note (never a secret or an identity/bank number). */
    public void record(UUID user, UUID actor, String action, String detail) {
        jdbc.update("insert into identity.account_audit_logs(user_id,actor_id,action,new_state) values(?,?,?,?)", user, actor, action, detail);
    }
}
