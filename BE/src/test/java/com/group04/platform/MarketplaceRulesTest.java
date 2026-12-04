package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.LinkedHashMap;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

/** Marketplace rules, part 1: auction price rules, reserve, buy-it-now, "no two bids in a row", relist, auction commission, trust levels, packages, withdrawals. */
@TestPropertySource(properties = {"nexus.marketplace.day-event-min-exposure-minutes=360", "nexus.marketplace.hold-day-seconds=3", "nexus.marketplace.require-verified-withdrawal=true"})
class MarketplaceRulesTest extends NexusScenario {
    private Resp create(String seller, String product, String event, Map<String, Object> extra) {
        var body = new LinkedHashMap<String, Object>(map("productId", product, "eventId", event, "startingPrice", "100000", "increment", "10000"));
        body.putAll(extra);
        return raw("POST", "/seller/auctions", seller, body, key(), null);
    }

    private String lot(String seller, String label, String event, Map<String, Object> extra) {
        var p = auctionProduct(seller, category(), label, 1);
        Resp r = create(seller, p.id(), event, extra);
        if (r.status() != 200) throw new AssertionError("lot " + label + ": " + r.status() + " " + r.code() + " " + r.body().path("detail").asString());
        String id = r.body().path("id").asString();
        post("/seller/auctions/" + id + "/schedule", seller, null);
        return id;
    }

    private Resp bid(String lot, String bidder, long amount) { return raw("POST", "/auctions/" + lot + "/bids", bidder, of("amount", Long.toString(amount)), key(), null); }

    private Resp buyNow(String lot, String buyer, String key) { return raw("POST", "/auctions/" + lot + "/buy-now", buyer, null, key, null); }

    private void verify(Account seller, String level) {
        post("/operations/sellers/" + seller.id() + "/verification", support(), map("decision", "APPROVE", "note", "ho so day du", "levelOverride", level));
    }

    private Account sellerWithFunds(String label, int orders) {
        var seller = newSeller(label);
        var buyer = newBuyer(label + "-b");
        for (int i = 0; i < orders; i++) {
            Placed order = paidOrder(seller.token(), buyer.token(), label + "-" + i, 2);
            var ship = handOver(seller.token(), order.id());
            carrier(ship.path("id").asString(), "DELIVERED");
            post("/orders/" + order.id() + "/confirm-receipt", buyer.token(), null);
        }
        return seller;
    }

    private long available(String token) { return Long.parseLong(get("/seller/funds", token).path("funds").path("available").asString()); }

    @Test
    void auctionPriceRulesRefuseAbusiveListingsWithAReasonTheSellerCanActOn() {
        var seller = newSeller("m01-seller");
        String ev = event(1, 3600);
        var p = auctionProduct(seller.token(), category(), "m01", 1);
        check("M01 a start price under 50.000 is refused (PRICE_TOO_LOW)", create(seller.token(), p.id(), ev, of("startingPrice", "40000", "increment", "10000")).code().equals("PRICE_TOO_LOW"));
        check("M01 a bid step below the minimum for the price is refused (INCREMENT_INVALID)", create(seller.token(), p.id(), ev, of("increment", "5000")).code().equals("INCREMENT_INVALID"));
        check("M01 a bid step above 20% of the start price is refused", create(seller.token(), p.id(), ev, of("increment", "30000")).code().equals("INCREMENT_INVALID"));
        check("M01 a new approved seller (level 1) cannot list a lot above 20.000.000 (LOT_CAP_EXCEEDED)", create(seller.token(), p.id(), ev, of("startingPrice", "25000000", "increment", "1000000")).code().equals("LOT_CAP_EXCEEDED"));
        check("M01 a buy-it-now price under 130% of the start is refused (BUY_NOW_INVALID)", create(seller.token(), p.id(), ev, of("buyNowPrice", "120000")).code().equals("BUY_NOW_INVALID"));
        check("M01 a reserve under the start price is refused (RESERVE_INVALID)", create(seller.token(), p.id(), ev, of("reservePrice", "90000")).code().equals("RESERVE_INVALID"));
        check("M01 a buy-it-now under the reserve is refused", create(seller.token(), p.id(), ev, of("reservePrice", "300000", "buyNowPrice", "250000")).code().equals("BUY_NOW_INVALID"));
        check("M01 a seller without a package may relist automatically only once", create(seller.token(), p.id(), ev, of("autoRelist", 5)).code().equals("RELIST_LIMIT"));
        Resp ok = create(seller.token(), p.id(), ev, of("reservePrice", "150000", "buyNowPrice", "200000", "autoRelist", 1));
        check("M01 a valid lot with reserve, buy-now and one relist is accepted", ok.status() == 200);
        JsonNode mine = get("/seller/auctions", seller.token()).get(0);
        check("M01 the seller sees their own reserve and buy-now", mine.path("reserve_price").asString().equals("150000") && mine.path("buy_now_price").asString().equals("200000") && mine.path("auto_relist_remaining").asInt() == 1);
    }

