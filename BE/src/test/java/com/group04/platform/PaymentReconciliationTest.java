package com.group04.platform;

import com.group04.platform.orders.service.OrderService;
import com.group04.platform.payments.service.PaymentService;
import com.group04.platform.support.VnpayScenario;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

@TestPropertySource(properties = "nexus.auction.payment-window-minutes=1")
class PaymentReconciliationTest extends VnpayScenario {
    @Autowired OrderService orders;
    @Autowired PaymentService payments;

    private double secondsToDeadline(String order) { return Double.parseDouble(sql("select extract(epoch from payment_due_at-clock_timestamp()) from orders where id='" + order + "'")); }

    private void waitPastDeadline(String order) { while (secondsToDeadline(order) > -2) sleep(1000); }

    private String ref(JsonNode attempt) { return attempt.path("merchant_reference").asString(); }

    private String orderStatus(String order) { return sql("select status from orders where id='" + order + "'"); }

    private String holds(String order) { return sql("select string_agg(r.status,',') from inventory_reservations r join order_items i on i.id=r.order_item_id where i.order_id='" + order + "'"); }

    private String releases(String order) { return sql("select count(*) from inventory_movements m join inventory_reservations r on r.id=m.reservation_id join order_items i on i.id=r.order_item_id where i.order_id='" + order + "' and m.kind='RELEASE'"); }

    private String vnpAnswer(String ref, String code, String status, String transactionNo, String payDate) {
        QUERY_ANSWERS.put(ref, request -> {
            var m = new HashMap<String, String>();
            m.put("vnp_ResponseId", "r" + ref); m.put("vnp_Command", "querydr"); m.put("vnp_ResponseCode", code); m.put("vnp_Message", "ok"); m.put("vnp_TmnCode", "NEXUSTST"); m.put("vnp_TxnRef", ref);
            m.put("vnp_Amount", "13000000"); m.put("vnp_BankCode", "NCB"); m.put("vnp_PayDate", payDate); m.put("vnp_TransactionNo", transactionNo); m.put("vnp_TransactionType", "01");
            m.put("vnp_TransactionStatus", status); m.put("vnp_OrderInfo", "Thanh toan don"); m.put("vnp_PromotionCode", ""); m.put("vnp_PromotionAmount", "");
            return m;
        });
        return ref;
    }

    @Test
    void moneyThatIsLateByTheProviderClockNeverConfirmsOrRevivesTheOrder() {
        Object[] s = wonAuctionOrder("r01");
        String buyer = (String) s[0], order = (String) s[1];
        String ref = ref(startPayment(buyer, order, key()));
        Instant due = Instant.parse(sql("select to_char(payment_due_at at time zone 'UTC','YYYY-MM-DD\"T\"HH24:MI:SS.US\"Z\"') from orders where id='" + order + "'"));
        var r = ipn(notice(ref, 130000, "00", "00", T + "501", vnTime(due.plusSeconds(20))));
        check("R01 a verified capture whose provider time is after the deadline is acknowledged but the order is NOT confirmed", r.body().path("RspCode").asString().equals("00") && orderStatus(order).equals("AWAITING_PAYMENT"));
        check("R01 it opens a financial review instead of paying the order", sql("select payment_review_status from orders where id='" + order + "'").equals("REQUIRED"));
        waitPastDeadline(order);
        eventually(() -> get("/orders/" + order, buyer), n -> n.path("status").asString().equals("CANCELLED"), 30);
        check("R01 the expiry job then closes the unpaid order: cancelled, its stock released exactly once", orderStatus(order).equals("CANCELLED") && releases(order).equals("1"));
        var again = ipn(notice(ref, 130000, "00", "00", T + "501", vnTime(due.plusSeconds(20))));
        check("R01 a repeated notice neither revives the order nor adds a second release", again.body().path("RspCode").asString().equals("02") && orderStatus(order).equals("CANCELLED") && releases(order).equals("1"));
        JsonNode review = get("/operations/orders/" + order + "/payment-review", support());
        check("R01 staff see the late capture and may refund it (REFUND_ALL), the order stays cancelled", review.path("allowed_decisions").toString().contains("REFUND_ALL"));
    }

