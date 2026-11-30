package com.group04.platform.fulfillment.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class FulfillmentResponses {
    private FulfillmentResponses() {}

    public record Prepared(UUID id, String status) {}

    public record EventApplied(UUID id, String effect) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record ExceptionRow(UUID id, String orderNumber, String status, String paymentReviewStatus, String deliveryStatus, String requestStatus, String paymentStatus, UUID paymentId, UUID shipmentId) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record ReconciliationRow(String kind, String reason, UUID orderId, String orderNumber, UUID caseId, String provider,
                                    Instant since, Instant dueAt, Instant lastSyncedAt) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record ReconciliationPage(List<ReconciliationRow> rows, boolean hasMore) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record OrderEvent(UUID id, String action, String oldState, String newState, String reason, Instant occurredAt, String actorKind, String actorRole, Boolean paymentEvent, Boolean shipmentEvent, Boolean auctionEvent) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record AuditEntry(UUID id, String action, UUID actorId, String actorKind, String oldState, String newState,
                             Instant occurredAt, String details, String reason, UUID productId, UUID orderId,
                             UUID paymentId, UUID auctionId, UUID shipmentId, String actorName, String orderNumber) {}
}
