package com.group04.platform.aftersales.repository;

import com.group04.platform.aftersales.dto.CaseResponses.Evidence;
import com.group04.platform.aftersales.dto.CaseResponses.Note;
import com.group04.platform.aftersales.dto.CaseResponses.OrderBrief;
import com.group04.platform.aftersales.dto.CaseResponses.RefundProgress;
import com.group04.platform.aftersales.dto.CaseResponses.Summary;
import com.group04.platform.aftersales.model.CaseRecord;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class CaseRepository {

    private static final String ROW_SQL = "select c.id,c.order_id,o.order_number,o.buyer_id,o.seller_id,c.case_type,c.status,c.opened_by,c.opened_at,c.summary,c.complaint_kind,c.detail,c.seller_response,c.seller_responded_at,c.assigned_to,a.full_name assignee_name,c.assigned_at,c.due_at,c.return_status,c.return_note,c.return_updated_at,c.decision,c.decision_note,c.decided_by,c.decided_at,c.version from order_cases c join orders o on o.id=c.order_id left join users a on a.id=c.assigned_to ";

    private final JdbcTemplate jdbc;

    public CaseRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    private static CaseRecord map(java.sql.ResultSet rs) throws java.sql.SQLException {
        return new CaseRecord(Sql.uuid(rs, "id"), Sql.uuid(rs, "order_id"), rs.getString("order_number"), Sql.uuid(rs, "buyer_id"), Sql.uuid(rs, "seller_id"), rs.getString("case_type"), rs.getString("status"), Sql.uuid(rs, "opened_by"),
            Sql.instant(rs, "opened_at"), rs.getString("summary"), rs.getString("complaint_kind"), rs.getString("detail"), rs.getString("seller_response"), Sql.instant(rs, "seller_responded_at"), Sql.uuid(rs, "assigned_to"),
            rs.getString("assignee_name"), Sql.instant(rs, "assigned_at"), Sql.instant(rs, "due_at"), rs.getString("return_status"), rs.getString("return_note"), Sql.instant(rs, "return_updated_at"), rs.getString("decision"),
            rs.getString("decision_note"), Sql.uuid(rs, "decided_by"), Sql.instant(rs, "decided_at"), rs.getInt("version"));
    }

    /** Complaints and cancel requests the seller has not answered 24 hours after they were opened. */
    public List<CaseRecord> unansweredBySeller(long hours) {
        return jdbc.query(ROW_SQL + "where c.status<>'RESOLVED' and c.case_type in('COMPLAINT','CANCEL_REQUEST') and c.seller_response is null and c.opened_at<clock_timestamp()-make_interval(hours=>?::int) order by c.opened_at limit 100", (rs, n) -> map(rs), hours);
    }

    /** Open cases that passed their deadline and are in the hands of a staff member. */
    public List<CaseRecord> overdueAssigned() {
        return jdbc.query(ROW_SQL + "where c.status<>'RESOLVED' and c.assigned_to is not null and c.due_at<clock_timestamp() order by c.due_at limit 100", (rs, n) -> map(rs));
    }

    public CaseRecord find(UUID id) {
        var rows = jdbc.query(ROW_SQL + "where c.id=?", (rs, n) -> map(rs), id);
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }

    public CaseRecord lock(UUID id) {
        jdbc.queryForList("select id from order_cases where id=? for update", UUID.class, id);
        return find(id);
    }

    public UUID orderOf(UUID id) {
        var ids = jdbc.queryForList("select order_id from order_cases where id=?", UUID.class, id);
        if (ids.isEmpty()) throw Failure.missing();
        return ids.getFirst();
    }

    public UUID insert(UUID order, String type, UUID openedBy, String summary, String complaintKind, String detail, Instant due) {
        return jdbc.queryForObject("insert into order_cases(order_id,case_type,status,opened_by,summary,complaint_kind,detail,due_at) values(?,?,'OPEN',?,?,?,?,?) returning id", UUID.class,
            order, type, openedBy, summary, complaintKind, detail, due == null ? null : Timestamp.from(due));
    }

    public UUID insertOnce(UUID order, String type, String summary, Instant due) {
        var ids = jdbc.queryForList("insert into order_cases(order_id,case_type,status,summary,due_at) values(?,?,'OPEN',?,?) on conflict(order_id,case_type) where status<>'RESOLVED' do nothing returning id", UUID.class,
            order, type, summary, due == null ? null : Timestamp.from(due));
        return ids.isEmpty() ? null : ids.getFirst();
    }

    public boolean existsOpen(UUID order, String type) { return jdbc.queryForObject("select count(*) from order_cases where order_id=? and case_type=? and status<>'RESOLVED'", Integer.class, order, type) > 0; }

    public void addNote(UUID caseId, UUID author, String kind, String body) { jdbc.update("insert into case_notes(case_id,author_id,kind,body) values(?,?,?,?)", caseId, author, kind, body); }

    public void addEvidence(UUID caseId, UUID by, String ref) { jdbc.update("insert into case_evidence(case_id,added_by,ref) values(?,?,?)", caseId, by, ref); }

    public void recordSellerResponse(UUID id, String response) {
        jdbc.update("update order_cases set seller_response=?,seller_responded_at=clock_timestamp(),version=version+1 where id=? and status<>'RESOLVED'", response, id);
    }

    public int claim(UUID id, UUID staff) {
        return jdbc.update("update order_cases set assigned_to=?,assigned_at=clock_timestamp(),status=case when status='OPEN' then 'IN_REVIEW' else status end,version=version+1 where id=? and assigned_to is null and status<>'RESOLVED'", staff, id);
    }

    public void requireReturn(UUID id) {
        jdbc.update("update order_cases set status='AWAITING_RETURN',return_status='REQUESTED',return_updated_at=clock_timestamp(),version=version+1 where id=? and status in('OPEN','IN_REVIEW')", id);
    }

    public int advanceReturn(UUID id, String from, String to, String note) {
        return jdbc.update("update order_cases set return_status=?,return_note=?,return_updated_at=clock_timestamp(),version=version+1 where id=? and status='AWAITING_RETURN' and return_status=?", to, note, id, from);
    }

    public void resolve(UUID id, String decision, String note, UUID by) {
        jdbc.update("update order_cases set status='RESOLVED',decision=?,decision_note=?,decided_by=?,decided_at=clock_timestamp(),version=version+1 where id=? and status<>'RESOLVED'", decision, note, by, id);
    }

    public List<Note> notes(UUID caseId, boolean includeStaff) {
        return jdbc.query("select n.id,n.kind,coalesce(u.full_name,'Hệ thống') author_name,n.body,n.created_at from case_notes n left join users u on u.id=n.author_id where n.case_id=? and (?::boolean or n.kind<>'STAFF') order by n.created_at,n.id",
            (rs, i) -> new Note(Sql.uuid(rs, "id"), rs.getString("kind"), rs.getString("author_name"), rs.getString("body"), Sql.instant(rs, "created_at")), caseId, includeStaff);
    }

    public List<Evidence> evidence(UUID caseId) {
        return jdbc.query("select e.id,e.ref,e.created_at,case when e.added_by=o.buyer_id then 'BUYER' when e.added_by=o.seller_id then 'SELLER' else 'STAFF' end side from case_evidence e join order_cases c on c.id=e.case_id join orders o on o.id=c.order_id where e.case_id=? order by e.created_at,e.id",
            (rs, i) -> new Evidence(Sql.uuid(rs, "id"), rs.getString("ref"), rs.getString("side"), Sql.instant(rs, "created_at")), caseId);
    }

    public int evidenceCount(UUID caseId) { return jdbc.queryForObject("select count(*) from case_evidence where case_id=?", Integer.class, caseId); }

    public OrderBrief brief(UUID orderId) {
        return jdbc.queryForObject("select o.id,o.order_number,o.status,o.total_amount,b.full_name buyer_name,o.seller_name_snapshot,o.paid_at,o.delivered_at,(select i.product_title_snapshot from order_items i where i.order_id=o.id order by i.line_number limit 1) first_title,o.pickup_address_snapshot from orders o join users b on b.id=o.buyer_id where o.id=?",
            (rs, i) -> new OrderBrief(Sql.uuid(rs, "id"), rs.getString("order_number"), rs.getString("status"), Sql.decimal(rs, "total_amount"), rs.getString("buyer_name"), rs.getString("seller_name_snapshot"), Sql.instant(rs, "paid_at"),
                Sql.instant(rs, "delivered_at"), rs.getString("first_title"), rs.getString("pickup_address_snapshot")), orderId);
    }

    public List<Summary> queue(UUID viewer, String state, String type, String owner, int page, int size, UUID caseId) {
        var sql = new StringBuilder("select c.id,c.order_id,o.order_number,c.case_type,c.status,c.summary,c.opened_at,c.due_at,(c.due_at is not null and c.due_at<clock_timestamp() and c.status<>'RESOLVED') overdue,(c.assigned_to is not null) assigned,(c.assigned_to=?) mine,c.decision,c.return_status from order_cases c join orders o on o.id=c.order_id where 1=1");
        var args = new ArrayList<Object>();
        args.add(viewer);
        if (caseId != null) { sql.append(" and c.id=?"); args.add(caseId); }
        if (state.equals("active")) sql.append(" and c.status<>'RESOLVED'"); else if (!state.equals("all")) { sql.append(" and c.status=?"); args.add(state); }
        if (type != null) { sql.append(" and c.case_type=?"); args.add(type); }
        if (owner.equals("mine")) { sql.append(" and c.assigned_to=?"); args.add(viewer); } else if (owner.equals("unassigned")) sql.append(" and c.assigned_to is null");
        sql.append(" order by (c.status<>'RESOLVED') desc,coalesce(c.due_at,c.opened_at),c.id limit ? offset ?");
        args.add(size); args.add(page * size);
        return jdbc.query(sql.toString(), (rs, i) -> summary(rs), args.toArray());
    }

    public List<RefundProgress> refunds(UUID caseId) {
        return jdbc.query("select r.id,r.status,r.amount,p.provider_mode from refunds r join payments p on p.id=r.payment_id where r.case_id=? order by r.requested_at,r.id",
            (rs, i) -> new RefundProgress(Sql.uuid(rs, "id"), rs.getString("status"), Sql.decimal(rs, "amount"), rs.getString("provider_mode")), caseId);
    }

    public List<Summary> ofParty(UUID user, String party, UUID order) {
        return jdbc.query("select c.id,c.order_id,o.order_number,c.case_type,c.status,c.summary,c.opened_at,c.due_at,(c.due_at is not null and c.due_at<clock_timestamp() and c.status<>'RESOLVED') overdue,(c.assigned_to is not null) assigned,false mine,c.decision,c.return_status from order_cases c join orders o on o.id=c.order_id where "
            + (party.equals("seller") ? "o.seller_id" : "o.buyer_id") + "=? and (?::uuid is null or c.order_id=?) order by (c.status<>'RESOLVED') desc,c.opened_at desc,c.id limit 200", (rs, i) -> summary(rs), user, order, order);
    }

    private static Summary summary(java.sql.ResultSet rs) throws java.sql.SQLException {
        return new Summary(Sql.uuid(rs, "id"), Sql.uuid(rs, "order_id"), rs.getString("order_number"), rs.getString("case_type"), rs.getString("status"), rs.getString("summary"), Sql.instant(rs, "opened_at"),
            Sql.instant(rs, "due_at"), rs.getBoolean("overdue"), rs.getBoolean("assigned"), rs.getBoolean("mine"), rs.getString("decision"), rs.getString("return_status"));
    }
}
