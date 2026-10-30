package com.group04.platform.orders.model;

import java.time.Instant;
import java.util.UUID;

public record LockedOrder(UUID id, UUID buyerId, UUID sellerId, String status, String paymentReviewStatus, long totalAmount, Instant paymentDueAt, UUID auctionId, Instant receiptDueAt) {
    public boolean delivered() { return "DELIVERED".equals(status); }
    public boolean paidBeforeHandoff() { return "PAID".equals(status) || "PREPARING".equals(status); }
    public boolean afterHandoff() { return "IN_DELIVERY".equals(status) || "DELIVERED".equals(status); }
    public boolean awaitingPayment() { return "AWAITING_PAYMENT".equals(status); }
    public boolean cancelled() { return "CANCELLED".equals(status); }
    public boolean reviewOpen() { return "REQUIRED".equals(paymentReviewStatus); }
}
