package com.group04.platform.orders.model;

import java.time.Instant;
import java.util.UUID;

/** The validated terms of a coupon as written by its maker: what is stored while it is a draft and frozen once it is published. */
public record CouponTerms(String code, String title, String kind, Integer percentBps, Long amount, Long maxDiscount, long minOrder, UUID categoryId, UUID userId, String grantOn, Instant startsAt, Instant endsAt, Integer totalLimit,
                          int perUserLimit, boolean newBuyerOnly, UUID productId) {}
