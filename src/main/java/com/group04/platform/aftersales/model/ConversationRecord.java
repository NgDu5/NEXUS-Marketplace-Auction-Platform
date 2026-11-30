package com.group04.platform.aftersales.model;

import java.time.Instant;
import java.util.UUID;

/** A chat conversation as stored: SUPPORT (a buyer and customer support) or ORDER (the buyer and the seller of an order). */
public record ConversationRecord(UUID id, String kind, UUID buyerId, UUID sellerId, UUID orderId, String orderNumber, UUID caseId, String subject, String status, UUID assignedTo, String assigneeName,
                                 Instant createdAt, Instant lastMessageAt, String buyerName, String sellerName, boolean supportPrimary, String topic) {
    public boolean open() { return "OPEN".equals(status); }

    public boolean partyOf(UUID user) { return user.equals(buyerId) || user.equals(sellerId); }
}
