package com.group04.platform.orders.model;

import java.util.List;
import java.util.UUID;

/** Goods discounts by payer, total shipping discount, and the seller-funded portion of shipping. */
public record CouponEvaluation(long discount, long sellerDiscount, long shippingDiscount, long sellerShippingDiscount, List<Applied> applied) {
    public record Applied(UUID couponId, String code, String kind, long amount, String fundedBy) {}

    public static CouponEvaluation none() { return new CouponEvaluation(0, 0, 0, 0, List.of()); }

    /** Facts that go into the signed quote, so an order can only use the coupons the buyer was shown. */
    public String facts() {
        var sb = new StringBuilder();
        for (Applied a : applied) sb.append(a.code()).append('=').append(a.amount()).append(a.fundedBy().charAt(0)).append(';');
        return sb.toString();
    }
}
