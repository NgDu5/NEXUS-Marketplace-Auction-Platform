package com.group04.platform.auctions.dto;

import com.fasterxml.jackson.annotation.JsonUnwrapped;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class AuctionResponses {
    private AuctionResponses() {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    /** {@code bidCount} is how many bids were placed; {@code bidderCount} is how many different people placed them (only the count, never who). */
    public record Summary(UUID id, UUID productId, String status, String startingPrice, String bidIncrement, Instant startsAt, Instant endsAt, UUID highestBidId, UUID winningBidId,
                          String productTitleSnapshot, String imageRefSnapshot, String shippingFeeSnapshot, Instant settledAt, Instant winnerPaymentDueAt, UUID sellerId, String sellerName,
                          String highestAmount, String bidCount, String bidderCount, String skuSnapshot, String conditionSnapshot, String productDescriptionSnapshot, Instant createdAt, UUID eventId,
                          String buyNowPrice, String reservePrice, String reserveStatus, boolean buyNowAvailable, boolean boughtNow, int autoRelistRemaining, int relistCount, UUID relistOf) {
        /** The reserve is the seller's secret: everyone else sees only whether it has been met. */
        public Summary withoutReserve() {
            return new Summary(id, productId, status, startingPrice, bidIncrement, startsAt, endsAt, highestBidId, winningBidId, productTitleSnapshot, imageRefSnapshot, shippingFeeSnapshot, settledAt, winnerPaymentDueAt, sellerId, sellerName,
                highestAmount, bidCount, bidderCount, skuSnapshot, conditionSnapshot, productDescriptionSnapshot, createdAt, eventId, buyNowPrice, null, reserveStatus, buyNowAvailable, boughtNow, autoRelistRemaining, relistCount, relistOf);
        }
    }

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Reason(String code, String message, String nextStep) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Candidate(UUID productId, String skuCode, String title, String mainImageRef, int availableQuantity, boolean everStocked, boolean eligible, List<Reason> reasons, String estimatedValue) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record WithOrder(@JsonUnwrapped Summary auction, UUID orderId) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record BidLine(Integer sequenceNumber, String amount, Instant acceptedAt, String bidderLabel, Boolean mine) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Detail(@JsonUnwrapped Summary auction, UUID orderId, List<BidLine> bids, List<Extension> extensions, Instant serverTime) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record RedactedDetail(@JsonUnwrapped Summary auction, List<BidLine> bids, List<Extension> extensions, Instant serverTime) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Extension(Integer bidSequence, Instant previousEndsAt, Instant newEndsAt, Instant createdAt) {}

    public record Created(UUID id) {}

    public record Scheduled(UUID id, String status) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record BidAccepted(UUID id, UUID auctionId, String amount, Integer sequenceNumber, Instant acceptedAt, Instant endsAt, Boolean extended) {}
}
