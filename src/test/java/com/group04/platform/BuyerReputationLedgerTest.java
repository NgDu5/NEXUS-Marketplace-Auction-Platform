package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.auctions.service.AuctionService;
import com.group04.platform.support.VnpayScenario;
import java.util.ArrayList;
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

@TestPropertySource(properties = "nexus.auction.payment-window-seconds=15")
class BuyerReputationLedgerTest extends VnpayScenario {
    @Autowired AuctionService auctions;

    private JsonNode reputation(String token) { return get("/me/reputation", token); }

    private String auctionOf(String order) { return sql("select auction_id from orders where id='" + order + "'"); }

    private void waitFor(String auction, String status) {
        eventually(() -> get("/auctions/" + auction, null), n -> n.path("status").asString().equals(status), 60);
    }

    @Test
    void aNewBuyerHasHundredPointsAndOnlyBuyersCanReadTheirOwn() {
        var buyer = newBuyer("h01");
        JsonNode r = reputation(buyer.token());
        check("H01 a new Buyer has 100 of 100 points and no history", r.path("score").asInt() == 100 && r.path("max_score").asInt() == 100 && r.path("entries").size() == 0);
        check("H01 other roles have no Buyer reputation, anonymous callers are refused", raw("GET", "/me/reputation", newSeller("h01-s").token(), null, null, null).status() == 403 && raw("GET", "/me/reputation", null, null, null, null).status() == 401);
        check("H01 staff can read a Buyer's ledger, a Buyer cannot read another's", get("/operations/users/" + buyer.id() + "/reputation", support()).path("score").asInt() == 100
            && raw("GET", "/operations/users/" + buyer.id() + "/reputation", newBuyer("h01-other").token(), null, null, null).status() == 403);
    }

    @Test
    void aVerifiedNonPaymentCostsTenPointsOnceAndAnAdminCanReverseItOnce() throws Exception {
        Object[] s = wonAuctionOrder("h02");
        String buyer = (String) s[0], order = (String) s[1], buyerId = (String) s[3];
        String auction = auctionOf(order);
        waitFor(auction, "PAYMENT_EXPIRED");
        JsonNode r = reputation(buyer);
        check("H02 the unpaid winner loses 10 points: 100 -> 90, one NO_PAYMENT_PENALTY entry for that order", r.path("score").asInt() == 90 && r.path("entries").size() == 1
            && r.path("entries").get(0).path("entry_type").asString().equals("NO_PAYMENT_PENALTY") && r.path("entries").get(0).path("order_id").asString().equals(order)
            && r.path("entries").get(0).path("score_before").asInt() == 100 && r.path("entries").get(0).path("score_after").asInt() == 90 && r.path("entries").get(0).path("points").asInt() == -10);
        check("H02 the Buyer is told in-app", sql("select count(*) from notifications where user_id='" + buyerId + "' and kind='REPUTATION_PENALTY'").equals("1"));
        ExecutorService pool = Executors.newFixedThreadPool(4);
        List<Future<Boolean>> calls = new ArrayList<>();
        for (int i = 0; i < 4; i++) calls.add(pool.submit((Callable<Boolean>) () -> { try { auctions.markPaymentExpired(UUID.fromString(auction)); return true; } catch (RuntimeException e) { return false; } }));
        for (var call : calls) call.get();
        pool.shutdown();
        sleep(2500);
        check("H02 job replays and four parallel workers still leave exactly one penalty and 90 points", reputation(buyer).path("score").asInt() == 90 && sql("select count(*) from reputation_ledger where order_id='" + order + "'").equals("1"));
        String penalty = reputation(buyer).path("entries").get(0).path("id").asString();
        check("H02 a Buyer, Support and anonymous cannot reverse", raw("POST", "/operations/reputation/entries/" + penalty + "/reverse", buyer, of("reason", "please give my points back"), null, null).status() == 403
            && raw("POST", "/operations/reputation/entries/" + penalty + "/reverse", support(), of("reason", "please give my points back"), null, null).status() == 403
            && raw("POST", "/operations/reputation/entries/" + penalty + "/reverse", null, of("reason", "please give my points back"), null, null).status() == 401);
        check("H02 a reversal needs a real reason", raw("POST", "/operations/reputation/entries/" + penalty + "/reverse", admin(), of("reason", "no"), null, null).status() == 422);
        JsonNode reversal = post("/operations/reputation/entries/" + penalty + "/reverse", admin(), of("reason", "Provider outage proven by staff"));
        check("H02 the Admin reverses it: PENALTY_REVERSAL +10 with the actor and the reason, score back to 100", reversal.path("entry_type").asString().equals("PENALTY_REVERSAL") && reversal.path("points").asInt() == 10
            && reversal.path("reverses_entry_id").asString().equals(penalty) && !reversal.path("actor_id").asString().isBlank() && reversal.path("reason").asString().contains("outage") && reputation(buyer).path("score").asInt() == 100);
        JsonNode again = post("/operations/reputation/entries/" + penalty + "/reverse", admin(), of("reason", "Provider outage proven by staff"));
        check("H02 reversing again returns the same reversal (exactly once) and history is never deleted", again.path("id").asString().equals(reversal.path("id").asString()) && reputation(buyer).path("entries").size() == 2
            && sql("select count(*) from reputation_ledger where reverses_entry_id='" + penalty + "'").equals("1"));
        check("H02 a reversal itself cannot be reversed", raw("POST", "/operations/reputation/entries/" + reversal.path("id").asString() + "/reverse", admin(), of("reason", "reverse the reversal now"), null, null).status() == 409);
        check("H02 score equals the ledger and the entries chain", sql("select score from buyer_reputation where user_id='" + buyerId + "'").equals(sql("select score_after from reputation_ledger where user_id='" + buyerId + "' order by seq desc limit 1")));
        check("H02 the ledger cannot be edited or deleted, a penalty cannot be duplicated, and the score cannot drift from it",
            rejected("update reputation_ledger set reason='edited by hand' where user_id='" + buyerId + "'") && rejected("delete from reputation_ledger where user_id='" + buyerId + "'")
            && rejected("insert into reputation_ledger(user_id,entry_type,order_id,points,score_before,score_after,reason) values('" + buyerId + "','NO_PAYMENT_PENALTY','" + order + "',-10,100,90,'duplicate penalty')")
            && rejected("update buyer_reputation set score=50 where user_id='" + buyerId + "'"));
    }

