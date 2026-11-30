package com.group04.platform.fulfillment.model;

import java.time.Instant;
import java.util.UUID;

public record AuditRecord(UUID id, String action, UUID actorId, String actorKind, String oldState, String newState,
                          Instant occurredAt, String details, String reason, UUID productId, UUID orderId,
                          UUID paymentId, UUID auctionId, UUID shipmentId, String actorName, String orderNumber) {}
