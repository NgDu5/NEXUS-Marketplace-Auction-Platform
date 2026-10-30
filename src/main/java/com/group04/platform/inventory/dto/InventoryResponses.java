package com.group04.platform.inventory.dto;

import java.time.Instant;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class InventoryResponses {
    private InventoryResponses() {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Stock(UUID id, String skuCode, String title, Integer onHandQuantity, Integer reservedQuantity, Integer availableQuantity, Integer version, Boolean everStocked) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Movement(UUID id, String kind, Integer quantity, Integer deltaOnHand, Integer deltaReserved, String reason, Instant occurredAt, UUID reservationId, Boolean byUser) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Reservation(UUID id, String status, Integer quantity, Instant expiresAt, Instant createdAt, Instant confirmedAt, Instant releasedAt, Instant shippedAt,
                              Instant transferredAt, UUID auctionId, UUID orderId, String orderNumber, String orderStatus) {}

    public record MovementCreated(UUID movementId) {}

    public record AddressSelected(UUID id) {}
}