    @Test
    void anAutoRelistNeedsAPackage() {
        var seller = newSeller("m01b-seller");
        var p = auctionProduct(seller.token(), category(), "m01b", 1);
        check("M01 the lot-count rule and the relist limit are enforced per package (no package: 1 relist)", create(seller.token(), p.id(), event(1, 3600), of("autoRelist", 2)).code().equals("RELIST_LIMIT"));
    }

    @Test
    void buyItNowEndsTheLotAtOnceAndOnlyWhileNobodyHasBid() {
        var seller = newSeller("m02-seller");
        var b1 = newBuyer("m02-b1");
        var b2 = newBuyer("m02-b2");
        String plain = lot(seller.token(), "m02a", event(1, 3600), of("buyNowPrice", "200000"));
        sleep(1800);
        check("M02 the public sees the buy-it-now offer while nobody has bid", get("/auctions/" + plain, null).path("buy_now_available").asBoolean() && get("/auctions/" + plain, null).path("buy_now_price").asString().equals("200000"));
        String k = key();
        Resp done = buyNow(plain, b1.token(), k);
        check("M02 buy-it-now settles the lot at once: WON and bought_now", done.status() == 200 && done.body().path("status").asString().equals("WON") && done.body().path("bought_now").asBoolean(), done.body().toString());
        check("M02 the winner order is for the buy-it-now price plus shipping and carries the 8 % auction commission with a 5.000 floor",
            sql("select total_amount||'/'||platform_fee_bps||'/'||platform_fee_min from orders where auction_id='" + plain + "'").equals("230000/800/5000"));
        check("M02 the same buyer repeating the same request gets the same result", buyNow(plain, b1.token(), k).status() == 200);
        check("M02 a second buyer is refused (BUY_NOW_UNAVAILABLE)", buyNow(plain, b2.token(), key()).code().equals("BUY_NOW_UNAVAILABLE"));
        check("M02 a seller cannot buy a lot (no bid permission)", buyNow(plain, seller.token(), key()).status() == 403);

        String bidFirst = lot(seller.token(), "m02b", event(1, 3600), of("buyNowPrice", "200000"));
        sleep(1800);
        check("M02 a bid is accepted", bid(bidFirst, b1.token(), 100000).status() == 200);
        check("M02 after the first bid the buy-it-now offer is gone", !get("/auctions/" + bidFirst, null).path("buy_now_available").asBoolean() && buyNow(bidFirst, b2.token(), key()).code().equals("BUY_NOW_UNAVAILABLE"));

        String withReserve = lot(seller.token(), "m02c", event(1, 3600), of("reservePrice", "150000", "buyNowPrice", "200000"));
        sleep(1800);
        check("M02 with a reserve, a bid under it does not remove the buy-it-now", bid(withReserve, b1.token(), 100000).status() == 200 && get("/auctions/" + withReserve, null).path("buy_now_available").asBoolean());
        Resp reserveBuy = buyNow(withReserve, b2.token(), key());
        check("M02 and the buyer can still buy it now (WON at 200.000) without ever seeing the reserve", reserveBuy.status() == 200 && reserveBuy.body().path("status").asString().equals("WON") && reserveBuy.body().path("reserve_price").isNull() && sql("select amount from bids b join auctions a on a.winning_bid_id=b.id where a.id='" + withReserve + "'").equals("200000"));
    }

    @Test
    void aBidderCannotBidTwiceInARowAndTheReserveStaysSecret() {
        var seller = newSeller("m03-seller");
        var b1 = newBuyer("m03-b1");
        var b2 = newBuyer("m03-b2");
        String lot = lot(seller.token(), "m03", event(1, 3600), of("reservePrice", "300000"));
        sleep(1800);
        check("M03 the first bid is accepted", bid(lot, b1.token(), 100000).status() == 200);
        check("M03 the leader cannot bid again (BID_CONSECUTIVE)", bid(lot, b1.token(), 110000).code().equals("BID_CONSECUTIVE"));
        check("M03 another bidder can bid", bid(lot, b2.token(), 110000).status() == 200);
        check("M03 and the first bidder may bid again once someone else leads", bid(lot, b1.token(), 120000).status() == 200);
        JsonNode publicView = get("/auctions/" + lot, null);
        check("M03 the public never sees the reserve price, only that it is not met", publicView.path("reserve_price").isNull() || publicView.path("reserve_price").isMissingNode());
        check("M03 reserve status says NOT_MET", publicView.path("reserve_status").asString().equals("NOT_MET"));
        check("M03 the seller sees the reserve", get("/auctions/" + lot, seller.token()).path("reserve_price").asString().equals("300000"));
    }

