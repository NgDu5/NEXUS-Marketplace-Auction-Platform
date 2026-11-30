package com.group04.platform;

import static java.util.Map.of;
import static org.assertj.core.api.Assertions.assertThat;

import com.group04.platform.support.NexusScenario;
import org.junit.jupiter.api.Test;

class MarketplaceEngagementTest extends NexusScenario {
    @Test
    void reviewsBelongToTheCompletedOrderAndModerationDoesNotAffectTheOtherTarget() {
        var seller = newSeller("rev-seller");
        var buyer = newBuyer("rev-buyer");
        var stranger = newBuyer("rev-stranger");
        var product = product(seller.token(), category(), "rev-purchased", 2);
        var other = product(seller.token(), category(), "rev-other", 2);
        Placed order = checkout(buyer.token(), product.id());
        String path = "/orders/" + order.id() + "/reviews";
        String productPath = path + "?productId=" + product.id();

        assertThat(raw("POST", productPath, buyer.token(), of("rating", 5), null, null).status()).isEqualTo(409);
        assertThat(raw("GET", path, stranger.token(), null, null, null).status()).isEqualTo(404);
        paid(buyer.token(), support(), order.id());
        carrier(handOver(seller.token(), order.id()).path("id").asString(), "DELIVERED");
        String orderNumber = post("/orders/" + order.id() + "/confirm-receipt", buyer.token(), null).path("order_number").asString();
        assertThat(get(path, buyer.token()).path("can_review").asBoolean()).isTrue();
        assertThat(raw("POST", productPath, seller.token(), of("rating", 5), null, null).status()).isEqualTo(404);
        assertThat(raw("POST", path + "?productId=" + other.id(), buyer.token(), of("rating", 5), null, null).status()).isEqualTo(404);
        assertThat(raw("POST", productPath, buyer.token(), of("rating", 6), null, null).status()).isEqualTo(422);

        String reviewId = post(productPath, buyer.token(), of("rating", 2, "comment", "Sản phẩm cần cải thiện."))
            .path("reviews").get(0).path("review").path("id").asString();
        post(path, buyer.token(), of("rating", 5, "comment", "Cửa hàng phản hồi nhanh."));
        assertThat(raw("POST", productPath, buyer.token(), of("rating", 4), null, null).status()).isEqualTo(409);
        assertThat(raw("POST", path, buyer.token(), of("rating", 4), null, null).status()).isEqualTo(409);

        String reviewPath = path + "/" + reviewId;
        assertThat(raw("PATCH", reviewPath, buyer.token(), of("rating", 3, "comment", "Đã được hỗ trợ."), null, null).status()).isEqualTo(200);
        assertThat(raw("PATCH", reviewPath, buyer.token(), of("rating", 4), null, null).status()).isEqualTo(409);
        assertThat(raw("POST", reviewPath + "/reply", stranger.token(), of("reply", "Người lạ"), null, null).status()).isEqualTo(404);
        post(reviewPath + "/reply", seller.token(), of("reply", "Cảm ơn bạn đã góp ý."));
        assertThat(raw("POST", reviewPath + "/reply", seller.token(), of("reply", "Phản hồi lần hai"), null, null).status()).isEqualTo(409);

        String publicProduct = "/products/" + product.id() + "/reviews";
        String publicShop = "/shops/" + seller.id() + "/reviews";
        var feed = get(publicProduct, null);
        assertThat(feed.path("average").asDouble()).isEqualTo(3.0);
        assertThat(get(publicShop, null).path("average").asDouble()).isEqualTo(5.0);
        var row = feed.path("reviews").get(0);
        assertThat(row.path("seller_reply").asString()).isEqualTo("Cảm ơn bạn đã góp ý.");
        assertThat(row.has("order_id") || row.has("buyer_id") || row.has("hidden_reason")).isFalse();

        String mod = "/operations/review-moderation";
        assertThat(raw("GET", mod, buyer.token(), null, null, null).status()).isEqualTo(403);
        assertThat(get(mod + "?q=" + orderNumber, support()).path("reviews").size()).isEqualTo(2);
        assertThat(raw("POST", mod + "/" + reviewId + "/hide", support(), of("reason", " "), null, null).status()).isEqualTo(422);
        post(mod + "/" + reviewId + "/hide", support(), of("reason", "Vi phạm chính sách nội dung"));
        post(mod + "/" + reviewId + "/hide", support(), of("reason", "Lặp thao tác"));
        assertThat(get(publicProduct, null).path("count").asInt()).isZero();
        assertThat(get(publicShop, null).path("count").asInt()).isEqualTo(1);
        assertThat(get(mod + "?hidden=true&q=" + orderNumber, support()).path("reviews").get(0).path("hidden_reason").asString())
            .isEqualTo("Vi phạm chính sách nội dung");
        assertThat(get(path, buyer.token()).path("reviews").get(0).path("hidden").asBoolean()).isTrue();
        var auditFilter = " from audit_logs where action='REVIEW.HIDDEN' and order_id='" + order.id() + "'";
        assertThat(sql("select count(*)" + auditFilter)).isEqualTo("1");
        assertThat(sql("select reason" + auditFilter)).isEqualTo("Vi phạm chính sách nội dung");

        var old = checkout(buyer.token(), other.id());
        paid(buyer.token(), support(), old.id());
        carrier(handOver(seller.token(), old.id()).path("id").asString(), "DELIVERED");
        post("/orders/" + old.id() + "/confirm-receipt", buyer.token(), null);
        String oldReview = java.util.UUID.randomUUID().toString();
        exec("insert into order_reviews(id,order_id,rating,comment,created_at) values('" + oldReview + "','" + old.id()
            + "',5,'Đánh giá đã qua bảy ngày',clock_timestamp()-interval '8 days')");
        String oldPath = "/orders/" + old.id() + "/reviews";
        assertThat(raw("PATCH", oldPath + "/" + oldReview, buyer.token(), of("rating", 4), null, null).status()).isEqualTo(409);
        exec("update orders set completed_at=clock_timestamp()-interval '31 days',version=version+1 where id='" + old.id() + "'");
        assertThat(get(oldPath, buyer.token()).path("can_review").asBoolean()).isFalse();
    }

