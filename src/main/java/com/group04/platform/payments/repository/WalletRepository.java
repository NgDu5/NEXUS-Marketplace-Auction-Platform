package com.group04.platform.payments.repository;

import com.group04.platform.payments.dto.WalletDtos.LedgerEntry;
import com.group04.platform.payments.dto.WalletDtos.Topup;
import com.group04.platform.payments.model.DueTopup;
import com.group04.platform.payments.model.LockedTopup;
import com.group04.platform.payments.model.TopupOwner;
import com.group04.platform.payments.model.WalletAccount;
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
public class WalletRepository {

    private static final RowMapper<Topup> TOPUP = (rs, n) -> new Topup(Sql.uuid(rs, "id"), rs.getString("status"), Sql.decimal(rs, "amount"), rs.getString("provider_mode"), rs.getString("merchant_reference"), null,
        Sql.instant(rs, "initiated_at"), Sql.instant(rs, "verified_at"), rs.getString("failure_code"), rs.getString("reconciliation_note"), null, null);
    private static final String TOPUP_COLUMNS = "select id,status,amount,provider_mode,merchant_reference,initiated_at,verified_at,failure_code,reconciliation_note from wallet_topups ";

    private final JdbcTemplate jdbc;

    public WalletRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public UUID ensure(UUID user) {
        jdbc.update("insert into wallets(user_id) values(?) on conflict(user_id) do nothing", user);
        return jdbc.queryForObject("select id from wallets where user_id=?", UUID.class, user);
    }

    public WalletAccount of(UUID user) {
        var rows = jdbc.query("select id,user_id,balance from wallets where user_id=?", (rs, n) -> new WalletAccount(Sql.uuid(rs, "id"), Sql.uuid(rs, "user_id"), rs.getLong("balance")), user);
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }

    public WalletAccount lockOf(UUID user) {
        var rows = jdbc.query("select id,user_id,balance from wallets where user_id=? for update", (rs, n) -> new WalletAccount(Sql.uuid(rs, "id"), Sql.uuid(rs, "user_id"), rs.getLong("balance")), user);
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }

    public UUID post(WalletAccount wallet, long signed, String source, String operationKey, UUID topup, UUID payment, UUID refund, String reference, UUID actor) {
        long after = wallet.balance() + signed;
        if (after < 0) throw Failure.conflict("INSUFFICIENT_WALLET_BALANCE", "Số dư ví không đủ.");
        UUID id = jdbc.queryForObject("insert into wallet_ledger(wallet_id,entry_type,source,amount,balance_after,operation_key,topup_id,payment_id,refund_id,reference,actor_id) values(?,?,?,?,?,?,?,?,?,?,?) returning id", UUID.class,
            wallet.id(), signed > 0 ? "CREDIT" : "DEBIT", source, Math.abs(signed), after, operationKey, topup, payment, refund, reference, actor);
        jdbc.update("update wallets set balance=?,version=version+1,updated_at=clock_timestamp() where id=?", after, wallet.id());
        return id;
    }

    public List<LedgerEntry> ledger(UUID user, String source, int page, int size) {
        return jdbc.query("select l.id,l.entry_type,l.source,l.amount,l.balance_after,l.reference,l.topup_id,l.payment_id,l.refund_id,l.withdrawal_id,coalesce(p.order_id,r.order_id) order_id,o.order_number,l.created_at from wallet_ledger l join wallets w on w.id=l.wallet_id "
                + "left join payments p on p.id=l.payment_id left join refunds r on r.id=l.refund_id left join orders o on o.id=coalesce(p.order_id,r.order_id) where w.user_id=? and (?::text is null or l.source=?) order by l.seq desc limit ? offset ?",
            (rs, n) -> new LedgerEntry(Sql.uuid(rs, "id"), rs.getString("entry_type"), rs.getString("source"), Sql.decimal(rs, "amount"), Sql.decimal(rs, "balance_after"), rs.getString("reference"), Sql.uuid(rs, "topup_id"),
                Sql.uuid(rs, "payment_id"), Sql.uuid(rs, "refund_id"), Sql.uuid(rs, "order_id"), rs.getString("order_number"), Sql.instant(rs, "created_at"), Sql.uuid(rs, "withdrawal_id")), user, source, source, size, page * size);
    }

