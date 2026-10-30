package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class SellerEventQuotaTest extends NexusScenario {
    private String draft(String seller, String category, String label, String event) {
        var p = auctionProduct(seller, category, label, 1);
        return post("/seller/auctions", seller, of("productId", p.id(), "eventId", event, "startingPrice", "100000", "increment", "10000"), key()).path("id").asString();
    }

    private int used(String event, String seller) {
        String v = sql("select coalesce((select used from seller_event_slots where event_id='" + event + "' and seller_id='" + seller + "'),0)");
        return Integer.parseInt(v);
    }

    @Test
    void thePublicationOfALotTakesOneOfThreeSlotsPerEventAndTheFourthIsRefused() {
        var seller = newSeller("q01-seller");
        var other = newSeller("q01-other");
        String category = category();
        String wed = event(60, 3000), fri = event(60, 6000);
        List<String> lots = new ArrayList<>();
        for (int i = 0; i < 4; i++) lots.add(draft(seller.token(), category, "q01-" + i, wed));
        check("Q01 drafts do not use a slot", used(wed, seller.id()) == 0);
        for (int i = 0; i < 3; i++) check("Q01 lot " + (i + 1) + " of 3 is published", post("/seller/auctions/" + lots.get(i) + "/schedule", seller.token(), null).path("status").asString().equals("SCHEDULED"));
        var fourth = raw("POST", "/seller/auctions/" + lots.get(3) + "/schedule", seller.token(), null, null, null);
        check("Q01 the 4th lot of the same event is refused with EVENT_QUOTA_EXCEEDED and stays a draft", fourth.status() == 409 && fourth.code().equals("EVENT_QUOTA_EXCEEDED")
            && sql("select status from auctions where id='" + lots.get(3) + "'").equals("DRAFT")
            && sql("select count(*) from inventory_reservations where auction_id='" + lots.get(3) + "'").equals("0"));
        check("Q01 the refusal did not touch the counter", used(wed, seller.id()) == 3);
        String onFriday = draft(seller.token(), category, "q01-fri", fri);
        check("Q01 the other event has its own quota", post("/seller/auctions/" + onFriday + "/schedule", seller.token(), null).path("status").asString().equals("SCHEDULED") && used(fri, seller.id()) == 1);
        String otherLot = draft(other.token(), category, "q01-other", wed);
        check("Q01 another Seller is not affected", post("/seller/auctions/" + otherLot + "/schedule", other.token(), null).path("status").asString().equals("SCHEDULED"));
        JsonNode quota = get("/seller/auction-quota", seller.token());
        JsonNode wedQuota = null;
        for (JsonNode q : quota) if (q.path("event_id").asString().equals(wed)) wedQuota = q;
        check("Q01 the quota endpoint reports used / limit / remaining", wedQuota != null && wedQuota.path("used").asInt() == 3 && wedQuota.path("limit").asInt() == 3 && wedQuota.path("remaining").asInt() == 0);
        check("Q01 buyers cannot read a Seller quota", raw("GET", "/seller/auction-quota", newBuyer("q01-buyer").token(), null, null, null).status() == 403);
    }

    @Test
    void retriesAndLaterChangesCannotFreeOrDoubleSpendASlot() {
        var seller = newSeller("q02-seller");
        String category = category(), wed = event(60, 3000);
        String a = draft(seller.token(), category, "q02-a", wed), b = draft(seller.token(), category, "q02-b", wed), c = draft(seller.token(), category, "q02-c", wed), d = draft(seller.token(), category, "q02-d", wed);
        post("/seller/auctions/" + a + "/schedule", seller.token(), null);
        post("/seller/auctions/" + a + "/schedule", seller.token(), null);
        check("Q02 publishing the same lot twice (retry) uses one slot", used(wed, seller.id()) == 1);
        post("/seller/auctions/" + b + "/schedule", seller.token(), null);
        post("/seller/auctions/" + c + "/schedule", seller.token(), null);
        post("/seller/auctions/" + a + "/cancel", seller.token(), of("reason", "Seller changed their mind"));
        check("Q02 cancelling a published lot does not give the slot back", used(wed, seller.id()) == 3
            && raw("POST", "/seller/auctions/" + d + "/schedule", seller.token(), null, null, null).code().equals("EVENT_QUOTA_EXCEEDED"));
        check("Q02 a published lot can no longer be edited to dodge the limit", raw("PATCH", "/seller/auctions/" + b, seller.token(), of("startingPrice", "120000", "increment", "10000"), null, null).status() == 409);
        check("Q02 the database refuses to lower a counter", rejected("update seller_event_slots set used=used-1 where event_id='" + wed + "'") && rejected("delete from seller_event_slots where event_id='" + wed + "'"));
        check("Q02 the counter equals the published lots", sql("select count(*) from auctions where event_id='" + wed + "' and published_at is not null").equals("3"));
    }

    @Test
    void parallelPublicationsNeverExceedTheLimit() throws Exception {
        var seller = newSeller("q03-seller");
        String category = category(), wed = event(60, 3000);
        List<String> lots = new ArrayList<>();
        for (int i = 0; i < 6; i++) lots.add(draft(seller.token(), category, "q03-" + i, wed));
        ExecutorService pool = Executors.newFixedThreadPool(6);
        List<Future<Integer>> calls = new ArrayList<>();
        for (String lot : lots) calls.add(pool.submit((Callable<Integer>) () -> raw("POST", "/seller/auctions/" + lot + "/schedule", seller.token(), null, null, null).status()));
        int ok = 0, conflict = 0;
        for (var call : calls) { int status = call.get(); if (status == 200) ok++; else if (status == 409) conflict++; }
        pool.shutdown();
        check("Q03 six parallel publications: exactly 3 succeed and 3 are refused", ok == 3 && conflict == 3);
        check("Q03 counter, published lots and holds all say 3", used(wed, seller.id()) == 3 && sql("select count(*) from auctions where event_id='" + wed + "' and status='SCHEDULED'").equals("3")
            && sql("select count(*) from inventory_reservations r join auctions a on a.id=r.auction_id where a.event_id='" + wed + "' and r.status='HELD'").equals("3"));
        check("Q03 refused lots hold no stock and remain drafts", sql("select count(*) from auctions where event_id='" + wed + "' and status='DRAFT'").equals("3"));
    }
}
