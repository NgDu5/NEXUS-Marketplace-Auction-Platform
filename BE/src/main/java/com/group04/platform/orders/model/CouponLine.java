package com.group04.platform.orders.model;

import java.util.UUID;

/** One line of the cart as the coupon rules see it: its category, its product and its value. */
public record CouponLine(UUID categoryId, UUID productId, long amount) {}
