package com.group04.platform.payments.model;

import java.time.Instant;
import java.util.UUID;

public record ExtraCaptureEvent(UUID eventId, UUID paymentId, long amount, Instant eventAt) {}
