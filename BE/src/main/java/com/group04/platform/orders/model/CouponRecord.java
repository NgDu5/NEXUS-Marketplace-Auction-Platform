package com.group04.platform.orders.model;

import java.time.Instant;
import java.util.UUID;

/** A coupon as stored. A template (grantOn set) is never used itself: a personal copy is made from it for each buyer who earns it. */
public record CouponRecord(UUID id, String code, String title, String kind, Integer percentBps, Long amount, Long maxDiscount, long minOrder, UUID categoryId, String categoryName, UUID userId, String grantOn,
                           UUID templateId, Instant startsAt, Instant endsAt, Integer totalLimit, int perUserLimit, int usedCount, String status, UUID sellerId, String fundedBy, boolean newBuyerOnly, UUID productId, String productTitle) {
    public boolean template() { return grantOn != null; }
}
