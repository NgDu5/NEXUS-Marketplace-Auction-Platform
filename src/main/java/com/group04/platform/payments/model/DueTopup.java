package com.group04.platform.payments.model;

import java.time.Instant;
import java.util.UUID;

public record DueTopup(UUID id, String reference, long amount, Instant createdAt, String providerMode) {}
