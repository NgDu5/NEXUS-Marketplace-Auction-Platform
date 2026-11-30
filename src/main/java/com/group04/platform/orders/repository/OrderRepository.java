package com.group04.platform.orders.repository;

import com.group04.platform.identity.model.DeliveryTarget;
import com.group04.platform.orders.model.LockedOrder;
import com.group04.platform.orders.model.SellerProblem;
import com.group04.platform.orders.model.ShipmentView;
import com.group04.platform.orders.dto.OrderResponses.Invoice;
import com.group04.platform.orders.dto.OrderResponses.InvoiceLine;
import com.group04.platform.orders.dto.OrderResponses.InvoiceOrder;
import com.group04.platform.orders.dto.OrderResponses.OrderItem;
import com.group04.platform.orders.dto.OrderResponses.OrderRow;
import com.group04.platform.orders.dto.OrderResponses.OrderSummary;
import com.group04.platform.orders.dto.OrderResponses.PaymentAttempt;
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
public class OrderRepository {
    public record CheckoutKeyRow(UUID id, String requestHash) {}

    private static final RowMapper<OrderRow> ORDER_ROW = (rs, n) -> new OrderRow(Sql.uuid(rs, "id"), rs.getString("order_number"), Sql.uuid(rs, "buyer_id"), Sql.uuid(rs, "seller_id"), rs.getString("source"),
        Sql.uuid(rs, "auction_id"), rs.getString("checkout_key"), rs.getString("request_hash"), rs.getString("status"), rs.getString("payment_review_status"), rs.getString("payment_review_reason"),
        Sql.instant(rs, "payment_review_opened_at"), Sql.decimal(rs, "total_amount"), Sql.decimal(rs, "shipping_fee"), rs.getString("shipping_quote_reference"), Sql.instant(rs, "payment_due_at"),
        rs.getString("recipient_name"), rs.getString("recipient_phone"), rs.getString("delivery_address"), rs.getString("delivery_country"), Sql.uuid(rs, "pickup_address_id"),
        rs.getString("pickup_contact_name_snapshot"), rs.getString("pickup_contact_phone_snapshot"), rs.getString("pickup_address_snapshot"), Sql.instant(rs, "paid_at"), Sql.instant(rs, "completed_at"),
        Sql.instant(rs, "cancelled_at"), rs.getString("cancel_reason"), Sql.integer(rs, "version"), Sql.instant(rs, "created_at"), rs.getString("seller_name_snapshot"),
        Sql.instant(rs, "delivered_at"), Sql.instant(rs, "receipt_due_at"), Sql.instant(rs, "handoff_due_at"), Sql.instant(rs, "refunded_at"),
        Sql.decimal(rs, "goods_amount"), Sql.decimal(rs, "discount_amount"), Sql.decimal(rs, "shipping_discount"), Sql.decimal(rs, "seller_discount"), Sql.decimal(rs, "seller_shipping_discount"));
    private static final RowMapper<OrderSummary> SUMMARY_ROW = (rs, n) -> new OrderSummary(Sql.uuid(rs, "id"), rs.getString("order_number"), Sql.uuid(rs, "buyer_id"), Sql.uuid(rs, "seller_id"),
        rs.getString("seller_name_snapshot"), rs.getString("source"), Sql.uuid(rs, "auction_id"), rs.getString("status"), rs.getString("payment_review_status"), Sql.decimal(rs, "total_amount"),
        Sql.decimal(rs, "shipping_fee"), Sql.instant(rs, "created_at"), Sql.instant(rs, "payment_due_at"), Sql.instant(rs, "paid_at"), Sql.instant(rs, "completed_at"), rs.getString("recipient_name"),
        rs.getString("first_title"), rs.getString("first_image"), rs.getString("first_sku"), rs.getString("item_count"), rs.getString("delivery_status"), rs.getString("shipment_request_status"),
        rs.getString("tracking_code"), rs.getString("payment_status"), Sql.decimal(rs, "goods_amount"), Sql.decimal(rs, "discount_amount"), Sql.decimal(rs, "shipping_discount"), Sql.decimal(rs, "seller_discount"));
    private static final RowMapper<ShipmentView> SHIPMENT_ROW = (rs, n) -> new ShipmentView(Sql.uuid(rs, "id"), Sql.uuid(rs, "order_id"), rs.getString("carrier_code"), rs.getString("provider_mode"),
        rs.getString("request_reference"), rs.getString("request_hash"), rs.getString("tracking_code"), rs.getString("request_status"), rs.getString("delivery_status"), Sql.instant(rs, "carrier_event_at"),
        Sql.instant(rs, "last_synced_at"), Sql.instant(rs, "handed_over_at"), Sql.instant(rs, "delivered_at"), Sql.integer(rs, "version"), Sql.instant(rs, "created_at"), Sql.instant(rs, "updated_at"), rs.getString("carrier_status"), rs.getString("failure_reason"));
    private static final RowMapper<Invoice> INVOICE_ROW = (rs, n) -> new Invoice(Sql.uuid(rs, "id"), Sql.uuid(rs, "order_id"), rs.getString("invoice_number"), rs.getString("document_kind"),
        Sql.instant(rs, "issued_at"), rs.getString("seller_name_snapshot"), rs.getString("buyer_name_snapshot"), rs.getString("seller_address_snapshot"), rs.getString("buyer_address_snapshot"));
    private static final String SUMMARY = "select o.id,o.order_number,o.buyer_id,o.seller_id,o.seller_name_snapshot,o.source,o.auction_id,o.status,o.payment_review_status,o.total_amount,o.shipping_fee,o.goods_amount,o.discount_amount,o.shipping_discount,o.seller_discount,o.created_at,o.payment_due_at,o.paid_at,o.completed_at,o.recipient_name,(select i.product_title_snapshot from order_items i where i.order_id=o.id order by i.line_number limit 1) first_title,(select i.image_ref_snapshot from order_items i where i.order_id=o.id order by i.line_number limit 1) first_image,(select i.sku_snapshot from order_items i where i.order_id=o.id order by i.line_number limit 1) first_sku,(select coalesce(sum(i.quantity),0) from order_items i where i.order_id=o.id) item_count,s.delivery_status,s.request_status shipment_request_status,s.tracking_code,(select p.status from payments p where p.order_id=o.id order by p.attempt_number desc limit 1) payment_status from orders o left join shipments s on s.order_id=o.id where ";

