package com.group04.platform.orders.repository;

import com.group04.platform.orders.dto.SellerFundsResponses.Funds;
import com.group04.platform.orders.dto.SellerFundsResponses.LedgerLine;
import com.group04.platform.platform.jdbc.Sql;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class SellerFundsRepository {
    public record Balances(long available, long withdrawing, long withdrawn) {}
    public record Due(UUID payableId, UUID orderId, UUID sellerId, long goods, long fee, long net) {}

    private static final RowMapper<LedgerLine> LINE = (rs, n) -> new LedgerLine(Sql.uuid(rs, "id"), rs.getString("entry_type"), Long.toString(rs.getLong("amount")), Sql.uuid(rs, "order_id"), Sql.uuid(rs, "withdrawal_id"),
        Long.toString(rs.getLong("available_after")), Long.toString(rs.getLong("withdrawing_after")), Long.toString(rs.getLong("withdrawn_after")), Sql.instant(rs, "created_at"));

    private final JdbcTemplate jdbc;

    public SellerFundsRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public static final String NOT_SALE_REFUND = "f.reason_code in ('EXTRA_CAPTURE','LATE_CAPTURE')";

    public static final String SALE_REFUND = "least(o.total_amount-o.shipping_fee, coalesce((select sum(f.amount*(o.total_amount-o.shipping_fee)/o.total_amount) from refunds f "
        + "where f.order_id=o.id and f.status='SUCCEEDED' and not (" + NOT_SALE_REFUND + ")),0))";

    public static final String SALE_REFUND_OPEN = "exists(select 1 from refunds f where f.order_id=o.id and f.status in('REQUESTED','PROCESSING','UNKNOWN') and not (" + NOT_SALE_REFUND + "))";

    private static final String HOLD = """
        case
          when o.status<>'COMPLETED' then 'ORDER_NOT_COMPLETED'
          when o.payment_review_status='REQUIRED' then 'PAYMENT_REVIEW'
          when exists(select 1 from order_cases c where c.order_id=o.id and c.status<>'RESOLVED') then 'OPEN_CASE'
          when @SALE_REFUND_OPEN@ then 'REFUND_PENDING'
          when @OPEN_HOLD@ then 'STAFF_HOLD'
          when exists(select 1 from payments p where p.order_id=o.id and p.status in('INITIATED','PENDING','UNKNOWN')) then 'PAYMENT_UNRESOLVED'
          when not exists(select 1 from payments p where p.order_id=o.id and p.status='SUCCEEDED') then 'NO_VERIFIED_PAYMENT'
          else null end""".replace("@SALE_REFUND_OPEN@", SALE_REFUND_OPEN).replace("@OPEN_HOLD@", PayoutControlRepository.OPEN_HOLD);

    public List<UUID> unreleasedPayables() {
        return jdbc.queryForList("select y.id from seller_payables y join orders o on o.id=y.order_id where y.released_at is null and y.status='PENDING' and y.eligible_at<=clock_timestamp() and (" + HOLD + ") is null order by y.eligible_at,y.id limit 25", UUID.class);
    }

    public UUID orderOfUnreleased(UUID payable) {
        var rows = jdbc.queryForList("select order_id from seller_payables where id=? and released_at is null and status='PENDING'", UUID.class, payable);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public Due lockUnreleased(UUID payable) {
        var rows = jdbc.query("select id,order_id,seller_id,goods_amount,platform_fee,net_amount from seller_payables where id=? and released_at is null and status='PENDING' for update",
            (rs, n) -> new Due(Sql.uuid(rs, "id"), Sql.uuid(rs, "order_id"), Sql.uuid(rs, "seller_id"), rs.getLong("goods_amount"), rs.getLong("platform_fee"), rs.getLong("net_amount")), payable);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public String holdReason(UUID order) {
        var rows = jdbc.queryForList("select (" + HOLD + ") reason from orders o where o.id=?", String.class, order);
        return rows.isEmpty() ? "ORDER_MISSING" : rows.getFirst();
    }

    public long refundedAmount(UUID order) { return jdbc.queryForObject("select " + SALE_REFUND + " from orders o where o.id=?", Long.class, order); }

    public void markReleased(UUID payable, long refund, long released) {
        jdbc.update("update seller_payables set refund_amount=?,released_amount=?,released_at=clock_timestamp(),version=version+1 where id=? and released_at is null", refund, released, payable);
    }

    public Balances lockFunds(UUID seller) {
        jdbc.update("insert into seller_funds(seller_id) values(?) on conflict (seller_id) do nothing", seller);
        return jdbc.queryForObject("select available,withdrawing,withdrawn from seller_funds where seller_id=? for update", (rs, n) -> new Balances(rs.getLong(1), rs.getLong(2), rs.getLong(3)), seller);
    }

    public void setFunds(UUID seller, Balances b) {
        jdbc.update("update seller_funds set available=?,withdrawing=?,withdrawn=?,version=version+1,updated_at=clock_timestamp() where seller_id=?", b.available(), b.withdrawing(), b.withdrawn(), seller);
    }

    public boolean addLedger(UUID seller, String type, long amount, UUID order, UUID withdrawal, String reference, Balances after) {
        return jdbc.update("insert into seller_fund_ledger(seller_id,entry_type,amount,order_id,withdrawal_id,reference,available_after,withdrawing_after,withdrawn_after) values(?,?,?,?,?,?,?,?,?) on conflict (reference) do nothing",
            seller, type, amount, order, withdrawal, reference, after.available(), after.withdrawing(), after.withdrawn()) == 1;
    }

    public record Entry(String type, long amount) {}

    /** A ledger line by its unique reference (idempotent replays of purchases and releases). */
    public Entry ledgerByReference(String reference) {
        var rows = jdbc.query("select entry_type,amount from seller_fund_ledger where reference=?", (rs, n) -> new Entry(rs.getString("entry_type"), rs.getLong("amount")), reference);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public Balances balances(UUID seller) {
        var rows = jdbc.query("select available,withdrawing,withdrawn from seller_funds where seller_id=?", (rs, n) -> new Balances(rs.getLong(1), rs.getLong(2), rs.getLong(3)), seller);
        return rows.isEmpty() ? new Balances(0, 0, 0) : rows.getFirst();
    }

    public long[] pendingAndHeld(UUID seller) {
        return jdbc.queryForObject("""
            select coalesce(sum(case when blocked then net else 0 end),0), coalesce(sum(case when not blocked then net else 0 end),0) from (
              select greatest((o.total_amount-o.shipping_fee)-@FEE@ - @SALE_REFUND@, 0) net,
                     (o.payment_review_status='REQUIRED'
                       or exists(select 1 from order_cases c where c.order_id=o.id and c.status<>'RESOLVED')
                       or @SALE_REFUND_OPEN@ or @OPEN_HOLD@) blocked
              from orders o
              where o.seller_id=? and exists(select 1 from payments p where p.order_id=o.id and p.status='SUCCEEDED')
                and (o.status in('PAID','PREPARING','IN_DELIVERY','DELIVERED')
                     or (o.status='COMPLETED' and not exists(select 1 from seller_payables y where y.order_id=o.id and (y.released_at is not null or y.status='PAID_OUT')))) ) x""".replace("@FEE@", PayableRepository.FEE).replace("@SALE_REFUND@", SALE_REFUND).replace("@SALE_REFUND_OPEN@", SALE_REFUND_OPEN).replace("@OPEN_HOLD@", PayoutControlRepository.OPEN_HOLD),
            (rs, n) -> new long[] {rs.getLong(1), rs.getLong(2)}, seller);
    }

    public Funds funds(UUID seller) {
        Balances b = balances(seller);
        long[] pending = pendingAndHeld(seller);
        return new Funds("VND", Long.toString(pending[1]), Long.toString(pending[0]), Long.toString(b.available()), Long.toString(b.withdrawing()), Long.toString(b.withdrawn()), true, Instant.now());
    }

    public List<LedgerLine> ledger(UUID seller, int limit) {
        return jdbc.query("select id,entry_type,amount,order_id,withdrawal_id,available_after,withdrawing_after,withdrawn_after,created_at from seller_fund_ledger where seller_id=? order by seq desc limit ?", LINE, seller, limit);
    }
}
