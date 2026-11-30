package com.group04.platform.catalog.dto;

import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public record ProductResponse(UUID id, UUID sellerId, UUID categoryId, String skuCode, String title, String description, String condition,
                              String priceAmount, String mainImageRef, Boolean fixedSaleEnabled, Boolean auctionEnabled, String status,
                              Integer version, Integer availableQuantity, String categoryName, String sellerName,
                              String moderationStatus, String moderationReason, String saleMode, Boolean everStocked, String estimatedValue, String estimateBasis, java.util.Map<String, String> attributes, java.util.List<String> documents, java.util.List<String> gallery) {}
