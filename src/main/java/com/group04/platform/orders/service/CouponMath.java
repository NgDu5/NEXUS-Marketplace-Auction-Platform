package com.group04.platform.orders.service;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * The arithmetic and the wording of a coupon, in one place so the checkout, the preview the seller sees while writing the coupon and the text the buyer reads all agree.
 */
final class CouponMath {
    private static final Locale VI = Locale.forLanguageTag("vi-VN");
    private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("dd/MM/yyyy").withZone(ZoneId.of("Asia/Ho_Chi_Minh"));

    private CouponMath() {}

    /**
     * What a goods coupon takes off. `afterShop` is the part of the goods it applies to after a shop coupon; `goodsLeft` is what the goods are still worth after the other discounts, and at least `floor` of them must remain.
     */
    static long goodsDiscount(String kind, Integer percentBps, Long amount, Long maxDiscount, long afterShop, long goodsLeft, long floor) {
        long raw = kind.equals("PERCENT") ? afterShop * percentBps / 10000 : amount;
        if (maxDiscount != null) raw = Math.min(raw, maxDiscount);
        return Math.min(Math.min(raw, afterShop), goodsLeft - floor);
    }

    /** What a free-shipping coupon takes off the carrier fee. */
    static long shippingDiscount(long shippingFee, Long maxDiscount) { return Math.min(shippingFee, maxDiscount == null ? shippingFee : maxDiscount); }

    static String money(long n) { return NumberFormat.getIntegerInstance(VI).format(n) + " ₫"; }

    static String percent(int bps) {
        BigDecimal p = BigDecimal.valueOf(bps, 2).stripTrailingZeros();
        return p.toPlainString().replace('.', ',') + "%";
    }

    /** What the coupon promises, in words, from its terms only: the buyer never reads a name the seller typed. */
    static String publicText(String kind, Integer percentBps, Long amount, Long maxDiscount, long minOrder, String category, String product, boolean newBuyerOnly, boolean shop, int perUserLimit, Instant endsAt) {
        var parts = new ArrayList<String>();
        parts.add(switch (kind) {
            case "PERCENT" -> "Giảm " + percent(percentBps) + (maxDiscount != null ? ", tối đa " + money(maxDiscount) : "");
            case "AMOUNT" -> "Giảm " + money(amount);
            default -> maxDiscount != null ? "Hỗ trợ phí vận chuyển tối đa " + money(maxDiscount) : "Miễn phí vận chuyển";
        });
        if (minOrder > 0) parts.add("đơn từ " + money(minOrder));
        if (category != null && !category.isBlank()) parts.add("danh mục " + category);
        if (product != null && !product.isBlank()) parts.add("sản phẩm " + product);
        if (newBuyerOnly) parts.add(shop ? "chỉ khách mới của cửa hàng" : "chỉ khách mới");
        if (perUserLimit > 1) parts.add("mỗi người tối đa " + perUserLimit + " lần");
        if (endsAt != null) parts.add("đến hết " + DAY.format(endsAt.minusMillis(1)));
        return String.join(" · ", parts);
    }

    /** The most one use can cost, or null when it has no ceiling (a percent coupon without a cap, or free shipping without a cap). */
    static Long maxPerUse(String kind, Long amount, Long maxDiscount) {
        return switch (kind) {
            case "AMOUNT" -> amount;
            default -> maxDiscount;
        };
    }

    static List<Long> sampleCarts() { return List.of(100_000L, 300_000L, 1_000_000L, 3_000_000L); }
}
