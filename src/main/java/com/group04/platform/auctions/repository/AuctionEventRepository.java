package com.group04.platform.auctions.repository;

import com.group04.platform.auctions.dto.AuctionEventDtos.Event;
import com.group04.platform.auctions.model.AuctionEventRecord;
import com.group04.platform.platform.jdbc.Sql;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class AuctionEventRepository {

    private static final RowMapper<AuctionEventRecord> ROW = (rs, n) -> new AuctionEventRecord(Sql.uuid(rs, "id"), rs.getString("slot_key"), rs.getString("kind"), Sql.instant(rs, "starts_at"), Sql.instant(rs, "base_ends_at"));
    private final JdbcTemplate jdbc;

    public AuctionEventRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public boolean insertIfAbsent(String slotKey, String kind, Instant startsAt, Instant baseEndsAt) {
        return jdbc.update("insert into auction_events(slot_key,kind,starts_at,base_ends_at) values(?,?,?,?) on conflict (slot_key) do nothing", slotKey, kind, Timestamp.from(startsAt), Timestamp.from(baseEndsAt)) == 1;
    }

    public AuctionEventRecord find(UUID id) {
        var rows = jdbc.query("select id,slot_key,kind,starts_at,base_ends_at from auction_events where id=?", ROW, id);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public AuctionEventRecord bySlot(String slotKey) {
        var rows = jdbc.query("select id,slot_key,kind,starts_at,base_ends_at from auction_events where slot_key=?", ROW, slotKey);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    /** The earliest event, other than {@code except}, that is still open and keeps at least {@code exposureSeconds} before it closes (day events only; hand-made demo events need no minimum). */
    public AuctionEventRecord nextOpen(UUID except, long exposureSeconds) {
        var rows = jdbc.query("""
            select id,slot_key,kind,starts_at,base_ends_at from auction_events e
            where e.id<>? and e.base_ends_at>greatest(clock_timestamp(),e.starts_at)+(case when e.kind in('WEDNESDAY','FRIDAY') then ? else 0 end)*interval '1 second'
            order by e.starts_at,e.id limit 1""", ROW, except, exposureSeconds);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public List<com.group04.platform.auctions.dto.AuctionEventDtos.Quota> quotaOf(UUID seller, int limit) {
        return jdbc.query("""
            select e.id,coalesce(s.used,0) used from auction_events e left join seller_event_slots s on s.event_id=e.id and s.seller_id=?
            where e.base_ends_at>clock_timestamp() or exists(select 1 from auctions a where a.event_id=e.id and a.status in('SCHEDULED','ACTIVE'))
            order by e.starts_at,e.id""",
            (rs, n) -> new com.group04.platform.auctions.dto.AuctionEventDtos.Quota(Sql.uuid(rs, "id"), limit, rs.getInt("used"), limit - rs.getInt("used")), seller);
    }

    /** Everyone who may post lots: the sellers told about a new month of events. */
    public List<UUID> sellerIds() {
        return jdbc.queryForList("select u.id from users u where user_has_permission(u.id,'AUCTION.CREATE') order by u.id", UUID.class);
    }

    /** Sellers with a draft or scheduled lot in the event: they are told when it moves. */
    public List<UUID> sellersWithLots(UUID event) {
        return jdbc.queryForList("select distinct p.seller_id from auctions a join products p on p.id=a.product_id where a.event_id=? and a.status in('DRAFT','SCHEDULED')", UUID.class, event);
    }

    /** Another Wednesday/Friday event on this local date. */
    public int otherDayEventOn(java.time.LocalDate date, UUID except) {
        return jdbc.queryForObject("select count(*) from auction_events where id<>? and kind in('WEDNESDAY','FRIDAY') and (starts_at at time zone 'Asia/Ho_Chi_Minh')::date=?", Integer.class, except, java.sql.Date.valueOf(date));
    }

    /** Moves the event and its draft and scheduled lots to the new start, in one database function that also writes the history row. Returns how many lots moved. */
    public int move(UUID event, Instant newStart, UUID actor, String reason) {
        return jdbc.queryForObject("select move_auction_event(?,?,?,?)", Integer.class, event, Timestamp.from(newStart), actor, reason);
    }

    public List<Event> visible(int recent, int limit) {
        return jdbc.query("""
            select e.id,e.slot_key,e.kind,e.starts_at,e.base_ends_at,clock_timestamp() now,
                   (select count(*) from auctions a where a.event_id=e.id and a.status<>'DRAFT' and a.status<>'CANCELLED') lots,
                   (select count(*) from auctions a where a.event_id=e.id and a.status in('SCHEDULED','ACTIVE')) running,
                   (select c.old_starts_at from auction_event_changes c where c.event_id=e.id order by c.changed_at limit 1) moved_from
            from auction_events e
            where e.base_ends_at>clock_timestamp()
               or exists(select 1 from auctions a where a.event_id=e.id and a.status in('SCHEDULED','ACTIVE'))
               or e.id in (select id from auction_events where base_ends_at<=clock_timestamp() order by base_ends_at desc limit ?)
            order by e.starts_at,e.id limit ?""",
            (rs, n) -> {
                Instant now = Sql.instant(rs, "now"), start = Sql.instant(rs, "starts_at"), end = Sql.instant(rs, "base_ends_at");
                String phase = now.isBefore(start) ? "UPCOMING" : now.isBefore(end) ? "RUNNING" : "BASE_ENDED";
                return new Event(Sql.uuid(rs, "id"), rs.getString("slot_key"), rs.getString("kind"), start, end, phase, rs.getInt("lots"), rs.getInt("running"), now, Sql.instant(rs, "moved_from"));
            }, recent, limit);
    }
}
