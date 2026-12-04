package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.Base64;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

/** Marketplace rules, part 2: packing/unboxing evidence, staff review of high-value orders and staff holds on a payout. */
@TestPropertySource(properties = {"nexus.marketplace.high-value-review-threshold=150000", "nexus.marketplace.hold-day-seconds=0"})
class MoneyControlsTest extends NexusScenario {
    private static final byte[] PNG = Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==");

    private String photo(String token) {
        Resp up = upload("/seller/media", token, "photo.png", "image/png", PNG);
        if (up.status() != 200 && up.status() != 201) throw new AssertionError("upload " + up.status() + " " + up.code());
        return up.body().path("url").asString();
    }

    private Resp evidence(String order, String token, String kind, String ref) { return raw("POST", "/orders/" + order + "/evidence", token, of("kind", kind, "mediaRef", ref), null, null); }

    private long available(String token) { return Long.parseLong(get("/seller/funds", token).path("funds").path("available").asString()); }

    /** Two units of a 120.000 product: goods 240.000, above the 150.000 review threshold of this test class. */
    private Placed bigOrder(Account seller, Account buyer, String label) {
        var p = product(seller.token(), category(), label, 3);
        Placed order = checkout(buyer.token(), p.id(), 2);
        paid(buyer.token(), support(), order.id());
        return order;
    }

    private String ship(Account seller, String orderId) {
        post("/seller/orders/" + orderId + "/prepare", seller.token(), null);
        return post("/seller/orders/" + orderId + "/shipment", seller.token(), null, key()).path("id").asString();
    }

    private JsonNode openHold(String orderId, String kind) {
        for (JsonNode h : get("/operations/payout-holds?state=OPEN&size=100", support()))
            if (h.path("order_id").asString().equals(orderId) && h.path("kind").asString().equals(kind)) return h;
        return null;
    }

    @Test
    void aBigOrderNeedsAPackingPhotoThenAStaffCheckBeforeTheSellerIsPaid() {
        var seller = newSeller("mc1-seller");
        var buyer = newBuyer("mc1-buyer");
        Placed order = bigOrder(seller, buyer, "mc1");
        post("/seller/orders/" + order.id() + "/prepare", seller.token(), null);
        check("MC01 a shipment for a big order is refused without a packing photo (EVIDENCE_REQUIRED)", raw("POST", "/seller/orders/" + order.id() + "/shipment", seller.token(), null, key(), null).code().equals("EVIDENCE_REQUIRED"));
        String ref = photo(seller.token());
        check("MC01 the buyer cannot add a packing photo", upload("/orders/" + order.id() + "/evidence/photos?kind=PACKING", buyer.token(), "photo.png", "image/png", PNG).body().path("code").asString().equals("EVIDENCE_ROLE"));
        check("MC01 the seller cannot add an unboxing photo", evidence(order.id(), seller.token(), "UNBOXING", ref).code().equals("EVIDENCE_ROLE"));
        check("MC01 a photo must be one the person uploaded", evidence(order.id(), seller.token(), "PACKING", "/api/v1/media/00000000-0000-0000-0000-000000000001").status() == 422);
        check("MC01 the seller adds a packing photo", evidence(order.id(), seller.token(), "PACKING", ref).status() == 200);
        String shipment = post("/seller/orders/" + order.id() + "/shipment", seller.token(), null, key()).path("id").asString();
        check("MC01 and now the shipment is created", shipment != null && !shipment.isBlank());
        check("MC01 the buyer cannot add an unboxing photo before the parcel is on its way", upload("/orders/" + order.id() + "/evidence/photos?kind=UNBOXING", buyer.token(), "photo.png", "image/png", PNG).body().path("code").asString().equals("EVIDENCE_CLOSED"));
        carrier(shipment, "HANDED_OVER");
        carrier(shipment, "DELIVERED");
        check("MC01 the buyer has no general upload right", upload("/seller/media", buyer.token(), "photo.png", "image/png", PNG).status() == 403);
        check("MC01 after delivery the buyer adds an unboxing photo through the evidence upload", upload("/orders/" + order.id() + "/evidence/photos?kind=UNBOXING&note=hop+con+nguyen", buyer.token(), "photo.png", "image/png", PNG).status() == 200);
        check("MC01 staff and both parties can read the evidence, a stranger cannot", get("/orders/" + order.id() + "/evidence", support()).size() == 2 && get("/orders/" + order.id() + "/evidence", buyer.token()).size() == 2
            && raw("GET", "/orders/" + order.id() + "/evidence", newBuyer("mc1-stranger").token(), null, null, null).status() == 404);

        post("/orders/" + order.id() + "/confirm-receipt", buyer.token(), null);
        JsonNode review = eventually(() -> {
            JsonNode h = openHold(order.id(), "HIGH_VALUE_REVIEW");
            return h == null ? tools.jackson.databind.json.JsonMapper.builder().build().createObjectNode() : h;
        }, n -> n.has("id"), 30);
        check("MC01 completion opens a HIGH_VALUE_REVIEW hold that shows the evidence counts", review.path("packing_photos").asInt() == 1 && review.path("unboxing_photos").asInt() == 1 && review.path("goods_amount").asString().equals("240000"));
        sleep(3000);
        check("MC01 the seller is not paid while the review is open", available(seller.token()) == 0);
        check("MC01 the seller can see why", get("/seller/payout-holds", seller.token()).toString().contains("HIGH_VALUE_REVIEW"));
        check("MC01 a seller cannot release their own hold", raw("POST", "/operations/payout-holds/" + review.path("id").asString() + "/release", seller.token(), of("note", "toi tu duyet"), null, null).status() == 403);
        JsonNode released = post("/operations/payout-holds/" + review.path("id").asString() + "/release", support(), of("note", "du bang chung"));
        check("MC01 staff release the review", released.path("released_at").asString().length() > 5);
        eventually(() -> get("/seller/funds", seller.token()), n -> Long.parseLong(n.path("funds").path("available").asString()) == 228000, 40);
        check("MC01 then the seller receives 240.000 minus the 5 % commission", available(seller.token()) == 228000);
        check("MC01 a released hold cannot be released twice", raw("POST", "/operations/payout-holds/" + review.path("id").asString() + "/release", support(), of("note", "lan nua"), null, null).code().equals("HOLD_RELEASED"));
        check("MC01 money already paid out cannot be held any more (ALREADY_RELEASED)", raw("POST", "/operations/orders/" + order.id() + "/payout-hold", support(), of("reason", "muon giu lai"), null, null).code().equals("ALREADY_RELEASED"));
    }

