package com.group04.platform.catalog.model;

import java.util.UUID;

public record ProductSnapshot(UUID id, UUID sellerId, String skuCode, String title, String description, String condition, long priceAmount,
                              String mainImageRef, boolean fixedSaleEnabled, boolean auctionEnabled, String status, int version,
                              int onHandQuantity, int reservedQuantity, boolean categoryActive, boolean sellerActive, boolean moderationApproved, Long estimatedValue, UUID categoryId) {
    public int availableQuantity() { return onHandQuantity - reservedQuantity; }

    public boolean tradable() { return "ACTIVE".equals(status) && moderationApproved && categoryActive && sellerActive; }
}
