package com.group04.platform.payments.repository;

import com.group04.platform.payments.dto.PaymentResponses.Attempt;
import com.group04.platform.payments.dto.PaymentResponses.Refund;
import com.group04.platform.payments.dto.PaymentResponses.Started;
import com.group04.platform.payments.model.ExtraCaptureEvent;
import com.group04.platform.payments.model.LocatedPayment;
import com.group04.platform.payments.model.LockedPayment;
import com.group04.platform.payments.model.PaymentCapture;
import com.group04.platform.payments.model.ReviewState;
import com.group04.platform.payments.model.SandboxAttempt;
import com.group04.platform.payments.model.SimulatedAttempt;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class PaymentRepository {

    private static final RowMapper<Started> STARTED = (rs, n) -> new Started(Sql.uuid(rs, "id"), rs.getString("status"), rs.getString("merchant_reference"), Sql.decimal(rs, "requested_amount"), rs.getString("provider_mode"), null);

    private final JdbcTemplate jdbc;

    public PaymentRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public java.time.Instant initiatedAt(UUID payment) { return jdbc.queryForObject("select initiated_at from payments where id=?", (rs, n) -> Sql.instant(rs, "initiated_at"), payment); }

    public Started find(UUID id) {
        var rows = jdbc.query("select id,status,merchant_reference,requested_amount,provider_mode from payments where id=?", STARTED, id);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public Started findByRequestKey(UUID order, String requestKey) {
        var rows = jdbc.query("select id,status,merchant_reference,requested_amount,provider_mode from payments where order_id=? and request_key=?", STARTED, order, requestKey);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public boolean hasOpenAttempt(UUID order, boolean ignoreSimulated) {
        return jdbc.queryForObject("select count(*) from payments where order_id=? and status in('INITIATED','PENDING','UNKNOWN','SUCCEEDED') and not (?::boolean and provider_mode='SIMULATED' and status<>'SUCCEEDED')", Integer.class, order, ignoreSimulated) > 0;
    }

    public int nextAttemptNumber(UUID order) { return jdbc.queryForObject("select coalesce(max(attempt_number),0)+1 from payments where order_id=?", Integer.class, order); }

    public Started insertPending(UUID id, UUID order, int attempt, String requestKey, String requestHash, String merchantReference, long amount) {
        return jdbc.queryForObject("insert into payments(id,order_id,attempt_number,request_key,request_hash,provider_code,provider_mode,merchant_reference,requested_amount,status,dispatched_at,reconciliation_due_at) values(?,?,?,?,?,'NEXUS_PAYMENT_SIMULATOR','SIMULATED',?,?,'PENDING',clock_timestamp(),clock_timestamp()+interval '10 minutes') returning id,status,merchant_reference,requested_amount,provider_mode",
            STARTED, id, order, attempt, requestKey, requestHash, merchantReference, amount);
    }

    public Started insertPendingSandbox(UUID id, UUID order, int attempt, String requestKey, String requestHash, String reference, long amount, int windowMinutes) {
        return jdbc.queryForObject("insert into payments(id,order_id,attempt_number,request_key,request_hash,provider_code,provider_mode,merchant_reference,requested_amount,status,dispatched_at,reconciliation_due_at) values(?,?,?,?,?,'VNPAY','SANDBOX',?,?,'PENDING',clock_timestamp(),clock_timestamp()+make_interval(mins=>?)) returning id,status,merchant_reference,requested_amount,provider_mode",
            STARTED, id, order, attempt, requestKey, requestHash, reference, amount, windowMinutes + 2);
    }

    public Started insertWalletPayment(UUID id, UUID order, int attempt, String requestKey, String requestHash, String reference, long amount, String transactionId) {
        return jdbc.queryForObject("insert into payments(id,order_id,attempt_number,request_key,request_hash,provider_code,provider_mode,merchant_reference,provider_transaction_id,requested_amount,confirmed_amount,status,dispatched_at,verified_at,last_provider_event_at) "
            + "values(?,?,?,?,?,'NEXUS_WALLET','WALLET',?,?,?,?,'SUCCEEDED',clock_timestamp(),clock_timestamp(),clock_timestamp()) returning id,status,merchant_reference,requested_amount,provider_mode",
            STARTED, id, order, attempt, requestKey, requestHash, reference, transactionId, amount, amount);
    }

    public SandboxAttempt sandbox(UUID id) {
        var rows = jdbc.query("select p.id,p.order_id,p.merchant_reference,p.requested_amount,o.order_number,p.initiated_at from payments p join orders o on o.id=p.order_id where p.id=? and p.provider_code='VNPAY' and p.provider_mode='SANDBOX'",
            (rs, n) -> new SandboxAttempt(Sql.uuid(rs, "id"), Sql.uuid(rs, "order_id"), rs.getString("merchant_reference"), rs.getLong("requested_amount"), rs.getString("order_number"), Sql.instant(rs, "initiated_at")), id);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public SimulatedAttempt simulated(UUID id) {
        var rows = jdbc.query("select id,merchant_reference,requested_amount from payments where id=? and provider_mode='SIMULATED' and provider_code='NEXUS_PAYMENT_SIMULATOR'",
            (rs, n) -> new SimulatedAttempt(Sql.uuid(rs, "id"), rs.getString("merchant_reference"), Sql.decimal(rs, "requested_amount")), id);
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }

    public void noteReconciled(UUID id, String note) { jdbc.update("update payments set last_reconciled_at=clock_timestamp(),reconciliation_note=? where id=?", note, id); }

    public LocatedPayment locate(String reference, String provider) {
        String mode = provider.equals("VNPAY") ? "SANDBOX" : "SIMULATED";
        var rows = jdbc.query("select id,order_id from payments where merchant_reference=? and provider_code=? and provider_mode=?", (rs, n) -> new LocatedPayment(Sql.uuid(rs, "id"), Sql.uuid(rs, "order_id")), reference, provider, mode);
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }

    public LockedPayment lock(UUID id) {
        var rows = jdbc.query("select id,status,requested_amount,provider_transaction_id,last_provider_event_at from payments where id=? for update",
            (rs, n) -> new LockedPayment(Sql.uuid(rs, "id"), rs.getString("status"), rs.getLong("requested_amount"), rs.getString("provider_transaction_id"), Sql.instant(rs, "last_provider_event_at")), id);
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }

    public void markSucceeded(UUID id, String transactionId, long amount, Instant eventAt, Instant providerPaidAt, String payDateRaw, boolean paidOnTime) {
        jdbc.update("update payments set status='SUCCEEDED',provider_transaction_id=?,confirmed_amount=?,verified_at=clock_timestamp(),last_provider_event_at=?,provider_paid_at=?,ipn_received_at=clock_timestamp(),provider_pay_date_raw=?,paid_on_time=?,version=version+1 where id=?",
            transactionId, amount, Timestamp.from(eventAt), Timestamp.from(providerPaidAt), payDateRaw, paidOnTime, id);
    }

    public void markNotSucceeded(UUID id, String status, Instant eventAt, String failureCode) {
        jdbc.update("update payments set status=?,last_provider_event_at=?,failure_code=?,reconciliation_due_at=case when ?='UNKNOWN' then clock_timestamp()+interval '10 minutes' else null end,version=version+1 where id=?",
            status, Timestamp.from(eventAt), status.equals("FAILED") ? failureCode : null, status, id);
    }

    public int otherSucceeded(UUID order, UUID except) { return jdbc.queryForObject("select count(*) from payments where order_id=? and id<>? and status='SUCCEEDED'", Integer.class, order, except); }

    public int otherInFlight(UUID order, UUID except) {
        return jdbc.queryForObject("select count(*) from payments where order_id=? and id<>? and (status in('PENDING','UNKNOWN') or (status='INITIATED' and dispatched_at is not null))", Integer.class, order, except);
    }

    public boolean openReview(UUID order, String reason) {
        boolean opened = jdbc.update("update orders set payment_review_status='REQUIRED',payment_review_reason=?,payment_review_opened_at=clock_timestamp(),payment_review_resolved_at=null,payment_review_resolved_by=null,payment_review_resolution=null,payment_review_note=null,version=version+1 where id=? and payment_review_status in('NONE','RESOLVED')", reason, order) > 0;
        if (opened) jdbc.update("insert into payment_review_actions(order_id,action,note) values(?,'OPENED',?)", order, reason);
        return opened;
    }

    public String reviewStatusOf(UUID order) { return jdbc.queryForObject("select payment_review_status from orders where id=?", String.class, order); }

    public boolean recordExtraCapture(UUID payment, UUID order, String transactionId, long amount, Instant eventAt, String evidenceHash) {
        return jdbc.update("insert into payment_events(payment_id,order_id,kind,provider_transaction_id,amount,event_at,evidence_hash) values(?,?,'EXTRA_CAPTURE',?,?,?,?) on conflict(payment_id,provider_transaction_id) do nothing",
            payment, order, transactionId, amount, Timestamp.from(eventAt), evidenceHash) > 0;
    }

    public List<PaymentCapture> captures(UUID order) {
        return jdbc.query("select id,attempt_number,confirmed_amount,verified_at from payments where order_id=? and status='SUCCEEDED' order by verified_at,attempt_number",
            (rs, n) -> new PaymentCapture(Sql.uuid(rs, "id"), rs.getInt("attempt_number"), rs.getLong("confirmed_amount"), Sql.instant(rs, "verified_at")), order);
    }

    public List<ExtraCaptureEvent> extraCaptures(UUID order) {
        return jdbc.query("select id,payment_id,amount,event_at from payment_events where order_id=? and kind='EXTRA_CAPTURE' order by created_at,id",
            (rs, n) -> new ExtraCaptureEvent(Sql.uuid(rs, "id"), Sql.uuid(rs, "payment_id"), rs.getLong("amount"), Sql.instant(rs, "event_at")), order);
    }

    public int unresolvedAttempts(UUID order) {
        return jdbc.queryForObject("select count(*) from payments where order_id=? and (status in('PENDING','UNKNOWN') or (status='INITIATED' and dispatched_at is not null))", Integer.class, order);
    }

    public void lockAttempts(UUID order) { jdbc.queryForList("select id from payments where order_id=? order by id for update", UUID.class, order); }

    public void markReviewResolved(UUID order, UUID actor, String decision, String note) {
        jdbc.update("update orders set payment_review_status='RESOLVED',payment_review_resolved_at=clock_timestamp(),payment_review_resolved_by=?,payment_review_resolution=?,payment_review_note=?,version=version+1 where id=? and payment_review_status='REQUIRED'", actor, decision, note, order);
        jdbc.update("insert into payment_review_actions(order_id,action,actor_id,decision,note) values(?,'RESOLVED',?,?,?)", order, actor, decision, note);
    }

    public ReviewState reviewState(UUID order) {
        return jdbc.queryForObject("select payment_review_status,payment_review_reason,payment_review_opened_at,payment_review_resolved_at,payment_review_resolved_by,payment_review_resolution,payment_review_note from orders where id=?",
            (rs, n) -> new ReviewState(rs.getString(1), rs.getString(2), Sql.instant(rs, "payment_review_opened_at"), Sql.instant(rs, "payment_review_resolved_at"), Sql.uuid(rs, "payment_review_resolved_by"), rs.getString(6), rs.getString(7)), order);
    }

    public UUID requestRefund(UUID order, UUID payment, UUID event, long amount, String reasonCode, String requestKey, UUID requestedBy, String note) { return requestRefund(order, payment, event, amount, reasonCode, requestKey, requestedBy, note, null); }

    public UUID requestRefund(UUID order, UUID payment, UUID event, long amount, String reasonCode, String requestKey, UUID requestedBy, String note, UUID caseId) {
        var existing = jdbc.queryForList("select id from refunds where request_key=?", UUID.class, requestKey);
        if (!existing.isEmpty()) return existing.getFirst();
        return jdbc.queryForObject("insert into refunds(order_id,payment_id,payment_event_id,amount,reason_code,status,request_key,requested_by,note,case_id) values(?,?,?,?,?,'REQUESTED',?,?,?,?) returning id",
            UUID.class, order, payment, event, amount, reasonCode, requestKey, requestedBy, note, caseId);
    }

    public List<Refund> refundsOf(UUID order) {
        return jdbc.query("select id,payment_id,payment_event_id,amount,reason_code,status from refunds where order_id=? order by requested_at,id",
            (rs, n) -> new Refund(Sql.uuid(rs, "id"), Sql.uuid(rs, "payment_id"), Sql.uuid(rs, "payment_event_id"), Sql.decimal(rs, "amount"), rs.getString("reason_code"), rs.getString("status")), order);
    }

    public List<Attempt> attempts(UUID order) {
        return jdbc.query("select id,attempt_number,status,requested_amount,confirmed_amount,provider_transaction_id,verified_at from payments where order_id=? order by attempt_number",
            (rs, n) -> new Attempt(Sql.uuid(rs, "id"), rs.getInt("attempt_number"), rs.getString("status"), Sql.decimal(rs, "requested_amount"), Sql.decimal(rs, "confirmed_amount"), rs.getString("provider_transaction_id"), Sql.instant(rs, "verified_at")), order);
    }

    public List<UUID> dueForQuery() {
        return jdbc.queryForList("select id from payments where status in('PENDING','UNKNOWN') and reconciliation_due_at<clock_timestamp() limit 25", UUID.class);
    }

    public UUID orderOf(UUID payment) {
        var ids = jdbc.queryForList("select order_id from payments where id=?", UUID.class, payment);
        if (ids.isEmpty()) throw Failure.missing();
        return ids.getFirst();
    }

    public String lockStatus(UUID id) {
        var s = jdbc.queryForList("select status from payments where id=? for update", String.class, id);
        if (s.isEmpty()) throw Failure.missing();
        return s.getFirst();
    }

    public int markQueryUnknown(UUID id) {
        return jdbc.update("update payments set status='UNKNOWN',reconciliation_due_at=clock_timestamp()+interval '10 minutes',last_reconciled_at=clock_timestamp(),reconciliation_note='Simulator has no verified final result; operations must reconcile',version=version+1 where id=? and status in('PENDING','UNKNOWN')", id);
    }
}
