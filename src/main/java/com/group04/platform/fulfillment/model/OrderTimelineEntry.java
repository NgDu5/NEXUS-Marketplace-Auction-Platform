package com.group04.platform.fulfillment.model;

import java.time.Instant;
import java.util.UUID;

public record OrderTimelineEntry(UUID id, String action, String oldState, String newState, String reason, Instant occurredAt, String actorKind, String actorRole, Boolean paymentEvent, Boolean shipmentEvent, Boolean auctionEvent) {}