    private final JdbcTemplate jdbc;

    public OrderRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public List<OrderSummary> summaries(String scope, UUID user, String q, String status, int page, int size) {
        var sql = new StringBuilder(SUMMARY).append("(");
        var args = new java.util.ArrayList<Object>();
        switch (scope) {
            case "buyer" -> { sql.append("o.buyer_id=?"); args.add(user); }
            case "seller" -> { sql.append("o.seller_id=?"); args.add(user); }
            case "either" -> { sql.append("(o.buyer_id=? or o.seller_id=?)"); args.add(user); args.add(user); }
            default -> sql.append("true");
        }
        if (status != null) { sql.append(" and o.status=?"); args.add(status); }
        if (q != null) {
            sql.append(" and (o.order_number ilike ? or exists(select 1 from order_items i where i.order_id=o.id and unaccent(i.product_title_snapshot) ilike unaccent(?))");
            args.add("%" + q + "%"); args.add("%" + q + "%");
            if (scope.equals("all")) { sql.append(" or exists(select 1 from users b where b.id=o.buyer_id and b.email ilike ?)"); args.add("%" + q + "%"); }
            sql.append(")");
        }
        sql.append(") order by o.created_at desc,o.id limit ? offset ?");
        args.add(size); args.add(page * size);
        return jdbc.query(sql.toString(), SUMMARY_ROW, args.toArray());
    }
    public OrderRow row(UUID id) { return one(jdbc.query("select * from orders where id=?", ORDER_ROW, id)); }

    public List<OrderItem> items(UUID order) {
        return jdbc.query("select * from order_items where order_id=? order by line_number", (rs, n) -> new OrderItem(Sql.uuid(rs, "id"), Sql.uuid(rs, "order_id"), Sql.uuid(rs, "product_id"),
            Sql.integer(rs, "line_number"), Sql.integer(rs, "quantity"), rs.getString("sku_snapshot"), rs.getString("product_title_snapshot"), rs.getString("product_description_snapshot"),
            rs.getString("condition_snapshot"), rs.getString("image_ref_snapshot"), Sql.decimal(rs, "unit_price_snapshot"), Sql.integer(rs, "product_version_snapshot")), order);
    }

    public List<PaymentAttempt> payments(UUID order) {
        return jdbc.query("select id,status,requested_amount,confirmed_amount,provider_mode,merchant_reference,initiated_at,reconciliation_due_at from payments where order_id=? order by attempt_number",
            (rs, n) -> new PaymentAttempt(Sql.uuid(rs, "id"), rs.getString("status"), Sql.decimal(rs, "requested_amount"), Sql.decimal(rs, "confirmed_amount"), rs.getString("provider_mode"),
                rs.getString("merchant_reference"), Sql.instant(rs, "initiated_at"), Sql.instant(rs, "reconciliation_due_at")), order);
    }