    /** A ledger entry of a withdrawal: the money leaving when it is requested (negative) or, if the bank refuses, coming back (positive). */
    public UUID postWithdrawal(WalletAccount wallet, long signed, String source, String operationKey, UUID withdrawal, String reference) {
        long after = wallet.balance() + signed;
        if (after < 0) throw Failure.conflict("INSUFFICIENT_WALLET_BALANCE", "Số dư ví không đủ.");
        UUID id = jdbc.queryForObject("insert into wallet_ledger(wallet_id,entry_type,source,amount,balance_after,operation_key,withdrawal_id,reference) values(?,?,?,?,?,?,?,?) returning id", UUID.class,
            wallet.id(), signed > 0 ? "CREDIT" : "DEBIT", source, Math.abs(signed), after, operationKey, withdrawal, reference);
        jdbc.update("update wallets set balance=?,version=version+1,updated_at=clock_timestamp() where id=?", after, wallet.id());
        return id;
    }

    public String fullNameOf(UUID user) {
        var names = jdbc.queryForList("select full_name from users where id=?", String.class, user);
        if (names.isEmpty()) throw Failure.missing();
        return names.getFirst();
    }

    public Topup topupByKey(UUID wallet, String key) {
        var rows = jdbc.query(TOPUP_COLUMNS + "where wallet_id=? and request_key=?", TOPUP, wallet, key);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public String topupHash(UUID wallet, String key) {
        var rows = jdbc.queryForList("select request_hash from wallet_topups where wallet_id=? and request_key=?", String.class, wallet, key);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public Topup insertTopup(UUID id, UUID wallet, UUID user, String key, String hash, long amount, String providerCode, String providerMode, String reference, int reconcileAfterMinutes) {
        return jdbc.queryForObject("insert into wallet_topups(id,wallet_id,user_id,request_key,request_hash,amount,provider_code,provider_mode,merchant_reference,status,dispatched_at,reconciliation_due_at) "
            + "values(?,?,?,?,?,?,?,?,?,'PENDING',clock_timestamp(),clock_timestamp()+make_interval(mins=>?)) returning id,status,amount,provider_mode,merchant_reference,initiated_at,verified_at,failure_code,reconciliation_note",
            TOPUP, id, wallet, user, key, hash, amount, providerCode, providerMode, reference, reconcileAfterMinutes);
    }

    public Topup topup(UUID id, UUID user) {
        var rows = jdbc.query(TOPUP_COLUMNS + "where id=? and user_id=?", TOPUP, id, user);
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }

    public List<Topup> topupsOf(UUID user, int size) { return jdbc.query(TOPUP_COLUMNS + "where user_id=? order by initiated_at desc,id limit ?", TOPUP, user, size); }

    public LockedTopup findByReference(String providerCode, String providerMode, String reference) {
        var rows = jdbc.query("select id,wallet_id,user_id,amount,status,provider_code,provider_mode,merchant_reference,provider_transaction_id,last_provider_event_at,initiated_at from wallet_topups where provider_code=? and provider_mode=? and merchant_reference=?",
            (rs, n) -> locked(rs), providerCode, providerMode, reference);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public LockedTopup lockTopup(UUID id) {
        var rows = jdbc.query("select id,wallet_id,user_id,amount,status,provider_code,provider_mode,merchant_reference,provider_transaction_id,last_provider_event_at,initiated_at from wallet_topups where id=? for update", (rs, n) -> locked(rs), id);
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }

    private static LockedTopup locked(java.sql.ResultSet rs) throws java.sql.SQLException {
        return new LockedTopup(Sql.uuid(rs, "id"), Sql.uuid(rs, "wallet_id"), Sql.uuid(rs, "user_id"), rs.getLong("amount"), rs.getString("status"), rs.getString("provider_code"), rs.getString("provider_mode"), rs.getString("merchant_reference"),
            rs.getString("provider_transaction_id"), Sql.instant(rs, "last_provider_event_at"), Sql.instant(rs, "initiated_at"));
    }

    public TopupOwner ownerOfTopup(UUID topup) {
        var rows = jdbc.query("select wallet_id,user_id from wallet_topups where id=?", (rs, n) -> new TopupOwner(Sql.uuid(rs, "wallet_id"), Sql.uuid(rs, "user_id")), topup);
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }

    public void lockUserShare(UUID user) { jdbc.queryForList("select id from users where id=? for key share", UUID.class, user); }

    public void lockWallet(UUID wallet) { jdbc.queryForList("select id from wallets where id=? for update", UUID.class, wallet); }

    public void markTopupSucceeded(UUID id, String transactionId, long amount, Instant eventAt) {
        jdbc.update("update wallet_topups set status='SUCCEEDED',provider_transaction_id=?,confirmed_amount=?,verified_at=clock_timestamp(),last_provider_event_at=?,reconciliation_due_at=null,failure_code=null,version=version+1 where id=? and status in('PENDING','UNKNOWN')",
            transactionId, amount, Timestamp.from(eventAt), id);
    }

    public void markTopupFailed(UUID id, Instant eventAt, String failureCode) {
        jdbc.update("update wallet_topups set status='FAILED',last_provider_event_at=?,failure_code=?,reconciliation_due_at=null,version=version+1 where id=? and status in('PENDING','UNKNOWN')", Timestamp.from(eventAt), failureCode, id);
    }

    public int markTopupUnknown(UUID id, String note) {
        return jdbc.update("update wallet_topups set status='UNKNOWN',reconciliation_due_at=clock_timestamp()+interval '10 minutes',last_reconciled_at=clock_timestamp(),reconciliation_note=?,version=version+1 where id=? and status in('PENDING','UNKNOWN')", note, id);
    }

    public void noteReconciled(UUID id, String note) { jdbc.update("update wallet_topups set last_reconciled_at=clock_timestamp(),reconciliation_note=? where id=?", note, id); }

    public DueTopup due(UUID id) {
        var rows = jdbc.query("select id,merchant_reference,amount,initiated_at,provider_mode from wallet_topups where id=? and status in('PENDING','UNKNOWN')",
            (rs, n) -> new DueTopup(Sql.uuid(rs, "id"), rs.getString("merchant_reference"), rs.getLong("amount"), Sql.instant(rs, "initiated_at"), rs.getString("provider_mode")), id);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public List<UUID> dueForQuery() {
        return jdbc.queryForList("select id from wallet_topups where status in('PENDING','UNKNOWN') and reconciliation_due_at<clock_timestamp() order by reconciliation_due_at limit 25", UUID.class);
    }

    public void registerReference(String reference, String flow, UUID subject) { jdbc.update("insert into provider_references(reference,flow,subject_id) values(?,?,?)", reference, flow, subject); }

    public boolean claimTransaction(String providerCode, String providerMode, String transactionId, String flow, UUID subject) {
        int inserted = jdbc.update("insert into provider_transactions(provider_code,provider_mode,transaction_id,flow,subject_id) values(?,?,?,?,?) on conflict do nothing", providerCode, providerMode, transactionId, flow, subject);
        if (inserted > 0) return true;
        boolean same = jdbc.queryForObject("select exists(select 1 from provider_transactions where provider_code=? and provider_mode=? and transaction_id=? and flow=? and subject_id=?)", Boolean.class, providerCode, providerMode, transactionId, flow, subject);
        if (!same) throw Failure.conflict("PROVIDER_TRANSACTION_REUSED", "Mã giao dịch của cổng thanh toán đã được dùng cho một khoản khác.");
        return false;
    }
}