    @Test
    void followsStayPrivateAndViewedProductsStayPublicAndInRequestedOrder() {
        var seller = newSeller("engage-seller");
        var buyer = newBuyer("engage-buyer");
        var other = newBuyer("engage-other");
        var first = product(seller.token(), category(), "engage-first", 2);
        var second = product(seller.token(), category(), "engage-second", 2);
        String path = "/shop-follows/" + seller.id();
        assertThat(raw("GET", "/shop-follows", null, null, null, null).status()).isEqualTo(401);
        assertThat(raw("PUT", path, buyer.token(), null, null, null).body().size()).isEqualTo(1);
        assertThat(raw("PUT", path, buyer.token(), null, null, null).body().size()).isEqualTo(1);
        assertThat(get("/shop-follows", other.token()).size()).isZero();
        assertThat(raw("DELETE", path, buyer.token(), null, null, null).body().size()).isZero();
        assertThat(raw("DELETE", path, buyer.token(), null, null, null).body().size()).isZero();

        String recent = "/products/recently-viewed?ids=" + second.id() + "," + first.id() + "," + second.id();
        assertThat(get(recent, null).get(0).path("id").asString()).isEqualTo(second.id());
        assertThat(get(recent, null).size()).isEqualTo(2);
        exec("update products set status='INACTIVE' where id='" + second.id() + "'");
        assertThat(get(recent, null).size()).isEqualTo(1);
        assertThat(get(recent, null).get(0).path("id").asString()).isEqualTo(first.id());
    }
}
