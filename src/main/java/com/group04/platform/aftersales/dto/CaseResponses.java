package com.group04.platform.aftersales.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class CaseResponses {
    private CaseResponses() {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Summary(UUID id, UUID orderId, String orderNumber, String caseType, String status, String summary, Instant openedAt, Instant dueAt, boolean overdue, boolean assigned, boolean mine,
                          String decision, String returnStatus) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Note(UUID id, String kind, String authorName, String body, Instant createdAt) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    /** {@code side} says who added the photo: BUYER, SELLER or STAFF. */
    public record Evidence(UUID id, String ref, String side, Instant createdAt) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record OrderBrief(UUID id, String orderNumber, String status, String totalAmount, String buyerName, String sellerName, Instant paidAt, Instant deliveredAt, String firstTitle, String returnAddress) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record RefundProgress(UUID id, String status, String amount, String providerMode) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Detail(Summary header, String complaintKind, String detail, String sellerResponse, Instant sellerRespondedAt, String assigneeName, Instant assignedAt, String returnNote, Instant returnUpdatedAt,
                         String decisionNote, Instant decidedAt, OrderBrief order, List<Note> notes, List<Evidence> evidence, List<RefundProgress> refunds, List<String> allowedDecisions) {}
}
