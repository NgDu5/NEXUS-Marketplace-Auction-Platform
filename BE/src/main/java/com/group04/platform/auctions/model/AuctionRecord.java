package com.group04.platform.auctions.model;

import java.time.Instant;
import java.util.UUID;

public record AuctionRecord(UUID id, UUID productId, String status, Instant startsAt, Instant endsAt, UUID highestBidId, UUID winningBidId, String requestHash, long shippingFee,
                      String shippingQuoteReference, UUID pickupAddressId, String pickupContactName, String pickupContactPhone, String pickupAddress, String sku, String title,
                      String description, String condition, String imageRef, int productVersion, Instant winnerPaymentDueAt,
                      long startingPrice, long bidIncrement, Long reservePrice, Long buyNowPrice, boolean boughtNow, int autoRelistRemaining, int relistCount, UUID eventId) {}
