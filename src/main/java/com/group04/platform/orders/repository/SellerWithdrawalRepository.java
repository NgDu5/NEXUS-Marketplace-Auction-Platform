package com.group04.platform.orders.repository;

import com.group04.platform.orders.dto.WithdrawalDtos.Withdrawal;
import com.group04.platform.platform.jdbc.Sql;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class SellerWithdrawalRepository {
    public static final String NOTICE = "MÔ PHỎNG — không chuyển tiền thật";
    public record Row(UUID id, UUID sellerId, long amount, String requestHash, String status) {}

    private static final String COLUMNS = "id,seller_id,amount,request_hash,status,provider,demo,provider_reference,failure_reason,created_at,completed_at";
    private static final RowMapper<Withdrawal> VIEW = (rs, n) -> new Withdrawal(Sql.uuid(rs, "id"), Long.toString(rs.getLong("amount")), rs.getString("status"), rs.getString("provider"), rs.getBoolean("demo"), NOTICE,
        rs.getString("provider_reference"), rs.getString("failure_reason"), Sql.instant(rs, "created_at"), Sql.instant(rs, "completed_at"));
    private static final RowMapper<Row> ROW = (rs, n) -> new Row(Sql.uuid(rs, "id"), Sql.uuid(rs, "seller_id"), rs.getLong("amount"), rs.getString("request_hash"), rs.getString("status"));

    private final JdbcTemplate jdbc;

    public SellerWithdrawalRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public Row findByKey(UUID seller, String key) {
        var rows = jdbc.query("select " + COLUMNS + " from seller_withdrawals where seller_id=? and request_key=?", ROW, seller, key);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public UUID insert(UUID seller, long amount, String key, String hash) {
        return jdbc.queryForObject("insert into seller_withdrawals(seller_id,amount,request_key,request_hash,status) values(?,?,?,?,'PROCESSING') returning id", UUID.class, seller, amount, key, hash);
    }

    public UUID sellerOf(UUID id) {
        var rows = jdbc.queryForList("select seller_id from seller_withdrawals where id=?", UUID.class, id);
        if (rows.isEmpty()) throw com.group04.platform.platform.Failure.missing();
        return rows.getFirst();
    }

    public Row lock(UUID id) {
        var rows = jdbc.query("select " + COLUMNS + " from seller_withdrawals where id=? for update", ROW, id);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public void markSubmitted(UUID id) { jdbc.update("update seller_withdrawals set submitted_at=clock_timestamp(),version=version+1 where id=? and status='PROCESSING'", id); }

    public int finish(UUID id, String status, String reference, String reason) {
        return jdbc.update("update seller_withdrawals set status=?,provider_reference=coalesce(?,provider_reference),failure_reason=?,completed_at=case when ? in('SUCCEEDED','FAILED') then clock_timestamp() else null end,version=version+1 "
            + "where id=? and status in('PROCESSING','UNKNOWN')", status, reference, reason, status, id);
    }

    public Withdrawal view(UUID id) { return jdbc.queryForObject("select " + COLUMNS + " from seller_withdrawals where id=?", VIEW, id); }

    public List<Withdrawal> ofSeller(UUID seller) { return jdbc.query("select " + COLUMNS + " from seller_withdrawals where seller_id=? order by created_at desc limit 100", VIEW, seller); }

    public List<UUID> stuckProcessing() {
        return jdbc.queryForList("select id from seller_withdrawals where status='PROCESSING' and created_at<clock_timestamp()-interval '30 seconds' order by created_at limit 25", UUID.class);
    }
}
