package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class ReconciliationQueueTest extends NexusScenario {
    @Test
    void validFiltersFindPaymentAndShippingWithoutExposingTheQueueToBuyers() {
        var seller = newSeller("triage-seller");
        var buyer = newBuyer("triage-buyer");
        var product = product(seller.token(), category(), "triage-payment", 1);
        var paymentOrder = checkout(buyer.token(), product.id());
        var payment = post("/orders/" + paymentOrder.id() + "/payments", buyer.token(), null, key());
        post("/demo/payments/" + payment.path("id").asString() + "/events", support(), of("outcome", "UNKNOWN"));
        var paymentRows = byOrder("payment", paymentOrder, support());
        check("RQ01 the unresolved attempt appears in the payment group", paymentRows.size() == 1
            && paymentRows.get(0).path("reason").asString().equals("PAYMENT_UNKNOWN")
            && paymentRows.get(0).path("since").isString());

        var shippingOrder = paidOrder(seller.token(), buyer.token(), "triage-shipping", 1);
        var shipment = handOver(seller.token(), shippingOrder.id());
        carrier(shipment.path("id").asString(), "DELIVERY_FAILED");
        var shippingRows = byOrder("shipping", shippingOrder, support());
        check("RQ02 the failed delivery appears in the shipping group", shippingRows.size() == 1
            && shippingRows.get(0).path("reason").asString().equals("DELIVERY_FAILED"));
        check("RQ03 group filters exclude unrelated tasks", byOrder("payment", shippingOrder, support()).size() == 0);
        check("RQ04 a buyer is denied access and invalid filters are rejected",
            raw("GET", "/operations/reconciliation", buyer.token(), null, null, null).status() == 403
                && raw("GET", "/operations/reconciliation?kind=unexpected", support(), null, null, null).status() == 422);
    }

    @Test
    void overdueCasesFollowTheBoundariesOfTheStaffWorkflow() {
        var seller = newSeller("triage-case-seller");
        var buyer = newBuyer("triage-case-buyer");
        var otherStaff = newStaff("triage-case-other");
        var order = paidOrder(seller.token(), buyer.token(), "triage-case", 1);
        var opened = post("/orders/" + order.id() + "/cancel-request", buyer.token(), of("reason", "Tôi muốn hủy đơn hàng này."));
        String id = opened.path("header").path("id").asString();

        check("RQ05 a case with time remaining is excluded", byOrder("case", order, support()).size() == 0);
        jdbc.update("update order_cases set due_at=clock_timestamp()-interval '1 hour' where id=?::uuid", id);
        var unassigned = byOrder("case", order, support());
        check("RQ06 unassigned overdue cases appear with a direct case identifier", unassigned.size() == 1
            && unassigned.get(0).path("case_id").asString().equals(id) && unassigned.get(0).path("due_at").isString());
        check("RQ07 the focused case queue returns only this case", get("/operations/cases?state=all&caseId=" + id, support()).size() == 1);

        post("/operations/cases/" + id + "/claim", otherStaff.token(), null);
        check("RQ08 the task appears for the assignee and admin, while another support agent cannot work it",
            byOrder("case", order, support()).size() == 0 && byOrder("case", order, otherStaff.token()).size() == 1
                && byOrder("case", order, admin()).size() == 1);
    }

    private JsonNode byOrder(String kind, Placed order, String token) {
        return get("/operations/reconciliation?kind=" + kind + "&q=" + order.order().path("order_number").asString(), token).path("rows");
    }
}
