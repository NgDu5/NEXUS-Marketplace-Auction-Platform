package com.group04.platform.payments.model;

import java.time.Instant;
import java.util.UUID;

public record LockedTopup(UUID id, UUID walletId, UUID userId, long amount, String status, String providerCode, String providerMode, String merchantReference, String providerTransactionId, Instant lastProviderEventAt, Instant initiatedAt) {}
