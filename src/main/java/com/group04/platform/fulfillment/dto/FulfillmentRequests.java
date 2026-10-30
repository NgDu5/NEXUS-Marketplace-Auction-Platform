package com.group04.platform.fulfillment.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Required;

public final class FulfillmentRequests {
    private FulfillmentRequests() {}

    public record ShipmentRequest(String outcome) {}

    public record CarrierEventRequest(@Required String status, String eventAt) {
        public CarrierEventRequest {
            status = strip(status);
        }
    }

    public record LabelOutcomeRequest(@Required String outcome) {
        public LabelOutcomeRequest {
            outcome = strip(outcome);
        }
    }

    public record CarrierEvent(@Required String shipmentId, @Required String status, @Required String eventAt, @Required String eventKey) {
        public CarrierEvent {
            shipmentId = strip(shipmentId); status = strip(status); eventAt = strip(eventAt); eventKey = strip(eventKey);
        }
    }
}
