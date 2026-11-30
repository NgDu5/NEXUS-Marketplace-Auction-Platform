package com.group04.platform.orders.dto;

import java.time.Instant;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class PayableResponses {
    private PayableResponses() {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Payable(UUID id, UUID orderId, String orderNumber, UUID sellerId, String sellerName, String goodsAmount, String shippingFee, int feeBps, String platformFee, String netAmount, String status,
                          Instant eligibleAt, String payoutReference, Instant paidOutAt, String sellerShippingDiscount) {}
}
