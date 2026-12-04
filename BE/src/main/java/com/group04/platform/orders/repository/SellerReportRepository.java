package com.group04.platform.orders.repository;

import com.group04.platform.orders.dto.SellerReportDtos.Item;
import com.group04.platform.orders.dto.SellerReportDtos.Row;
import com.group04.platform.orders.dto.SellerReportDtos.Totals;
import com.group04.platform.platform.jdbc.Sql;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class SellerReportRepository {
    private static final String BASE = """
        with sold as (
          select o.id,o.order_number,o.status,o.paid_at,
                 o.sale_amount gross,
                 @FEE@ fee,
                 o.seller_shipping_discount shipping_subsidy,
                 @SALE_REFUND@ refund,
                 (select coalesce(sum(i.quantity),0) from order_items i where i.order_id=o.id) item_count,
                 y.released_at,y.released_amount,
                 (o.payment_review_status='REQUIRED'
                   or exists(select 1 from order_cases c where c.order_id=o.id and c.status<>'RESOLVED')
                   or @SALE_REFUND_OPEN@ or @OPEN_HOLD@) blocked
          from orders o left join seller_payables y on y.order_id=o.id
          where o.seller_id=? and o.status in('PAID','PREPARING','IN_DELIVERY','DELIVERED','COMPLETED') and o.paid_at is not null
            and o.paid_at>=? and o.paid_at<?
            and exists(select 1 from payments p where p.order_id=o.id and p.status='SUCCEEDED')) """.replace("@OPEN_HOLD@", PayoutControlRepository.OPEN_HOLD).replace("@FEE@", PayableRepository.FEE).replace("@SALE_REFUND@", SellerFundsRepository.SALE_REFUND).replace("@SALE_REFUND_OPEN@", SellerFundsRepository.SALE_REFUND_OPEN);

    private final JdbcTemplate jdbc;

    public SellerReportRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public Totals totals(UUID seller, Instant from, Instant to) {
        return jdbc.queryForObject(BASE + "select count(*) orders,coalesce(sum(item_count),0) items,coalesce(sum(gross),0) gross,coalesce(sum(fee),0) fee,coalesce(sum(refund),0) refund,"
            + "coalesce(sum(greatest(gross-fee-refund-shipping_subsidy,0)),0) net,coalesce(sum(shipping_subsidy),0) shipping_subsidy,coalesce(sum(released_amount),0) released from sold",
            (rs, n) -> new Totals(rs.getInt("orders"), rs.getInt("items"), Sql.decimal(rs, "gross"), Sql.decimal(rs, "fee"), Sql.decimal(rs, "refund"), Sql.decimal(rs, "net"),
                Sql.decimal(rs, "released"), Sql.decimal(rs, "shipping_subsidy")),
            seller, Timestamp.from(from), Timestamp.from(to));
    }

    public long count(UUID seller, Instant from, Instant to) {
        return jdbc.queryForObject(BASE + "select count(*) from sold", Long.class, seller, Timestamp.from(from), Timestamp.from(to));
    }

    public List<Row> rows(UUID seller, Instant from, Instant to, int page, int size) {
        var rows = jdbc.query(BASE + "select * from sold order by paid_at desc,id limit ? offset ?", (rs, n) -> {
            long gross = rs.getLong("gross"), fee = rs.getLong("fee"), refund = rs.getLong("refund"), shipping = rs.getLong("shipping_subsidy");
            Instant released = Sql.instant(rs, "released_at");
            String state = released != null ? "RELEASED" : rs.getBoolean("blocked") ? "HELD" : "PENDING";
            return new Row(Sql.uuid(rs, "id"), rs.getString("order_number"), rs.getString("status"), Sql.instant(rs, "paid_at"), List.of(), rs.getInt("item_count"), Long.toString(gross), Long.toString(fee), Long.toString(refund),
                Long.toString(Math.max(gross - fee - refund - shipping, 0)), state, released, Long.toString(shipping));
        }, seller, Timestamp.from(from), Timestamp.from(to), size, (long) page * size);
        return rows.stream().map(r -> new Row(r.orderId(), r.orderNumber(), r.orderStatus(), r.paidAt(), items(r.orderId()), r.itemCount(), r.gross(), r.fee(), r.refund(), r.net(),
            r.moneyState(), r.releasedAt(), r.shippingSubsidy())).toList();
    }

    private List<Item> items(UUID order) {
        return jdbc.query("select product_id,product_title_snapshot,sku_snapshot,quantity,unit_price_snapshot from order_items where order_id=? order by line_number",
            (rs, n) -> new Item(Sql.uuid(rs, "product_id"), rs.getString("product_title_snapshot"), rs.getString("sku_snapshot"), rs.getInt("quantity"), Long.toString(rs.getLong("unit_price_snapshot"))), order);
    }
}
