package com.group04.platform.identity.internal.dto;

import java.time.Instant;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

/** Seller application views. Identity and bank numbers are always masked (only the last digits are shown). */
public final class SellerApplicationResponses {
    private SellerApplicationResponses() {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record View(UUID id, String status, String applicantType, String shopName, String legalName, String taxCode, String identityNumberMasked, String contactName, String contactPhone,
                       String pickupAddress, String payoutBank, String payoutAccountName, String payoutAccountMasked, String note, Instant submittedAt, Instant decidedAt, String decisionReason) {}

    /** A row of the staff queue: the application plus who applied. */
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record QueueRow(UUID applicantId, String applicantName, String applicantEmail, View application) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Decision(UUID id, String status, UUID userId) {}
}