    @Test
    void aStaffViolationHoldKeepsTheMoneyUntilStaffReleaseIt() {
        var seller = newSeller("mc2-seller");
        var buyer = newBuyer("mc2-buyer");
        Placed order = bigOrder(seller, buyer, "mc2");
        post("/seller/orders/" + order.id() + "/prepare", seller.token(), null);
        evidence(order.id(), seller.token(), "PACKING", photo(seller.token()));
        String shipment = post("/seller/orders/" + order.id() + "/shipment", seller.token(), null, key()).path("id").asString();
        carrier(shipment, "HANDED_OVER");
        carrier(shipment, "DELIVERED");
        check("MC02 a hold needs a reason of at least 5 characters", raw("POST", "/operations/orders/" + order.id() + "/payout-hold", support(), of("reason", "ab"), null, null).status() == 422);
        check("MC02 only staff can hold", raw("POST", "/operations/orders/" + order.id() + "/payout-hold", buyer.token(), of("reason", "hang gia"), null, null).status() == 403
            && raw("POST", "/operations/orders/" + order.id() + "/payout-hold", seller.token(), of("reason", "hang gia"), null, null).status() == 403);
        JsonNode held = post("/operations/orders/" + order.id() + "/payout-hold", support(), of("reason", "Nghi ngo hang khong dung mo ta, dang xac minh"));
        check("MC02 staff hold the payout for a violation", held.path("kind").asString().equals("VIOLATION") && held.path("released_at").isNull());
        check("MC02 a second violation hold on the same order is refused (ALREADY_HELD)", raw("POST", "/operations/orders/" + order.id() + "/payout-hold", support(), of("reason", "them mot ly do nua"), null, null).code().equals("ALREADY_HELD"));
        check("MC02 an unknown order is 404", raw("POST", "/operations/orders/00000000-0000-0000-0000-00000000dead/payout-hold", support(), of("reason", "khong co don"), null, null).status() == 404);
        post("/orders/" + order.id() + "/confirm-receipt", buyer.token(), null);
        JsonNode review = eventually(() -> {
            JsonNode h = openHold(order.id(), "HIGH_VALUE_REVIEW");
            return h == null ? tools.jackson.databind.json.JsonMapper.builder().build().createObjectNode() : h;
        }, n -> n.has("id"), 30);
        post("/operations/payout-holds/" + review.path("id").asString() + "/release", support(), of("note", "du bang chung"));
        sleep(3500);
        check("MC02 the high-value review is released but the violation hold still keeps the money", available(seller.token()) == 0);
        String violation = openHold(order.id(), "VIOLATION").path("id").asString();
        check("MC02 releasing a violation hold needs a note", raw("POST", "/operations/payout-holds/" + violation + "/release", support(), null, null, null).status() == 422);
        post("/operations/payout-holds/" + violation + "/release", support(), of("note", "da xac minh hang dung mo ta"));
        eventually(() -> get("/seller/funds", seller.token()), n -> Long.parseLong(n.path("funds").path("available").asString()) == 228000, 40);
        check("MC02 once the violation hold is released the seller is paid", available(seller.token()) == 228000);
        check("MC02 the closed holds stay in the history", get("/operations/payout-holds?state=CLOSED&size=100", support()).toString().contains("VIOLATION"));
        String audit = "/operations/audit?scopes=PAYOUT&q=" + order.id();
        JsonNode events = get(audit, admin());
        check("MC02 the audit links the order, placement and release with staff reasons and states",
            events.toString().contains("PAYOUT.HELD") && events.toString().contains("PAYOUT.HOLD_RELEASED")
                && events.toString().contains("Nghi ngo hang khong dung mo ta")
                && events.toString().contains("da xac minh hang dung mo ta")
                && events.toString().contains("\"old_state\":\"HELD\"")
                && events.toString().contains("\"new_state\":\"RELEASED\""));
    }
}
