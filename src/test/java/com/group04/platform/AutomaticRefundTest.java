package com.group04.platform;

import com.group04.platform.support.NexusScenario;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.MissingNode;

/**
 * Who approves a refund. An order cancelled after payment but before handoff (cancel request accepted, or the seller can no longer sell) was never delivered: the staff decision is the control and the
 * refund runs by itself, with no administrator. Every refund that follows a delivery (complaint, failed delivery) and every payment-review refund still waits for an administrator.
 */
class AutomaticRefundTest extends NexusScenario {
    private int seq;

    private String refundFor(String order, String reason) {
        exec("insert into refunds(order_id,payment_id,amount,reason_code,status,request_key) select '" + order + "',id,confirmed_amount,'" + reason + "','REQUESTED','ar-" + run + "-" + (++seq) + "' from payments where order_id='" + order + "' and status='SUCCEEDED'");
        return sql("select id from refunds where order_id='" + order + "' and reason_code='" + reason + "'");
    }

    private JsonNode done(String id) {
        for (JsonNode row : get("/operations/refunds?status=SUCCEEDED", admin())) if (row.path("id").asString().equals(id)) return row;
        return MissingNode.getInstance();
    }

    @Test
    void onlyARefundOfAnOrderThatNeverLeftTheSellerRunsWithoutAnAdministrator() {
        var seller = newSeller("ar-seller");
        var buyer = newBuyer("ar-buyer");
        String cancelled = refundFor(paidOrder(seller.token(), buyer.token(), "ar-cancelled", 2).id(), "ORDER_CANCELLED");
        String unavailable = refundFor(paidOrder(seller.token(), buyer.token(), "ar-unavailable", 2).id(), "SELLER_UNAVAILABLE");
        String complaint = refundFor(paidOrder(seller.token(), buyer.token(), "ar-complaint", 2).id(), "COMPLAINT");
        String failed = refundFor(paidOrder(seller.token(), buyer.token(), "ar-failed", 2).id(), "DELIVERY_FAILED");
        String review = refundFor(paidOrder(seller.token(), buyer.token(), "ar-review", 2).id(), "LATE_CAPTURE");

        eventually(() -> done(cancelled), x -> !x.isMissingNode());
        eventually(() -> done(unavailable), x -> !x.isMissingNode());
        check("AR01 a refund of a cancelled order (ORDER_CANCELLED) ran by itself", sql("select status from refunds where id='" + cancelled + "'").equals("SUCCEEDED"));
        check("AR02 so did a refund because the seller can no longer sell (SELLER_UNAVAILABLE)", sql("select status from refunds where id='" + unavailable + "'").equals("SUCCEEDED"));
        check("AR03 nobody approved them: the approver is empty and the audit trail names no user", sql("select count(*) from refunds where id in ('" + cancelled + "','" + unavailable + "') and approved_by is null").equals("2")
            && sql("select count(*) from audit_logs where action='REFUND.APPROVED' and actor_id is null and reason like 'Tự động%' and order_id in (select order_id from refunds where id in ('" + cancelled + "','" + unavailable + "'))").equals("2"));
        sleep(3500);
        check("AR04 a refund after a complaint still waits for an administrator", sql("select status from refunds where id='" + complaint + "'").equals("REQUESTED"));
        check("AR05 a refund after a failed delivery still waits for an administrator", sql("select status from refunds where id='" + failed + "'").equals("REQUESTED"));
        check("AR06 a payment-review refund (late capture) still waits for an administrator", sql("select status from refunds where id='" + review + "'").equals("REQUESTED"));
        check("AR07 the waiting ones carry no approver and no note from the job", sql("select count(*) from refunds where id in ('" + complaint + "','" + failed + "','" + review + "') and approved_by is null and failure_note is null").equals("3"));

        JsonNode approved = post("/operations/refunds/" + complaint + "/approve", admin(), null);
        check("AR08 the administrator approves one of them as before and is the recorded approver", approved.path("status").asString().equals("SUCCEEDED")
            && sql("select (approved_by=(select id from users where email='admin@nexus-demo.invalid'))::text from refunds where id='" + complaint + "'").equals("true"));
        check("AR09 each refund was credited once and the order amount was not exceeded", sql("select count(*) from refunds where id in ('" + cancelled + "','" + unavailable + "','" + complaint + "') and status='SUCCEEDED'").equals("3")
            && sql("select count(*) from refunds r join payments p on p.id=r.payment_id where r.id in ('" + cancelled + "','" + unavailable + "') and r.amount=p.confirmed_amount").equals("2"));
    }
}
