package com.group04.platform.fulfillment.repository;

import com.group04.platform.fulfillment.dto.FulfillmentResponses.ReconciliationRow;
import com.group04.platform.fulfillment.model.AuditRecord;
import com.group04.platform.fulfillment.model.AuditFilter;
import com.group04.platform.fulfillment.model.ExceptionOrder;
import com.group04.platform.fulfillment.model.OrderTimelineEntry;
import com.group04.platform.platform.jdbc.Sql;
import java.time.ZoneOffset;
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

    public List<ReconciliationRow> reconciliation(UUID viewer, boolean canHandle, boolean manageAll, String kind, String number, int offset, int limit) {
        return jdbc.query("""
            with attention as (
              select 'payment' as kind,
                     case when o.payment_review_status = 'REQUIRED' then 'PAYMENT_REVIEW' else 'PAYMENT_UNKNOWN' end as reason,
                     o.id as order_id, o.order_number, null::uuid as case_id, p.provider_code as provider,
                     coalesce(o.payment_review_opened_at, p.last_provider_event_at, p.initiated_at, o.created_at) as since,
                     case when p.status = 'UNKNOWN' then p.reconciliation_due_at end as due_at, null::timestamptz as last_synced_at
                from orders o
                left join lateral (
                  select p.provider_code, p.status, p.last_provider_event_at, p.initiated_at, p.reconciliation_due_at
                    from payments p
                   where p.order_id = o.id and (p.status = 'UNKNOWN' or o.payment_review_status = 'REQUIRED')
                   order by (p.status = 'UNKNOWN') desc, p.attempt_number desc
                   limit 1
                ) p on true
               where o.payment_review_status = 'REQUIRED' or p.status = 'UNKNOWN'
              union all
              select 'shipping', s.reason, s.order_id, s.order_number, null::uuid, s.carrier_code,
                     case when s.reason = 'HANDOFF_OVERDUE' then s.handoff_due_at
                          else coalesce(s.carrier_event_at, s.updated_at) end,
                     case when s.reason = 'HANDOFF_OVERDUE' then s.handoff_due_at end, s.last_synced_at
                from (
                  select s.*, o.order_number, o.handoff_due_at,
                         case
                           when s.request_status = 'FAILED' then 'LABEL_FAILED'
                           when s.request_status in ('INITIATED', 'UNKNOWN') then 'LABEL_PENDING'
                           when s.delivery_status = 'DELIVERY_FAILED' then 'DELIVERY_FAILED'
                           when s.carrier_code = 'GHN' and s.carrier_status in ('cancel', 'exception', 'scrap') then 'CARRIER_EXCEPTION'
                           when s.carrier_code = 'GHN' and s.carrier_status = 'delivered' and s.delivery_status <> 'DELIVERED' then 'CARRIER_MISMATCH'
                           when s.carrier_code = 'GHN' and s.carrier_status in ('lost', 'damage', 'returned') and s.delivery_status <> 'DELIVERY_FAILED' then 'CARRIER_MISMATCH'
                           when s.delivery_status = 'AWAITING_HANDOFF' and o.status in ('PAID', 'PREPARING')
                                and o.handoff_due_at < statement_timestamp() then 'HANDOFF_OVERDUE'
                         end as reason
                    from shipments s
                    join orders o on o.id = s.order_id
                ) s
               where s.reason is not null
              union all
              select 'case', c.case_type, c.order_id, o.order_number, c.id, null::text,
                     c.opened_at, c.due_at, null::timestamptz
                from order_cases c
                join orders o on o.id = c.order_id
               where ? and (? or c.assigned_to is null or c.assigned_to = ?)
                 and c.status <> 'RESOLVED' and c.due_at < statement_timestamp()
            )
            select * from attention
             where (? = 'all' or kind = ?) and strpos(upper(order_number), upper(?)) > 0
             order by (due_at is not null and due_at < statement_timestamp()) desc,
                      least(due_at, since), order_id, kind, case_id
             limit ? offset ?
            """,
            (rs, n) -> new ReconciliationRow(rs.getString("kind"), rs.getString("reason"), Sql.uuid(rs, "order_id"),
                rs.getString("order_number"), Sql.uuid(rs, "case_id"), rs.getString("provider"), Sql.instant(rs, "since"),
                Sql.instant(rs, "due_at"), Sql.instant(rs, "last_synced_at")),
            canHandle, manageAll, viewer, kind, kind, number, limit, offset
        );
    }

    public List<OrderTimelineEntry> orderEvents(UUID order, UUID buyer, UUID seller, UUID auction) {
        return jdbc.query("select l.id,l.action,l.old_state,l.new_state,l.reason,l.occurred_at,l.actor_kind,case when l.actor_id is null then 'SYSTEM' when l.actor_id=? then 'BUYER' when l.actor_id=? then 'SELLER' else 'OPERATIONS' end actor_role,(l.payment_id is not null) payment_event,(l.shipment_id is not null) shipment_event,(l.auction_id is not null) auction_event from audit_logs l where l.order_id=? or (l.auction_id is not null and l.auction_id=?) order by l.occurred_at desc,l.id limit 200",
            (rs, n) -> new OrderTimelineEntry(Sql.uuid(rs, "id"), rs.getString("action"), rs.getString("old_state"), rs.getString("new_state"), rs.getString("reason"), Sql.instant(rs, "occurred_at"), rs.getString("actor_kind"),
                rs.getString("actor_role"), Sql.bool(rs, "payment_event"), Sql.bool(rs, "shipment_event"), Sql.bool(rs, "auction_event")), buyer, seller, order, auction);
    }

    public List<AuditRecord> audit(AuditFilter filter, int page, int size) {
        return jdbc.query("""
            with criteria as (
              select nullif(trim(?::text), '') action_filter, nullif(trim(?::text), '') search,
                     ?::text actor, ?::timestamptz since, ?::timestamptz until,
                     string_to_array(nullif(?::text, ''), ',') scopes,
                     ?::boolean exclude_scopes, string_to_array(?::text, ',') labels
            )
            select l.id,l.action,l.actor_id,l.actor_kind,l.old_state,l.new_state,l.occurred_at,l.details,
                   l.reason,l.product_id,l.order_id,l.payment_id,l.auction_id,l.shipment_id,
                   u.full_name as actor_name,o.order_number
            from audit_logs l cross join criteria c
            left join users u on u.id=l.actor_id
            left join orders o on o.id=l.order_id
            where (c.action_filter is null or l.action=c.action_filter or
                   (right(c.action_filter,1)='.' and starts_with(l.action,c.action_filter)))
              and (c.actor is null or l.actor_kind=c.actor)
              and (c.since is null or l.occurred_at>=c.since)
              and (c.until is null or l.occurred_at<=c.until)
              and (c.scopes is null or (split_part(l.action,'.',1)=any(c.scopes))<>c.exclude_scopes)
              and (c.search is null or l.action=any(c.labels) or
                   strpos(lower(concat_ws(' ',l.action,l.details,l.reason,l.id,l.actor_id,l.product_id,
                                          l.order_id,l.payment_id,l.auction_id,l.shipment_id)),lower(c.search))>0)
            order by l.occurred_at desc,l.id limit ? offset ?
            """, (rs, n) -> new AuditRecord(Sql.uuid(rs, "id"), rs.getString("action"), Sql.uuid(rs, "actor_id"),
                rs.getString("actor_kind"), rs.getString("old_state"), rs.getString("new_state"), Sql.instant(rs, "occurred_at"),
                rs.getString("details"), rs.getString("reason"), Sql.uuid(rs, "product_id"), Sql.uuid(rs, "order_id"),
                Sql.uuid(rs, "payment_id"), Sql.uuid(rs, "auction_id"), Sql.uuid(rs, "shipment_id"), rs.getString("actor_name"), rs.getString("order_number")),
            filter.action(), filter.q(), filter.actor(), filter.since() == null ? null : filter.since().atOffset(ZoneOffset.UTC),
            filter.until() == null ? null : filter.until().atOffset(ZoneOffset.UTC), filter.scopes(), filter.excludeScopes(), filter.labelActions(),
            size, page * size);
    }
}
