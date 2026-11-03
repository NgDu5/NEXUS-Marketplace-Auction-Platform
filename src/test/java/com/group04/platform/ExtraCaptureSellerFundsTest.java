package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.time.Instant;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class ExtraCaptureSellerFundsTest extends NexusScenario {
    private long money(JsonNode o, String field) { return Long.parseLong(o.path("funds").path(field).asString()); }

    private void complete(Placed order, String seller, String buyer) {
        post("/seller/orders/" + order.id() + "/prepare", seller, null);
        var ship = handOver(seller, order.id());
        carrier(ship.path("id").asString(), "DELIVERED");
        post("/orders/" + order.id() + "/confirm-receipt", buyer, null);
    }

    private void refundExtra(Placed order, String support, String note) {
        JsonNode done = post("/operations/orders/" + order.id() + "/payment-review/resolve", support, of("decision", "REFUND_EXTRA_CAPTURES", "note", note));
        check("the review closes with one EXTRA_CAPTURE refund obligation of 150000", done.path("refunds").size() == 1 && done.path("refunds").get(0).path("reason_code").asString().equals("EXTRA_CAPTURE")
            && done.path("refunds").get(0).path("amount").asString().equals("150000"));
        JsonNode refund = post("/operations/refunds/" + done.path("refunds").get(0).path("id").asString() + "/approve", admin(), of("outcome", "SUCCEEDED"));
        check("Admin refunds exactly the surplus", refund.path("status").asString().equals("SUCCEEDED") && refund.path("amount").asString().equals("150000"));
    }

    private void checkSaleStillWhole(String label, Placed order, String sellerToken, String sellerId) {
        JsonNode before = get("/seller/funds", sellerToken);
        check(label + " after the surplus refund the order is still PAID and the Seller's PENDING net is still 114000 (not negative)", get("/orders/" + order.id(), sellerToken).path("status").asString().equals("PAID")
            && money(before, "pending") == 114000 && money(before, "held") == 0 && money(before, "available") == 0);
        JsonNode report = get("/seller/reports/sales", sellerToken);
        JsonNode row = report.path("rows").get(0);
        check(label + " the sales report shows gross 120000, fee 6000, refund 0, net 114000", report.path("rows").size() == 1 && row.path("gross").asString().equals("120000") && row.path("fee").asString().equals("6000")
            && row.path("refund").asString().equals("0") && row.path("net").asString().equals("114000") && report.path("totals").path("net").asString().equals("114000") && report.path("totals").path("refunds").asString().equals("0"));
        check(label + " (seller id sanity)", sellerId != null);
    }

    @Test
    void anExtraCaptureOnTheSameAttemptIsRefundedAndTheSellerStillGetsTheFullNetOnce() {
        String support = support();
        var seller = newSeller("x01-seller");
        var buyer = newBuyer("x01-buyer");
        var p = product(seller.token(), category(), "x01", 2);
        Placed order = checkout(buyer.token(), p.id());
        JsonNode attempt = paid(buyer.token(), support, order.id());
        Map<String, Object> extra = map("reference", attempt.path("merchant_reference").asString(), "amount", attempt.path("requested_amount").asString(), "status", "SUCCEEDED",
            "transactionId", "SIM-EXTRA-X01-" + run, "eventAt", Instant.now().toString());
        Resp first = raw("POST", "/integrations/payment/NEXUS_PAYMENT_SIMULATOR/callback", null, extra, null, of("X-Demo-Signature", signature(extra)));
        check("X01 the second capture is recorded and the review opens", first.status() == 200 && first.body().path("reviewStatus").asString().equals("REQUIRED"));
        refundExtra(order, support, "Refund the duplicate capture of the same attempt");
        checkSaleStillWhole("X01", order, seller.token(), seller.id());
        complete(order, seller.token(), buyer.token());
        JsonNode done = eventually(() -> get("/seller/funds", seller.token()), n -> money(n, "available") == 114000, 20);
        check("X01 completion releases exactly 114000, once; pending is empty and one ledger entry explains it", money(done, "available") == 114000 && money(done, "pending") == 0 && money(done, "held") == 0 && done.path("ledger").size() == 1
            && done.path("ledger").get(0).path("amount").asString().equals("114000"));
        check("X01 the payable keeps goods 120000 / fee 6000 / refund 0 / released 114000", sql("select goods_amount||'/'||platform_fee||'/'||refund_amount||'/'||released_amount from seller_payables where order_id='" + order.id() + "'").equals("120000/6000/0/114000"));
        sleep(3500);
        JsonNode later = get("/seller/funds", seller.token());
        check("X01 replayed worker ticks change nothing", money(later, "available") == 114000 && sql("select count(*) from seller_fund_ledger where order_id='" + order.id() + "'").equals("1"));
        JsonNode report = get("/seller/reports/sales", seller.token());
        check("X01 the report agrees with the ledger: released 114000, row RELEASED, refund 0", report.path("totals").path("released").asString().equals("114000") && report.path("rows").get(0).path("money_state").asString().equals("RELEASED")
            && report.path("rows").get(0).path("refund").asString().equals("0"));
    }

    @Test
    void aSecondCapturedAttemptIsRefundedWithoutTouchingTheSale() {
        String support = support();
        var seller = newSeller("x02-seller");
        var buyer = newBuyer("x02-buyer");
        var p = product(seller.token(), category(), "x02", 2);
        Placed order = checkout(buyer.token(), p.id());
        JsonNode a = post("/orders/" + order.id() + "/payments", buyer.token(), null, key());
        post("/demo/payments/" + a.path("id").asString() + "/events", support, of("outcome", "FAILED"));
        JsonNode b = post("/orders/" + order.id() + "/payments", buyer.token(), null, key());
        post("/demo/payments/" + a.path("id").asString() + "/events", support, of("outcome", "SUCCEEDED"));
        post("/demo/payments/" + b.path("id").asString() + "/events", support, of("outcome", "SUCCEEDED"));
        check("X02 two attempts captured the full amount: the order is under review", sql("select count(*) from payments where order_id='" + order.id() + "' and status='SUCCEEDED'").equals("2")
            && get("/orders/" + order.id(), buyer.token()).path("payment_review_status").asString().equals("REQUIRED"));
        refundExtra(order, support, "Two attempts captured, refund the second one");
        checkSaleStillWhole("X02", order, seller.token(), seller.id());
        complete(order, seller.token(), buyer.token());
        JsonNode done = eventually(() -> get("/seller/funds", seller.token()), n -> money(n, "available") == 114000, 20);
        check("X02 the Seller receives exactly 114000", money(done, "available") == 114000 && money(done, "pending") == 0 && done.path("ledger").size() == 1);
    }

    @Test
    void anExtraRefundStillInFlightDoesNotHoldTheOrdinarySaleOnceTheReviewIsResolved() {
        String support = support();
        var seller = newSeller("x03-seller");
        var buyer = newBuyer("x03-buyer");
        var p = product(seller.token(), category(), "x03", 2);
        Placed order = checkout(buyer.token(), p.id());
        JsonNode attempt = paid(buyer.token(), support, order.id());
        Map<String, Object> extra = map("reference", attempt.path("merchant_reference").asString(), "amount", attempt.path("requested_amount").asString(), "status", "SUCCEEDED",
            "transactionId", "SIM-EXTRA-X03-" + run, "eventAt", Instant.now().toString());
        raw("POST", "/integrations/payment/NEXUS_PAYMENT_SIMULATOR/callback", null, extra, null, of("X-Demo-Signature", signature(extra)));
        JsonNode done = post("/operations/orders/" + order.id() + "/payment-review/resolve", support, of("decision", "REFUND_EXTRA_CAPTURES", "note", "Refund requested, Admin has not approved yet"));
        check("X03 the refund of the surplus is REQUESTED and not yet approved", done.path("refunds").get(0).path("status").asString().equals("REQUESTED"));
        complete(order, seller.token(), buyer.token());
        JsonNode funds = eventually(() -> get("/seller/funds", seller.token()), n -> money(n, "available") == 114000, 20);
        check("X03 the sale is released even though the surplus refund is still open (it is not the Seller's money)", money(funds, "available") == 114000 && money(funds, "held") == 0);
    }

    private void extraRefundDuringDelivery(String label, boolean delivered) {
        String support = support();
        var seller = newSeller(label + "-seller");
        var buyer = newBuyer(label + "-buyer");
        var p = product(seller.token(), category(), label, 2);
        Placed order = checkout(buyer.token(), p.id());
        JsonNode attempt = paid(buyer.token(), support, order.id());
        post("/seller/orders/" + order.id() + "/prepare", seller.token(), null);
        var ship = handOver(seller.token(), order.id());
        if (delivered) carrier(ship.path("id").asString(), "DELIVERED");
        String expected = delivered ? "DELIVERED" : "IN_DELIVERY";
        check(label + " the order is " + expected + " when the second capture arrives", get("/orders/" + order.id(), buyer.token()).path("status").asString().equals(expected));
        Map<String, Object> extra = map("reference", attempt.path("merchant_reference").asString(), "amount", attempt.path("requested_amount").asString(), "status", "SUCCEEDED",
            "transactionId", "SIM-EXTRA-" + label + "-" + run, "eventAt", Instant.now().toString());
        raw("POST", "/integrations/payment/NEXUS_PAYMENT_SIMULATOR/callback", null, extra, null, of("X-Demo-Signature", signature(extra)));
        refundExtra(order, support, "Refund the duplicate capture while the order is " + expected);
        check(label + " refunding the extra capture (the size of the whole order) does NOT close the main sale as REFUNDED", get("/orders/" + order.id(), buyer.token()).path("status").asString().equals(expected));
        check(label + " the Seller is not told the order was refunded", get("/me/notifications", seller.token()).valueStream().noneMatch((n) -> n.path("kind").asString().equals("ORDER_REFUNDED")));
        if (!delivered) carrier(ship.path("id").asString(), "DELIVERED");
        post("/orders/" + order.id() + "/confirm-receipt", buyer.token(), null);
        JsonNode done = eventually(() -> get("/seller/funds", seller.token()), n -> money(n, "available") == 114000, 20);
        check(label + " the Seller is released exactly 114000, once", money(done, "available") == 114000 && done.path("ledger").size() == 1 && sql("select count(*) from seller_fund_ledger where order_id='" + order.id() + "'").equals("1"));
    }

    @Test
    void anExtraRefundWhileTheOrderIsInDeliveryDoesNotCloseTheSale() { extraRefundDuringDelivery("x04", false); }

    @Test
    void anExtraRefundAfterDeliveryDoesNotCloseTheSale() { extraRefundDuringDelivery("x05", true); }
}
