package com.group04.platform.payments.model;

import java.util.UUID;

public record LockedRefund(UUID id, UUID orderId, UUID paymentId, UUID paymentEventId, long amount, String status, UUID requestedBy, String merchantReference, String captureTransactionId) {}
