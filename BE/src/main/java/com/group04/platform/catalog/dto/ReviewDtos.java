package com.group04.platform.catalog.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class ReviewDtos {
    private ReviewDtos() {}

    public record ReviewInput(
        @NotNull(message = "Chọn số sao đánh giá.") @Min(value = 1, message = "Điểm đánh giá từ 1 đến 5 sao.") @Max(value = 5, message = "Điểm đánh giá từ 1 đến 5 sao.") Integer rating,
        @Size(max = 1000, message = "Nhận xét tối đa 1.000 ký tự.") String comment
    ) {}

    public record ReplyInput(
        @NotBlank(message = "Nhập nội dung phản hồi.") @Size(max = 1000, message = "Phản hồi tối đa 1.000 ký tự.") String reply
    ) {}

    public record HideInput(
        @NotBlank(message = "Nhập lý do ẩn đánh giá.") @Size(max = 300, message = "Lý do tối đa 300 ký tự.") String reason
    ) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record PublicReview(UUID id, String reviewer, int rating, String comment, Instant createdAt,
                               Instant editedAt, String sellerReply, Instant sellerRepliedAt) {}

    public record ReviewFeed(long count, double average, List<PublicReview> reviews) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record OrderReview(UUID productId, PublicReview review, boolean hidden, boolean editable, boolean replyAllowed) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record OrderReviews(boolean canReview, Instant reviewUntil, List<OrderReview> reviews) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record ModerationReview(UUID orderId, String orderNumber, String shopName, String productTitle,
                                   PublicReview review, Instant hiddenAt, String hiddenReason) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record ModerationPage(List<ModerationReview> reviews, boolean hasNext) {}
}
