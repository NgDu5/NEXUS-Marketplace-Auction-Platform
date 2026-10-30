package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class AntiSnipingTest extends NexusScenario {
    private String lot(String seller, String label, String event) {
        var p = auctionProduct(seller, category(), label, 1);
        String id = post("/seller/auctions", seller, of("productId", p.id(), "eventId", event, "startingPrice", "100000", "increment", "10000"), key()).path("id").asString();
        post("/seller/auctions/" + id + "/schedule", seller, null);
        return id;
    }

    private Resp bid(String lot, String bidder, long amount, String key) {
        return raw("POST", "/auctions/" + lot + "/bids", bidder, of("amount", Long.toString(amount)), key, null);
    }

    private long extensions(String lot) { return Long.parseLong(sql("select count(*) from auction_extensions where auction_id='" + lot + "'")); }

    private double secondsLeft(String lot) { return Double.parseDouble(sql("select extract(epoch from ends_at-clock_timestamp()) from auctions where id='" + lot + "'")); }

    private void waitUntilLeftAtMost(String lot, double seconds) {
        while (secondsLeft(lot) > seconds) sleep(500);
    }

    @Test
    void aBidOutsideTheLastMinuteDoesNotExtendAndOneInsideExtendsByExactlySixtySeconds() {
        var seller = newSeller("a01-seller");
        var b1 = newBuyer("a01-b1");
        var b2 = newBuyer("a01-b2");
        String lot = lot(seller.token(), "a01", event(1, 75));
        sleep(2500);
        Instant firstEnd = Instant.parse(get("/auctions/" + lot, null).path("ends_at").asString());
        String k1 = key();
        Resp early = bid(lot, b1.token(), 100000, k1);
        check("A01 a bid with more than 60 s left is accepted and does not extend", early.status() == 200 && !early.body().path("extended").asBoolean() && extensions(lot) == 0
            && Instant.parse(get("/auctions/" + lot, null).path("ends_at").asString()).equals(firstEnd));
        waitUntilLeftAtMost(lot, 50);
        Resp below = bid(lot, b2.token(), 100001, key());
        check("A01 a rejected bid (below the minimum) inside the last minute does not extend", below.status() >= 400 && extensions(lot) == 0);
        String k2 = key();
        Resp inside = bid(lot, b2.token(), 110000, k2);
        Instant newEnd = Instant.parse(inside.body().path("ends_at").asString());
        check("A01 a valid bid with <= 60 s left extends ends_at by exactly 60 s from the CURRENT end", inside.status() == 200 && inside.body().path("extended").asBoolean() && Duration.between(firstEnd, newEnd).equals(Duration.ofSeconds(60))
            && extensions(lot) == 1);
        Resp replay = bid(lot, b2.token(), 110000, k2);
        check("A01 replaying the same request returns the same bid and does not extend again", replay.status() == 200 && replay.body().path("id").asString().equals(inside.body().path("id").asString()) && extensions(lot) == 1
            && Instant.parse(get("/auctions/" + lot, null).path("ends_at").asString()).equals(newEnd));
        check("A01 the same key with another amount is a conflict and does not extend", bid(lot, b2.token(), 120000, k2).status() >= 400 && extensions(lot) == 1);
        JsonNode detail = get("/auctions/" + lot, null);
        check("A01 the detail lists the extension history and the lot keeps its own end", detail.path("extensions").size() == 1 && detail.path("extensions").get(0).path("bid_sequence").asInt() == 2
            && Instant.parse(detail.path("extensions").get(0).path("new_ends_at").asString()).equals(newEnd));
        check("A01 every extension happened within 60 s of the end it moved", sql("select count(*) from auction_extensions x join bids b on b.id=x.bid_id where x.previous_ends_at-b.accepted_at>interval '60 seconds' or x.previous_ends_at<=b.accepted_at").equals("0"));
        check("A01 the database refuses to shorten, move or rewrite an end time", rejected("update auctions set ends_at=ends_at-interval '30 seconds' where id='" + lot + "'") && rejected("update auction_extensions set new_ends_at=now()") && rejected("delete from auction_extensions"));
    }

    @Test
    void twoBidsInTheLastMinuteAtTheSameTimeExtendTheLotOnlyOnce() throws Exception {
        var seller = newSeller("a02-seller");
        var b1 = newBuyer("a02-b1");
        var b2 = newBuyer("a02-b2");
        String lot = lot(seller.token(), "a02", event(1, 30));
        sleep(2500);
        Instant base = Instant.parse(get("/auctions/" + lot, null).path("ends_at").asString());
        ExecutorService pool = Executors.newFixedThreadPool(2);
        List<Future<Resp>> calls = new ArrayList<>();
        calls.add(pool.submit((Callable<Resp>) () -> bid(lot, b1.token(), 110000, key())));
        calls.add(pool.submit((Callable<Resp>) () -> bid(lot, b2.token(), 120000, key())));
        int accepted = 0;
        for (var call : calls) if (call.get().status() == 200) accepted++;
        pool.shutdown();
        Instant end = Instant.parse(get("/auctions/" + lot, null).path("ends_at").asString());
        check("A02 at least one parallel bid is accepted and exactly one extension is recorded (+60 s once, not twice)", accepted >= 1 && extensions(lot) == 1 && Duration.between(base, end).equals(Duration.ofSeconds(60)));
        check("A02 bid numbering and the highest bid stay consistent", sql("select (a.highest_bid_id=(select id from bids where auction_id=a.id order by sequence_number desc limit 1))::text from auctions a where a.id='" + lot + "'").equals("true"));
    }

    @Test
    void aBidAfterTheEndIsRefusedAndNeverExtends() {
        var seller = newSeller("a03-seller");
        var buyer = newBuyer("a03-buyer");
        String lot = lot(seller.token(), "a03", event(1, 12));
        eventually(() -> get("/auctions/" + lot, null), n -> n.path("status").asString().equals("NO_BIDS"), 40);
        Resp late = bid(lot, buyer.token(), 100000, key());
        check("A03 once the lot has ended (0 s left) a bid is refused with AUCTION_CLOSED and nothing is extended", late.status() == 409 && late.code().equals("AUCTION_CLOSED") && extensions(lot) == 0);
    }

    @Test
    void theExtensionRepeatsWithoutAnyLimit() {
        var seller = newSeller("a04-seller");
        var buyers = List.of(newBuyer("a04-b1"), newBuyer("a04-b2"));
        String lot = lot(seller.token(), "a04", event(1, 14));
        sleep(2500);
        long amount = 100000;
        for (int round = 1; round <= 4; round++) {
            waitUntilLeftAtMost(lot, 55);
            Resp r = bid(lot, buyers.get(round % 2).token(), amount, key());
            check("A04 bid " + round + " inside the last minute is accepted and extends", r.status() == 200 && r.body().path("extended").asBoolean() && extensions(lot) == round);
            amount += 10000;
        }
        check("A04 four extensions in a row, each exactly +60 s on the previous end, with no cap", sql("select count(*) from auction_extensions where auction_id='" + lot + "' and new_ends_at=previous_ends_at+interval '60 seconds'").equals("4")
            && sql("select (ends_at=(select max(new_ends_at) from auction_extensions where auction_id=a.id))::text from auctions a where a.id='" + lot + "'").equals("true"));
        check("A04 the lot is still open: the job did not settle it at an older end", sql("select status from auctions where id='" + lot + "'").matches("SCHEDULED|ACTIVE") && sql("select count(*) from orders where auction_id='" + lot + "'").equals("0"));
    }

    @Test
    void theJobSettlesAtTheLatestEndAndTheWinnerIsDecidedOnce() {
        var seller = newSeller("a05-seller");
        var b1 = newBuyer("a05-b1");
        var b2 = newBuyer("a05-b2");
        String lot = lot(seller.token(), "a05", event(1, 12));
        sleep(2500);
        Resp first = bid(lot, b1.token(), 100000, key());
        check("A05 the only bid lands in the last minute and extends the lot", first.status() == 200 && first.body().path("extended").asBoolean());
        Instant oldEnd = Instant.parse(get("/auctions/" + lot, null).path("extensions").get(0).path("previous_ends_at").asString());
        while (Instant.now().isBefore(oldEnd.plusSeconds(6))) sleep(500);
        check("A05 six seconds after the ORIGINAL end the job has not settled the lot (it reads the latest ends_at)", sql("select status from auctions where id='" + lot + "'").matches("SCHEDULED|ACTIVE")
            && sql("select count(*) from orders where auction_id='" + lot + "'").equals("0") && sql("select coalesce(winning_bid_id::text,'none') from auctions where id='" + lot + "'").equals("none"));
        JsonNode won = eventually(() -> get("/auctions/" + lot, null), n -> n.path("status").asString().equals("WON"), 90);
        check("A05 after the extended end the lot is WON by the only bidder", won.path("status").asString().equals("WON"));
        check("A05 exactly one order exists, for the winner, and the winning bid is the highest bid", sql("select count(*) from orders where auction_id='" + lot + "'").equals("1")
            && sql("select (buyer_id='" + b1.id() + "')::text from orders where auction_id='" + lot + "'").equals("true")
            && sql("select (winning_bid_id=highest_bid_id)::text from auctions where id='" + lot + "'").equals("true"));
        sleep(3000);
        check("A05 later job ticks do not create a second order or change the result", sql("select count(*) from orders where auction_id='" + lot + "'").equals("1") && sql("select status from auctions where id='" + lot + "'").equals("WON"));
    }
}
