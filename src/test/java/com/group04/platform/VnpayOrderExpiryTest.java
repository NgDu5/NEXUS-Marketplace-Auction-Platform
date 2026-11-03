package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.VnpayScenario;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

@TestPropertySource(properties = "nexus.auction.payment-window-minutes=1")
class VnpayOrderExpiryTest extends VnpayScenario {
    private Resp rawStart(String buyer, String order, String key) { return raw("POST", "/orders/" + order + "/payments", buyer, null, key, null); }

    private double secondsToDeadline(String order) { return Double.parseDouble(sql("select extract(epoch from payment_due_at-clock_timestamp()) from orders where id='" + order + "'")); }

    @Test
    void anOrderFarFromItsDeadlineGetsTheStandardFifteenMinuteLink() {
        Object[] s = orderAwaitingPayment("x01");
        JsonNode attempt = startPayment((String) s[0], (String) s[1], key());
        var q = urlParams(attempt.path("payment_url").asString());
        check("X01 expire = create + 15 minutes when the order deadline is far away", minutesBetween(q.get("vnp_CreateDate"), q.get("vnp_ExpireDate")) == 15);
    }

    @Test
    void theLinkNeverOutlivesTheOrderDeadline() {
        Object[] s = wonAuctionOrder("x02");
        String buyer = (String) s[0], order = (String) s[1];
        double left = secondsToDeadline(order);
        JsonNode attempt = startPayment(buyer, order, key());
        var q = urlParams(attempt.path("payment_url").asString());
        long window = secondsBetween(q.get("vnp_CreateDate"), q.get("vnp_ExpireDate"));
        check("X02 with about a minute left on the order the link expires with the order (<= the time left), not after 15 minutes", window <= Math.ceil(left) && window >= left - 5 && window < 15 * 60);
        check("X02 the attempt did not move the order deadline", secondsToDeadline(order) < left);
    }

    @Test
    void aLinkRequestedJustBeforeTheDeadlineExpiresAtTheDeadline() {
        Object[] s = wonAuctionOrder("x03");
        String buyer = (String) s[0], order = (String) s[1];
        while (secondsToDeadline(order) > 25) sleep(500);
        JsonNode attempt = startPayment(buyer, order, key());
        var q = urlParams(attempt.path("payment_url").asString());
        long window = secondsBetween(q.get("vnp_CreateDate"), q.get("vnp_ExpireDate"));
        check("X03 about 25 seconds before the deadline the link is valid for at most about 25 seconds", window >= 15 && window <= 26);
    }

    @Test
    void resumingKeepsTheOriginalWindowAndIsRefusedOnceItIsOver() {
        Object[] s = wonAuctionOrder("x04");
        String buyer = (String) s[0], order = (String) s[1];
        String key = key();
        JsonNode first = startPayment(buyer, order, key);
        var q1 = urlParams(first.path("payment_url").asString());
        sleep(3000);
        JsonNode again = startPayment(buyer, order, key);
        var q2 = urlParams(again.path("payment_url").asString());
        check("X04 a retry with the same key returns the same attempt with the SAME create and expire dates (no extension)", again.path("id").asString().equals(first.path("id").asString())
            && q1.get("vnp_CreateDate").equals(q2.get("vnp_CreateDate")) && q1.get("vnp_ExpireDate").equals(q2.get("vnp_ExpireDate")) && q1.get("vnp_TxnRef").equals(q2.get("vnp_TxnRef")));
        while (secondsToDeadline(order) > -1) sleep(1000);
        Resp late = rawStart(buyer, order, key);
        check("X04 after the window is over the same-key retry returns no link (409 PAYMENT_WINDOW_CLOSED)", late.status() == 409 && late.code().equals("PAYMENT_WINDOW_CLOSED"));
        Resp fresh = rawStart(buyer, order, key());
        check("X04 and a brand-new attempt is refused too (409)", fresh.status() == 409);
        check("X04 no second attempt was created, and the unresolved attempt keeps the order waiting for reconciliation", sql("select count(*) from payments where order_id='" + order + "'").equals("1")
            && sql("select status from orders where id='" + order + "'").equals("AWAITING_PAYMENT"));
    }

