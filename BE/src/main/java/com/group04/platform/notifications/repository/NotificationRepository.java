package com.group04.platform.notifications.repository;

import com.group04.platform.notifications.model.Notification;
import com.group04.platform.platform.jdbc.Sql;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class NotificationRepository {
    private static final RowMapper<Notification> ROW = (rs, n) -> new Notification(Sql.uuid(rs, "id"), rs.getString("kind"), rs.getString("entity_type"), Sql.uuid(rs, "entity_id"), rs.getString("title"), rs.getString("body"),
        Sql.instant(rs, "created_at"), Sql.instant(rs, "read_at"));

    private final JdbcTemplate jdbc;

    public NotificationRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public void insertOnce(UUID user, String kind, String entityType, UUID entityId, String title, String body, String eventKey) {
        jdbc.update("insert into notifications(user_id,kind,entity_type,entity_id,title,body,event_key) values(?,?,?,?,?,?,?) on conflict(user_id,event_key) do nothing", user, kind, entityType, entityId, title, body, eventKey);
    }

    /** One notification for every active user except those listed (they were told in a more specific way). Once per user and event key. Returns how many were written. */
    public int insertForAllActive(String kind, String entityType, UUID entityId, String title, String body, String eventKey, List<UUID> except) {
        return jdbc.update("insert into notifications(user_id,kind,entity_type,entity_id,title,body,event_key) select u.id,?,?,?,?,?,?||':'||u.id from users u where u.status='ACTIVE' and not (u.id=any(?::uuid[])) on conflict(user_id,event_key) do nothing",
            kind, entityType, entityId, title, body, eventKey, except.toArray(new UUID[0]));
    }

    public List<Notification> page(UUID user, boolean unreadOnly, int page, int size) {
        return jdbc.query("select id,kind,entity_type,entity_id,title,body,created_at,read_at from notifications where user_id=? and (not ? or read_at is null) order by created_at desc,id limit ? offset ?", ROW, user, unreadOnly, size, page * size);
    }

    public Notification find(UUID id) { return jdbc.query("select id,kind,entity_type,entity_id,title,body,created_at,read_at from notifications where id=?", ROW, id).getFirst(); }

    public int unread(UUID user) { return jdbc.queryForObject("select count(*) from notifications where user_id=? and read_at is null", Integer.class, user); }

    public boolean markRead(UUID id, UUID user) {
        return jdbc.update("update notifications set read_at=coalesce(read_at,clock_timestamp()) where id=? and user_id=?", id, user) > 0;
    }

    public int markAllRead(UUID user) { return jdbc.update("update notifications set read_at=clock_timestamp() where user_id=? and read_at is null", user); }
}
