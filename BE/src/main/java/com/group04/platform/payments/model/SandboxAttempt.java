package com.group04.platform.payments.model;

import java.time.Instant;
import java.util.UUID;

public record SandboxAttempt(UUID id, UUID orderId, String reference, long amount, String orderNumber, Instant createdAt) {}
