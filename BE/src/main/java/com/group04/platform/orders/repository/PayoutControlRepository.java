package com.group04.platform.orders.repository;

import com.group04.platform.orders.dto.PayoutControlDtos.EvidenceRow;
import com.group04.platform.orders.dto.PayoutControlDtos.HoldRow;
import com.group04.platform.orders.dto.PayoutControlDtos.HoldTarget;
import com.group04.platform.platform.jdbc.Sql;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class PayoutControlRepository {
    public record Hold(UUID id, UUID orderId, String kind, boolean open, UUID sellerId) {}

    /** The SQL fragment "this order has an unreleased staff hold" (used by the release rules and the seller's pending/held figures). */
    public static final String OPEN_HOLD = "exists(select 1 from payable_holds h where h.order_id=o.id and h.released_at is null)";

    private static final String ROWS = """
        select h.id,h.order_id,o.order_number,o.seller_id,o.seller_name_snapshot,h.kind,h.reason,o.sale_amount goods,h.placed_at,h.released_at,h.release_note,
               (select count(*) from order_evidence e where e.order_id=o.id and e.kind='PACKING') packing,
               (select count(*) from order_evidence e where e.order_id=o.id and e.kind='UNBOXING') unboxing,
               exists(select 1 from order_cases c where c.order_id=o.id and c.status<>'RESOLVED') open_case
        from payable_holds h join orders o on o.id=h.order_id """;
    private static final RowMapper<HoldRow> ROW = (rs, n) -> new HoldRow(Sql.uuid(rs, "id"), Sql.uuid(rs, "order_id"), rs.getString("order_number"), Sql.uuid(rs, "seller_id"), rs.getString("seller_name_snapshot"),
        rs.getString("kind"), rs.getString("reason"), rs.getString("goods"), Sql.instant(rs, "placed_at"), Sql.instant(rs, "released_at"), rs.getString("release_note"), rs.getInt("packing"), rs.getInt("unboxing"), rs.getBoolean("open_case"));

    private final JdbcTemplate jdbc;

    public PayoutControlRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    /** Goods value of an order (the commission base): total minus shipping. */
    public long goodsOf(UUID order) { return jdbc.queryForObject("select sale_amount from orders where id=?", Long.class, order); }

    public HoldTarget byNumber(String number) {
        var rows = jdbc.query("select o.id,o.order_number,o.seller_name_snapshot,o.total_amount::bigint::text total,o.status,"
            + "exists(select 1 from seller_payables p where p.order_id=o.id and p.released_at is not null) released,"
            + "exists(select 1 from payable_holds h where h.order_id=o.id and h.kind='VIOLATION' and h.released_at is null) held from orders o where upper(o.order_number)=upper(?)",
            (rs, n) -> new HoldTarget(Sql.uuid(rs, "id"), rs.getString("order_number"), rs.getString("seller_name_snapshot"), rs.getString("total"), rs.getString("status"), rs.getBoolean("released"), rs.getBoolean("held")), number);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public UUID sellerOf(UUID order) {
        var rows = jdbc.queryForList("select seller_id from orders where id=?", UUID.class, order);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public boolean released(UUID order) { return jdbc.queryForObject("select exists(select 1 from seller_payables where order_id=? and released_at is not null)", Boolean.class, order); }

    /** Inserts a hold unless an open hold of that kind already exists for the order. Returns its id, or null when it already existed. */
    public UUID insert(UUID order, String kind, String reason, UUID by) {
        var rows = jdbc.queryForList("insert into payable_holds(order_id,kind,reason,placed_by) values(?,?,?,?) on conflict (order_id,kind) where released_at is null do nothing returning id", UUID.class, order, kind, reason, by);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public Hold lock(UUID id) {
        var rows = jdbc.query("select h.id,h.order_id,h.kind,h.released_at is null open,o.seller_id from payable_holds h join orders o on o.id=h.order_id where h.id=? for update of h",
            (rs, n) -> new Hold(Sql.uuid(rs, "id"), Sql.uuid(rs, "order_id"), rs.getString("kind"), rs.getBoolean("open"), Sql.uuid(rs, "seller_id")), id);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public int release(UUID id, UUID by, String note) {
        return jdbc.update("update payable_holds set released_at=clock_timestamp(),released_by=?,release_note=? where id=? and released_at is null", by, note, id);
    }

    public HoldRow find(UUID id) {
        var rows = jdbc.query(ROWS + " where h.id=?", ROW, id);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public List<HoldRow> queue(boolean open, int page, int size) {
        return jdbc.query(ROWS + " where (h.released_at is null)=? order by case when h.released_at is null then h.placed_at end, h.released_at desc, h.id limit ? offset ?", ROW, open, size, page * size);
    }

    public List<HoldRow> ofSeller(UUID seller) { return jdbc.query(ROWS + " where o.seller_id=? order by h.placed_at desc limit 100", ROW, seller); }

    // ---- evidence ----

    public int countEvidence(UUID order, String kind) { return jdbc.queryForObject("select count(*) from order_evidence where order_id=? and kind=?", Integer.class, order, kind); }

    public UUID insertEvidence(UUID order, String kind, UUID uploader, String ref, String note) {
        return jdbc.queryForObject("insert into order_evidence(order_id,kind,uploader_id,media_ref,note) values(?,?,?,?,?) returning id", UUID.class, order, kind, uploader, ref, note);
    }

    public List<EvidenceRow> evidence(UUID order) {
        return jdbc.query("select id,order_id,kind,uploader_id,media_ref,note,created_at from order_evidence where order_id=? order by created_at,id",
            (rs, n) -> new EvidenceRow(Sql.uuid(rs, "id"), Sql.uuid(rs, "order_id"), rs.getString("kind"), Sql.uuid(rs, "uploader_id"), rs.getString("media_ref"), rs.getString("note"), Sql.instant(rs, "created_at")), order);
    }

    public String statusOf(UUID order) { return jdbc.queryForObject("select status from orders where id=?", String.class, order); }
}
