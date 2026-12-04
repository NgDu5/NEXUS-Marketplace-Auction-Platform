package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.Base64;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

/** A complaint seen and answered by both sides: each side reads the whole case and its photos, the seller answers with photos, staff decide, the admin sees the context of the refund, and late answers are reminded once. */
@TestPropertySource(properties = {"nexus.marketplace.case-reminder-hours=0", "nexus.marketplace.case-reminder-every-seconds=1"})
class CaseBothSidesTest extends NexusScenario {
    private static final byte[] PNG = Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==");

    @Test
    void bothSidesSeeTheCaseAndTheAdminSeesItBehindTheRefund() {
        var seller = newSeller("cb-seller");
        var buyer = newBuyer("cb-buyer");
        var stranger = newBuyer("cb-stranger");
        Placed order = paidOrder(seller.token(), buyer.token(), "cb1", 1);
        var ship = handOver(seller.token(), order.id());
        carrier(ship.path("id").asString(), "DELIVERED");

        String buyerPhoto = upload("/orders/" + order.id() + "/complaint-evidence", buyer.token(), "hong.png", "image/png", PNG).body().path("url").asString();
        JsonNode opened = post("/orders/" + order.id() + "/complaints", buyer.token(), of("kind", "DAMAGED", "description", "Hộp móp, sản phẩm xước nặng", "evidence", List.of(buyerPhoto)));
        String caseId = opened.path("header").path("id").asString();
        check("the buyer's case list contains their case and isolates other accounts",
            get("/cases", buyer.token()).valueStream().anyMatch(item -> item.path("id").asString().equals(caseId))
            && get("/cases", stranger.token()).size() == 0 && raw("GET", "/cases", seller.token(), null, null, null).status() == 403);

        JsonNode asSeller = get("/cases/" + caseId, seller.token());
        check("CB01 the seller reads the buyer's description and photo, marked as the buyer's", asSeller.path("detail").asString().contains("Hộp móp") && asSeller.path("evidence").size() == 1
            && asSeller.path("evidence").get(0).path("side").asString().equals("BUYER"), asSeller.toString());
        check("CB02 the buyer reads it too, and a stranger cannot", get("/cases/" + caseId, buyer.token()).path("header").path("id").asString().equals(caseId) && raw("GET", "/cases/" + caseId, stranger.token(), null, null, null).status() == 404);

        String sellerPhoto = upload("/seller/cases/" + caseId + "/evidence", seller.token(), "goi-hang.png", "image/png", PNG).body().path("url").asString();
        check("CB03 only the seller of the case uploads for it", upload("/seller/cases/" + caseId + "/evidence", buyer.token(), "a.png", "image/png", PNG).status() == 403 && sellerPhoto.startsWith("/api/v1/media/"));
        check("CB04 the seller cannot attach someone else's photo", raw("POST", "/seller/cases/" + caseId + "/respond", seller.token(), of("text", "Hàng đóng gói kỹ khi giao", "evidence", List.of(buyerPhoto)), null, null).status() == 422);
        JsonNode answered = post("/seller/cases/" + caseId + "/respond", seller.token(), of("text", "Hàng đóng gói kỹ khi giao, có ảnh lúc đóng", "evidence", List.of(sellerPhoto)));
        List<String> sides = new java.util.ArrayList<>();
        for (JsonNode e : answered.path("evidence")) sides.add(e.path("side").asString());
        check("CB05 the seller's answer carries a photo marked as the seller's", sides.equals(List.of("BUYER", "SELLER")), sides.toString());
        check("CB06 the buyer sees the seller's answer and photo, but no staff notes", get("/cases/" + caseId, buyer.token()).path("evidence").size() == 2 && get("/cases/" + caseId, buyer.token()).path("seller_response").asString().contains("đóng gói"));

        post("/operations/cases/" + caseId + "/claim", support(), null);
        post("/operations/cases/" + caseId + "/notes", support(), of("text", "Ghi chú nội bộ: ảnh hộp có vết móp thật"));
        check("CB07 staff notes stay hidden from both parties", !get("/cases/" + caseId, seller.token()).path("notes").toString().contains("Ghi chú nội bộ") && !get("/cases/" + caseId, buyer.token()).path("notes").toString().contains("Ghi chú nội bộ"));
        post("/operations/cases/" + caseId + "/decide", support(), of("decision", "REFUND_NO_RETURN", "note", "Ảnh cho thấy hộp móp khi giao"));
        JsonNode buyerRefunds = get("/cases/" + caseId, buyer.token()).path("refunds");
        check("the buyer sees the requested refund amount without staff details", buyerRefunds.size() == 1
            && buyerRefunds.get(0).path("status").asString().equals("REQUESTED")
            && buyerRefunds.get(0).path("amount").asString().equals(order.order().path("total_amount").asString())
            && !buyerRefunds.get(0).has("failure_note"));

        JsonNode refund = null;
        for (JsonNode r : get("/operations/refunds?status=REQUESTED", admin())) if (r.path("order_id").asString().equals(order.id())) refund = r;
        check("CB08 the admin sees the refund with both people, the case, the buyer's words, the decision and the photos of both sides", refund != null && refund.path("buyer_name").asString().length() > 0 && refund.path("seller_name").asString().length() > 0
            && refund.path("case_type").asString().equals("COMPLAINT") && refund.path("case_detail").asString().contains("Hộp móp") && refund.path("decision").asString().equals("REFUND_NO_RETURN")
            && refund.path("decision_note").asString().contains("hộp móp") && refund.path("evidence").size() == 2, String.valueOf(refund));
        var audit = new java.util.HashMap<String, JsonNode>();
        for (var entry : get("/operations/audit?scopes=CASE&q=" + caseId, admin())) {
            audit.put(entry.path("action").asString(), entry);
            check("CB09 every event links the order", entry.path("order_id").asString().equals(order.id()));
        }
        String staffId = get("/me", support()).path("id").asString();
        check("CB09 the buyer opened the case", audit.get("CASE.OPENED").path("actor_id").asString().equals(buyer.id())
            && audit.get("CASE.OPENED").path("new_state").asString().equals("OPEN"));
        check("CB09 the seller replied", audit.get("CASE.SELLER_RESPONDED").path("actor_id").asString().equals(seller.id()));
        check("CB09 support claimed the case", audit.get("CASE.CLAIMED").path("actor_id").asString().equals(staffId)
            && audit.get("CASE.CLAIMED").path("old_state").asString().equals("OPEN") && audit.get("CASE.CLAIMED").path("new_state").asString().equals("IN_REVIEW"));
        check("CB09 support resolved the case", audit.get("CASE.DECISION").path("actor_id").asString().equals(staffId)
            && audit.get("CASE.DECISION").path("old_state").asString().equals("IN_REVIEW")
            && audit.get("CASE.DECISION").path("new_state").asString().equals("RESOLVED"));
    }

    @Test
    void aSellerWhoHasNotAnsweredIsRemindedOnce() {
        var seller = newSeller("cr-seller");
        var buyer = newBuyer("cr-buyer");
        Placed order = paidOrder(seller.token(), buyer.token(), "cr1", 1);
        carrier(handOver(seller.token(), order.id()).path("id").asString(), "DELIVERED");
        String caseId = post("/orders/" + order.id() + "/complaints", buyer.token(), of("kind", "OTHER", "description", "Tôi cần được hỗ trợ đơn này")).path("header").path("id").asString();
        for (int i = 0; i < 40 && !sql("select count(*) from notifications where user_id='" + seller.id() + "' and kind='CASE_SELLER_REMINDER'").equals("1"); i++) sleep(500);
        sleep(2500);
        check("CR01 the seller gets exactly one reminder", sql("select count(*) from notifications where user_id='" + seller.id() + "' and kind='CASE_SELLER_REMINDER'").equals("1"));
    }
}
