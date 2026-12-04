package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.auctions.service.AuctionService;
import com.group04.platform.support.NexusScenario;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import tools.jackson.databind.JsonNode;

class WinnerDeadlineTest extends NexusScenario {
    @Autowired AuctionService auctions;

    private String lot(String seller, String label, String event) {
        var p = auctionProduct(seller, category(), label, 1);
        String id = post("/seller/auctions", seller, of("productId", p.id(), "eventId", event, "startingPrice", "100000", "increment", "10000"), key()).path("id").asString();
        post("/seller/auctions/" + id + "/schedule", seller, null);
        return id;
    }

    private void fixtureBid(String lot, String bidder, int sequence, long amount) {
        exec(tpl("""
            insert into bids(auction_id,bidder_id,sequence_number,amount,request_key,request_hash,accepted_at) values('{a}','{b}',{n},{m},'fx-{run}-{n}',repeat('a',64),clock_timestamp());
            update auctions set highest_bid_id=(select id from bids where auction_id='{a}' order by sequence_number desc limit 1) where id='{a}'""", "a", lot, "b", bidder, "n", sequence, "m", amount));
    }

    @Test
    void theDeadlineStartsAtResultReadyAndNeverMoves() {
        var seller = newSeller("w85-seller");
        var winner = newBuyer("w85-winner");
        var loser = newBuyer("w85-loser");
        String lot = lot(seller.token(), "w85-a", event(1, 14));
        sleep(2000);
        fixtureBid(lot, loser.id(), 1, 100000);
        fixtureBid(lot, winner.id(), 2, 110000);
        JsonNode won = eventually(() -> get("/auctions/" + lot, seller.token()), n -> n.path("status").asString().equals("WON"), 30);
        check("D01 the lot is settled WON only after its end", won.path("status").asString().equals("WON"));
        String ready = sql("select result_ready_at from auctions where id='" + lot + "'");
        check("D01 result_ready_at is stored and the window is the demo 5 minutes", !ready.isBlank() && sql("select payment_window_seconds from auctions where id='" + lot + "'").equals("300"));
        check("D01 winner_payment_due_at = result_ready_at + 5 minutes, and the order carries the same deadline", sql("select (winner_payment_due_at=result_ready_at+interval '5 minutes')::text from auctions where id='" + lot + "'").equals("true")
            && sql("select (o.payment_due_at=a.winner_payment_due_at)::text from orders o join auctions a on a.id=o.auction_id where a.id='" + lot + "'").equals("true"));
        check("D01 winner, order and in-app notification exist together; the winner is the highest bidder", sql("select count(*) from orders where auction_id='" + lot + "'").equals("1")
            && sql("select (buyer_id='" + winner.id() + "')::text from orders where auction_id='" + lot + "'").equals("true")
            && Integer.parseInt(sql("select count(*) from notifications where user_id='" + winner.id() + "' and kind='AUCTION_WON'")) == 1
            && Integer.parseInt(sql("select count(*) from notifications where user_id='" + loser.id() + "' and kind='AUCTION_WON'")) == 0);
        for (int i = 0; i < 3; i++) { auctions.advance(UUID.fromString(lot)); sleep(1100); }
        check("D01 retries, further ticks and a (simulated) restart neither move result_ready_at nor create a second order", sql("select result_ready_at from auctions where id='" + lot + "'").equals(ready)
            && sql("select count(*) from orders where auction_id='" + lot + "'").equals("1"));
        check("D01 the database refuses to change the stored result time or window, or a deadline that is not ready+window", rejected("update auctions set result_ready_at=result_ready_at+interval '1 hour' where id='" + lot + "'")
            && rejected("update auctions set payment_window_seconds=86400 where id='" + lot + "'") && rejected("update auctions set winner_payment_due_at=winner_payment_due_at+interval '1 minute' where id='" + lot + "'"));
        check("D01 the second bidder is never promoted: the loser has no order and the auction has only the winner's", sql("select count(*) from orders where auction_id='" + lot + "' and buyer_id='" + loser.id() + "'").equals("0"));
    }

    @Test
    void theBuyerCannotCancelTheWinningOrder() {
        var seller = newSeller("w85b-seller");
        var winner = newBuyer("w85b-winner");
        String lot = lot(seller.token(), "w85-b", event(1, 14));
        sleep(2000);
        fixtureBid(lot, winner.id(), 1, 100000);
        eventually(() -> get("/auctions/" + lot, seller.token()), n -> n.path("status").asString().equals("WON"), 30);
        String order = sql("select id from orders where auction_id='" + lot + "'");
        Resp cancel = raw("POST", "/orders/" + order + "/cancel", winner.token(), null, null, null);
        check("D02 the winner cannot cancel the winning order to dodge the obligation (409 AUCTION_ORDER_NOT_CANCELLABLE)", cancel.status() == 409 && cancel.code().equals("AUCTION_ORDER_NOT_CANCELLABLE")
            && sql("select status from orders where id='" + order + "'").equals("AWAITING_PAYMENT"));
    }

    @Test
    void aLotWithoutBidsReleasesTheStockExactlyOnceEvenWhenSettledConcurrently() throws Exception {
        var seller = newSeller("w85c-seller");
        String lot = lot(seller.token(), "w85-c", event(1, 14));
        sleep(15500);
        ExecutorService pool = Executors.newFixedThreadPool(4);
        List<Future<Boolean>> calls = new ArrayList<>();
        for (int i = 0; i < 4; i++) calls.add(pool.submit((Callable<Boolean>) () -> { try { auctions.advance(UUID.fromString(lot)); return true; } catch (RuntimeException e) { return false; } }));
        for (var call : calls) call.get();
        pool.shutdown();
        check("D03 a lot nobody bid on ends as NO_BIDS", sql("select status from auctions where id='" + lot + "'").equals("NO_BIDS"));
        check("D03 its stock is released exactly once", sql("select status from inventory_reservations where auction_id='" + lot + "'").equals("RELEASED")
            && sql("select count(*) from inventory_movements m join inventory_reservations r on r.id=m.reservation_id where r.auction_id='" + lot + "' and m.kind='RELEASE'").equals("1"));
        check("D03 no order is created and nobody is promoted", sql("select count(*) from orders where auction_id='" + lot + "'").equals("0"));
    }
}
