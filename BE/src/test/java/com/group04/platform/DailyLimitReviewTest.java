package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/** A day of sales above the trust level's limit is not blocked, it waits for a staff check before the seller is paid. */
class DailyLimitReviewTest extends NexusScenario {
    private JsonNode openHold(String orderId) {
        for (JsonNode h : get("/operations/payout-holds?state=OPEN&size=100", support())) if (h.path("order_id").asString().equals(orderId)) return h;
        return null;
    }

    @Test
    void salesAboveTheDailyLimitOfANewSellerWaitForAStaffCheck() {
        var seller = newSeller("dl1-seller");
        var buyer = newBuyer("dl1-buyer");
        var product = listed(seller.token(), category(), "dl1", 3, "FIXED_PRICE", "26000000");
        Placed order = checkout(buyer.token(), product.id(), 2);
        paid(buyer.token(), support(), order.id());
        var ship = handOver(seller.token(), order.id());
        carrier(ship.path("id").asString(), "DELIVERED");
        post("/orders/" + order.id() + "/confirm-receipt", buyer.token(), null);
        JsonNode hold = eventually(() -> {
            JsonNode h = openHold(order.id());
            return h == null ? tools.jackson.databind.json.JsonMapper.builder().build().createObjectNode() : h;
        }, n -> n.has("id"), 30);
        check("DL01 52 million of goods in a day is over the 50 million limit of level 1: a DAILY_LIMIT_REVIEW hold opens", hold.path("kind").asString().equals("DAILY_LIMIT_REVIEW") && hold.path("goods_amount").asString().equals("52000000"));
        sleep(3000);
        check("DL01 the seller is not paid yet", Long.parseLong(get("/seller/funds", seller.token()).path("funds").path("available").asString()) == 0);
        post("/operations/payout-holds/" + hold.path("id").asString() + "/release", support(), of("note", "doanh so hop le"));
        eventually(() -> get("/seller/funds", seller.token()), n -> Long.parseLong(n.path("funds").path("available").asString()) == 49400000, 40);
        check("DL01 after the review the seller receives 52 million minus the 5 % commission", Long.parseLong(get("/seller/funds", seller.token()).path("funds").path("available").asString()) == 49400000);
    }

    @Test
    void anOrderWithinTheDailyLimitIsNotHeld() {
        var seller = newSeller("dl2-seller");
        var buyer = newBuyer("dl2-buyer");
        Placed order = paidOrder(seller.token(), buyer.token(), "dl2", 2);
        var ship = handOver(seller.token(), order.id());
        carrier(ship.path("id").asString(), "DELIVERED");
        post("/orders/" + order.id() + "/confirm-receipt", buyer.token(), null);
        eventually(() -> get("/seller/funds", seller.token()), n -> Long.parseLong(n.path("funds").path("available").asString()) == 114000, 40);
        check("DL02 a normal order is paid at once and opens no review", openHold(order.id()) == null);
    }
}
