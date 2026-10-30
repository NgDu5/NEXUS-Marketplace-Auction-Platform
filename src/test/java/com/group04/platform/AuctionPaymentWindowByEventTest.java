package com.group04.platform;

import com.group04.platform.support.VnpayScenario;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;

/** The winner of a Wednesday or Friday lot has 24 hours to pay; the winner of a lot in an event the Admin opened by hand has the short window (5 minutes by default). */
class AuctionPaymentWindowByEventTest extends VnpayScenario {
    private String eventOfKind(String kind) {
        String prefix = kind.equals("DEMO") ? "DEMO-t" : kind.equals("WEDNESDAY") ? "WED-t" : "FRI-t";
        return jdbc.queryForObject("insert into auction_events(slot_key,kind,starts_at,base_ends_at) values(?,?,clock_timestamp()+make_interval(secs=>1),clock_timestamp()+make_interval(secs=>14)) returning id::text",
            String.class, prefix + UUID.randomUUID().toString().substring(0, 12), kind);
    }

    private String wonIn(String label, String kind) {
        var seller = newSeller(label + "-seller");
        var buyer = newBuyer(label + "-buyer");
        var p = auctionProduct(seller.token(), category(), label, 1);
        String lot = post("/seller/auctions", seller.token(), Map.of("productId", p.id(), "eventId", eventOfKind(kind), "startingPrice", "100000", "increment", "10000"), key()).path("id").asString();
        post("/seller/auctions/" + lot + "/schedule", seller.token(), null);
        sleep(2000);
        exec(tpl("""
            insert into bids(auction_id,bidder_id,sequence_number,amount,request_key,request_hash,accepted_at) values('{a}','{b}',1,100000,'fx-{a}',repeat('a',64),clock_timestamp());
            update auctions set highest_bid_id=(select id from bids where auction_id='{a}' order by sequence_number desc limit 1) where id='{a}'""", "a", lot, "b", buyer.id()));
        eventually(() -> get("/auctions/" + lot, seller.token()), n -> n.path("status").asString().equals("WON"), 40);
        return lot;
    }

    @Test
    void aDayEventLotGivesTheWinnerTwentyFourHours() {
        for (String kind : new String[] {"WEDNESDAY", "FRIDAY"}) {
            String lot = wonIn("pw-" + kind.substring(0, 3).toLowerCase(), kind);
            check("PW a " + kind + " lot stores a 24-hour window", sql("select payment_window_seconds from auctions where id='" + lot + "'").equals("86400"));
            check("PW and the order is due exactly 24 hours after the result", Double.parseDouble(sql("select extract(epoch from o.payment_due_at-a.result_ready_at) from orders o join auctions a on a.id=o.auction_id where a.id='" + lot + "'")) == 86400.0
                && sql("select status from orders where auction_id='" + lot + "'").equals("AWAITING_PAYMENT"));
        }
    }

    @Test
    void aLotOfAnEventTheAdminOpenedKeepsTheShortWindow() {
        String lot = wonIn("pw-custom", "DEMO");
        check("PW a lot of a hand-made event stores the 5-minute window", sql("select payment_window_seconds from auctions where id='" + lot + "'").equals("300"));
        check("PW and the order is due 5 minutes after the result", Double.parseDouble(sql("select extract(epoch from o.payment_due_at-a.result_ready_at) from orders o join auctions a on a.id=o.auction_id where a.id='" + lot + "'")) == 300.0);
    }
}
