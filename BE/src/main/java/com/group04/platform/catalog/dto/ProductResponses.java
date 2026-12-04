package com.group04.platform.catalog.dto;

import java.time.Instant;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class ProductResponses {
    private ProductResponses() {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record ModerationRow(UUID id, UUID sellerId, String sellerName, String categoryName, String skuCode, String title, String description, String condition, String priceAmount,
                                String mainImageRef, String moderationStatus, String moderationReason, Instant submittedAt, Instant moderatedAt, String saleMode, String estimatedValue, String estimateBasis, java.util.Map<String, String> attributes, java.util.List<String> documents, String categoryCode, java.util.List<String> gallery) {}
}
