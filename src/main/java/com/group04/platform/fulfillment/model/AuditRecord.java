package com.group04.platform.fulfillment.model;

import java.time.Instant;
import java.util.UUID;

public record AuditRecord(UUID id, String action, UUID actorId, String actorKind, String oldState, String newState, Instant occurredAt, String details) {}
