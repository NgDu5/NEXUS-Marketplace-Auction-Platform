package com.group04.platform.payments.repository;

import com.group04.platform.platform.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

/** Linked bank accounts and withdrawals of the buyer wallet. The money itself moves only through WalletRepository's ledger. */
@Repository
public class WalletWithdrawalRepository {
    public record Account(UUID id, UUID userId, String bankCode, String accountNumber, String accountHolder, Instant createdAt) {}

    public record Row(UUID id, UUID walletId, UUID userId, UUID accountId, String status, long amount, String bankCode, String accountNumber, String accountHolder, String reference, String bankTransactionId, String failureCode, String note,
                      Instant requestedAt, Instant dueAt, Instant submittedAt, Instant finishedAt, String requestHash) {}

    private static final RowMapper<Account> ACCOUNT = (rs, n) -> new Account(Sql.uuid(rs, "id"), Sql.uuid(rs, "user_id"), rs.getString("bank_code"), rs.getString("account_number"), rs.getString("account_holder"), Sql.instant(rs, "created_at"));
    private static final RowMapper<Row> ROW = (rs, n) -> new Row(Sql.uuid(rs, "id"), Sql.uuid(rs, "wallet_id"), Sql.uuid(rs, "user_id"), Sql.uuid(rs, "account_id"), rs.getString("status"), rs.getLong("amount"), rs.getString("bank_code"),
        rs.getString("account_number"), rs.getString("account_holder"), rs.getString("reference"), rs.getString("bank_transaction_id"), rs.getString("failure_code"), rs.getString("note"), Sql.instant(rs, "requested_at"), Sql.instant(rs, "due_at"),
        Sql.instant(rs, "submitted_at"), Sql.instant(rs, "finished_at"), rs.getString("request_hash"));
    private static final String COLUMNS = "select id,wallet_id,user_id,account_id,status,amount,bank_code,account_number,account_holder,reference,bank_transaction_id,failure_code,note,requested_at,due_at,submitted_at,finished_at,request_hash from wallet_withdrawals ";

    private final JdbcTemplate jdbc;

    public WalletWithdrawalRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    // ------------------------------------------------------------------------------------------------ bank accounts

    public List<Account> accountsOf(UUID user) { return jdbc.query("select id,user_id,bank_code,account_number,account_holder,created_at from wallet_bank_accounts where user_id=? and status='ACTIVE' order by created_at,id", ACCOUNT, user); }

    public Account account(UUID user, UUID id) {
        var rows = jdbc.query("select id,user_id,bank_code,account_number,account_holder,created_at from wallet_bank_accounts where id=? and user_id=? and status='ACTIVE'", ACCOUNT, id, user);
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }

    public boolean accountExists(UUID user, String bank, String number) {
        return Boolean.TRUE.equals(jdbc.queryForObject("select exists(select 1 from wallet_bank_accounts where user_id=? and bank_code=? and account_number=? and status='ACTIVE')", Boolean.class, user, bank, number));
    }

    public Account insertAccount(UUID user, String bank, String number, String holder) {
        return jdbc.queryForObject("insert into wallet_bank_accounts(user_id,bank_code,account_number,account_holder) values(?,?,?,?) returning id,user_id,bank_code,account_number,account_holder,created_at", ACCOUNT, user, bank, number, holder);
    }

    public boolean accountInUse(UUID account) {
        return Boolean.TRUE.equals(jdbc.queryForObject("select exists(select 1 from wallet_withdrawals where account_id=? and status in('PROCESSING','UNKNOWN'))", Boolean.class, account));
    }

    public void removeAccount(UUID id) { jdbc.update("update wallet_bank_accounts set status='REMOVED',removed_at=clock_timestamp() where id=? and status='ACTIVE'", id); }

    // ------------------------------------------------------------------------------------------------ withdrawals

    public Row byKey(UUID wallet, String key) {
        var rows = jdbc.query(COLUMNS + "where wallet_id=? and request_key=?", ROW, wallet, key);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public Row insert(UUID id, UUID wallet, UUID user, Account account, String key, String hash, long amount, String reference, int latencySeconds) {
        return jdbc.queryForObject("insert into wallet_withdrawals(id,wallet_id,user_id,account_id,request_key,request_hash,amount,bank_code,account_number,account_holder,reference,due_at) values(?,?,?,?,?,?,?,?,?,?,?,clock_timestamp()+make_interval(secs=>?)) returning "
            + COLUMNS.substring("select ".length(), COLUMNS.length() - " from wallet_withdrawals ".length()), ROW, id, wallet, user, account.id(), key, hash, amount, account.bankCode(), account.accountNumber(), account.accountHolder(), reference, latencySeconds);
    }

    public Row find(UUID id) {
        var rows = jdbc.query(COLUMNS + "where id=?", ROW, id);
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }

    public Row lock(UUID id) {
        var rows = jdbc.query(COLUMNS + "where id=? for update", ROW, id);
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }

    public List<Row> of(UUID user, int size) { return jdbc.query(COLUMNS + "where user_id=? order by requested_at desc,id limit ?", ROW, user, size); }

    /** What the buyer already asked to withdraw since midnight (Vietnam time), not counting what the bank refused. */
    public long requestedToday(UUID user) {
        return jdbc.queryForObject("select coalesce(sum(amount),0) from wallet_withdrawals where user_id=? and status<>'FAILED' and requested_at>=date_trunc('day',clock_timestamp() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh'", Long.class, user);
    }

    /** Money that has left the balance but whose transfer is not final yet. */
    public long heldTotal(UUID user) { return jdbc.queryForObject("select coalesce(sum(amount),0) from wallet_withdrawals where user_id=? and status in('PROCESSING','UNKNOWN')", Long.class, user); }

    /** Claims the transfer for the one tick that sends it: true only the first time and only once the bank's answer time has come. */
    public boolean claimSubmission(UUID id) { return jdbc.update("update wallet_withdrawals set submitted_at=clock_timestamp(),version=version+1 where id=? and status='PROCESSING' and submitted_at is null and due_at<=clock_timestamp()", id) > 0; }

    public void markSucceeded(UUID id, String bankTransactionId) {
        jdbc.update("update wallet_withdrawals set status='SUCCEEDED',bank_transaction_id=?,finished_at=clock_timestamp(),failure_code=null,note=null,version=version+1 where id=? and status in('PROCESSING','UNKNOWN')", bankTransactionId, id);
    }

    public void markFailed(UUID id, String code, String note) {
        jdbc.update("update wallet_withdrawals set status='FAILED',failure_code=?,note=?,finished_at=clock_timestamp(),version=version+1 where id=? and status in('PROCESSING','UNKNOWN')", code, note, id);
    }

    public void markUnknown(UUID id, String note) {
        jdbc.update("update wallet_withdrawals set status='UNKNOWN',note=?,last_checked_at=clock_timestamp(),version=version+1 where id=? and status in('PROCESSING','UNKNOWN')", note, id);
    }

    /** Transfers whose time has come: to send, to ask the bank about again (every ten seconds), or sent a minute ago without any answer on record. */
    public List<UUID> due() {
        return jdbc.queryForList("select id from wallet_withdrawals where (status='PROCESSING' and submitted_at is null and due_at<=clock_timestamp()) "
            + "or (status='PROCESSING' and submitted_at<clock_timestamp()-interval '60 seconds') "
            + "or (status='UNKNOWN' and coalesce(last_checked_at,submitted_at)<clock_timestamp()-interval '10 seconds') order by due_at limit 25", UUID.class);
    }
}
