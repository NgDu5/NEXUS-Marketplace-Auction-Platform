package com.group04.platform.catalog.model;

import com.group04.platform.catalog.dto.ReviewDtos.PublicReview;
import java.time.Instant;
import java.util.UUID;

public record OrderReviewRecord(UUID id, UUID orderId, UUID productId, String reviewer, int rating, String comment,
                               Instant createdAt, Instant editedAt, String sellerReply, Instant sellerRepliedAt, Instant hiddenAt) {
    public PublicReview publicView() {
        return new PublicReview(id, reviewer, rating, comment, createdAt, editedAt, sellerReply, sellerRepliedAt);
    }
}