    @Test
    void anExpiredOrderGetsNoLinkAndAMethodSwitchUnderTheSameKeyStaysAConflict() {
        Object[] s = orderAwaitingPayment("x05");
        String buyer = (String) s[0], order = (String) s[1];
        String key = key();
        startPayment(buyer, order, key);
        Resp switched = raw("POST", "/orders/" + order + "/payments", buyer, of("method", "WALLET"), key, null);
        check("X05 the same key for a different method is an IDEMPOTENCY_CONFLICT", switched.status() == 409 && switched.code().equals("IDEMPOTENCY_CONFLICT"));
        Object[] expired = wonAuctionOrder("x05b");
        while (secondsToDeadline((String) expired[1]) > -1) sleep(1000);
        Resp r = rawStart((String) expired[0], (String) expired[1], key());
        check("X05 an order past its deadline gets no payment link (409) and no attempt row", r.status() == 409 && sql("select count(*) from payments where order_id='" + expired[1] + "'").equals("0"));
    }

    @Test
    void aWalletTopUpKeepsItsOwnWindowAndIgnoresAnyOrderDeadline() {
        var buyer = newBuyer("x06");
        JsonNode topup = post("/wallet/topups", buyer.token(), of("amount", "50000"), key());
        String url = topup.path("payment_url").asString();
        check("X06 an independent wallet top-up gets the standard 15 minute window (no order deadline applies)", !url.isBlank() && minutesBetween(urlParams(url).get("vnp_CreateDate"), urlParams(url).get("vnp_ExpireDate")) == 15);
    }

    @Test
    void resumingByIdKeepsTheOriginalWindowForAnAuctionWinnerOrderAndIsRefusedOnceItIsOver() {
        Object[] s = wonAuctionOrder("x05");
        String buyer = (String) s[0], order = (String) s[1];
        JsonNode first = startPayment(buyer, order, "some-api-client-key-" + run);
        var q1 = urlParams(first.path("payment_url").asString());
        sleep(3000);
        Resp again = raw("POST", "/payments/" + first.path("id").asString() + "/resume", buyer, null, null, null);
        var q2 = urlParams(again.body().path("payment_url").asString());
        check("X05 resuming by id (the attempt was made with an arbitrary key) returns the same attempt with the SAME create and expire dates", again.status() == 200 && again.body().path("id").asString().equals(first.path("id").asString())
            && q1.get("vnp_CreateDate").equals(q2.get("vnp_CreateDate")) && q1.get("vnp_ExpireDate").equals(q2.get("vnp_ExpireDate")) && q1.get("vnp_TxnRef").equals(q2.get("vnp_TxnRef")));
        while (secondsToDeadline(order) > -1) sleep(1000);
        Resp late = raw("POST", "/payments/" + first.path("id").asString() + "/resume", buyer, null, null, null);
        check("X05 after the window is over the id gives no link (409 PAYMENT_WINDOW_CLOSED)", late.status() == 409 && late.code().equals("PAYMENT_WINDOW_CLOSED"), late.status() + " " + late.code());
    }

    @Test
    void anUnpaidWinnerOrderWithOnlyAnOldSimulatedAttemptExpiresAndReleasesItsStockOnce() {
        Object[] s = wonAuctionOrder("x06");
        String order = (String) s[1];
        exec("insert into payments(id,order_id,attempt_number,request_key,request_hash,provider_code,provider_mode,merchant_reference,requested_amount,status,dispatched_at,reconciliation_due_at) "
            + "select gen_random_uuid(),'" + order + "',1,'legacy-" + run + "',repeat('f',64),'NEXUS_PAYMENT_SIMULATOR','SIMULATED','LEGACY-" + run + "',total_amount,'PENDING',clock_timestamp(),clock_timestamp()+interval '5 minutes' from orders where id='" + order + "'");
        while (secondsToDeadline(order) > -1) sleep(1000);
        JsonNode expired = eventually(() -> get("/orders/" + order, (String) s[0]), n -> n.path("status").asString().equals("CANCELLED"), 60);
        check("X06 the expiry job cancels the unpaid order although the old simulated attempt was open", expired.path("status").asString().equals("CANCELLED"));
        check("X06 the held stock was released exactly once and the old attempt is kept as retired history", sql("select count(*) from inventory_movements m join inventory_reservations r on r.id=m.reservation_id join order_items i on i.id=r.order_item_id where i.order_id='" + order + "' and m.kind='RELEASE'").equals("1")
            && sql("select count(*) from payments where order_id='" + order + "' and status='FAILED' and failure_code='SIMULATION_RETIRED'").equals("1"));
    }
}
