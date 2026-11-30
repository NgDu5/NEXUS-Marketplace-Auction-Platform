package com.group04.platform.identity.dto;

import java.time.Instant;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;
import java.util.List;

public final class SellerApplicationResponses {
    private SellerApplicationResponses() {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record View(UUID id, String status, String applicantType, String shopName, String legalName, String taxCode, String identityNumberMasked, String contactName, String contactPhone,
                       String pickupAddress, String payoutBank, String payoutAccountName, String payoutAccountMasked, String note, Instant submittedAt, Instant decidedAt, String decisionReason, List<DocumentRef> documents) {
        public View with(List<DocumentRef> refs) {
            return new View(id, status, applicantType, shopName, legalName, taxCode, identityNumberMasked, contactName, contactPhone, pickupAddress, payoutBank, payoutAccountName, payoutAccountMasked, note, submittedAt, decidedAt, decisionReason, refs);
        }
    }

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record DocumentRef(UUID id, String kind) {}

    /** The bytes of one application photo, for a reviewer. */
    public record DocumentContent(String contentType, byte[] data) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record QueueRow(UUID applicantId, String applicantName, String applicantEmail, View application) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Decision(UUID id, String status, UUID userId) {}
}
