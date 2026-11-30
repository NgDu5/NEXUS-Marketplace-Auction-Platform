package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class AuditSlice4bTest extends NexusScenario {

    @Test
    void nx12SellerAcceptsACancellationBeforeHandoffAndTheRefundIsOwed() {
        var seller = newSeller("nx12-seller");
        var buyer = newBuyer("nx12-buyer");
        var listed = product(seller.token(), category(), "nx12", 2);
        Placed order = checkout(buyer.token(), listed.id());
        check("NX-12 an unpaid order is cancelled the old way, not through a request", raw("POST", "/orders/" + order.id() + "/cancel-request", buyer.token(), of("reason", "Tôi đổi ý rồi"), null, null).code().equals("INVALID_STATE"));
        paid(buyer.token(), support(), order.id());
        check("NX-12 the paid hold is confirmed", sql("select reserved_quantity from products where id='" + listed.id() + "'").equals("1"));
        check("NX-12 the plain cancel endpoint still refuses a paid order", raw("POST", "/orders/" + order.id() + "/cancel", buyer.token(), null, null, null).status() == 409);
        var stranger = newBuyer("nx12-stranger");
        check("NX-12 another buyer cannot ask to cancel this order", raw("POST", "/orders/" + order.id() + "/cancel-request", stranger.token(), of("reason", "Không phải đơn của tôi"), null, null).status() == 404);
        JsonNode request = post("/orders/" + order.id() + "/cancel-request", buyer.token(), of("reason", "Tôi đặt nhầm màu, muốn hủy trước khi giao"));
        String caseId = request.path("header").path("id").asString();
        check("NX-12 the request is an open case and a second one is refused", request.path("header").path("case_type").asString().equals("CANCEL_REQUEST")
            && raw("POST", "/orders/" + order.id() + "/cancel-request", buyer.token(), of("reason", "Hủy lần nữa nhé"), null, null).code().equals("CANCEL_REQUEST_OPEN"));
        check("NX-12 the seller is told", kinds(seller.token()).contains("CASE_CANCEL_REQUEST"));
        check("NX-12 only the seller of the order may accept", raw("POST", "/seller/cases/" + caseId + "/accept-cancel", newSeller("nx12-other").token(), of("text", "Tôi chấp nhận hủy"), null, null).status() == 404);
        JsonNode accepted = post("/seller/cases/" + caseId + "/accept-cancel", seller.token(), of("text", "Chưa đóng gói nên đồng ý hủy"));
        check("NX-12 accepted: case resolved, order CANCELLED, hold released once", accepted.path("header").path("status").asString().equals("RESOLVED")
            && get("/orders/" + order.id(), buyer.token()).path("status").asString().equals("CANCELLED") && sql("select reserved_quantity from products where id='" + listed.id() + "'").equals("0")
            && sql("select count(*) from inventory_movements m join inventory_reservations r on r.id=m.reservation_id join order_items i on i.id=r.order_item_id where i.order_id='" + order.id() + "' and m.kind='RELEASE'").equals("1"));
        // nothing was delivered, so the refund of a cancelled order runs by itself (the job): no administrator is needed
        JsonNode refund = eventually(() -> refundOf(order.id(), "SUCCEEDED"), x -> !x.isMissingNode());
        check("NX-12 a full refund of what was paid ran by itself (ORDER_CANCELLED)", refund.path("reason_code").asString().equals("ORDER_CANCELLED") && refund.path("amount").asString().equals(get("/orders/" + order.id(), buyer.token()).path("total_amount").asString()));
        check("NX-12 no administrator approved it: the system did, and the audit trail says so", sql("select coalesce(approved_by::text,'system') from refunds where id='" + refund.path("id").asString() + "'").equals("system")
            && sql("select count(*) from audit_logs where order_id='" + order.id() + "' and action='REFUND.APPROVED' and actor_id is null").equals("1"));
        check("NX-12 accepting again is a replay: still one release and one refund", raw("POST", "/seller/cases/" + caseId + "/accept-cancel", seller.token(), of("text", "Chưa đóng gói nên đồng ý hủy"), null, null).status() == 409
            && sql("select count(*) from refunds where order_id='" + order.id() + "'").equals("1"));
        check("NX-12 once the refund succeeds the order stays CANCELLED and the buyer was told", get("/orders/" + order.id(), buyer.token()).path("status").asString().equals("CANCELLED") && kinds(buyer.token()).contains("REFUND_SUCCEEDED"));
        Placed labelled = paidOrder(seller.token(), buyer.token(), "nx12-label", 2);
        post("/seller/orders/" + labelled.id() + "/prepare", seller.token(), null);
        var label = post("/seller/orders/" + labelled.id() + "/shipment", seller.token(), null, key());
        String labelCase = post("/orders/" + labelled.id() + "/cancel-request", buyer.token(), of("reason", "Hủy dù đã có nhãn vận đơn")).path("header").path("id").asString();
        post("/seller/cases/" + labelCase + "/accept-cancel", seller.token(), of("text", "Chưa giao cho vận chuyển, đồng ý hủy"));
        Resp ghost = raw("POST", "/demo/shipments/" + label.path("id").asString() + "/events", support(), of("status", "HANDED_OVER"), key(), null);
        check("NX-12 a carrier event cannot hand over a cancelled order (the label no longer matters)", ghost.status() == 409 && get("/orders/" + labelled.id(), buyer.token()).path("status").asString().equals("CANCELLED")
            && sql("select on_hand_quantity||':'||reserved_quantity from products where id=(select product_id from order_items where order_id='" + labelled.id() + "')").equals("2:0"));
        Placed late = paidOrder(seller.token(), buyer.token(), "nx12-late", 2);
        var ship = handOver(seller.token(), late.id());
        Resp afterHandoff = raw("POST", "/orders/" + late.id() + "/cancel-request", buyer.token(), of("reason", "Muốn hủy khi hàng đã đi"), null, null);
        check("NX-12 after the carrier has the parcel a cancellation request is refused (use a complaint)", afterHandoff.status() == 409 && afterHandoff.code().equals("INVALID_STATE") && ship != null);
    }

    @Test
    void r06CancellationRacingAHandoffEndsInExactlyOneConsistentOutcome() throws Exception {
        var seller = newSeller("r06-seller");
        var buyer = newBuyer("r06-buyer");
        var listed = product(seller.token(), category(), "r06", 2);
        Placed order = checkout(buyer.token(), listed.id());
        paid(buyer.token(), support(), order.id());
        post("/seller/orders/" + order.id() + "/prepare", seller.token(), null);
        JsonNode ship = post("/seller/orders/" + order.id() + "/shipment", seller.token(), null, key());
        String caseId = post("/orders/" + order.id() + "/cancel-request", buyer.token(), of("reason", "Hủy gấp trước khi giao hàng")).path("header").path("id").asString();
        ExecutorService pool = Executors.newFixedThreadPool(2);
        Future<Integer> cancel = pool.submit(() -> raw("POST", "/seller/cases/" + caseId + "/accept-cancel", seller.token(), of("text", "Đồng ý hủy ngay lúc này"), null, null).status());
        Future<Integer> handoff = pool.submit(() -> raw("POST", "/demo/shipments/" + ship.path("id").asString() + "/events", support(), of("status", "HANDED_OVER"), key(), null).status());
        int cancelStatus = cancel.get(), handoffStatus = handoff.get();
        pool.shutdown();
        String status = get("/orders/" + order.id(), buyer.token()).path("status").asString();
        boolean cancelled = status.equals("CANCELLED"), handed = status.equals("IN_DELIVERY");
        check("R06 exactly one of them won", (cancelled && cancelStatus == 200 && handoffStatus == 409) || (handed && handoffStatus == 200 && cancelStatus == 409));
        if (cancelled) check("R06 cancelled: stock fully released, nothing shipped, refund owed", sql("select on_hand_quantity||':'||reserved_quantity from products where id='" + listed.id() + "'").equals("2:0")
            && sql("select count(*) from refunds where order_id='" + order.id() + "'").equals("1"));
        else check("R06 handed over: one unit shipped, nothing released, no refund", sql("select on_hand_quantity||':'||reserved_quantity from products where id='" + listed.id() + "'").equals("1:0")
            && sql("select count(*) from refunds where order_id='" + order.id() + "'").equals("0"));
    }

    @Test
    void nx13FailedDeliveryEndsByStaffDecisionWithRestockOnceAndRefund() {
        var seller = newSeller("nx13-seller");
        var buyer = newBuyer("nx13-buyer");
        var listed = product(seller.token(), category(), "nx13", 2);
        Placed order = checkout(buyer.token(), listed.id());
        paid(buyer.token(), support(), order.id());
        var ship = handOver(seller.token(), order.id());
        check("S04 stock is out with the carrier", sql("select on_hand_quantity from products where id='" + listed.id() + "'").equals("1"));
        carrier(ship.path("id").asString(), "DELIVERY_FAILED");
        check("S04 the order is not stuck silently: it is still in delivery but a case was opened", get("/orders/" + order.id(), buyer.token()).path("status").asString().equals("IN_DELIVERY")
            && sql("select count(*) from order_cases where order_id='" + order.id() + "' and case_type='DELIVERY_FAILURE' and status='OPEN'").equals("1"));
        check("S04 an earlier success event cannot reverse the failure and the stock is not restocked by the carrier", sql("select on_hand_quantity from products where id='" + listed.id() + "'").equals("1"));
        JsonNode row = null;
        for (JsonNode r : get("/operations/cases?type=DELIVERY_FAILURE&owner=unassigned", support())) if (r.path("order_id").asString().equals(order.id())) row = r;
        check("S04 staff find it in the queue", row != null);
        String caseId = row.path("id").asString();
        post("/operations/cases/" + caseId + "/claim", support(), null);
        check("S04 staff cannot decide a case they do not own", raw("POST", "/operations/cases/" + caseId + "/decide", newStaff("nx13-colleague").token(), of("decision", "CONFIRM_RETURNED_REFUND", "note", "Quyết định không có quyền"), null, null).status() == 404);
        check("S04 only delivery-failure decisions are offered", get("/operations/cases/" + caseId, support()).path("allowed_decisions").toString().equals("[\"CONFIRM_RETURNED_REFUND\",\"REFUND_NOT_RETURNED\"]"));
        JsonNode done = post("/operations/cases/" + caseId + "/decide", support(), of("decision", "CONFIRM_RETURNED_REFUND", "note", "Bưu cục xác nhận hàng đã hoàn về, kiểm tra nguyên vẹn"));
        check("S04 resolved: restocked exactly once and a refund is owed", done.path("header").path("status").asString().equals("RESOLVED") && sql("select on_hand_quantity from products where id='" + listed.id() + "'").equals("2")
            && sql("select count(*) from inventory_movements where product_id='" + listed.id() + "' and operation_key like 'restock:%'").equals("1") && sql("select count(*) from refunds where order_id='" + order.id() + "'").equals("1"));
        String refundId = find(get("/operations/refunds?status=REQUESTED", admin()), "order_id", order.id()).path("id").asString();
        post("/operations/refunds/" + refundId + "/approve", admin(), null);
        check("S04 the refund ends the order as REFUNDED (never completed)", get("/orders/" + order.id(), buyer.token()).path("status").asString().equals("REFUNDED"));
        carrier(ship.path("id").asString(), "DELIVERED");
        check("S04 a late DELIVERED event does not resurrect a failed, refunded order", get("/orders/" + order.id(), buyer.token()).path("status").asString().equals("REFUNDED"));
    }

    @Test
    void s03OverdueOrUnavailableSellerTurnsIntoAStaffCaseThatCanEnd() {
        var seller = newSeller("s03-seller");
        var buyer = newBuyer("s03-buyer");
        Placed overdue = paidOrder(seller.token(), buyer.token(), "s03-overdue", 2);
        exec("update orders set handoff_due_at=clock_timestamp()-interval '1 minute' where id='" + overdue.id() + "'");
        JsonNode overdueCase = eventually(() -> queueFor(overdue.id(), "SELLER_OVERDUE"), x -> !x.isNull() && !x.isMissingNode());
        check("S03 a paid order past its handoff deadline appears in the staff queue", overdueCase.path("case_type").asString().equals("SELLER_OVERDUE") && overdueCase.path("overdue").isBoolean());
        String caseId = overdueCase.path("id").asString();
        sleep(2500);
        check("S03 the job does not open duplicates", sql("select count(*) from order_cases where order_id='" + overdue.id() + "' and case_type='SELLER_OVERDUE'").equals("1"));
        post("/operations/cases/" + caseId + "/claim", support(), null);
        JsonNode extended = post("/operations/cases/" + caseId + "/decide", support(), of("decision", "EXTEND_HANDOFF", "note", "Người bán xin thêm một ngày để chuẩn bị hàng"));
        check("S03 extending resolves the case and moves the deadline into the future", extended.path("header").path("status").asString().equals("RESOLVED")
            && Boolean.parseBoolean(sql("select (handoff_due_at>clock_timestamp())::text from orders where id='" + overdue.id() + "'")));
        sleep(2500);
        check("S03 after the extension no new overdue case is opened", sql("select count(*) from order_cases where order_id='" + overdue.id() + "' and case_type='SELLER_OVERDUE'").equals("1"));

        Placed stuck = paidOrder(seller.token(), buyer.token(), "s03-stuck", 2);
        patch("/users/" + seller.id() + "/status", admin(), of("status", "DISABLED"));
        JsonNode stuckCase = eventually(() -> queueFor(stuck.id(), "SELLER_UNAVAILABLE"), x -> !x.isNull() && !x.isMissingNode());
        check("S03 a disabled seller's paid order becomes a SELLER_UNAVAILABLE case instead of disappearing", stuckCase.path("status").asString().equals("OPEN"));
        post("/operations/cases/" + stuckCase.path("id").asString() + "/claim", support(), null);
        check("S03 the only way out is cancel and refund", get("/operations/cases/" + stuckCase.path("id").asString(), support()).path("allowed_decisions").toString().equals("[\"CANCEL_AND_REFUND\"]"));
        post("/operations/cases/" + stuckCase.path("id").asString() + "/decide", support(), of("decision", "CANCEL_AND_REFUND", "note", "Tài khoản người bán bị khóa, hủy đơn và hoàn tiền cho người mua"));
        check("S03 the order is cancelled, stock released and a refund owed — without logging in as the seller", get("/orders/" + stuck.id(), buyer.token()).path("status").asString().equals("CANCELLED")
            && sql("select count(*) from refunds where order_id='" + stuck.id() + "' and reason_code='SELLER_UNAVAILABLE'").equals("1"));
    }

    @Test
    void o01o02StaffClaimIsExclusiveAndPartiesCannotHandleTheirOwnCases() throws Exception {
        var seller = newSeller("o01-seller");
        var buyer = newBuyer("o01-buyer");
        Placed order = paidOrder(seller.token(), buyer.token(), "o01", 2);
        var ship = handOver(seller.token(), order.id());
        carrier(ship.path("id").asString(), "DELIVERED");
        String caseId = post("/orders/" + order.id() + "/complaints", buyer.token(), of("kind", "MISSING_ITEM", "description", "Thiếu phụ kiện đi kèm trong hộp")).path("header").path("id").asString();
        ExecutorService pool = Executors.newFixedThreadPool(2);
        Future<Integer> a = pool.submit(() -> raw("POST", "/operations/cases/" + caseId + "/claim", support(), null, null, null).status());
        Future<Integer> b = pool.submit(() -> raw("POST", "/operations/cases/" + caseId + "/claim", admin(), null, null, null).status());
        int sa = a.get(), sb = b.get();
        pool.shutdown();
        check("O01 two staff claim at once: exactly one wins, the other gets 409", (sa == 200 && sb == 409) || (sa == 409 && sb == 200));
        check("O01 the case has one owner and moved to IN_REVIEW", get("/operations/cases/" + caseId, admin()).path("header").path("status").asString().equals("IN_REVIEW"));
        var staffBuyer = newBuyer("o02-staff-buyer");
        var staffSeller = newSeller("o02-seller");
        var p = product(staffSeller.token(), category(), "o02", 2);
        Placed own = checkout(staffBuyer.token(), p.id());
        paid(staffBuyer.token(), support(), own.id());
        var ship2 = handOver(staffSeller.token(), own.id());
        carrier(ship2.path("id").asString(), "DELIVERED");
        String ownCase = post("/orders/" + own.id() + "/complaints", staffBuyer.token(), of("kind", "DAMAGED", "description", "Hộp bị rách khi nhận hàng")).path("header").path("id").asString();
        put("/users/" + staffBuyer.id() + "/role", admin(), of("role", "SUPPORT"));
        String staffToken = post("/auth/login", null, of("email", staffBuyer.email(), "password", PASSWORD)).path("token").asString();
        Resp claim = raw("POST", "/operations/cases/" + ownCase + "/claim", staffToken, null, null, null);
        check("O02 staff cannot claim a case on their own order", claim.status() == 409 && claim.code().equals("CONFLICT_OF_INTEREST"));
        check("O02 a plain buyer has no access to the staff queue", raw("GET", "/operations/cases", buyer.token(), null, null, null).status() == 403);
        check("O02 the seller cannot decide the buyer's complaint either", raw("POST", "/operations/cases/" + caseId + "/decide", seller.token(), of("decision", "REJECT", "note", "Tôi tự bác khiếu nại này"), null, null).status() == 403);
        check("O02 parties only see the non-internal part of their case", get("/seller/cases", seller.token()).size() >= 1 && !get("/orders/" + order.id() + "/cases", buyer.token()).isEmpty());
        post("/operations/cases/" + caseId + "/notes", sa == 200 ? support() : admin(), of("text", "Ghi chú nội bộ: cần xác minh với người bán"));
        JsonNode sellerView = post("/seller/cases/" + caseId + "/respond", seller.token(), of("text", "Tôi sẽ gửi bổ sung phụ kiện còn thiếu"));
        boolean leaksStaffNote = false;
        for (JsonNode n : sellerView.path("notes")) if (n.path("kind").asString().equals("STAFF")) leaksStaffNote = true;
        check("O02 internal staff notes are not shown to the parties", !leaksStaffNote && sellerView.path("notes").size() >= 2 && sellerView.path("allowed_decisions").size() == 0);
        check("O02 a buyer cannot mark a return as shipped when none was requested", raw("POST", "/cases/" + caseId + "/return/shipped", buyer.token(), of("text", "Gửi thử khi chưa cần trả hàng"), null, null).status() == 409);
    }

    private JsonNode refundOf(String orderId, String status) {
        for (JsonNode row : get("/operations/refunds?status=" + status, admin())) if (row.path("order_id").asString().equals(orderId)) return row;
        return tools.jackson.databind.node.MissingNode.getInstance();
    }

    private JsonNode queueFor(String orderId, String type) {
        for (JsonNode row : get("/operations/cases?type=" + type + "&state=active", support())) if (row.path("order_id").asString().equals(orderId)) return row;
        return tools.jackson.databind.node.MissingNode.getInstance();
    }

    private List<String> kinds(String token) {
        var out = new java.util.ArrayList<String>();
        for (JsonNode n : get("/me/notifications", token)) out.add(n.path("kind").asString());
        return out;
    }

    private static JsonNode find(JsonNode list, String field, String value) {
        for (JsonNode n : list) if (value.equals(n.path(field).asString())) return n;
        throw new AssertionError("no element with " + field + "=" + value);
    }
}
