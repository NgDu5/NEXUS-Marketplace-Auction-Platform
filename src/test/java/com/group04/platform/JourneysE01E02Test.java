package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.List;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class JourneysE01E02Test extends NexusScenario {

    @Test
    void e01NewAccountBecomesSellerAndSellsOneProductToAnotherBuyerUntilCompleted() {
        var owner = newUnapprovedSeller("e01-owner");
        check("E01 a new seller account has no seller tools until it is approved", raw("POST", "/seller/products", owner.token(), of("x", "y"), key(), null).status() == 403);

        JsonNode application = get("/me/seller-application", owner.token()).get(0);
        check("E01 the application waits for staff", application.path("status").asString().equals("SUBMITTED"));
        check("E01 staff find it in the review queue", find(get("/operations/seller-applications?status=SUBMITTED", support()), "applicant_id", owner.id()) != null);
        post("/operations/seller-applications/" + application.path("id").asString() + "/approve", support(), null);
        check("E01 the applicant is told in the inbox", unreadKinds(owner.token()).contains("SELLER_APPLICATION_APPROVED"));
        check("E01 the account is now an approved seller and only a seller", get("/me", owner.token()).path("role").asString().equals("SELLER") && get("/me", owner.token()).path("seller_approved").asBoolean());

        String category = category();
        var body = map("categoryId", category, "title", "E01 chiếc bình gốm " + run, "description", "Bình gốm thủ công, hàng demo", "condition", "NEW", "price", "250000",
            "image", "/assets/product.svg", "status", "ACTIVE", "saleMode", "FIXED_PRICE");
        JsonNode product = post("/seller/products", owner.token(), body, key());
        String productId = product.path("id").asString();
        check("E01 a new product starts unreviewed", product.path("moderation_status").asString().equals("DRAFT"));
        check("E01 and is not in the public catalog", find(get("/products?q=" + run, null), "id", productId) == null);
        post("/seller/products/" + productId + "/submit", owner.token(), null);
        check("E01 pending products are still private", find(get("/products?q=" + run, null), "id", productId) == null);
        check("E01 staff see it in the moderation queue", find(get("/operations/moderation/products?status=PENDING", support()), "id", productId) != null);
        post("/operations/moderation/products/" + productId + "/approve", support(), null);
        post("/seller/products/" + productId + "/adjustments", owner.token(), of("delta", 2, "reason", "Nhập kho ban đầu"), key());
        check("E01 once approved and stocked it is public with stock", find(get("/products?q=" + run, null), "id", productId).path("available_quantity").asInt() == 2);

        var buyer = newBuyer("e01-buyer");
        Placed order = checkout(buyer.token(), productId);
        check("E01 the order waits for payment and holds one unit", order.order().path("status").asString().equals("AWAITING_PAYMENT")
            && find(get("/products?q=" + run, null), "id", productId).path("available_quantity").asInt() == 1);
        paid(buyer.token(), support(), order.id());
        check("E01 payment confirmed: PAID, and the seller is told", get("/orders/" + order.id(), buyer.token()).path("status").asString().equals("PAID") && unreadKinds(owner.token()).contains("ORDER_TO_PREPARE"));

        JsonNode shipment = handOver(owner.token(), order.id());
        carrier(shipment.path("id").asString(), "IN_TRANSIT");
        check("E01 in delivery", get("/orders/" + order.id(), buyer.token()).path("status").asString().equals("IN_DELIVERY"));
        carrier(shipment.path("id").asString(), "DELIVERED");
        JsonNode delivered = get("/orders/" + order.id(), buyer.token());
        check("E01 delivered, awaiting the buyer's confirmation", delivered.path("status").asString().equals("DELIVERED") && !delivered.path("receipt_due_at").isNull());
        check("E01 the seller is owed nothing before completion", get("/seller/payables", owner.token()).isEmpty());
        JsonNode completed = post("/orders/" + order.id() + "/confirm-receipt", buyer.token(), null);
        check("E01 the buyer confirms receipt and the order is COMPLETED", completed.path("status").asString().equals("COMPLETED"));
        JsonNode payable = find(get("/seller/payables", owner.token()), "order_id", order.id());
        check("E01 the seller now has one pending payable net of the platform fee", payable != null && payable.path("status").asString().equals("PENDING")
            && Long.parseLong(payable.path("net_amount").asString()) == Long.parseLong(payable.path("goods_amount").asString()) - Long.parseLong(payable.path("platform_fee").asString()));
        JsonNode funds = eventually(() -> get("/seller/funds", owner.token()), n -> Long.parseLong(n.path("funds").path("available").asString()) > 0);
        check("E01 the net amount reaches the seller's available balance by itself (no administrator payout)", funds.path("funds").path("available").asString().equals(payable.path("net_amount").asString())
            && raw("POST", "/admin/payables/" + payable.path("id").asString() + "/payout", admin(), null, null, null).status() >= 400);
    }

    @Test
    void e02ProblemOrderIsReviewedByStaffReturnedRefundedAndTheCaseIsClosed() {
        var seller = newSeller("e02-seller");
        var buyer = newBuyer("e02-buyer");
        var listed = product(seller.token(), category(), "e02", 3);
        Placed order = checkout(buyer.token(), listed.id());
        paid(buyer.token(), support(), order.id());
        var shipment = handOver(seller.token(), order.id());
        carrier(shipment.path("id").asString(), "DELIVERED");

        JsonNode opened = post("/orders/" + order.id() + "/complaints", buyer.token(), of("kind", "DAMAGED", "description", "Bình bị nứt ở miệng khi nhận hàng", "evidence", List.of("/assets/product.svg")));
        String caseId = opened.path("header").path("id").asString();
        check("E02 a complaint holds the order open (no automatic completion)", opened.path("header").path("status").asString().equals("OPEN"));
        post("/seller/cases/" + caseId + "/respond", seller.token(), of("text", "Tôi xác nhận có thể do vận chuyển, đồng ý nhận lại hàng"));
        check("E02 the case is in the staff queue", find(get("/operations/cases?owner=unassigned", support()), "id", caseId) != null);
        post("/operations/cases/" + caseId + "/claim", support(), null);
        post("/operations/cases/" + caseId + "/notes", support(), of("text", "Đã xem ảnh bằng chứng: miệng bình nứt rõ"));
        JsonNode awaiting = post("/operations/cases/" + caseId + "/decide", support(), of("decision", "REQUIRE_RETURN", "note", "Gửi trả hàng về người bán để kiểm tra, sau đó hoàn tiền"));
        check("E02 staff require the return", awaiting.path("header").path("status").asString().equals("AWAITING_RETURN"));

        post("/cases/" + caseId + "/return/shipped", buyer.token(), of("text", "Đã gửi trả qua bưu cục, mã demo 998877"));
        post("/seller/cases/" + caseId + "/return/received", seller.token(), of("text", "Đã nhận hàng trả, đúng là bị nứt"));
        JsonNode resolved = post("/operations/cases/" + caseId + "/decide", support(), of("decision", "ACCEPT_RETURN", "note", "Hàng trả về hư hỏng đúng như khiếu nại, hoàn tiền toàn bộ"));
        check("E02 the case is closed with the decision", resolved.path("header").path("status").asString().equals("RESOLVED") && resolved.path("header").path("decision").asString().equals("ACCEPT_RETURN"));

        JsonNode refund = find(get("/operations/refunds?status=REQUESTED", admin()), "order_id", order.id());
        check("E02 one full refund is requested for the order", refund != null && refund.path("amount").asString().equals(get("/orders/" + order.id(), buyer.token()).path("total_amount").asString()));
        check("E02 staff cannot move the money", raw("POST", "/operations/refunds/" + refund.path("id").asString() + "/approve", support(), null, null, null).status() == 403);
        check("E02 the administrator approves and the simulated provider refunds", post("/operations/refunds/" + refund.path("id").asString() + "/approve", admin(), null).path("status").asString().equals("SUCCEEDED"));

        JsonNode after = get("/orders/" + order.id(), buyer.token());
        check("E02 the order is REFUNDED and the buyer was told", after.path("status").asString().equals("REFUNDED") && unreadKinds(buyer.token()).contains("REFUND_SUCCEEDED"));
        check("E02 the seller owes nothing for a refunded order", get("/seller/payables", seller.token()).isEmpty());
        check("E02 the case stays closed for staff and for the buyer", get("/operations/cases/" + caseId, support()).path("header").path("status").asString().equals("RESOLVED")
            && find(get("/orders/" + order.id() + "/cases", buyer.token()), "id", caseId).path("status").asString().equals("RESOLVED"));
    }

    private static JsonNode find(JsonNode list, String field, String value) {
        for (JsonNode n : list) if (n.path(field).asString().equals(value)) return n;
        return null;
    }

    private String unreadKinds(String token) {
        StringBuilder kinds = new StringBuilder();
        for (JsonNode n : get("/me/notifications?unread=true&size=100", token)) kinds.append(n.path("kind").asString()).append(' ');
        return kinds.toString();
    }
}