    public ShipmentView shipment(UUID order) { return nullable(jdbc.query("select * from shipments where order_id=?", SHIPMENT_ROW, order)); }

    public Invoice invoice(UUID order) { return nullable(jdbc.query("select * from invoices where order_id=?", INVOICE_ROW, order)); }

    public InvoiceOrder invoiceOrder(UUID order) {
        return one(jdbc.query("select order_number,total_amount,shipping_fee,recipient_name,recipient_phone,delivery_address,pickup_address_snapshot,"
                + "discount_amount,seller_discount,shipping_discount,seller_shipping_discount from orders where id=?",
            (rs, n) -> new InvoiceOrder(rs.getString("order_number"), Sql.decimal(rs, "total_amount"), Sql.decimal(rs, "shipping_fee"), rs.getString("recipient_name"), rs.getString("recipient_phone"),
                rs.getString("delivery_address"), rs.getString("pickup_address_snapshot"), Sql.decimal(rs, "discount_amount"), Sql.decimal(rs, "seller_discount"),
                Sql.decimal(rs, "shipping_discount"), Sql.decimal(rs, "seller_shipping_discount")), order));
    }

    public List<InvoiceLine> invoiceLines(UUID order) {
        return jdbc.query("select sku_snapshot,product_title_snapshot,quantity,unit_price_snapshot from order_items where order_id=? order by line_number",
            (rs, n) -> new InvoiceLine(rs.getString("sku_snapshot"), rs.getString("product_title_snapshot"), Sql.integer(rs, "quantity"), Sql.decimal(rs, "unit_price_snapshot")), order);
    }

    public CheckoutKeyRow findByCheckoutKey(UUID buyer, String key) {
        return nullable(jdbc.query("select id,request_hash from orders where buyer_id=? and checkout_key=?", (rs, n) -> new CheckoutKeyRow(Sql.uuid(rs, "id"), rs.getString("request_hash")), buyer, key));
    }

    public UUID findIdByAuction(UUID auction) {
        var ids = jdbc.queryForList("select id from orders where auction_id=?", UUID.class, auction);
        return ids.isEmpty() ? null : ids.getFirst();
    }

    public void insertHeader(UUID id, UUID buyer, UUID seller, String sellerName, UUID auction, String checkoutKey, String requestHash, long total, long shippingFee, String quoteReference, Instant paymentDue,
                             DeliveryTarget delivery, UUID pickupId, String pickupName, String pickupPhone, String pickupAddress, int platformFeeBps, int platformFeeMin,
                             long discount, long shippingDiscount, long sellerDiscount, long sellerShippingDiscount) {
        jdbc.update("insert into orders(id,order_number,buyer_id,seller_id,seller_name_snapshot,source,auction_id,checkout_key,request_hash,status,payment_review_status,total_amount,shipping_fee,shipping_quote_reference,payment_due_at,recipient_name,recipient_phone,delivery_address,delivery_country,delivery_address_id,delivery_province_code,delivery_province_name,delivery_ward_code,delivery_ward_name,pickup_address_id,pickup_contact_name_snapshot,pickup_contact_phone_snapshot,pickup_address_snapshot,platform_fee_bps,platform_fee_min,discount_amount,shipping_discount,seller_discount,seller_shipping_discount) values(?,?,?,?,?,?,?,?,?,'AWAITING_PAYMENT','NONE',?,?,?,?,?,?,?,'VN',?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            id, "NX-" + id.toString().substring(0, 12).toUpperCase(java.util.Locale.ROOT), buyer, seller, sellerName, auction == null ? "FIXED_PRICE" : "AUCTION", auction, checkoutKey, requestHash, total, shippingFee, quoteReference,
            Timestamp.from(paymentDue), delivery.recipientName(), delivery.recipientPhone(), delivery.fullText(), delivery.addressId(), delivery.provinceCode(), delivery.provinceName(), delivery.wardCode(), delivery.wardName(),
            pickupId, pickupName, pickupPhone, pickupAddress, platformFeeBps, platformFeeMin, discount, shippingDiscount, sellerDiscount, sellerShippingDiscount);
    }

