package com.group04.platform.orders.repository;

import com.group04.platform.orders.dto.PayableResponses.Payable;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class PayableRepository {
    private static final String SELECT = "select p.id,p.order_id,o.order_number,p.seller_id,o.seller_name_snapshot,p.goods_amount,p.shipping_fee,p.fee_bps,p.platform_fee,p.net_amount,p.status,p.eligible_at,p.payout_reference,p.paid_out_at,p.seller_shipping_discount from seller_payables p join orders o on o.id=p.order_id ";
    private static final RowMapper<Payable> ROW = (rs, n) -> new Payable(Sql.uuid(rs, "id"), Sql.uuid(rs, "order_id"), rs.getString("order_number"), Sql.uuid(rs, "seller_id"), rs.getString("seller_name_snapshot"),
        Sql.decimal(rs, "goods_amount"), Sql.decimal(rs, "shipping_fee"), rs.getInt("fee_bps"), Sql.decimal(rs, "platform_fee"), Sql.decimal(rs, "net_amount"), rs.getString("status"), Sql.instant(rs, "eligible_at"),
        rs.getString("payout_reference"), Sql.instant(rs, "paid_out_at"), Sql.decimal(rs, "seller_shipping_discount"));

    private final JdbcTemplate jdbc;

    public PayableRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    /** Commission of an order, in SQL: the rate times the goods, but at least the order's floor (auction orders only; direct sales carry a floor of 0) and never more than the goods. */
    public static final String FEE = "least(o.sale_amount, greatest(o.sale_amount*o.platform_fee_bps/10000, o.platform_fee_min))";
    static final String NET = "o.sale_amount-" + FEE + "-o.seller_shipping_discount";
    private static final String NO_PRIOR_RELEASE = "not exists(select 1 from seller_fund_ledger l where l.order_id=o.id and l.entry_type='ORDER_RELEASE')";

    /** Records what the seller is owed once the order is COMPLETED. The money becomes releasable after the trust level's extra hold (holdSeconds, 0 = at once). */
    public boolean recordFor(UUID order, long holdSeconds) {
        return jdbc.update("insert into seller_payables(order_id,seller_id,goods_amount,shipping_fee,fee_bps,platform_fee,net_amount,seller_shipping_discount,status,eligible_at) "
            + "select o.id,o.seller_id,o.sale_amount,o.shipping_fee,o.platform_fee_bps," + FEE + "," + NET + ",o.seller_shipping_discount,'PENDING',clock_timestamp()+?*interval '1 second' "
            + "from orders o where o.id=? and o.status='COMPLETED' and " + NO_PRIOR_RELEASE
            + " and exists(select 1 from payments p where p.order_id=o.id and p.status='SUCCEEDED') on conflict(order_id) do nothing", holdSeconds, order) == 1;
    }

    public List<UUID> missingPayables() {
        return jdbc.queryForList("select o.id from orders o where o.status='COMPLETED' "
            + "and exists(select 1 from payments p where p.order_id=o.id and p.status='SUCCEEDED') "
            + "and not exists(select 1 from seller_payables y where y.order_id=o.id) and " + NO_PRIOR_RELEASE
            + " order by o.completed_at,o.id limit 25", UUID.class);
    }

    public List<Payable> ofSeller(UUID seller) { return jdbc.query(SELECT + "where p.seller_id=? order by p.eligible_at desc,p.id limit 200", ROW, seller); }

    public List<Payable> all(String status) {
        return jdbc.query(SELECT + "where (?::text is null or p.status=?) order by case p.status when 'PENDING' then 0 else 1 end,p.eligible_at,p.id limit 200", ROW, status, status);
    }

    public Payable find(UUID id) {
        var rows = jdbc.query(SELECT + "where p.id=?", ROW, id);
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }

    public Payable lock(UUID id) {
        jdbc.queryForList("select id from seller_payables where id=? for update", UUID.class, id);
        return find(id);
    }

    public int markPaidOut(UUID id, UUID by) {
        return jdbc.update("update seller_payables set status='PAID_OUT',payout_reference='SIM-PAYOUT-'||id,paid_out_at=clock_timestamp(),paid_out_by=?,version=version+1 where id=? and status='PENDING'", by, id);
    }
}
