package com.group04.platform.aftersales.repository;

import java.time.LocalDate;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class AssistantQuotaRepository {
    private final JdbcTemplate jdbc;

    AssistantQuotaRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public boolean take(LocalDate day, String bucket, int limit) {
        return jdbc.update("""
            insert into support_assistant_quota (quota_day, bucket, calls) values (?, ?, 1)
            on conflict (quota_day, bucket) do update set calls = support_assistant_quota.calls + 1
            where support_assistant_quota.calls < ?
            """, day, bucket, limit) == 1;
    }

    public void prune(LocalDate cutoff) {
        jdbc.update("delete from support_assistant_quota where quota_day < ?", cutoff);
    }
}
