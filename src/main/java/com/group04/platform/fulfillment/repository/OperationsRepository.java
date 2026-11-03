package com.group04.platform.fulfillment.repository;

import com.group04.platform.fulfillment.model.AuditRecord;
import com.group04.platform.fulfillment.model.ExceptionOrder;
import com.group04.platform.fulfillment.model.OrderTimelineEntry;
import com.group04.platform.platform.jdbc.Sql;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class OperationsRepository {
    private final JdbcTemplate jdbc;

    public OperationsRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public List<ExceptionOrder> exceptions(int page, int size) {
        String unclear = "(select %s from payments p where p.order_id=o.id and p.status='UNKNOWN' order by p.attempt_number desc limit 1)";
        String latest = "(select %s from payments p where p.order_id=o.id order by p.attempt_number desc limit 1)";
        return jdbc.query("select o.id,o.order_number,o.status,o.payment_review_status,s.delivery_status,s.request_status,coalesce(" + unclear.formatted("p.status") + "," + latest.formatted("p.status") + ") payment_status,coalesce(" + unclear.formatted("p.id") + "," + latest.formatted("p.id") + ") payment_id,s.id shipment_id "
                + "from orders o left join shipments s on s.order_id=o.id where o.payment_review_status='REQUIRED' or s.delivery_status='DELIVERY_FAILED' or s.request_status in('INITIATED','UNKNOWN','FAILED') or exists(select 1 from payments p where p.order_id=o.id and p.status='UNKNOWN') "
                + "order by o.created_at desc,o.id limit ? offset ?",
            (rs, n) -> new ExceptionOrder(Sql.uuid(rs, "id"), rs.getString("order_number"), rs.getString("status"), rs.getString("payment_review_status"), rs.getString("delivery_status"), rs.getString("request_status"),
                rs.getString("payment_status"), Sql.uuid(rs, "payment_id"), Sql.uuid(rs, "shipment_id")), size, page * size);
    }

    public List<OrderTimelineEntry> orderEvents(UUID order, UUID buyer, UUID seller, UUID auction) {
        return jdbc.query("select l.id,l.action,l.old_state,l.new_state,l.reason,l.occurred_at,l.actor_kind,case when l.actor_id is null then 'SYSTEM' when l.actor_id=? then 'BUYER' when l.actor_id=? then 'SELLER' else 'OPERATIONS' end actor_role,(l.payment_id is not null) payment_event,(l.shipment_id is not null) shipment_event,(l.auction_id is not null) auction_event from audit_logs l where l.order_id=? or (l.auction_id is not null and l.auction_id=?) order by l.occurred_at desc,l.id limit 200",
            (rs, n) -> new OrderTimelineEntry(Sql.uuid(rs, "id"), rs.getString("action"), rs.getString("old_state"), rs.getString("new_state"), rs.getString("reason"), Sql.instant(rs, "occurred_at"), rs.getString("actor_kind"),
                rs.getString("actor_role"), Sql.bool(rs, "payment_event"), Sql.bool(rs, "shipment_event"), Sql.bool(rs, "auction_event")), buyer, seller, order, auction);
    }

    public List<AuditRecord> audit(String action, String q, int page, int size) {
        return jdbc.query("select id,action,actor_id,actor_kind,old_state,new_state,occurred_at,details from audit_logs where (?::text is null or action=? or (right(?::text,1)='.' and action like ?)) and (?::text is null or details ilike ?) order by occurred_at desc,id limit ? offset ?",
            (rs, n) -> new AuditRecord(Sql.uuid(rs, "id"), rs.getString("action"), Sql.uuid(rs, "actor_id"), rs.getString("actor_kind"), rs.getString("old_state"), rs.getString("new_state"), Sql.instant(rs, "occurred_at"), rs.getString("details")),
            action, action, action, action == null ? null : action + "%", q, q == null ? null : "%" + q + "%", size, page * size);
    }
}