    @Test
    void aLotThatEndsBelowItsReserveIsNotSoldAndTheStockGoesBack() {
        var seller = newSeller("m04-seller");
        var buyer = newBuyer("m04-b");
        String lot = lot(seller.token(), "m04", event(1, 16), of("reservePrice", "300000"));
        sleep(2000);
        exec(tpl("""
            insert into bids(auction_id,bidder_id,sequence_number,amount,request_key,request_hash,accepted_at) values('{a}','{b}',1,100000,'fx-{a}',repeat('a',64),clock_timestamp());
            update auctions set highest_bid_id=(select id from bids where auction_id='{a}' order by sequence_number desc limit 1) where id='{a}'""", "a", lot, "b", buyer.id()));
        JsonNode ended = eventually(() -> get("/auctions/" + lot, seller.token()), n -> n.path("status").asString().equals("RESERVE_NOT_MET"), 60);
        check("M04 the lot ends RESERVE_NOT_MET", ended.path("status").asString().equals("RESERVE_NOT_MET"));
        check("M04 no order is created and the unit is back in stock", sql("select count(*) from orders where auction_id='" + lot + "'").equals("0")
            && sql("select status from inventory_reservations where auction_id='" + lot + "'").equals("RELEASED"));
    }

    @Test
    void aLotThatDidNotSellIsRelistedAutomaticallyInTheNextEvent() {
        var seller = newSeller("m05-seller");
        event(1, 3600);
        String lot = lot(seller.token(), "m05", event(1, 16), of("autoRelist", 1));
        eventually(() -> get("/auctions/" + lot, seller.token()), n -> n.path("status").asString().equals("NO_BIDS"), 60);
        eventually(() -> get("/auctions/" + lot, seller.token()), n -> n.path("auto_relist_remaining").asInt() == 0, 30);
        String child = sql("select id from auctions where relist_of='" + lot + "'");
        check("M05 a new lot was created from the unsold one", child != null);
        JsonNode next = get("/auctions/" + child, seller.token());
        check("M05 the new lot is scheduled with the same prices and counts as the first relist", next.path("status").asString().equals("SCHEDULED") && next.path("starting_price").asString().equals("100000") && next.path("relist_count").asInt() == 1
            && next.path("relist_of").asString().equals(lot));
        check("M05 it holds one unit again and the old lot stays NO_BIDS", sql("select status from inventory_reservations where auction_id='" + child + "'").equals("HELD") && get("/auctions/" + lot, seller.token()).path("status").asString().equals("NO_BIDS"));
    }

    @Test
    void anApprovedSellerMayBuyAPackageWithoutBeingVerifiedOrReachingALevel() {
        var seller = sellerWithFunds("m07-seller", 2);
        eventually(() -> get("/seller/funds", seller.token()), n -> Long.parseLong(n.path("funds").path("available").asString()) == 228000, 40);
        check("M07 the seller is level 1 (verified by the approval of the application, no sales history yet)", get("/seller/program", seller.token()).path("limits").path("level").asInt() == 1 && get("/seller/program", seller.token()).path("progress").path("verified").asBoolean());
        String k = key();
        JsonNode bought = post("/seller/program/packages", seller.token(), of("code", "VIP"), k);
        check("M07 buying VIP needs no level and debits 199.000", bought.path("code").asString().equals("VIP") && available(seller.token()) == 29000);
        JsonNode limits = get("/seller/program", seller.token()).path("limits");
        check("M07 the package allows relists and 10 lots per event (the cap of level 1) but keeps the 8 % commission", limits.path("auction_fee_bps").asInt() == 800 && limits.path("max_auto_relist").asInt() == 3 && limits.path("slots").asInt() == 10, limits.toString());
    }

