package com.group04.platform.payments.model;

import java.time.Instant;
import java.util.UUID;

public record LockedPayment(UUID id, String status, long requestedAmount, String providerTransactionId, Instant lastProviderEventAt) {}
