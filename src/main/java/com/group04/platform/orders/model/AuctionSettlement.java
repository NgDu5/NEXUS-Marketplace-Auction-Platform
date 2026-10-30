package com.group04.platform.orders.model;

import java.time.Instant;
import java.util.UUID;

public record AuctionSettlement(UUID auctionId, UUID productId, UUID winnerId, long winningAmount, long shippingFee, String shippingQuoteReference, Instant paymentDueAt,
                                UUID pickupAddressId, String pickupContactName, String pickupContactPhone, String pickupAddress,
                                String sku, String title, String description, String condition, String imageRef, int productVersion) {}