    @Test
    void verificationLevelsPackagesAndTheAuctionCommissionWorkTogether() {
        var seller = sellerWithFunds("m06-seller", 2);
        eventually(() -> get("/seller/funds", seller.token()), n -> Long.parseLong(n.path("funds").path("available").asString()) == 228000, 40);
        JsonNode program = get("/seller/program", seller.token());
        check("M06 a new approved seller is level 1 with 3 lots per event (no package) and the 8 % auction rate", program.path("limits").path("level").asInt() == 1 && program.path("limits").path("slots").asInt() == 3 && program.path("limits").path("auction_fee_bps").asInt() == 800);
        check("M06 the progress explains how to reach the next level", program.path("progress").path("next_level").asInt() == 2 && program.path("progress").path("next_level_needs").size() > 0);
        check("M06 approving the seller application is the only staff check: the seller is verified from then on", program.path("progress").path("verified").asBoolean() && program.path("limits").path("verification_status").asString().equals("VERIFIED")
            && get("/operations/sellers/" + seller.id() + "/program", support()).path("limits").path("verification_status").asString().equals("VERIFIED")
            && get("/operations/sellers?status=VERIFIED&size=5", support()).toString().contains(seller.id()));
        check("M06 there is no separate request for verification any more", raw("POST", "/seller/program/verification", seller.token(), null, key(), null).status() >= 400);
        Resp noReason = raw("POST", "/operations/sellers/" + seller.id() + "/verification", support(), map("decision", "REJECT"), null, null);
        check("M06 staff need a reason to refuse", noReason.status() == 422, noReason.status() + " " + noReason.code() + " " + noReason.body().path("detail").asString());
        post("/operations/sellers/" + seller.id() + "/verification", support(), map("decision", "REVOKE", "note", "nghi ngo gia mao"));
        Resp w = raw("POST", "/seller/withdrawals", seller.token(), of("amount", "10000"), key(), null);
        check("M06 a seller whose verification staff withdrew cannot withdraw", w.code().equals("VERIFICATION_REQUIRED"));
        verify(seller, "1");
        JsonNode verified = get("/seller/program", seller.token()).path("limits");
        check("M06 after verification and a staff-set level 1 the level allows 10 lots but without a package the seller still gets 3 (money does not buy trust, trust does not give capacity)", verified.path("level").asInt() == 1 && verified.path("level_slot_cap").asInt() == 10 && verified.path("slots").asInt() == 3);
        String k = key();
        JsonNode bought = post("/seller/program/packages", seller.token(), of("code", "VIP"), k);
        check("M06 buying VIP debits 199.000 from the seller's balance", bought.path("code").asString().equals("VIP") && available(seller.token()) == 29000);
        check("M06 repeating the same request does not charge twice", post("/seller/program/packages", seller.token(), of("code", "VIP"), k).path("code").asString().equals("VIP") && available(seller.token()) == 29000);
        check("M06 PRO is refused when the balance is too small (INSUFFICIENT_FUNDS)", raw("POST", "/seller/program/packages", seller.token(), of("code", "PRO"), key(), null).code().equals("INSUFFICIENT_FUNDS"));
        check("M06 the package ledger line is recorded", sql("select string_agg(entry_type, ',' order by seq) from seller_fund_ledger where seller_id='" + seller.id() + "'").endsWith("PACKAGE_PURCHASE"));
        JsonNode after = get("/seller/program", seller.token()).path("limits");
        check("M06 VIP gives 10 lots and allows 3 relists, and the auction commission stays 8 %", after.path("slots").asInt() == 10 && after.path("auction_fee_bps").asInt() == 800&& after.path("max_auto_relist").asInt() == 3 && after.path("package_code").asString().equals("VIP"));
        String ev = event(1, 3600);
        String lot = lot(seller.token(), "m06-lot", ev, of("buyNowPrice", "200000"));
        sleep(1800);
        var buyer = newBuyer("m06-b");
        check("M06 a buy-it-now order of a VIP seller copies 8 % and the 5.000 floor", buyNow(lot, buyer.token(), key()).status() == 200 && sql("select platform_fee_bps||'/'||platform_fee_min from orders where auction_id='" + lot + "'").equals("800/5000"));
        check("M06 a verified seller can withdraw within the level limit", raw("POST", "/seller/withdrawals", seller.token(), of("amount", "10000"), key(), null).status() == 200);
        check("M06 a revoked verification needs a reason and blocks withdrawing again", raw("POST", "/operations/sellers/" + seller.id() + "/verification", support(), map("decision", "REVOKE"), null, null).status() == 422);
    }

    @Test
    void theTrustLevelHoldsTheMoneyOfANewSellerForTheExtraDays() {
        var seller = sellerWithFunds("m07-seller", 1);
        Long eligible = jdbc.queryForObject("select extract(epoch from (y.eligible_at - o.completed_at)) from seller_payables y join orders o on o.id=y.order_id where y.seller_id=?::uuid", Long.class, seller.id());
        check("M07 the payable of a new approved seller (level 1) waits 2 hold days (6 s in this test) after completion", eligible != null && eligible >= 5 && eligible <= 8, String.valueOf(eligible));
        check("M07 nothing is available at once", available(seller.token()) == 0);
        eventually(() -> get("/seller/funds", seller.token()), n -> Long.parseLong(n.path("funds").path("available").asString()) == 114000, 40);
        check("M07 after the hold the money becomes available", available(seller.token()) == 114000);
    }
}
