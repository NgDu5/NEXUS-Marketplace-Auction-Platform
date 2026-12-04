package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class AuditSlice1Test extends NexusScenario {

    @Test
    void nx22LoginFailuresAreIndistinguishable() {
        var account = newBuyer("nx22");
        String known = account.email(), unknown = run + "-nobody@test.invalid";
        for (String email : List.of(known, unknown)) {
            for (Map<String, Object> body : List.of(map("email", email), map("email", email, "password", ""), map("email", email, "password", "   "), map("email", email, "password", "wrong-password-1"))) {
                Resp r = raw("POST", "/auth/login", null, body, null, null);
                check("NX-22 login " + body.keySet() + " for " + (email.equals(known) ? "known" : "unknown") + " -> 401 INVALID_CREDENTIALS", r.status() == 401 && r.code().equals("INVALID_CREDENTIALS"));
            }
        }
        check("NX-22 the right password is refused while the account is blocked (4 failures are below the limit, so it still works)", raw("POST", "/auth/login", null, map("email", known, "password", PASSWORD), null, null).status() == 200);
    }

    @Test
    void nx20PartialCheckoutKeepsRemainingCartLines() {
        String admin = login("admin");
        var seller = newSeller(admin, "nx20-seller");
        var buyer = newBuyer("nx20-buyer");
        String category = category();
        var a = product(seller.token(), category, "nx20-a", 5);
        var b = product(seller.token(), category, "nx20-b", 5);
        put("/me/cart", buyer.token(), of("productId", a.id(), "quantity", 3));
        put("/me/cart", buyer.token(), of("productId", b.id(), "quantity", 2));
        Placed first = checkout(buyer.token(), a.id(), 1);
        JsonNode cart = get("/me/cart", buyer.token());
        check("NX-20 buying 1 of 3 of A leaves 2 of A and all of B", cart.size() == 2 && quantityOf(cart, a.id()) == 2 && quantityOf(cart, b.id()) == 2);
        check("NX-20 replay with the same key returns the same order", post("/checkout", buyer.token(), first.body(), first.key()).path("id").asString().equals(first.id()));
        check("NX-20 replay does not take more out of the cart", quantityOf(get("/me/cart", buyer.token()), a.id()) == 2);
        checkout(buyer.token(), a.id(), 2);
        cart = get("/me/cart", buyer.token());
        check("NX-20 buying the rest of A removes only A", cart.size() == 1 && quantityOf(cart, b.id()) == 2);
    }

    @Test
    void nx05CategorySwitchedOffStopsPublicDetailQuoteAndCheckout() {
        String admin = login("admin");
        var seller = newSeller(admin, "nx05-seller");
        var buyer = newBuyer("nx05-buyer");
        String categoryId = UUID.randomUUID().toString();
        exec(tpl("insert into categories(id,code,name,status) values('{id}','NX05-{run}','Category {run}','ACTIVE')", "id", categoryId, "run", run.toUpperCase()));
        var p = product(seller.token(), categoryId, "nx05", 3);
        get("/products/" + p.id(), null);
        var body = checkoutBody(buyer.token(), p.id(), 1);
        JsonNode quote = post("/checkout/quote", buyer.token(), body);
        body.put("quoteReference", quote.path("quoteReference").asString());
        exec("update categories set status='INACTIVE' where id='" + categoryId + "'");
        Resp detail = raw("GET", "/products/" + p.id(), null, null, null, null);
        check("NX-05 public detail of a switched-off category is hidden", detail.status() == 404);
        Resp requote = raw("POST", "/checkout/quote", buyer.token(), checkoutBody(buyer.token(), p.id(), 1), null, null);
        check("NX-05 new quote is refused", requote.status() == 409 && requote.code().equals("PRODUCT_UNAVAILABLE"));
        Resp stale = raw("POST", "/checkout", buyer.token(), body, key(), null);
        check("NX-05 a quote obtained before the switch-off is re-checked at checkout", stale.status() == 409 && stale.code().equals("PRODUCT_UNAVAILABLE"));
        Resp cart = raw("PUT", "/me/cart", buyer.token(), of("productId", p.id(), "quantity", 1), null, null);
        check("NX-05 cannot add to cart", cart.status() == 404);
        check("NX-05 nothing was reserved", sql("select reserved_quantity from products where id='" + p.id() + "'").equals("0"));
    }

    @Test
    void nx04DisabledSellerCannotTakeNewBids() {
        String admin = login("admin");
        var seller = newSeller(admin, "nx04-seller");
        var bidder = newBuyer("nx04-bidder");
        var p = auctionProduct(seller.token(), category(), "nx04", 1);
        String auction = post("/seller/auctions", seller.token(), of("productId", p.id(), "startingPrice", "100000", "increment", "10000", "eventId", event(1, 90)), key()).path("id").asString();
        post("/seller/auctions/" + auction + "/schedule", seller.token(), null);
        eventually(() -> get("/auctions/" + auction, null), x -> x.path("status").asString().equals("ACTIVE"));
        post("/auctions/" + auction + "/bids", bidder.token(), of("amount", "100000"), key());
        check("NX-04 bid accepted while the seller is active", true);
        patch("/users/" + seller.id() + "/status", admin, of("status", "DISABLED"));
        Resp late = raw("POST", "/auctions/" + auction + "/bids", bidder.token(), of("amount", "110000"), key(), null);
        check("NX-04 new bid refused once the seller is disabled", late.status() == 409 && late.code().equals("AUCTION_SELLER_UNAVAILABLE"));
        JsonNode detail = get("/auctions/" + auction, bidder.token());
        check("NX-04 history stays readable (auction and earlier bid)", detail.path("bid_count").asString().equals("1") && detail.path("highest_amount").asString().equals("100000"));
        check("NX-04 hold is not released silently", sql("select reserved_quantity from products where id='" + p.id() + "'").equals("1"));
        Resp mine = raw("GET", "/orders?view=buy", bidder.token(), null, null, null);
        check("NX-04 other accounts keep working", mine.status() == 200);
    }

    @Test
    void nx02ExtraCaptureOnSameAttemptIsKeptAndOpensReview() {
        String admin = login("admin"), support = login("support");
        var seller = newSeller(admin, "nx02-seller");
        var buyer = newBuyer("nx02-buyer");
        var p = product(seller.token(), category(), "nx02", 2);
        Placed order = checkout(buyer.token(), p.id());
        JsonNode attempt = paid(buyer.token(), support, order.id());
        Map<String, Object> extra = map("reference", attempt.path("merchant_reference").asString(), "amount", attempt.path("requested_amount").asString(), "status", "SUCCEEDED",
            "transactionId", "SIM-EXTRA-" + run, "eventAt", java.time.Instant.now().toString());
        Resp first = raw("POST", "/integrations/payment/NEXUS_PAYMENT_SIMULATOR/callback", null, extra, null, of("X-Demo-Signature", signature(extra)));
        check("NX-02 second transaction on a succeeded attempt is recorded (no 409, no rollback)", first.status() == 200 && first.body().path("effect").asString().equals("EXTRA_CAPTURE_RECORDED") && first.body().path("reviewStatus").asString().equals("REQUIRED"));
        JsonNode view = get("/orders/" + order.id(), buyer.token());
        check("NX-02 order is flagged for review and its paid state is unchanged", view.path("payment_review_status").asString().equals("REQUIRED") && view.path("status").asString().equals("PAID"));
        Resp replay = raw("POST", "/integrations/payment/NEXUS_PAYMENT_SIMULATOR/callback", null, extra, null, of("X-Demo-Signature", signature(extra)));
        check("NX-02 replay creates no second record", replay.status() == 200 && replay.body().path("effect").asString().equals("REPLAY_OR_TERMINAL")
            && sql("select count(*) from payment_events where order_id='" + order.id() + "'").equals("1"));
        check("NX-02 only one attempt is SUCCEEDED (paid amount not raised)", sql("select count(*) from payments where order_id='" + order.id() + "' and status='SUCCEEDED'").equals("1"));
        JsonNode detail = get("/operations/orders/" + order.id() + "/payment-review", support);
        check("NX-02 staff see the extra capture and the legal decision", detail.path("extra_captures").size() == 1 && detail.path("allowed_decisions").toString().equals("[\"REFUND_EXTRA_CAPTURES\"]"));
        get("/operations/orders/" + order.id() + "/payment-review", buyer.token(), 403);
        post("/seller/orders/" + order.id() + "/prepare", seller.token(), null, null, 409);
        check("NX-02 handoff stays blocked while the review is open", true);
        Resp bad = raw("POST", "/operations/orders/" + order.id() + "/payment-review/resolve", support, of("decision", "CONFIRM_SINGLE_CAPTURE", "note", "not allowed with surplus money"), null, null);
        check("NX-02 confirming a single capture is refused while surplus money exists", bad.status() == 409 && bad.code().equals("DECISION_NOT_ALLOWED"));
        JsonNode done = post("/operations/orders/" + order.id() + "/payment-review/resolve", support, of("decision", "REFUND_EXTRA_CAPTURES", "note", "Refund the duplicate capture"));
        check("NX-02 resolving creates exactly one refund obligation for the extra amount", done.path("review_status").asString().equals("RESOLVED") && done.path("refunds").size() == 1
            && done.path("refunds").get(0).path("status").asString().equals("REQUESTED") && done.path("refunds").get(0).path("amount").asString().equals(attempt.path("requested_amount").asString()));
        check("NX-02 resolving twice with the same decision is a replay", post("/operations/orders/" + order.id() + "/payment-review/resolve", support, of("decision", "REFUND_EXTRA_CAPTURES", "note", "Refund the duplicate capture")).path("refunds").size() == 1
            && sql("select count(*) from refunds where order_id='" + order.id() + "'").equals("1"));
        post("/seller/orders/" + order.id() + "/prepare", seller.token(), null);
        check("NX-02 after the decision the seller can prepare the order", true);
        check("NX-02 a refund above the captured amount is rejected by the database", rejected(tpl("insert into refunds(order_id,payment_id,amount,reason_code,status,request_key) select '{o}',id,confirmed_amount+1,'EXTRA_CAPTURE','REQUESTED','overshoot-{run}' from payments where order_id='{o}' and status='SUCCEEDED'", "o", order.id(), "run", run)));
    }

    @Test
    void nx03ReviewBlockedByLateCaptureCanBeResolvedAndOrderContinues() {
        String admin = login("admin"), support = login("support");
        var seller = newSeller(admin, "nx03-seller");
        var buyer = newBuyer("nx03-buyer");
        var p = product(seller.token(), category(), "nx03", 2);
        Placed order = checkout(buyer.token(), p.id());
        JsonNode a = post("/orders/" + order.id() + "/payments", buyer.token(), null, key());
        post("/demo/payments/" + a.path("id").asString() + "/events", support, of("outcome", "FAILED"));
        JsonNode b = post("/orders/" + order.id() + "/payments", buyer.token(), null, key());
        post("/demo/payments/" + a.path("id").asString() + "/events", support, of("outcome", "SUCCEEDED"));
        check("NX-03 late capture with another attempt pending opens a review", get("/orders/" + order.id(), buyer.token()).path("payment_review_status").asString().equals("REQUIRED"));
        Resp early = raw("POST", "/operations/orders/" + order.id() + "/payment-review/resolve", support, of("decision", "CONFIRM_SINGLE_CAPTURE", "note", "too early to decide"), null, null);
        check("NX-03 cannot resolve while an attempt is still PENDING", early.status() == 409 && early.code().equals("PAYMENT_UNRESOLVED"));
        post("/demo/payments/" + b.path("id").asString() + "/events", support, of("outcome", "UNKNOWN"));
        Resp unknown = raw("POST", "/operations/orders/" + order.id() + "/payment-review/resolve", support, of("decision", "CONFIRM_SINGLE_CAPTURE", "note", "still unknown here"), null, null);
        check("NX-03 cannot resolve while an attempt is UNKNOWN", unknown.status() == 409 && unknown.code().equals("PAYMENT_UNRESOLVED"));
        post("/demo/payments/" + b.path("id").asString() + "/reconcile", support, of("outcome", "FAILED"));
        JsonNode detail = get("/operations/orders/" + order.id() + "/payment-review", support);
        check("NX-03 after B fails the only legal decision is to confirm the single capture", detail.path("allowed_decisions").toString().equals("[\"CONFIRM_SINGLE_CAPTURE\"]"));
        post("/operations/orders/" + order.id() + "/payment-review/resolve", buyer.token(), of("decision", "CONFIRM_SINGLE_CAPTURE", "note", "buyer should not decide"), null, 403);
        post("/operations/orders/" + order.id() + "/payment-review/resolve", support, of("decision", "CONFIRM_SINGLE_CAPTURE", "note", "x"), null, 422);
        check("NX-03 the note is mandatory and meaningful", true);
        JsonNode done = post("/operations/orders/" + order.id() + "/payment-review/resolve", support, of("decision", "CONFIRM_SINGLE_CAPTURE", "note", "A captured late, B failed: one verified capture of the full amount"));
        check("NX-03 review is RESOLVED with no refund", done.path("review_status").asString().equals("RESOLVED") && done.path("refunds").size() == 0);
        JsonNode view = get("/orders/" + order.id(), buyer.token());
        check("NX-03 order stays PAID and shows who/why", view.path("status").asString().equals("PAID") && view.path("payment_review_status").asString().equals("RESOLVED"));
        check("NX-03 the decision is attributed in the audit trail", sql("select count(*) from audit_logs where order_id='" + order.id() + "' and action='PAYMENT.REVIEW_RESOLVED' and actor_id is not null").equals("1")
            && sql("select count(*) from payment_review_actions where order_id='" + order.id() + "' and action='RESOLVED' and actor_id is not null").equals("1"));
        post("/seller/orders/" + order.id() + "/prepare", seller.token(), null);
        JsonNode ship = post("/seller/orders/" + order.id() + "/shipment", seller.token(), null, key());
        post("/demo/shipments/" + ship.path("id").asString() + "/events", support, of("status", "HANDED_OVER"), key());
        check("NX-03 seller prepared, labelled and handed over after the decision", get("/orders/" + order.id(), buyer.token()).path("status").asString().equals("IN_DELIVERY"));
    }

    @Test
    void nx03LateCaptureAfterCancellationNeedsRefundDecision() {
        String admin = login("admin"), support = login("support");
        var seller = newSeller(admin, "nx03c-seller");
        var buyer = newBuyer("nx03c-buyer");
        var p = product(seller.token(), category(), "nx03c", 1);
        Placed order = checkout(buyer.token(), p.id());
        JsonNode a = post("/orders/" + order.id() + "/payments", buyer.token(), null, key());
        post("/demo/payments/" + a.path("id").asString() + "/events", support, of("outcome", "FAILED"));
        post("/orders/" + order.id() + "/cancel", buyer.token(), null);
        post("/demo/payments/" + a.path("id").asString() + "/events", support, of("outcome", "SUCCEEDED"));
        JsonNode detail = get("/operations/orders/" + order.id() + "/payment-review", support);
        check("NX-03 money after cancellation: review open, only REFUND_ALL is offered", detail.path("review_status").asString().equals("REQUIRED") && detail.path("allowed_decisions").toString().equals("[\"REFUND_ALL\"]"));
        Resp wrong = raw("POST", "/operations/orders/" + order.id() + "/payment-review/resolve", support, of("decision", "CONFIRM_SINGLE_CAPTURE", "note", "cannot keep money for a cancelled order"), null, null);
        check("NX-03 cannot keep money for a cancelled order", wrong.status() == 409 && wrong.code().equals("DECISION_NOT_ALLOWED"));
        JsonNode done = post("/operations/orders/" + order.id() + "/payment-review/resolve", support, of("decision", "REFUND_ALL", "note", "Order cancelled, return the late capture"));
        check("NX-03 REFUND_ALL creates one refund obligation and the order stays cancelled", done.path("refunds").size() == 1 && done.path("refunds").get(0).path("reason_code").asString().equals("LATE_CAPTURE")
            && get("/orders/" + order.id(), buyer.token()).path("status").asString().equals("CANCELLED"));
    }

    private static int quantityOf(JsonNode cart, String productId) {
        for (JsonNode line : cart) if (line.path("product_id").asString().equals(productId)) return line.path("quantity").asInt();
        return 0;
    }
}
