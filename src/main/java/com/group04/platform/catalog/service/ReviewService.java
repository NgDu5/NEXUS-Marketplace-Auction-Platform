package com.group04.platform.catalog.service;

import com.group04.platform.catalog.dto.ReviewDtos.HideInput;
import com.group04.platform.catalog.dto.ReviewDtos.ModerationPage;
import com.group04.platform.catalog.dto.ReviewDtos.OrderReview;
import com.group04.platform.catalog.dto.ReviewDtos.OrderReviews;
import com.group04.platform.catalog.dto.ReviewDtos.ReplyInput;
import com.group04.platform.catalog.dto.ReviewDtos.ReviewFeed;
import com.group04.platform.catalog.dto.ReviewDtos.ReviewInput;
import com.group04.platform.catalog.model.OrderReviewRecord;
import com.group04.platform.catalog.repository.ReviewRepository;
import com.group04.platform.catalog.repository.ReviewRepository.ReviewOrder;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.audit.AuditRef;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.validation.RequestValidator;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReviewService {
    private static final String ORDER_VIEW = "ORDER.VIEW";
    private static final String MODERATE = "PRODUCT.MODERATE";

    private final ReviewRepository reviews;
    private final CatalogService catalog;
    private final Access access;
    private final RequestValidator validator;
    private final AuditLog audit;

    ReviewService(ReviewRepository reviews, CatalogService catalog, Access access, RequestValidator validator, AuditLog audit) {
        this.reviews = reviews;
        this.catalog = catalog;
        this.access = access;
        this.validator = validator;
        this.audit = audit;
    }

    public ReviewFeed product(UUID id, int page) {
        checkPage(page);
        catalog.publicProduct(id);
        return reviews.publicForProduct(id, page);
    }

    public ReviewFeed shop(UUID id, int page) {
        checkPage(page);
        catalog.shop(id);
        return reviews.publicForShop(id, page);
    }

    public OrderReviews order(UUID orderId) {
        UUID actor = access.require(ORDER_VIEW).id();
        return orderView(orderId, reviews.order(orderId, actor, false), actor);
    }

    @Transactional
    public OrderReviews submit(UUID orderId, UUID productId, ReviewInput input) {
        UUID actor = access.writing(ORDER_VIEW).id();
        ReviewOrder order = reviews.order(orderId, actor, true);
        if (!order.buyer().equals(actor)) throw Failure.missing();
        Instant deadline = reviewDeadline(order);
        if (deadline == null || !Instant.now().isBefore(deadline))
            throw Failure.conflict("REVIEW_WINDOW_CLOSED", "Bạn có 30 ngày kể từ khi đơn hoàn tất để gửi đánh giá.");
        if (productId != null && !reviews.containsProduct(orderId, productId)) throw Failure.missing();
        validator.check(input);
        if (!reviews.insert(orderId, productId, input.rating(), comment(input.comment())))
            throw Failure.conflict("REVIEW_ALREADY_SENT", "Bạn đã đánh giá mục này.");
        return orderView(orderId, order, actor);
    }

    @Transactional
    public OrderReviews edit(UUID orderId, UUID reviewId, ReviewInput input) {
        UUID actor = access.writing(ORDER_VIEW).id();
        ReviewOrder order = reviews.order(orderId, actor, true);
        if (!order.buyer().equals(actor)) throw Failure.missing();
        OrderReviewRecord review = reviews.lockForOrder(orderId, reviewId);
        if (reviewDeadline(order) == null || !editable(review, Instant.now()))
            throw Failure.conflict("REVIEW_EDIT_CLOSED", "Chỉ có thể sửa đánh giá một lần trong 7 ngày sau khi gửi.");
        validator.check(input);
        reviews.edit(reviewId, input.rating(), comment(input.comment()));
        return orderView(orderId, order, actor);
    }

    @Transactional
    public OrderReviews reply(UUID orderId, UUID reviewId, ReplyInput input) {
        UUID actor = access.writing(ORDER_VIEW).id();
        ReviewOrder order = reviews.order(orderId, actor, true);
        if (!order.seller().equals(actor)) throw Failure.missing();
        OrderReviewRecord review = reviews.lockForOrder(orderId, reviewId);
        if (review.hiddenAt() != null || review.sellerReply() != null)
            throw Failure.conflict("REVIEW_REPLY_CLOSED", "Chỉ có thể phản hồi một lần cho đánh giá đang hiển thị.");
        validator.check(input);
        reviews.reply(reviewId, input.reply().strip());
        return orderView(orderId, order, actor);
    }

    public ModerationPage moderation(String orderNumber, boolean hidden, int page) {
        access.require(MODERATE);
        checkPage(page);
        if (orderNumber.length() > 80) throw Failure.invalid("Mã đơn tìm kiếm tối đa 80 ký tự.");
        return reviews.moderation(orderNumber.strip(), hidden, page);
    }

    @Transactional
    public void hide(UUID reviewId, HideInput input) {
        UUID actor = access.writing(MODERATE).id();
        validator.check(input);
        OrderReviewRecord review = reviews.lock(reviewId);
        if (review.hiddenAt() != null) return;
        String reason = input.reason().strip();
        reviews.hide(reviewId, actor, reason);
        audit.record("review-hidden:" + reviewId, actor, "REVIEW.HIDDEN", "Ẩn đánh giá " + reviewId,
            AuditRef.order(review.orderId(), "VISIBLE", "HIDDEN").product(review.productId()).because(reason));
    }

    private OrderReviews orderView(UUID orderId, ReviewOrder order, UUID actor) {
        Instant now = Instant.now();
        Instant deadline = reviewDeadline(order);
        boolean buyer = order.buyer().equals(actor);
        boolean seller = order.seller().equals(actor);
        boolean canReview = buyer && deadline != null && now.isBefore(deadline);
        var list = reviews.forOrder(orderId).stream().map(r -> new OrderReview(r.productId(), r.publicView(), r.hiddenAt() != null,
            buyer && deadline != null && editable(r, now), seller && r.hiddenAt() == null && r.sellerReply() == null)).toList();
        return new OrderReviews(canReview, buyer ? deadline : null, list);
    }

    private static Instant reviewDeadline(ReviewOrder order) {
        return "COMPLETED".equals(order.status()) && order.completedAt() != null ? order.completedAt().plus(30, ChronoUnit.DAYS) : null;
    }

    private static boolean editable(OrderReviewRecord review, Instant now) {
        return review.hiddenAt() == null && review.editedAt() == null && now.isBefore(review.createdAt().plus(7, ChronoUnit.DAYS));
    }

    private static String comment(String value) { return value == null ? "" : value.strip(); }

    private static void checkPage(int page) {
        if (page < 0 || page > 10_000) throw Failure.invalid("Số trang không hợp lệ.");
    }
}
