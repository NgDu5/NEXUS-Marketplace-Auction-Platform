package com.group04.platform.payments.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class PaymentResponses {
    private PaymentResponses() {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record Started(UUID id, String status, String merchantReference, String requestedAmount, String providerMode, String paymentUrl) {
        public Started withUrl(String url) { return new Started(id, status, merchantReference, requestedAmount, providerMode, url); }
    }

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record ReturnCheck(boolean valid, String reference, UUID orderId, String outcome, String orderStatus, String flow, UUID topupId) {
        public ReturnCheck(boolean valid, String reference, UUID orderId, String outcome, String orderStatus) { this(valid, reference, orderId, outcome, orderStatus, valid ? "ORDER_PAYMENT" : null, null); }
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record EventResult(UUID id, String status, String effect, String reviewStatus) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record ReviewResolved(UUID orderId, String decision, String reviewStatus, List<Refund> refunds) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Refund(UUID id, UUID paymentId, UUID paymentEventId, String amount, String reasonCode, String status) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record ReviewDetail(UUID orderId, String orderNumber, String orderStatus, String totalAmount, String reviewStatus, String reason, Instant openedAt, Instant resolvedAt, String resolution,
                               String note, List<Attempt> attempts, List<ExtraCapture> extraCaptures, List<Refund> refunds, List<String> allowedDecisions) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record RefundRow(UUID id, UUID orderId, String orderNumber, String amount, String reasonCode, String status, Instant requestedAt, Instant processedAt, String failureNote,
                            UUID requestedBy, UUID approvedBy, UUID caseId, String providerMode,
                            String buyerName, String sellerName, String requestedByName, String caseType, String caseDetail, String decision, String decisionNote, java.util.List<String> evidence,
                            ManualClosure manualClosure) {}

    /** How a refund was closed by hand: the decision, the written evidence it rests on, and who took it. */
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record ManualClosure(String outcome, String evidenceKind, String evidenceRef, String note, String closedByName, Instant closedAt) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Attempt(UUID id, int attemptNumber, String status, String requestedAmount, String confirmedAmount, String providerTransactionId, Instant verifiedAt) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record ExtraCapture(UUID id, UUID paymentId, String amount, Instant eventAt) {}
}
