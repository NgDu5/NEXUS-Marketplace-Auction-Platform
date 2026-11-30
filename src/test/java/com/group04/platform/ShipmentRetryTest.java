package com.group04.platform;

import com.group04.platform.support.NexusScenario;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/** A refused label request is final for that attempt only; the platform's own carrier simulator behaves like GHN here. */
class ShipmentRetryTest extends NexusScenario {

    @Test
    void aSellerCanTryAgainAfterARefusedLabel() {
        var seller = newSeller("sr-seller");
        var buyer = newBuyer("sr-buyer");
        Placed order = paidOrder(seller.token(), buyer.token(), "sr", 2);
        post("/seller/orders/" + order.id() + "/prepare", seller.token(), null);
        JsonNode failed = post("/operations/orders/" + order.id() + "/shipment", support(), map("outcome", "FAILED"), key());
        check("SR01 the simulated refusal is recorded", failed.path("request_status").asString().equals("FAILED") && failed.path("failure_reason").isNull(), failed.toString());
        JsonNode done = post("/seller/orders/" + order.id() + "/shipment", seller.token(), null, key());
        check("SR01 the seller's next attempt reuses the shipment and its reference, and succeeds", done.path("id").asString().equals(failed.path("id").asString())
            && done.path("request_reference").asString().equals(failed.path("request_reference").asString()) && done.path("request_status").asString().equals("SUCCEEDED")
            && !done.path("tracking_code").asString().isBlank(), done.toString());
        check("SR01 both attempts are in the audit log", sql("select count(*) from audit_logs where order_id='" + order.id() + "' and action='SHIPMENT.VERIFIED_LABEL'").equals("2"));
    }
}