    public UUID insertLine(UUID order, UUID product, int lineNumber, int quantity, String sku, String title, String description, String condition, String image, long unitPrice, int productVersion) {
        return jdbc.queryForObject("insert into order_items(order_id,product_id,line_number,quantity,sku_snapshot,product_title_snapshot,product_description_snapshot,condition_snapshot,image_ref_snapshot,unit_price_snapshot,product_version_snapshot) values(?,?,?,?,?,?,?,?,?,?,?) returning id",
            UUID.class, order, product, lineNumber, quantity, sku, title, description, condition, image, unitPrice, productVersion);
    }

    public LockedOrder lock(UUID order) {
        jdbc.query("select p.id from products p join order_items i on i.product_id=p.id where i.order_id=? order by p.id for update of p", (rs, n) -> Sql.uuid(rs, "id"), order);
        return one(jdbc.query("select id,buyer_id,seller_id,status,payment_review_status,total_amount,payment_due_at,auction_id,receipt_due_at from orders where id=? for update",
            (rs, n) -> new LockedOrder(Sql.uuid(rs, "id"), Sql.uuid(rs, "buyer_id"), Sql.uuid(rs, "seller_id"), rs.getString("status"), rs.getString("payment_review_status"), rs.getLong("total_amount"),
                Sql.instant(rs, "payment_due_at"), Sql.uuid(rs, "auction_id"), Sql.instant(rs, "receipt_due_at")), order));
    }

    public String statusOf(UUID order) { return one(jdbc.queryForList("select status from orders where id=?", String.class, order)); }

    public void markPaid(UUID order) { jdbc.update("update orders set status='PAID',paid_at=clock_timestamp(),handoff_due_at=clock_timestamp()+interval '48 hours',version=version+1 where id=?", order); }

    public int markCompleted(UUID order) { return jdbc.update("update orders set status='COMPLETED',completed_at=clock_timestamp(),version=version+1 where id=? and status='DELIVERED'", order); }

    public int markRefunded(UUID order) { return jdbc.update("update orders set status='REFUNDED',refunded_at=clock_timestamp(),version=version+1 where id=? and status in('IN_DELIVERY','DELIVERED')", order); }

    public int extendHandoff(UUID order) { return jdbc.update("update orders set handoff_due_at=greatest(coalesce(handoff_due_at,clock_timestamp()),clock_timestamp())+interval '24 hours',version=version+1 where id=? and status in('PAID','PREPARING')", order); }

    public boolean hasOpenComplaint(UUID order) { return jdbc.queryForObject("select count(*) from order_cases where order_id=? and case_type='COMPLAINT' and status<>'RESOLVED'", Integer.class, order) > 0; }

    public boolean hasAssignedCase(UUID order, UUID staff) { return jdbc.queryForObject("select count(*) from order_cases where order_id=? and assigned_to=? and status<>'RESOLVED'", Integer.class, order, staff) > 0; }

    public List<UUID> autoCompleteIds() {
        return jdbc.queryForList("select o.id from orders o where o.status='DELIVERED' and o.receipt_due_at<clock_timestamp() and not exists(select 1 from order_cases c where c.order_id=o.id and c.case_type='COMPLAINT' and c.status<>'RESOLVED') order by o.receipt_due_at,o.id limit 25", UUID.class);
    }

    public boolean handedOver(UUID order) { return jdbc.queryForObject("select count(*) from shipments where order_id=? and delivery_status<>'AWAITING_HANDOFF'", Integer.class, order) > 0; }

    public boolean hasPaymentInDoubt(UUID order) {
        return jdbc.queryForObject("select count(*) from payments where order_id=? and (status in('PENDING','UNKNOWN') or (status='INITIATED' and dispatched_at is not null))", Integer.class, order) > 0;
    }

    public List<SellerProblem> sellerProblems() {
        return jdbc.query("select o.id,case when u.status<>'ACTIVE' then 'SELLER_UNAVAILABLE' else 'SELLER_OVERDUE' end case_type,o.order_number from orders o join users u on u.id=o.seller_id where o.status in('PAID','PREPARING') and (u.status<>'ACTIVE' or o.handoff_due_at<clock_timestamp())"
                + " and not exists(select 1 from order_cases c where c.order_id=o.id and c.case_type=case when u.status<>'ACTIVE' then 'SELLER_UNAVAILABLE' else 'SELLER_OVERDUE' end and c.status<>'RESOLVED') order by o.handoff_due_at,o.id limit 25",
            (rs, n) -> new SellerProblem(Sql.uuid(rs, "id"), rs.getString("case_type"), rs.getString("case_type").equals("SELLER_UNAVAILABLE") ? "Tài khoản người bán không còn hoạt động; đơn " + rs.getString("order_number") + " đã trả tiền nhưng chưa bàn giao"
                : "Người bán quá hạn bàn giao đơn " + rs.getString("order_number")));
    }

