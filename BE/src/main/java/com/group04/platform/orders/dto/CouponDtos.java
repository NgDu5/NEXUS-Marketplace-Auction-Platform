package com.group04.platform.orders.dto;

import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class CouponDtos {
    private CouponDtos() {}

    /** A coupon in the admin list. */
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record CouponRow(UUID id, String code, String title, String kind, Integer percentBps, String amount, String maxDiscount, String minOrder, UUID categoryId, String categoryName, UUID userId,
                            String grantOn, boolean template, Instant startsAt, Instant endsAt, Integer totalLimit, int perUserLimit, int usedCount, String status, String phase, boolean newBuyerOnly, String publicText, UUID productId, String productTitle) {}

    /**
     * A coupon a buyer may pick in the cart. `publicText` is written from the terms (the seller's own name for the coupon is internal and never shown here). `unavailableReason` is set when the buyer sees the coupon
     * but cannot use it, so the cart can say why instead of hiding it.
     */
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Available(String code, String title, String kind, Integer percentBps, String amount, String maxDiscount, String minOrder, String categoryName, Instant endsAt, boolean personal, int left, boolean shop,
                            boolean newBuyerOnly, String publicText, String unavailableReason, String productTitle) {}

    /** What one applied coupon gave, shown in the quote and on the order. */
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record AppliedView(String code, String kind, String amount, String fundedBy) {}

    /**
     * What a maker writes. The code may be left empty: the system makes one from the shop. The title is the maker's INTERNAL name (the buyer reads a text written from the terms). `draft` saves without publishing;
     * `newBuyerOnly` limits the coupon to buyers with no earlier order that was not cancelled.
     */
    public record CouponInput(
        @Pattern(regexp = "|[A-Za-z0-9][A-Za-z0-9_-]{2,31}", message = "Mã gồm 3–32 ký tự chữ, số, gạch ngang hoặc gạch dưới.") String code,
        @Required @Size(min = 3, max = 120, message = "Tên nội bộ 3–120 ký tự.") String title,
        @Required @Pattern(regexp = "PERCENT|AMOUNT|FREESHIP", message = "Loại mã không hợp lệ.") String kind,
        @Min(value = 1, message = "Phần trăm giảm từ 0,01% đến 100%.") @Max(value = 10000, message = "Phần trăm giảm từ 0,01% đến 100%.") Integer percentBps,
        String amount, String maxDiscount, String minOrder,
        @Pattern(regexp = "|[0-9a-fA-F-]{36}", message = "Danh mục không hợp lệ.") String categoryId,
        @Pattern(regexp = "|[0-9a-fA-F-]{36}", message = "Người dùng không hợp lệ.") String userId,
        @Pattern(regexp = "|SIGNUP|FIRST_ORDER", message = "Sự kiện tặng mã không hợp lệ.") String grantOn,
        @NotNull(message = "Chọn thời điểm bắt đầu.") Instant startsAt, @NotNull(message = "Chọn thời điểm kết thúc.") Instant endsAt,
        @Min(value = 1, message = "Tổng lượt dùng tối thiểu 1.") Integer totalLimit,
        @NotNull(message = "Nhập số lượt tối đa mỗi người.") @Min(value = 1, message = "Mỗi người ít nhất 1 lượt.") @Max(value = 100, message = "Mỗi người tối đa 100 lượt.") Integer perUserLimit,
        @Pattern(regexp = "|[0-9a-fA-F-]{36}", message = "Sản phẩm không hợp lệ.") String productId,
        Boolean newBuyerOnly, Boolean draft) {}

    /** One line of the preview: what the coupon would do to a cart of this value (or, for free shipping, to a carrier fee of 30.000 ₫). */
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record PreviewSample(String cart, boolean applies, String discount, String buyerPays) {}

    /** What the maker sees before publishing: the text a buyer will read, worked examples, who pays and the most it can cost. */
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Preview(String publicText, List<PreviewSample> samples, String payer, String maxPerUse, String maxTotalCost, List<String> warnings) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record SuggestedCode(String code) {}

    /** What an admin may change on a coupon that exists: its status, end time, total limit and name. The value of the discount never changes. */
    public record CouponUpdate(@Pattern(regexp = "ACTIVE|INACTIVE", message = "Trạng thái không hợp lệ.") String status, Instant endsAt, @Min(value = 1, message = "Tổng lượt dùng tối thiểu 1.") Integer totalLimit,
                               @Size(min = 3, max = 120, message = "Tên mã 3–120 ký tự.") String title) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record CouponCost(String code, String title, String kind, long redemptions, long released, String discountTotal) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record MonthCost(String month, long orders, String goods, String discount, String shippingDiscount, String commission, String net, String sellerShippingDiscount) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record CouponReport(List<CouponCost> coupons, List<MonthCost> months) {}
}