    @Test
    void anUnclearPaymentANonAuctionOrderAStaffCancellationOrAnOnTimePaymentNeverCostPoints() {
        Object[] u = wonAuctionOrder("h03u");
        String uOrder = (String) u[1];
        String ref = startPayment((String) u[0], uOrder, key()).path("merchant_reference").asString();
        ipn(notice(ref, 130000, "00", "00", T + "901", null));
        Object[] c = wonAuctionOrder("h03c");
        String cOrder = (String) c[1];
        post("/orders/" + cOrder + "/cancel", support(), null);
        Object[] p = wonAuctionOrder("h03p");
        String pRef = startPayment((String) p[0], (String) p[1], key()).path("merchant_reference").asString();
        ipn(notice(pRef, 130000, "00", "00", T + "902", vnTime(java.time.Instant.now())));
        waitFor(auctionOf(cOrder), "PAYMENT_EXPIRED");
        sleep(3000);
        check("H03 a staff-cancelled order is not the Buyer's violation (auction ends PAYMENT_EXPIRED, 100 points, no ledger row)", reputation((String) c[0]).path("score").asInt() == 100 && sql("select count(*) from reputation_ledger where order_id='" + cOrder + "'").equals("0"));
        check("H03 an UNKNOWN attempt keeps the order and costs nothing", sql("select status from orders where id='" + uOrder + "'").equals("AWAITING_PAYMENT") && reputation((String) u[0]).path("score").asInt() == 100);
        check("H03 a Buyer who paid on time keeps 100 points", reputation((String) p[0]).path("score").asInt() == 100 && sql("select status from orders where id='" + p[1] + "'").equals("PAID"));
        check("H03 a fixed-price order that is never paid is never a reputation violation", sql("select count(*) from reputation_ledger l join orders o on o.id=l.order_id where o.auction_id is null").equals("0"));
        check("H03 the database refuses a penalty for an order that is not a cancelled auction order", rejected("insert into reputation_ledger(user_id,entry_type,order_id,points,score_before,score_after,reason) values('" + p[3] + "','NO_PAYMENT_PENALTY','" + p[1] + "',-10,100,90,'forged penalty row')"));
    }
}