    public UUID findOverdueCancelledByAuction(UUID auction) {
        var ids = jdbc.queryForList("select id from orders where auction_id=? and status='CANCELLED' and payment_due_at<clock_timestamp()", UUID.class, auction);
        return ids.isEmpty() ? null : ids.getFirst();
    }
    public boolean isVerifiedNonPayment(UUID order) {
        return jdbc.queryForObject("select exists(select 1 from orders o where o.id=? and o.auction_id is not null and o.status='CANCELLED' and o.cancel_reason='Verified unpaid deadline expired' and o.cancelled_at>=o.payment_due_at "
            + "and not exists(select 1 from payments p where p.order_id=o.id and (p.status in('INITIATED','PENDING','UNKNOWN') or (p.status='SUCCEEDED' and coalesce(p.paid_on_time,true)))))", Boolean.class, order);
    }

    public UUID[] parties(UUID order) {
        return one(jdbc.query("select buyer_id,seller_id from orders where id=?", (rs, n) -> new UUID[] {Sql.uuid(rs, "buyer_id"), Sql.uuid(rs, "seller_id")}, order));
    }
    public void markPreparing(UUID order) { jdbc.update("update orders set status='PREPARING',version=version+1 where id=?", order); }

    public void markCancelled(UUID order, String reason) { jdbc.update("update orders set status='CANCELLED',cancelled_at=clock_timestamp(),cancel_reason=?,version=version+1 where id=?", reason, order); }

    /**
     * `ignoreSimulated`: in the VNPAY sandbox runtime an open attempt created by the old simulator can never receive money (its fake callbacks are gone); it stays as history and no longer blocks the order.
     * An attempt that already SUCCEEDED always counts.
     */
    public boolean hasMoneyInFlight(UUID order, boolean ignoreSimulated) {
        return jdbc.queryForObject("select count(*) from payments where order_id=? and ((status in('PENDING','UNKNOWN') and not (?::boolean and provider_mode='SIMULATED')) or (status='SUCCEEDED' and coalesce(paid_on_time,true)) or (status='INITIATED' and dispatched_at is not null and not (?::boolean and provider_mode='SIMULATED')))", Integer.class, order, ignoreSimulated, ignoreSimulated) > 0;
    }

    /**
     * Closes the open attempts the old simulator left on an order (never SANDBOX, never SUCCEEDED): they can no longer receive money, but the database still counts them as unresolved money, which would
     * block cancellation and make a real capture look like an anomaly. They stay as history, FAILED with the local reason SIMULATION_RETIRED (not a statement of any bank).
     */
    public List<UUID> retireSimulated(UUID order) {
        return jdbc.queryForList("update payments set status='FAILED',failure_code='SIMULATION_RETIRED',reconciliation_due_at=null,last_reconciled_at=clock_timestamp(),"
            + "reconciliation_note='Lần thử cũ do bộ mô phỏng tạo, đã đóng khi hệ thống chạy VNPAY sandbox: không có tiền thật và không phải kết quả của ngân hàng.',version=version+1 "
            + "where order_id=? and provider_mode='SIMULATED' and status in('INITIATED','PENDING','UNKNOWN') returning id", UUID.class, order);
    }

    public boolean hasUnresolvedPayment(UUID order, boolean ignoreSimulated) {
        return jdbc.queryForObject("select count(*) from payments where order_id=? and ((status in('INITIATED','PENDING','UNKNOWN') and not (?::boolean and provider_mode='SIMULATED')) or (status='SUCCEEDED' and coalesce(paid_on_time,true)))", Integer.class, order, ignoreSimulated) > 0;
    }

    public List<UUID> expiredUnpaidIds(boolean ignoreSimulated) {
        return jdbc.queryForList("select o.id from orders o where o.status='AWAITING_PAYMENT' and o.payment_due_at<clock_timestamp() and not exists(select 1 from payments p where p.order_id=o.id and ((p.status in('INITIATED','PENDING','UNKNOWN') and not (?::boolean and p.provider_mode='SIMULATED')) or (p.status='SUCCEEDED' and coalesce(p.paid_on_time,true)))) order by o.payment_due_at,o.id limit 25", UUID.class, ignoreSimulated);
    }

    private static <T> T one(List<T> rows) {
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }

    private static <T> T nullable(List<T> rows) { return rows.isEmpty() ? null : rows.getFirst(); }
}
