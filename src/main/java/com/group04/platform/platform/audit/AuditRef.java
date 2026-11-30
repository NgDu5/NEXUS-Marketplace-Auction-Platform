package com.group04.platform.platform.audit;

import java.util.UUID;

public record AuditRef(UUID productId, UUID orderId, UUID paymentId, UUID auctionId, UUID shipmentId, String oldState, String newState, String reason) {
    public static AuditRef none() { return new AuditRef(null, null, null, null, null, null, null, null); }
    public static AuditRef order(UUID order, String oldState, String newState) { return new AuditRef(null, order, null, null, null, oldState, newState, null); }
    public AuditRef payment(UUID id) { return new AuditRef(productId, orderId, id, auctionId, shipmentId, oldState, newState, reason); }
    public AuditRef auction(UUID id) { return new AuditRef(productId, orderId, paymentId, id, shipmentId, oldState, newState, reason); }
    public AuditRef product(UUID id) { return new AuditRef(id, orderId, paymentId, auctionId, shipmentId, oldState, newState, reason); }
    public AuditRef shipment(UUID id) { return new AuditRef(productId, orderId, paymentId, auctionId, id, oldState, newState, reason); }
    public AuditRef because(String why) { return new AuditRef(productId, orderId, paymentId, auctionId, shipmentId, oldState, newState, why); }
    public AuditRef states(String before, String after) { return new AuditRef(productId, orderId, paymentId, auctionId, shipmentId, before, after, reason); }
}
