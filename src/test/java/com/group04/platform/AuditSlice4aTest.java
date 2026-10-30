package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.List;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class AuditSlice4aTest extends NexusScenario {

    @Test
    void r01ReceiptWindowCompletesOnceAndAComplaintBlocksIt() {
        var seller = newSeller("r01-seller");
        var buyer = newBuyer("r01-buyer");
        Placed quiet = paidOrder(seller.token(), buyer.token(), "r01-quiet", 2);
        var ship = handOver(seller.token(), quiet.id());
        carrier(ship.path("id").asString(), "DELIVERED");
        JsonNode delivered = get("/orders/" + quiet.id(), buyer.token());
        check("R01 delivered, not completed; the 3-day window is recorded", delivered.path("status").asString().equals("DELIVERED") && !delivered.path("receipt_due_at").isNull());
        sleep(1500);
        check("R01 inside the window the order stays DELIVERED", get("/orders/" + quiet.id(), buyer.token()).path("status").asString().equals("DELIVERED"));
        exec("update orders set receipt_due_at=clock_timestamp()-interval '1 second' where id='" + quiet.id() + "'");
        JsonNode auto = eventually(() -> get("/orders/" + quiet.id(), buyer.token()), x -> x.path("status").asString().equals("COMPLETED"));
        check("R01 the window passing completes the order exactly once, with its invoice", !auto.path("completed_at").isNull() && sql("select count(*) from invoices where order_id='" + quiet.id() + "'").equals("1"));
        check("R01 seller and buyer were told", unreadKinds(seller.token()).contains("ORDER_COMPLETED") && unreadKinds(buyer.token()).contains("ORDER_COMPLETED"));
        check("R01 confirming after auto completion is a harmless replay", post("/orders/" + quiet.id() + "/confirm-receipt", buyer.token(), null).path("status").asString().equals("COMPLETED"));

        Placed disputed = paidOrder(seller.token(), buyer.token(), "r01-disputed", 2);
        var ship2 = handOver(seller.token(), disputed.id());
        carrier(ship2.path("id").asString(), "DELIVERED");
        JsonNode complaint = post("/orders/" + disputed.id() + "/complaints", buyer.token(), of("kind", "DAMAGED", "description", "Hộp bị móp và sản phẩm xước nặng", "evidence", List.of("/assets/proof-1.jpg")));
        check("R03 the complaint is open with its evidence", complaint.path("header").path("status").asString().equals("OPEN") && complaint.path("evidence").size() == 1);
        Resp blocked = raw("POST", "/orders/" + disputed.id() + "/confirm-receipt", buyer.token(), null, null, null);
        check("R03 the buyer cannot complete an order they are disputing", blocked.status() == 409 && blocked.code().equals("COMPLAINT_OPEN"));
        exec("update orders set receipt_due_at=clock_timestamp()-interval '1 second' where id='" + disputed.id() + "'");
        sleep(3500);
        check("R03 the window passing does not complete a disputed order", get("/orders/" + disputed.id(), buyer.token()).path("status").asString().equals("DELIVERED")
            && sql("select count(*) from invoices where order_id='" + disputed.id() + "'").equals("0"));
        check("R02 a second complaint on the same order is refused", raw("POST", "/orders/" + disputed.id() + "/complaints", buyer.token(), of("kind", "OTHER", "description", "Một khiếu nại nữa"), null, null).code().equals("COMPLAINT_OPEN"));
        var stranger = newBuyer("r01-stranger");
        check("R02 another buyer cannot open a complaint on this order", raw("POST", "/orders/" + disputed.id() + "/complaints", stranger.token(), of("kind", "OTHER", "description", "Không phải đơn của tôi"), null, null).status() == 404);
        check("R02 a complaint needs real content", raw("POST", "/orders/" + paidOrder(seller.token(), buyer.token(), "r01-x", 1).id() + "/complaints", buyer.token(), of("kind", "OTHER", "description", "x"), null, null).status() == 422);
        check("R02 a complaint is refused before the parcel left the seller", raw("POST", "/orders/" + paidOrder(seller.token(), buyer.token(), "r01-early", 1).id() + "/complaints", buyer.token(), of("kind", "NOT_RECEIVED", "description", "Chưa thấy hàng đâu cả"), null, null).code().equals("INVALID_STATE"));
    }

    @Test
    void r04r05ComplaintReturnRefundEndsTheCaseWithoutDoubleRestockOrDoubleRefund() throws Exception {
        var seller = newSeller("r04-seller");
        var buyer = newBuyer("r04-buyer");
        var listed = product(seller.token(), category(), "r04", 3);
        Placed order = checkout(buyer.token(), listed.id());
        paid(buyer.token(), support(), order.id());
        var ship = handOver(seller.token(), order.id());
        carrier(ship.path("id").asString(), "DELIVERED");
        check("R04 stock after handover is 2 on hand", sql("select on_hand_quantity from products where id='" + listed.id() + "'").equals("2"));
        String caseId = post("/orders/" + order.id() + "/complaints", buyer.token(), of("kind", "NOT_AS_DESCRIBED", "description", "Màu sắc khác hẳn với ảnh mô tả")).path("header").path("id").asString();
        JsonNode sellerCases = get("/seller/cases", seller.token());
        check("R04 the seller sees the case and can answer it", sellerCases.size() == 1 && sellerCases.get(0).path("id").asString().equals(caseId));
        post("/seller/cases/" + caseId + "/respond", seller.token(), of("text", "Màu có thể lệch do màn hình, nhưng tôi đồng ý nhận lại hàng"));
        JsonNode queueRow = null;
        for (JsonNode row : get("/operations/cases?type=COMPLAINT&owner=unassigned", support())) if (row.path("id").asString().equals(caseId)) queueRow = row;
        check("O01 the queue lists it with order number and summary but no recipient data", queueRow != null && queueRow.path("order_number").asString().startsWith("NX-") && !queueRow.toString().contains("12 Lê Lợi") && !queueRow.has("recipient_name"));
        String owner = support();
        post("/operations/cases/" + caseId + "/claim", owner, null);
        check("O01 claiming again as the owner is a replay", post("/operations/cases/" + caseId + "/claim", owner, null).path("header").path("mine").asBoolean());
        Resp taken = raw("POST", "/operations/cases/" + caseId + "/claim", admin(), null, null, null);
        check("O01 once owned, nobody else can claim it (409 CASE_TAKEN)", taken.status() == 409 && taken.code().equals("CASE_TAKEN"));
        var colleague = newStaff("r04-colleague");
        check("O02 a staff member who does not own the case gets 404 for it", raw("GET", "/operations/cases/" + caseId, colleague.token(), null, null, null).status() == 404);
        check("O02 they read the order only with the recipient masked, and cannot add notes or decide", get("/orders/" + order.id(), colleague.token()).path("recipient_name").asString().equals("•••") && !get("/orders/" + order.id(), colleague.token()).toString().contains("12 Lê Lợi")
            && raw("POST", "/operations/cases/" + caseId + "/notes", colleague.token(), of("text", "Ghi chú không được phép"), null, null).status() == 404
            && raw("POST", "/operations/cases/" + caseId + "/decide", colleague.token(), of("decision", "REJECT", "note", "Không có quyền quyết định"), null, null).status() == 404);
        check("O02 the owner can read the order in full", raw("GET", "/orders/" + order.id(), owner, null, null, null).status() == 200);
        check("O02 an Admin sees every case", raw("GET", "/operations/cases/" + caseId, admin(), null, null, null).status() == 200);        JsonNode detail = get("/operations/cases/" + caseId, owner);
        check("O02 the owner sees the order brief and the legal decisions", detail.path("allowed_decisions").toString().equals("[\"REJECT\",\"REFUND_NO_RETURN\",\"REQUIRE_RETURN\"]") && detail.path("order").path("order_number").asString().startsWith("NX-"));
        Resp early = raw("POST", "/operations/cases/" + caseId + "/decide", owner, of("decision", "ACCEPT_RETURN", "note", "Chưa có hàng trả về mà đã chấp nhận"), null, null);
        check("R04 accepting a return before the goods came back is refused", early.status() == 409 && early.code().equals("DECISION_NOT_ALLOWED"));
        check("R04 a decision needs a real note", raw("POST", "/operations/cases/" + caseId + "/decide", owner, of("decision", "REQUIRE_RETURN", "note", "ok"), null, null).status() == 422);
        post("/operations/cases/" + caseId + "/notes", owner, of("text", "Đã xem ảnh bằng chứng, người bán đồng ý nhận lại"));
        JsonNode awaiting = post("/operations/cases/" + caseId + "/decide", owner, of("decision", "REQUIRE_RETURN", "note", "Yêu cầu gửi trả hàng về người bán để kiểm tra"));
        check("R04 the return is required and the buyer is told where to send it", awaiting.path("header").path("status").asString().equals("AWAITING_RETURN") && awaiting.path("header").path("return_status").asString().equals("REQUESTED")
            && unreadKinds(buyer.token()).contains("RETURN_REQUIRED"));
        check("R04 the seller cannot confirm receipt before the buyer shipped it", raw("POST", "/seller/cases/" + caseId + "/return/received", seller.token(), of("text", "Tôi đã nhận được hàng rồi"), null, null).code().equals("RETURN_NOT_SHIPPED"));
        check("R04 only the buyer of the order marks the return as shipped (a seller account is refused outright: it has no buyer permissions)", raw("POST", "/cases/" + caseId + "/return/shipped", seller.token(), of("text", "Gửi rồi"), null, null).status() == 403);
        post("/cases/" + caseId + "/return/shipped", buyer.token(), of("text", "Đã gửi qua bưu cục, mã gửi demo 123456"));
        post("/seller/cases/" + caseId + "/return/received", seller.token(), of("text", "Đã nhận đủ hàng, nguyên vẹn"));
        check("R04 before the decision nothing was restocked or refunded", sql("select on_hand_quantity from products where id='" + listed.id() + "'").equals("2") && sql("select count(*) from refunds where order_id='" + order.id() + "'").equals("0"));
        JsonNode resolved = post("/operations/cases/" + caseId + "/decide", owner, of("decision", "ACCEPT_RETURN", "note", "Hàng trả về đúng tình trạng, chấp nhận hoàn tiền toàn bộ"));
        check("R04 accepting the return resolves the case", resolved.path("header").path("status").asString().equals("RESOLVED") && resolved.path("header").path("decision").asString().equals("ACCEPT_RETURN"));
        check("R04 the units went back on hand exactly once", sql("select on_hand_quantity from products where id='" + listed.id() + "'").equals("3")
            && sql("select count(*) from inventory_movements where product_id='" + listed.id() + "' and operation_key like 'restock:%'").equals("1"));
        check("R04 deciding again with the same decision is a replay (no second restock)", post("/operations/cases/" + caseId + "/decide", owner, of("decision", "ACCEPT_RETURN", "note", "Hàng trả về đúng tình trạng, chấp nhận hoàn tiền toàn bộ")).path("header").path("status").asString().equals("RESOLVED")
            && sql("select on_hand_quantity from products where id='" + listed.id() + "'").equals("3"));
        post("/operations/cases/" + caseId + "/decide", owner, of("decision", "REJECT_RETURN", "note", "Đổi ý sau khi đã quyết định rồi"), null, 409);
        check("R04 a resolved case cannot be decided differently", true);

        JsonNode requested = get("/operations/refunds?status=REQUESTED", owner).isEmpty() ? null : find(get("/operations/refunds?status=REQUESTED", owner), "order_id", order.id());
        check("R05 one REQUESTED full refund exists for the order", requested != null && requested.path("status").asString().equals("REQUESTED") && requested.path("reason_code").asString().equals("COMPLAINT")
            && requested.path("amount").asString().equals(get("/orders/" + order.id(), buyer.token()).path("total_amount").asString()));
        String refundId = requested.path("id").asString();
        check("R05 staff cannot approve money movements", raw("POST", "/operations/refunds/" + refundId + "/approve", support(), null, null, null).status() == 403);
        String approver = admin();
        {
            JsonNode unknown = post("/operations/refunds/" + refundId + "/approve", approver, of("outcome", "UNKNOWN"));
            check("R05 an unclear provider answer leaves the refund UNKNOWN, not succeeded", unknown.path("status").asString().equals("UNKNOWN"));
            check("R05 approving again changes nothing (no second refund is started)", post("/operations/refunds/" + refundId + "/approve", approver, of("outcome", "SUCCEEDED")).path("status").asString().equals("UNKNOWN")
                && sql("select count(*) from refunds where order_id='" + order.id() + "'").equals("1"));
            check("R05 reconciling needs a final answer", raw("POST", "/operations/refunds/" + refundId + "/reconcile", approver, of("outcome", "UNKNOWN"), null, null).status() == 422);
            JsonNode done = post("/operations/refunds/" + refundId + "/reconcile", approver, of("outcome", "SUCCEEDED"));
            check("R05 the query settles it as SUCCEEDED with the provider's transaction id", done.path("status").asString().equals("SUCCEEDED") && sql("select provider_transaction_id from refunds where id='" + refundId + "'").startsWith("SIM-RF-"));
            check("R05 reconciling again is a replay", post("/operations/refunds/" + refundId + "/reconcile", approver, of("outcome", "SUCCEEDED")).path("status").asString().equals("SUCCEEDED"));
            JsonNode finalOrder = get("/orders/" + order.id(), buyer.token());
            check("R05 the order ends REFUNDED and was never completed", finalOrder.path("status").asString().equals("REFUNDED") && finalOrder.path("completed_at").isNull() && !finalOrder.path("refunded_at").isNull());
            check("R05 the buyer was told the money is back", unreadKinds(buyer.token()).contains("REFUND_SUCCEEDED"));
            check("R05 a refund above the captured amount is impossible", rejected(tpl("insert into refunds(order_id,payment_id,amount,reason_code,status,request_key) select '{o}',id,1,'COMPLAINT','REQUESTED','extra-{run}' from payments where order_id='{o}' and status='SUCCEEDED'", "o", order.id(), "run", run)));
            check("R05 stock and ledger still agree", sql("select count(*) from products p where on_hand_quantity<>(select coalesce(sum(delta_on_hand),0) from inventory_movements m where m.product_id=p.id) or reserved_quantity<>(select coalesce(sum(delta_reserved),0) from inventory_movements m where m.product_id=p.id)").equals("0"));
        }
    }


    private List<String> unreadKinds(String token) {
        var kinds = new java.util.ArrayList<String>();
        for (JsonNode n : get("/me/notifications", token)) kinds.add(n.path("kind").asString());
        return kinds;
    }

    private static JsonNode find(JsonNode list, String field, String value) {
        for (JsonNode n : list) if (value.equals(n.path(field).asString())) return n;
        throw new AssertionError("no element with " + field + "=" + value);
    }
}
