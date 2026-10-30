package com.group04.platform.payments.model;

import java.time.Instant;
import java.util.UUID;

public record PaymentCapture(UUID paymentId, int attempt, long amount, Instant verifiedAt) {}
