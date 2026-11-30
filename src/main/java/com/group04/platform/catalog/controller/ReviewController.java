package com.group04.platform.catalog.controller;

import com.group04.platform.catalog.dto.ReviewDtos.HideInput;
import com.group04.platform.catalog.dto.ReviewDtos.ModerationPage;
import com.group04.platform.catalog.dto.ReviewDtos.OrderReviews;
import com.group04.platform.catalog.dto.ReviewDtos.ReplyInput;
import com.group04.platform.catalog.dto.ReviewDtos.ReviewFeed;
import com.group04.platform.catalog.dto.ReviewDtos.ReviewInput;
import com.group04.platform.catalog.service.ReviewService;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.Map;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Đánh giá đơn hàng")
@RestController
@RequestMapping("/api/v1")
class ReviewController {
    private final ReviewService reviews;

    ReviewController(ReviewService reviews) { this.reviews = reviews; }

    @GetMapping("/products/{id}/reviews")
    ReviewFeed product(@PathVariable UUID id, @RequestParam(defaultValue = "0") int page) { return reviews.product(id, page); }

    @GetMapping("/shops/{id}/reviews")
    ReviewFeed shop(@PathVariable UUID id, @RequestParam(defaultValue = "0") int page) { return reviews.shop(id, page); }

    @GetMapping("/orders/{id}/reviews")
    OrderReviews order(@PathVariable UUID id) { return reviews.order(id); }

    @PostMapping("/orders/{id}/reviews")
    OrderReviews submit(@PathVariable UUID id, @RequestParam(required = false) UUID productId, @RequestBody ReviewInput body) {
        return reviews.submit(id, productId, body);
    }

    @PatchMapping("/orders/{id}/reviews/{reviewId}")
    OrderReviews edit(@PathVariable UUID id, @PathVariable UUID reviewId, @RequestBody ReviewInput body) {
        return reviews.edit(id, reviewId, body);
    }

    @PostMapping("/orders/{id}/reviews/{reviewId}/reply")
    OrderReviews reply(@PathVariable UUID id, @PathVariable UUID reviewId, @RequestBody ReplyInput body) {
        return reviews.reply(id, reviewId, body);
    }

    @GetMapping("/operations/review-moderation")
    ModerationPage moderation(@RequestParam(defaultValue = "") String q, @RequestParam(defaultValue = "false") boolean hidden,
                              @RequestParam(defaultValue = "0") int page) { return reviews.moderation(q, hidden, page); }

    @PostMapping("/operations/review-moderation/{id}/hide")
    Map<String, Boolean> hide(@PathVariable UUID id, @RequestBody HideInput body) {
        reviews.hide(id, body);
        return Map.of("hidden", true);
    }
}
