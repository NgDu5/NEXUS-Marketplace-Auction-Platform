package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/** A lot shows how many different people bid and how many bids that makes: only counts, never who. */
class AuctionParticipantsTest extends NexusScenario {
    private Resp bid(String lot, String token, long amount) { return raw("POST", "/auctions/" + lot + "/bids", token, of("amount", Long.toString(amount)), key(), null); }

    private JsonNode inList(String lot) {
        for (JsonNode row : get("/auctions", null)) if (row.path("id").asString().equals(lot)) return row;
        throw new AssertionError("lot not in the public list");
    }

    @Test
    void theLotCountsDifferentPeopleSeparatelyFromBidsAndNamesNoOne() {
        var seller = newSeller("ap-seller");
        var first = newBuyer("ap-first");
        var second = newBuyer("ap-second");
        var p = auctionProduct(seller.token(), category(), "ap-lot", 1);
        String lot = post("/seller/auctions", seller.token(), of("productId", p.id(), "eventId", event(1, 900), "startingPrice", "100000", "increment", "10000"), key()).path("id").asString();
        post("/seller/auctions/" + lot + "/schedule", seller.token(), null);
        eventually(() -> get("/auctions/" + lot, null), n -> n.path("status").asString().equals("ACTIVE"));

        JsonNode none = get("/auctions/" + lot, null);
        check("AP01 before any bid: no bids and no people", none.path("bid_count").asString().equals("0") && none.path("bidder_count").asString().equals("0"));

        check("AP02 the first bid is accepted", bid(lot, first.token(), 100000).status() == 200);
        JsonNode one = get("/auctions/" + lot, null);
        check("AP03 one bid, one person", one.path("bid_count").asString().equals("1") && one.path("bidder_count").asString().equals("1"));

        check("AP04 a second person and then the first again are accepted", bid(lot, second.token(), 110000).status() == 200 && bid(lot, first.token(), 120000).status() == 200);
        JsonNode three = get("/auctions/" + lot, null);
        check("AP05 three bids by two different people: the person is counted once, the bids three times", three.path("bid_count").asString().equals("3") && three.path("bidder_count").asString().equals("2"));
        check("AP06 the public list carries the same counts for a visitor who is not signed in", inList(lot).path("bidder_count").asString().equals("2") && inList(lot).path("bid_count").asString().equals("3"));
        check("AP07 the counts never name or identify anyone", !inList(lot).toString().contains(first.id()) && !inList(lot).toString().contains(second.id()) && !inList(lot).toString().contains(first.email()));

        check("AP08 a bid that is refused adds nobody", bid(lot, newBuyer("ap-late").token(), 100001).status() >= 400 && get("/auctions/" + lot, null).path("bidder_count").asString().equals("2"));
    }
}
