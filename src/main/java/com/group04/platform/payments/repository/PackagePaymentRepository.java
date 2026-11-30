package com.group04.platform.payments.repository;

import com.group04.platform.platform.jdbc.Sql;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class PackagePaymentRepository {
    public record Row(UUID id, UUID sellerId, String packageCode, long amount, String reference, String status, Instant createdAt) {}

    private static final String COLUMNS = "select id,seller_id,package_code,amount,merchant_reference,status,created_at from seller_package_payments ";
    private static final RowMapper<Row> ROW = (rs, n) -> new Row(Sql.uuid(rs, "id"), Sql.uuid(rs, "seller_id"), rs.getString("package_code"), rs.getLong("amount"), rs.getString("merchant_reference"),
        rs.getString("status"), Sql.instant(rs, "created_at"));

    private final JdbcTemplate jdbc;

    public PackagePaymentRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public Row byKey(UUID seller, String key) { return first(jdbc.query(COLUMNS + "where seller_id=? and request_key=?", ROW, seller, key)); }

    public Row byReference(String reference) { return first(jdbc.query(COLUMNS + "where merchant_reference=?", ROW, reference)); }

    public Row find(UUID id) { return first(jdbc.query(COLUMNS + "where id=?", ROW, id)); }

    public Row lock(UUID id) { return first(jdbc.query(COLUMNS + "where id=? for update", ROW, id)); }

    public void insert(UUID id, UUID seller, String code, long amount, String key, String reference, int reconcileAfterMinutes) {
        jdbc.update("insert into provider_references(reference,flow,subject_id) values(?,'SELLER_PACKAGE',?)", reference, id);
        jdbc.update("insert into seller_package_payments(id,seller_id,package_code,amount,request_key,merchant_reference,status,reconciliation_due_at) values(?,?,?,?,?,?,'PENDING',clock_timestamp()+(? * interval '1 minute'))",
            id, seller, code, amount, key, reference, reconcileAfterMinutes);
    }

    /** One provider transaction pays for one thing only. */
    public boolean claimTransaction(String transaction, UUID id) {
        if (jdbc.update("insert into provider_transactions(provider_code,provider_mode,transaction_id,flow,subject_id) values('VNPAY','SANDBOX',?,'SELLER_PACKAGE',?) on conflict do nothing", transaction, id) > 0) return true;
        return Boolean.TRUE.equals(jdbc.queryForObject("select exists(select 1 from provider_transactions where provider_code='VNPAY' and provider_mode='SANDBOX' and transaction_id=? and flow='SELLER_PACKAGE' and subject_id=?)",
            Boolean.class, transaction, id));
    }

    public void succeeded(UUID id, String transaction) {
        jdbc.update("update seller_package_payments set status='SUCCEEDED',provider_transaction_id=?,verified_at=clock_timestamp(),reconciliation_due_at=null where id=?", transaction, id);
    }

    public void failed(UUID id) { jdbc.update("update seller_package_payments set status='FAILED',reconciliation_due_at=null where id=? and status in('PENDING','UNKNOWN')", id); }

    public void unknown(UUID id) { jdbc.update("update seller_package_payments set status='UNKNOWN',reconciliation_due_at=clock_timestamp()+interval '10 minutes' where id=? and status in('PENDING','UNKNOWN')", id); }

    public List<UUID> due() {
        return jdbc.queryForList("select id from seller_package_payments where status in('PENDING','UNKNOWN') and reconciliation_due_at<clock_timestamp() order by reconciliation_due_at limit 25", UUID.class);
    }

    private static Row first(List<Row> rows) { return rows.isEmpty() ? null : rows.getFirst(); }
}