    @Test
    void anUnresolvedAttemptKeepsTheOrderAndTheStockUntilItIsReconciled() {
        Object[] s = wonAuctionOrder("r02");
        String buyer = (String) s[0], order = (String) s[1];
        JsonNode attempt = startPayment(buyer, order, key());
        String ref = ref(attempt);
        String paymentId = attempt.path("id").asString();
        var invalid = ipn(notice(ref, 130000, "00", "00", T + "601", null));
        check("R02 a success the backend cannot date becomes UNKNOWN", invalid.body().path("RspCode").asString().equals("00") && sql("select status from payments where id='" + paymentId + "'").equals("UNKNOWN"));
        waitPastDeadline(order);
        sleep(4000);
        check("R02 after the deadline the job does NOT cancel the order or release the stock while the attempt is unresolved", orderStatus(order).equals("AWAITING_PAYMENT") && holds(order).equals("HELD") && releases(order).equals("0"));
        check("R02 the order is not marked as an unpaid violation (no cancellation exists)", sql("select count(*) from orders where id='" + order + "' and status='CANCELLED'").equals("0"));
        QUERY_ANSWERS.remove(ref);
        payments.queryDue(UUID.fromString(paymentId));
        check("R02 a provider error leaves the attempt UNKNOWN and everything held", sql("select status from payments where id='" + paymentId + "'").equals("UNKNOWN") && orderStatus(order).equals("AWAITING_PAYMENT") && holds(order).equals("HELD"));
        Instant created = Instant.parse(sql("select to_char(initiated_at at time zone 'UTC','YYYY-MM-DD\"T\"HH24:MI:SS.US\"Z\"') from payments where id='" + paymentId + "'"));
        vnpAnswer(ref, "00", "00", T + "602", vnTime(created.plusSeconds(3)));
        payments.queryDue(UUID.fromString(paymentId));
        check("R02 a verified on-time answer pays the order although it is reconciled after the deadline", sql("select status from payments where id='" + paymentId + "'").equals("SUCCEEDED") && orderStatus(order).equals("PAID") && sql("select paid_on_time::text from payments where id='" + paymentId + "'").equals("true"));
        for (int i = 0; i < 3; i++) { payments.queryDue(UUID.fromString(paymentId)); orders.expire(UUID.fromString(order)); }
        check("R02 repeated queries and expiry runs (a restart) change nothing: still PAID, hold confirmed, never released", orderStatus(order).equals("PAID") && !holds(order).contains("RELEASED") && releases(order).equals("0"));
    }

    @Test
    void onlyAVerifiedUnpaidAnswerLetsTheJobCancelAndLateMoneyAfterThatGoesToReview() {
        Object[] s = wonAuctionOrder("r03");
        String buyer = (String) s[0], order = (String) s[1];
        JsonNode attempt = startPayment(buyer, order, key());
        String ref = ref(attempt), paymentId = attempt.path("id").asString();
        var invalid = ipn(notice(ref, 130000, "00", "00", T + "701", "bad"));
        check("R03 the attempt is UNKNOWN first", sql("select status from payments where id='" + paymentId + "'").equals("UNKNOWN") && invalid.status() == 200);
        vnpAnswer(ref, "91", "", "", "");
        payments.queryDue(UUID.fromString(paymentId));
        check("R03 a verified 'no such transaction' answer resolves the attempt as FAILED", sql("select status from payments where id='" + paymentId + "'").equals("FAILED"));
        waitPastDeadline(order);
        eventually(() -> get("/orders/" + order, buyer), n -> n.path("status").asString().equals("CANCELLED"), 30);
        check("R03 now (and only now) the job cancels the unpaid order and releases the stock exactly once", releases(order).equals("1"));
        for (int i = 0; i < 3; i++) orders.expire(UUID.fromString(order));
        check("R03 running the job again releases nothing more", releases(order).equals("1"));
        var late = ipn(notice(ref, 130000, "00", "00", T + "702", vnTime(Instant.now())));
        check("R03 money that turns up after the cancellation is recorded for review and does not revive the order", orderStatus(order).equals("CANCELLED") && sql("select payment_review_status from orders where id='" + order + "'").equals("REQUIRED") && late.status() == 200
            && releases(order).equals("1"));
    }

    @Test
    void aCallbackRacingTheExpiryJobAndTheQueryJobLeavesOneConsistentOutcome() throws Exception {
        Object[] s = wonAuctionOrder("r04");
        String buyer = (String) s[0], order = (String) s[1];
        JsonNode attempt = startPayment(buyer, order, key());
        String ref = ref(attempt), paymentId = attempt.path("id").asString();
        Instant created = Instant.parse(sql("select to_char(initiated_at at time zone 'UTC','YYYY-MM-DD\"T\"HH24:MI:SS.US\"Z\"') from payments where id='" + paymentId + "'"));
        String payDate = vnTime(created.plusSeconds(3));
        vnpAnswer(ref, "00", "00", T + "801", payDate);
        waitPastDeadline(order);
        ExecutorService pool = Executors.newFixedThreadPool(6);
        List<Future<Object>> calls = new ArrayList<>();
        calls.add(pool.submit((Callable<Object>) () -> ipn(notice(ref, 130000, "00", "00", T + "801", payDate)).status()));
        calls.add(pool.submit((Callable<Object>) () -> ipn(notice(ref, 130000, "00", "00", T + "801", payDate)).status()));
        for (int i = 0; i < 2; i++) calls.add(pool.submit((Callable<Object>) () -> { payments.queryDue(UUID.fromString(paymentId)); return 0; }));
        for (int i = 0; i < 2; i++) calls.add(pool.submit((Callable<Object>) () -> { orders.expire(UUID.fromString(order)); return 0; }));
        for (var call : calls) call.get();
        pool.shutdown();
        check("R04 two identical IPNs, two reconciliation queries and two expiry runs at once: exactly one capture, the order is PAID", sql("select count(*) from payments where order_id='" + order + "' and status='SUCCEEDED'").equals("1")
            && orderStatus(order).equals("PAID"));
        check("R04 no extra capture, no review, the stock is confirmed and never released", sql("select payment_review_status from orders where id='" + order + "'").equals("NONE") && !holds(order).contains("RELEASED") && releases(order).equals("0")
            && sql("select count(*) from payment_events where order_id='" + order + "' and kind='EXTRA_CAPTURE'").equals("0"));
    }
}
