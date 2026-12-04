package com.group04.platform;

import com.group04.platform.support.VnpayScenario;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/**
 * Upgraded data: orders that still carry open attempts of the old simulator. In the VNPAY sandbox runtime those attempts are retired (FAILED, SIMULATION_RETIRED, history kept) so that real money keeps
 * working under the unchanged database invariants: a real capture pays the order without a bogus review, a cancellation releases the stock, and real unresolved money still blocks.
 */
class LegacyTransitionTest extends VnpayScenario {
    private static int legacy;

    private void legacyAttempt(String order, String status, int number) {
        exec("insert into payments(id,order_id,attempt_number,request_key,request_hash,provider_code,provider_mode,merchant_reference,requested_amount,status,dispatched_at,reconciliation_due_at) "
            + "select gen_random_uuid(),'" + order + "'," + number + ",'legacy-" + run + "-" + (++legacy) + "',repeat('f',64),'NEXUS_PAYMENT_SIMULATOR','SIMULATED','LEGACY-" + run + "-" + legacy + "',total_amount,'" + status
            + "',clock_timestamp(),clock_timestamp()+interval '5 minutes' from orders where id='" + order + "'");
    }

    private String releases(String order) {
        return sql("select count(*) from inventory_movements m join inventory_reservations r on r.id=m.reservation_id join order_items i on i.id=r.order_item_id where i.order_id='" + order + "' and m.kind='RELEASE'");
    }

    private void legacyOpenThenRealCapture(String label, Object[] s) {
        String buyer = (String) s[0], order = (String) s[1], seller = (String) s[2];
        legacyAttempt(order, "PENDING", 1);
        legacyAttempt(order, "UNKNOWN", 2);
        JsonNode attempt = startPayment(buyer, order, key());
        String ref = attempt.path("merchant_reference").asString();
        String total = sql("select total_amount from orders where id='" + order + "'");
        check(label + " a real sandbox attempt starts although the old simulator left an open one", attempt.path("provider_mode").asString().equals("SANDBOX"));
        var paid = ipn(notice(ref, Long.parseLong(total), "00", "00", T + "lt" + (++legacy), vnTime(java.time.Instant.now())));
        check(label + " the signed capture pays the order", paid.body().path("RspCode").asString().equals("00"), paid.body().toString());
        check(label + " the order is PAID with NO financial review", sql("select status||'/'||payment_review_status from orders where id='" + order + "'").equals("PAID/NONE"));
        check(label + " the old attempts are retired, not deleted: FAILED / SIMULATION_RETIRED, still SIMULATED", sql("select count(*) from payments where order_id='" + order + "' and provider_mode='SIMULATED' and status='FAILED' and failure_code='SIMULATION_RETIRED'").equals("2")
            && sql("select count(*) from payments where order_id='" + order + "'").equals("3"));
        check(label + " each retirement is audited and no capture or credit was invented for them", sql("select count(*) from audit_logs where order_id='" + order + "' and action='PAYMENT.SIMULATION_RETIRED'").equals("2")
            && sql("select count(*) from payments where order_id='" + order + "' and status='SUCCEEDED'").equals("1"));
        post("/seller/orders/" + order + "/prepare", seller, null);
        var ship = handOver(seller, order);
        carrier(ship.path("id").asString(), "DELIVERED");
        post("/orders/" + order + "/confirm-receipt", buyer, null);
        JsonNode funds = eventually(() -> get("/seller/funds", seller), n -> n.path("ledger").size() >= 1, 20);
        check(label + " the order completes and the Seller is released exactly once", funds.path("ledger").size() == 1 && sql("select count(*) from seller_fund_ledger where order_id='" + order + "'").equals("1")
            && sql("select status from orders where id='" + order + "'").equals("COMPLETED"));
    }

    @Test
    void anOldOpenAttemptDoesNotStopARealCaptureOfAFixedPriceOrder() { legacyOpenThenRealCapture("LT1", orderAwaitingPayment("lt1")); }

    @Test
    void anOldOpenAttemptDoesNotStopARealCaptureOfAnAuctionWinnerOrder() { legacyOpenThenRealCapture("LT2", wonAuctionOrder("lt2")); }

    @Test
    void anUnpaidOrderWithOnlyOldSimulatedAttemptsCanBeCancelledAndItsStockIsReleasedOnce() {
        Object[] s = orderAwaitingPayment("lt3");
        String buyer = (String) s[0], order = (String) s[1];
        legacyAttempt(order, "PENDING", 1);
        legacyAttempt(order, "UNKNOWN", 2);
        var cancelled = raw("POST", "/orders/" + order + "/cancel", buyer, null, null, null);
        check("LT3 the Buyer can cancel it", cancelled.status() == 200, cancelled.status() + " " + cancelled.code());
        check("LT3 the order is CANCELLED and the held stock was released exactly once", sql("select status from orders where id='" + order + "'").equals("CANCELLED") && releases(order).equals("1"));
        check("LT3 the old attempts stay as history (FAILED / SIMULATION_RETIRED), nothing was captured", sql("select count(*) from payments where order_id='" + order + "' and failure_code='SIMULATION_RETIRED' and status='FAILED'").equals("2")
            && sql("select count(*) from payments where order_id='" + order + "' and status='SUCCEEDED'").equals("0"));
        check("LT3 cancelling again changes nothing", raw("POST", "/orders/" + order + "/cancel", buyer, null, null, null).status() == 200 && releases(order).equals("1"));
    }

    @Test
    void realUnresolvedSandboxMoneyStillBlocksAndIsNeverRetired() {
        Object[] s = orderAwaitingPayment("lt4");
        String buyer = (String) s[0], order = (String) s[1];
        legacyAttempt(order, "PENDING", 1);
        JsonNode real = startPayment(buyer, order, key());
        String id = real.path("id").asString();
        exec("update payments set status='UNKNOWN' where id='" + id + "'");
        var blocked = raw("POST", "/orders/" + order + "/cancel", buyer, null, null, null);
        check("LT4 a real SANDBOX attempt in UNKNOWN still blocks cancellation (409 PAYMENT_UNKNOWN)", blocked.status() == 409 && blocked.code().equals("PAYMENT_UNKNOWN"), blocked.status() + " " + blocked.code());
        var another = raw("POST", "/orders/" + order + "/payments", buyer, null, key(), null);
        check("LT4 and a new attempt is refused too", another.status() == 409 && another.code().equals("PAYMENT_UNKNOWN"), another.status() + " " + another.code());
        check("LT4 the real attempt was not touched; the order still holds its stock", sql("select status from payments where id='" + id + "'").equals("UNKNOWN") && sql("select status from orders where id='" + order + "'").equals("AWAITING_PAYMENT") && releases(order).equals("0"));
        check("LT4 no SANDBOX attempt was ever retired", sql("select count(*) from payments where provider_mode='SANDBOX' and failure_code='SIMULATION_RETIRED'").equals("0"));
    }
}
