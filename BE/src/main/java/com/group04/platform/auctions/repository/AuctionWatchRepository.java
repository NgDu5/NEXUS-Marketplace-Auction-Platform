package com.group04.platform.auctions.repository;

import com.group04.platform.auctions.dto.AuctionWatchDtos.Watched;
import com.group04.platform.platform.jdbc.Sql;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class AuctionWatchRepository {
    public record Reminder(UUID buyer, UUID auction, String title, boolean starting, String key) {}

    private final JdbcTemplate jdbc;

    AuctionWatchRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public List<Watched> list(UUID buyer, int page) {
        return jdbc.query("""
            select a.id,a.product_title_snapshot,a.status,a.starts_at,a.ends_at,w.remind
            from auction_watch w join auctions a on a.id=w.auction_id
            where w.buyer_id=? order by w.created_at desc,a.id limit 30 offset ?
            """, (rs, row) -> new Watched(Sql.uuid(rs, "id"), rs.getString("product_title_snapshot"),
                rs.getString("status"), Sql.instant(rs, "starts_at"), Sql.instant(rs, "ends_at"), rs.getBoolean("remind")),
            buyer, page * 30);
    }

    public List<Boolean> preference(UUID buyer, UUID auction) {
        return jdbc.queryForList("select remind from auction_watch where buyer_id=? and auction_id=?", Boolean.class, buyer, auction);
    }

    public boolean follow(UUID buyer, UUID auction, boolean remind) {
        return jdbc.update("""
            insert into auction_watch(buyer_id,auction_id,remind)
            select ?,a.id,? from auctions a join products p on p.id=a.product_id
            where a.id=? and a.status in('SCHEDULED','ACTIVE') and a.ends_at>clock_timestamp() and p.seller_id<>?
            on conflict(buyer_id,auction_id) do update set remind=excluded.remind
            """, buyer, remind, auction, buyer) == 1;
    }

    public void remove(UUID buyer, UUID auction) {
        jdbc.update("delete from auction_watch where buyer_id=? and auction_id=?", buyer, auction);
    }

    public List<Reminder> due() {
        return jdbc.query("""
            with due as (
              select w.buyer_id,a.id,a.product_title_snapshot,a.status='SCHEDULED' starting,
                     'auction-watch:' || a.id || case when a.status='SCHEDULED' then ':start' else ':end' end event_key
              from auction_watch w join auctions a on a.id=w.auction_id
              where w.remind and (
                (a.status='SCHEDULED' and a.starts_at between now() and now() + interval '15 minutes') or
                (a.status='ACTIVE' and a.ends_at between now() and now() + interval '15 minutes')
              )
            )
            select * from due d where not exists (
              select 1 from notifications n where n.user_id=d.buyer_id and n.event_key=d.event_key
            ) order by id,buyer_id limit 200
            """, (rs, row) -> new Reminder(Sql.uuid(rs, "buyer_id"), Sql.uuid(rs, "id"),
                rs.getString("product_title_snapshot"), rs.getBoolean("starting"), rs.getString("event_key")));
    }
}
