package com.group04.platform.orders.model;

import java.time.Instant;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public record ShipmentView(UUID id, UUID orderId, String carrierCode, String providerMode, String requestReference, String requestHash, String trackingCode,
                           String requestStatus, String deliveryStatus, Instant carrierEventAt, Instant lastSyncedAt, Instant handedOverAt, Instant deliveredAt,
                           Integer version, Instant createdAt, Instant updatedAt, String carrierStatus, String failureReason) {}
