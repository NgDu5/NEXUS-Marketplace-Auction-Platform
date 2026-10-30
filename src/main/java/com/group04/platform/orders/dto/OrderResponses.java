package com.group04.platform.orders.dto;

import com.fasterxml.jackson.annotation.JsonUnwrapped;
import com.group04.platform.inventory.model.PickupAddress;
import com.group04.platform.orders.model.ShipmentView;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class OrderResponses {
    private OrderResponses() {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record CartLine(UUID id, UUID productId, Integer quantity, String title, String priceAmount, String mainImageRef, UUID sellerId, String status, Integer availableQuantity) {}

    public record Removed(UUID id) {}

    public record Quote(String quoteReference, Instant expiresAt, String totalAmount, String shippingFee, PickupAddress pickup, String mode) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record OrderSummary(UUID id, String orderNumber, UUID buyerId, UUID sellerId, String sellerNameSnapshot, String source, UUID auctionId, String status,
                               String paymentReviewStatus, String totalAmount, String shippingFee, Instant createdAt, Instant paymentDueAt, Instant paidAt, Instant completedAt,
                               String recipientName, String firstTitle, String firstImage, String firstSku, String itemCount, String deliveryStatus, String shipmentRequestStatus,
                               String trackingCode, String paymentStatus) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record OrderRow(UUID id, String orderNumber, UUID buyerId, UUID sellerId, String source, UUID auctionId, String checkoutKey, String requestHash, String status,
                           String paymentReviewStatus, String paymentReviewReason, Instant paymentReviewOpenedAt, String totalAmount, String shippingFee, String shippingQuoteReference,
                           Instant paymentDueAt, String recipientName, String recipientPhone, String deliveryAddress, String deliveryCountry, UUID pickupAddressId,
                           String pickupContactNameSnapshot, String pickupContactPhoneSnapshot, String pickupAddressSnapshot, Instant paidAt, Instant completedAt, Instant cancelledAt,
                           String cancelReason, Integer version, Instant createdAt, String sellerNameSnapshot,
                           Instant deliveredAt, Instant receiptDueAt, Instant handoffDueAt, Instant refundedAt) {
        public OrderRow withoutRecipient() {
            return new OrderRow(id, orderNumber, buyerId, sellerId, source, auctionId, checkoutKey, requestHash, status, paymentReviewStatus, paymentReviewReason, paymentReviewOpenedAt, totalAmount, shippingFee,
                shippingQuoteReference, paymentDueAt, "•••", "•••", "•••", deliveryCountry, pickupAddressId, pickupContactNameSnapshot, pickupContactPhoneSnapshot, pickupAddressSnapshot, paidAt, completedAt, cancelledAt,
                cancelReason, version, createdAt, sellerNameSnapshot, deliveredAt, receiptDueAt, handoffDueAt, refundedAt);
        }
    }

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record OrderItem(UUID id, UUID orderId, UUID productId, Integer lineNumber, Integer quantity, String skuSnapshot, String productTitleSnapshot, String productDescriptionSnapshot,
                            String conditionSnapshot, String imageRefSnapshot, String unitPriceSnapshot, Integer productVersionSnapshot) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record PaymentAttempt(UUID id, String status, String requestedAmount, String confirmedAmount, String providerMode, String merchantReference, Instant initiatedAt, Instant reconciliationDueAt) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Invoice(UUID id, UUID orderId, String invoiceNumber, String documentKind, Instant issuedAt, String sellerNameSnapshot, String buyerNameSnapshot,
                          String sellerAddressSnapshot, String buyerAddressSnapshot) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record OrderDetail(@JsonUnwrapped OrderRow order, List<OrderItem> items, List<PaymentAttempt> payments, ShipmentView shipment, Invoice invoice) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record InvoiceOrder(String orderNumber, String totalAmount, String shippingFee, String recipientName, String recipientPhone, String deliveryAddress, String pickupAddressSnapshot) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record InvoiceLine(String skuSnapshot, String productTitleSnapshot, Integer quantity, String unitPriceSnapshot) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record InvoiceDetail(@JsonUnwrapped Invoice invoice, InvoiceOrder order, List<InvoiceLine> items) {}
}
