package com.group04.platform.payments.repository;

import com.group04.platform.payments.dto.PaymentResponses;
import com.group04.platform.payments.dto.PaymentResponses.RefundRow;
import com.group04.platform.payments.model.LockedRefund;
import com.group04.platform.payments.model.PaymentCapture;
import com.group04.platform.payments.model.RefundOrigin;
import com.group04.platform.payments.model.VnpayRefundRequest;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class RefundRepository {

    private final JdbcTemplate jdbc;

    public RefundRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public LockedRefund lock(UUID id) {
        var rows = jdbc.query("select r.id,r.order_id,r.payment_id,r.payment_event_id,r.amount,r.status,r.requested_by,r.merchant_reference,coalesce(e.provider_transaction_id,p.provider_transaction_id) capture_tx from refunds r join payments p on p.id=r.payment_id left join payment_events e on e.id=r.payment_event_id where r.id=? for update of r",
            (rs, n) -> new LockedRefund(Sql.uuid(rs, "id"), Sql.uuid(rs, "order_id"), Sql.uuid(rs, "payment_id"), Sql.uuid(rs, "payment_event_id"), rs.getLong("amount"), rs.getString("status"), Sql.uuid(rs, "requested_by"), rs.getString("merchant_reference"), rs.getString("capture_tx")), id);
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }

    public UUID orderOf(UUID refund) {
        var ids = jdbc.queryForList("select order_id from refunds where id=?", UUID.class, refund);
        if (ids.isEmpty()) throw Failure.missing();
        return ids.getFirst();
    }

    public void markProcessing(UUID id, UUID approver) {
        jdbc.update("update refunds set status='PROCESSING',approved_by=?,provider_code='NEXUS_PAYMENT_SIMULATOR',provider_mode='SIMULATED',merchant_reference='NX-R-'||id,version=version+1 where id=? and status='REQUESTED'", approver, id);
    }

    public boolean isWalletRefund(UUID id) {
        return Boolean.TRUE.equals(jdbc.queryForObject("select exists(select 1 from refunds r join payments p on p.id=r.payment_id where r.id=? and p.provider_mode='WALLET')", Boolean.class, id));
    }

    public void markWalletProcessing(UUID id, UUID approver) {
        jdbc.update("update refunds set status='PROCESSING',approved_by=?,provider_code='NEXUS_WALLET',provider_mode='WALLET',merchant_reference='NX-WR-'||id,version=version+1 where id=? and status='REQUESTED'", approver, id);
    }

    public void markSucceeded(UUID id, String transactionId) {
        jdbc.update("update refunds set status='SUCCEEDED',provider_transaction_id=?,processed_at=clock_timestamp(),last_reconciled_at=clock_timestamp(),failure_note=null,version=version+1 where id=? and status in('PROCESSING','UNKNOWN')", transactionId, id);
    }

    public void markFailed(UUID id, String note) {
        jdbc.update("update refunds set status='FAILED',processed_at=clock_timestamp(),last_reconciled_at=clock_timestamp(),failure_note=?,version=version+1 where id=? and status in('REQUESTED','PROCESSING','UNKNOWN')", note, id);
    }

    public void markUnknown(UUID id, String note) {
        jdbc.update("update refunds set status='UNKNOWN',last_reconciled_at=clock_timestamp(),failure_note=?,version=version+1 where id=? and status='PROCESSING'", note, id);
    }

    public RefundOrigin origin(UUID refund) {
        var rows = jdbc.query("select p.merchant_reference,p.initiated_at,p.provider_mode,coalesce(e.provider_transaction_id,p.provider_transaction_id) tx,coalesce(e.amount,p.confirmed_amount) amount,o.order_number "
            + "from refunds r join payments p on p.id=r.payment_id join orders o on o.id=r.order_id left join payment_events e on e.id=r.payment_event_id where r.id=?",
            (rs, n) -> new RefundOrigin(rs.getString("merchant_reference"), Sql.instant(rs, "initiated_at"), rs.getString("provider_mode"), rs.getString("tx"), rs.getLong("amount"), rs.getString("order_number")), refund);
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }

    /** REQUESTED -> PROCESSING at the VNPAY sandbox; `requestId` is the vnp_RequestId and the unique merchant reference of the refund. */
    public void markSandboxProcessing(UUID id, UUID approver, String requestId) {
        jdbc.update("update refunds set status='PROCESSING',approved_by=?,provider_code='VNPAY',provider_mode='SANDBOX',merchant_reference=?,version=version+1 where id=? and status='REQUESTED'", approver, requestId, id);
    }

    /** What VNPAY said, for the staff: the status stays; only the note and the reconciliation time move. */
    public void noteProvider(UUID id, String note) {
        jdbc.update("update refunds set failure_note=?,last_reconciled_at=clock_timestamp(),version=version+1 where id=? and status in('PROCESSING','UNKNOWN')", note, id);
    }

    public void insertVnpayRequest(UUID refund, VnpayRefundRequest r) {
        jdbc.update("insert into vnpay_refund_requests(refund_id,request_id,transaction_type,txn_ref,amount,original_transaction_no,original_transaction_date,created_by,create_date,order_info,stage) values(?,?,?,?,?,?,?,?,?,?,'PREPARED')",
            refund, r.requestId(), r.transactionType(), r.reference(), r.amount(), r.originalTransactionNo(), r.originalTransactionDate(), r.createdBy(), r.createDate(), r.orderInfo());
    }

    public void markRequestSent(UUID refund) { jdbc.update("update vnpay_refund_requests set stage='SENT',sent_at=clock_timestamp() where refund_id=? and stage='PREPARED'", refund); }

    public void markRequestUnreadable(UUID refund) { jdbc.update("update vnpay_refund_requests set stage='UNREADABLE' where refund_id=? and stage='SENT'", refund); }

    public void recordAnswer(UUID refund, String responseId, String code, String message, String transactionStatus, String transactionType, String transactionNo, String orderInfo, String payDate) {
        jdbc.update("update vnpay_refund_requests set stage='ANSWERED',answered_at=clock_timestamp(),response_id=?,response_code=?,response_message=?,response_transaction_status=?,response_transaction_type=?,response_transaction_no=?,response_order_info=?,response_pay_date=? where refund_id=? and stage in('SENT','UNREADABLE')",
            responseId, code, message, transactionStatus, transactionType, transactionNo, orderInfo, payDate, refund);
    }

    public VnpayRefundRequest vnpayRequest(UUID refund) {
        var rows = jdbc.query("select request_id,transaction_type,txn_ref,amount,original_transaction_no,original_transaction_date,created_by,create_date,order_info from vnpay_refund_requests where refund_id=?",
            (rs, n) -> new VnpayRefundRequest(rs.getString("request_id"), rs.getString("transaction_type"), rs.getString("txn_ref"), rs.getLong("amount"), rs.getString("original_transaction_no"), rs.getString("original_transaction_date"),
                rs.getString("created_by"), rs.getString("create_date"), rs.getString("order_info")), refund);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    /** The refund transaction number VNPAY returned for this request, or null when it never answered with one. */
    public String refundTransactionNo(UUID refund) {
        var rows = jdbc.queryForList("select response_transaction_no from vnpay_refund_requests where refund_id=? and nullif(response_transaction_no,'') is not null", String.class, refund);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    /** True when another refund request already holds this VNPAY refund transaction number: one number can never settle two refunds. */
    public boolean refundNoHeldByOther(UUID refund, String transactionNo) {
        return Boolean.TRUE.equals(jdbc.queryForObject("select exists(select 1 from vnpay_refund_requests where response_transaction_no=? and refund_id<>?)", Boolean.class, transactionNo, refund));
    }

    /** Sandbox refunds that are not final, have a refund transaction number to correlate with, and were not asked about for ten minutes. */
    public List<UUID> dueForQuery() {
        return jdbc.queryForList("select r.id from refunds r join vnpay_refund_requests q on q.refund_id=r.id where r.provider_mode='SANDBOX' and r.status in('PROCESSING','UNKNOWN') and nullif(q.response_transaction_no,'') is not null "
            + "and coalesce(r.last_reconciled_at,r.requested_at)<clock_timestamp()-interval '10 minutes' order by coalesce(r.last_reconciled_at,r.requested_at) limit 10", UUID.class);
    }

    public String reasonOf(UUID refund) {
        var reasons = jdbc.queryForList("select reason_code from refunds where id=?", String.class, refund);
        if (reasons.isEmpty()) throw Failure.missing();
        return reasons.getFirst();
    }

    /** Refunds still waiting for approval whose reason lets them run by themselves (order cancelled before handoff). */
    public List<UUID> dueForAutoApproval(List<String> reasons) {
        if (reasons.isEmpty()) return List.of();
        return jdbc.queryForList("select id from refunds where status='REQUESTED' and failure_note is null and reason_code in (" + String.join(",", java.util.Collections.nCopies(reasons.size(), "?")) + ") order by requested_at limit 10", UUID.class, reasons.toArray());
    }

    /** The automatic route could not run this refund: it keeps its REQUESTED status with a note and waits for an administrator. */
    public void holdForAdmin(UUID id, String note) {
        jdbc.update("update refunds set failure_note=?,version=version+1 where id=? and status='REQUESTED'", note, id);
    }

    /** Refunds of the accepted sale only: money received a second time (EXTRA_CAPTURE) or after cancellation (LATE_CAPTURE) is not part of what the Buyer paid for the order. */
    public long saleSucceededTotal(UUID order) { return jdbc.queryForObject("select coalesce(sum(amount),0) from refunds where order_id=? and status='SUCCEEDED' and reason_code not in('EXTRA_CAPTURE','LATE_CAPTURE')", Long.class, order); }

    public boolean isSaleRefund(UUID refund) { return Boolean.TRUE.equals(jdbc.queryForObject("select reason_code not in('EXTRA_CAPTURE','LATE_CAPTURE') from refunds where id=?", Boolean.class, refund)); }

    public long succeededTotal(UUID order) { return jdbc.queryForObject("select coalesce(sum(amount),0) from refunds where order_id=? and status='SUCCEEDED'", Long.class, order); }

    public List<PaymentCapture> unrefundedCaptures(UUID order) {
        return jdbc.query("select p.id,p.attempt_number,p.confirmed_amount,p.verified_at from payments p where p.order_id=? and p.status='SUCCEEDED' and not exists(select 1 from refunds r where r.payment_id=p.id and r.payment_event_id is null and r.status<>'FAILED') order by p.verified_at,p.attempt_number",
            (rs, n) -> new PaymentCapture(Sql.uuid(rs, "id"), rs.getInt("attempt_number"), rs.getLong("confirmed_amount"), Sql.instant(rs, "verified_at")), order);
    }

    public List<RefundRow> list(String status) {
        return jdbc.query("select r.id,r.order_id,o.order_number,r.amount,r.reason_code,r.status,r.requested_at,r.processed_at,r.failure_note,r.requested_by,r.approved_by,r.case_id,r.provider_mode,ub.full_name buyer_name,us.full_name seller_name,ur.full_name requested_by_name,c.case_type,c.detail case_detail,c.decision,c.decision_note,(select string_agg(e.ref,chr(10) order by e.created_at) from case_evidence e where e.case_id=r.case_id) evidence,m.outcome m_outcome,m.evidence_kind m_kind,m.evidence_ref m_ref,m.note m_note,um.full_name m_by,m.created_at m_at from refunds r join orders o on o.id=r.order_id join users ub on ub.id=o.buyer_id join users us on us.id=o.seller_id left join users ur on ur.id=r.requested_by left join order_cases c on c.id=r.case_id left join refund_manual_closures m on m.refund_id=r.id left join users um on um.id=m.closed_by where (?::text is null or r.status=?) order by case r.status when 'REQUESTED' then 0 when 'UNKNOWN' then 1 when 'PROCESSING' then 2 else 3 end,r.requested_at desc limit 200",
            (rs, n) -> new RefundRow(Sql.uuid(rs, "id"), Sql.uuid(rs, "order_id"), rs.getString("order_number"), Sql.decimal(rs, "amount"), rs.getString("reason_code"), rs.getString("status"), Sql.instant(rs, "requested_at"),
                Sql.instant(rs, "processed_at"), rs.getString("failure_note"), Sql.uuid(rs, "requested_by"), Sql.uuid(rs, "approved_by"), Sql.uuid(rs, "case_id"), rs.getString("provider_mode"),
                rs.getString("buyer_name"), rs.getString("seller_name"), rs.getString("requested_by_name"), rs.getString("case_type"), rs.getString("case_detail"), rs.getString("decision"), rs.getString("decision_note"),
                rs.getString("evidence") == null ? List.of() : List.of(rs.getString("evidence").split("\n")),
                rs.getString("m_outcome") == null ? null : new PaymentResponses.ManualClosure(rs.getString("m_outcome"), rs.getString("m_kind"), rs.getString("m_ref"), rs.getString("m_note"), rs.getString("m_by"), Sql.instant(rs, "m_at"))), status, status);
    }

    public UUID approverOf(UUID refund) {
        var ids = jdbc.query("select approved_by from refunds where id=?", (rs, n) -> Sql.uuid(rs, "approved_by"), refund);
        return ids.isEmpty() ? null : ids.getFirst();
    }

    public boolean hasManualClosure(UUID refund) { return Boolean.TRUE.equals(jdbc.queryForObject("select exists(select 1 from refund_manual_closures where refund_id=?)", Boolean.class, refund)); }

    /** The one record of a manual closure; a second one for the same refund is refused by the primary key. */
    public void insertManualClosure(UUID refund, String outcome, String evidenceKind, String evidenceRef, String note, UUID closedBy) {
        jdbc.update("insert into refund_manual_closures(refund_id,outcome,evidence_kind,evidence_ref,note,closed_by) values(?,?,?,?,?,?)", refund, outcome, evidenceKind, evidenceRef, note, closedBy);
    }

    public RefundRow find(UUID id) {
        return list(null).stream().filter((r) -> r.id().equals(id)).findFirst().orElseThrow(Failure::missing);
    }
}
