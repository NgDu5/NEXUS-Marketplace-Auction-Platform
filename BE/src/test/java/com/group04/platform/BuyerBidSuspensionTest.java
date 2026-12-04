package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.VnpayScenario;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

@TestPropertySource(properties = "nexus.auction.payment-window-seconds=15")
class BuyerBidSuspensionTest extends VnpayScenario {
    private JsonNode reputation(String token) { return get("/me/reputation", token); }

    private String auctionOf(String order) { return sql("select auction_id from orders where id='" + order + "'"); }

    private void waitFor(String auction, String status) { eventually(() -> get("/auctions/" + auction, null), n -> n.path("status").asString().equals(status), 90); }

    private Resp bidOnFreshLot(String buyerToken) {
        var seller = newSeller("sus-lot-" + UUID_SHORT());
        var p = auctionProduct(seller.token(), category(), "sus-" + UUID_SHORT(), 1);
        String lot = post("/seller/auctions", seller.token(), of("productId", p.id(), "eventId", event(1, 200), "startingPrice", "100000", "increment", "10000"), key()).path("id").asString();
        post("/seller/auctions/" + lot + "/schedule", seller.token(), null);
        sleep(2500);
        return raw("POST", "/auctions/" + lot + "/bids", buyerToken, of("amount", "100000"), key(), null);
    }

    private static String UUID_SHORT() { return java.util.UUID.randomUUID().toString().substring(0, 8); }

    @Test
    void threeViolationsBlockNewBidsForSevenDaysButNotPaymentsAndAReversalRecomputesIt() throws Exception {
        var buyer = newBuyer("s01");
        check("S01 a Buyer with no violation can bid", bidOnFreshLot(buyer.token()).status() == 200);
        ExecutorService pool = Executors.newFixedThreadPool(3);
        List<Future<Object[]>> orders = new ArrayList<>();
        for (int i = 0; i < 3; i++) { int n = i; orders.add(pool.submit((Callable<Object[]>) () -> wonAuctionOrderFor("s01-" + n, buyer))); }
        List<String> auctions = new ArrayList<>();
        for (var o : orders) auctions.add(auctionOf((String) o.get()[1]));
        pool.shutdown();
        for (String a : auctions) waitFor(a, "PAYMENT_EXPIRED");
        sleep(3000);
        JsonNode r = reputation(buyer.token());
        check("S01 three unpaid won orders cost 30 points: 70 left, three penalties", r.path("score").asInt() == 70 && sql("select count(*) from reputation_ledger where user_id='" + buyer.id() + "' and entry_type='NO_PAYMENT_PENALTY'").equals("3"));
        JsonNode suspension = r.path("suspension");
        check("S01 exactly one suspension is in force: 7 days, from the server clock, justified by the 3 violations", !suspension.isNull() && suspension.path("active").asBoolean() && sql("select count(*) from buyer_bid_suspensions where user_id='" + buyer.id() + "'").equals("1")
            && sql("select (blocked_until=starts_at+interval '7 days')::text from buyer_bid_suspensions where user_id='" + buyer.id() + "'").equals("true") && sql("select count(*) from bid_suspension_violations v join buyer_bid_suspensions s on s.id=v.suspension_id where s.user_id='" + buyer.id() + "'").equals("3"));
        Resp refused = bidOnFreshLot(buyer.token());
        check("S01 a NEW bid is refused with BID_SUSPENDED and says until when", refused.status() == 403 && refused.code().equals("BID_SUSPENDED") && refused.body().path("detail").asString().contains("UTC"));
        String message = "";
        try { jdbc.queryForObject("select place_bid(?::uuid,?::uuid,100000,'direct-" + run + "',repeat('b',64))", String.class, sql("select id from auctions where status in ('SCHEDULED','ACTIVE') order by created_at desc limit 1"), buyer.id()); }
        catch (Exception e) { message = String.valueOf(e.getMessage()); }
        check("S01 the database function place_bid refuses it too (defence in depth)", message.contains("Bidding suspended"));
        String until = suspension.path("blocked_until").asString(), suspensionId = suspension.path("id").asString();

        Object[] paid = wonAuctionOrderFor("s01-pay", buyer);
        String ref = startPayment(buyer.token(), (String) paid[1], key()).path("merchant_reference").asString();
        ipn(notice(ref, 130000, "00", "00", T + "951", vnTime(java.time.Instant.now())));
        check("S01 while suspended the Buyer can still pay a won order and read the account", sql("select status from orders where id='" + paid[1] + "'").equals("PAID") && get("/me", buyer.token()).has("email"));

        Object[] late = wonAuctionOrderFor("s01-late", buyer);
        waitFor(auctionOf((String) late[1]), "PAYMENT_EXPIRED");
        sleep(3000);
        check("S01 a violation during the suspension costs points but does not extend or restart it", reputation(buyer.token()).path("score").asInt() == 60 && sql("select count(*) from buyer_bid_suspensions where user_id='" + buyer.id() + "'").equals("1")
            && reputation(buyer.token()).path("suspension").path("blocked_until").asString().equals(until) && reputation(buyer.token()).path("suspension").path("id").asString().equals(suspensionId));

        String first = reputation(buyer.token()).path("entries").get(3).path("id").asString();
        post("/operations/reputation/entries/" + first + "/reverse", admin(), of("reason", "Provider outage proven by staff"));
        JsonNode after = reputation(buyer.token());
        check("S01 reversing one of the three lifts the suspension (history kept, reason PENALTY_REVERSED) and the Buyer can bid again", after.path("suspension").isNull() && after.path("suspensions").size() == 1
            && after.path("suspensions").get(0).path("lift_reason").asString().equals("PENALTY_REVERSED") && !after.path("suspensions").get(0).path("active").asBoolean() && bidOnFreshLot(buyer.token()).status() == 200);
        check("S01 the lifted suspension is final and its facts cannot be rewritten", rejected("update buyer_bid_suspensions set blocked_until=blocked_until+interval '1 day' where user_id='" + buyer.id() + "'") && rejected("update buyer_bid_suspensions set lift_reason='x' where user_id='" + buyer.id() + "'"));

        exec("with t as (select clock_timestamp()-interval '8 days' ts) insert into buyer_bid_suspensions(user_id,triggering_entry_id,trigger_at,starts_at,blocked_until,reason) select l.user_id,l.id,l.created_at,t.ts,t.ts+interval '7 days','expired fixture' from reputation_ledger l, t where l.user_id='" + buyer.id() + "' and l.entry_type='NO_PAYMENT_PENALTY' order by l.seq limit 1 offset 1");
        check("S01 a suspension past its 7 days is not in force: the Buyer bids again without any action", reputation(buyer.token()).path("suspension").isNull() && bidOnFreshLot(buyer.token()).status() == 200);
    }

    @Test
    void aBuyerReadingTheRulesDoesNotNeedAnythingElseAndOtherRolesHaveNoSuspension() {
        var buyer = newBuyer("s02");
        JsonNode r = reputation(buyer.token());
        check("S02 a clean Buyer has no suspension and an empty history", r.path("suspension").isNull() && r.path("suspensions").size() == 0 && r.path("score").asInt() == 100);
        check("S02 a seller account has no bid suspension endpoint to call", raw("GET", "/me/reputation", newSeller("s02-seller").token(), null, null, null).status() == 403);
    }
}
