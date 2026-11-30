package com.group04.platform.notifications.repository;

import com.group04.platform.platform.jdbc.Sql;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class AnnouncementRepository {
    public record Row(UUID id, String kind, String message, UUID entityId, Instant createdAt, Instant expiresAt) {}

    public record Mail(UUID id, UUID userId, String to, String subject, String body, int attempts) {}

    private final JdbcTemplate jdbc;

    public AnnouncementRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public UUID insert(String kind, String message, UUID entityId, UUID by, Instant expiresAt) {
        return jdbc.queryForObject("insert into announcements(kind,message,entity_id,created_by,expires_at) values(?,?,?,?,?) returning id", UUID.class, kind, message, entityId, by, Timestamp.from(expiresAt));
    }

    /** The lines that are still current, newest first. */
    public List<Row> live(int limit) {
        return jdbc.query("select id,kind,message,entity_id,created_at,expires_at from announcements where expires_at>clock_timestamp() order by created_at desc,id limit ?",
            (rs, n) -> new Row(Sql.uuid(rs, "id"), rs.getString("kind"), rs.getString("message"), Sql.uuid(rs, "entity_id"), Sql.instant(rs, "created_at"), Sql.instant(rs, "expires_at")), limit);
    }

    /**
     * Queues the mail for every active user with an address that can receive mail (the reserved ".invalid" domain of demo accounts cannot). One mail per user and announcement, however often this runs.
     * Returns how many were queued.
     */
    public int enqueueMail(UUID announcement, String subject, String body) {
        return jdbc.update("insert into mail_outbox(announcement_id,user_id,to_email,subject,body) select ?,u.id,u.email,?,? from users u where u.status='ACTIVE' and u.email not like '%.invalid' on conflict do nothing", announcement, subject, body);
    }

    /** The mails that are due, claimed so two instances never send the same one. */
    public List<Mail> claimDue(int limit) {
        return jdbc.query("select id,user_id,to_email,subject,body,attempts from mail_outbox where state='PENDING' and next_attempt_at<=clock_timestamp() order by next_attempt_at,id limit ? for update skip locked",
            (rs, n) -> new Mail(Sql.uuid(rs, "id"), Sql.uuid(rs, "user_id"), rs.getString("to_email"), rs.getString("subject"), rs.getString("body"), rs.getInt("attempts")), limit);
    }

    public void markSent(UUID id) {
        jdbc.update("update mail_outbox set state='SENT',sent_at=clock_timestamp(),attempts=attempts+1 where id=? and state='PENDING'", id);
    }

    /** A failed try: the mail is tried again later, and given up on after the last attempt. */
    public void markFailed(UUID id, int attempts, int maxAttempts, long retryAfterSeconds) {
        if (attempts + 1 >= maxAttempts) jdbc.update("update mail_outbox set state='FAILED',attempts=attempts+1 where id=? and state='PENDING'", id);
        else jdbc.update("update mail_outbox set attempts=attempts+1,next_attempt_at=clock_timestamp()+make_interval(secs=>?) where id=? and state='PENDING'", retryAfterSeconds * (attempts + 1), id);
    }

    public java.util.Map<String, Long> mailStates(UUID announcement) {
        var out = new java.util.LinkedHashMap<String, Long>();
        jdbc.query("select state,count(*) n from mail_outbox where announcement_id=? group by state order by state", rs -> { out.put(rs.getString("state"), rs.getLong("n")); }, announcement);
        return out;
    }
}
