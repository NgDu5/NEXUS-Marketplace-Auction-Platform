package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class AuditSlice3aTest extends NexusScenario {

    @Test
    void n01NotificationsAreDurablePrivateAndNeverDuplicated() {
        var buyer = newUnapprovedSeller("n01");
        String support = login("support");
        String applicationId = get("/me/seller-application", buyer.token()).get(0).path("id").asString();
        check("N01 nothing yet for the applicant", unread(buyer.token()) == 0);
        post("/operations/seller-applications/" + applicationId + "/approve", support, null);
        post("/operations/seller-applications/" + applicationId + "/approve", support, null);
        JsonNode inbox = get("/me/notifications", buyer.token());
        check("N01 the approval produced exactly one notification", inbox.size() == 1 && inbox.get(0).path("kind").asString().equals("SELLER_APPLICATION_APPROVED") && inbox.get(0).path("read_at").isNull());
        check("N01 it links to the application", inbox.get(0).path("entity_type").asString().equals("SELLER_APPLICATION") && inbox.get(0).path("entity_id").asString().equals(applicationId));
        JsonNode again = post("/auth/login", null, of("email", buyer.email(), "password", PASSWORD));
        check("N01 a new login still sees it (stored, not session state)", get("/me/notifications", again.path("token").asString()).size() == 1 && unread(again.path("token").asString()) == 1);
        var stranger = newBuyer("n01-stranger");
        check("N01 another user sees none of it", get("/me/notifications", stranger.token()).size() == 0);
        check("N01 and cannot mark it read", raw("POST", "/me/notifications/" + inbox.get(0).path("id").asString() + "/read", stranger.token(), null, null, null).status() == 404 && unread(buyer.token()) == 1);
        JsonNode read = post("/me/notifications/" + inbox.get(0).path("id").asString() + "/read", buyer.token(), null);
        check("N01 the owner marks it read", !read.path("read_at").isNull() && unread(buyer.token()) == 0);
        check("N01 unread filter hides read ones", get("/me/notifications?unread=true", buyer.token()).size() == 0);
        check("N01 anonymous access is refused", raw("GET", "/me/notifications", null, null, null, null).status() == 401);

        var product = createDraft(buyer.token(), "n01");
        String id = product.path("id").asString();
        post("/seller/products/" + id + "/submit", buyer.token(), null);
        post("/operations/moderation/products/" + id + "/reject", support, of("reason", "Mô tả quá sơ sài, hãy bổ sung"));
        JsonNode rejected = firstOfKind(buyer.token(), "PRODUCT_REJECTED");
        check("N01 a rejected product tells the seller why", rejected != null && rejected.path("body").asString().contains("bổ sung"));
        post("/seller/products/" + id + "/submit", buyer.token(), null);
        post("/operations/moderation/products/" + id + "/approve", support, null);
        check("N01 an approved product tells the seller", firstOfKind(buyer.token(), "PRODUCT_APPROVED") != null);
        post("/seller/products/" + id + "/adjustments", buyer.token(), of("delta", 2, "reason", "Test intake"), key());
        var shopper = newBuyer("n01-shopper");
        Placed order = checkout(shopper.token(), id);
        long sellerBefore = unread(buyer.token()), shopperBefore = unread(shopper.token());
        paid(shopper.token(), support, order.id());
        check("N01 paying notifies the buyer and the seller exactly once", unread(shopper.token()) == shopperBefore + 1 && unread(buyer.token()) == sellerBefore + 1
            && firstOfKind(shopper.token(), "ORDER_PAID") != null && firstOfKind(buyer.token(), "ORDER_TO_PREPARE") != null);
        long count = sql("select count(*) from notifications where entity_id='" + order.id() + "'").equals("2") ? 2 : -1;
        check("N01 a replayed provider event adds nothing", count == 2);
        post("/me/notifications/read-all", buyer.token(), null);
        check("N01 read-all clears the unread counter", unread(buyer.token()) == 0);
        check("N01 content cannot be edited in the database", rejected("update notifications set title='tampered' where user_id='" + buyer.id() + "'"));
    }

    private JsonNode createDraft(String seller, String label) {
        Map<String, Object> body = map("categoryId", category(), "title", "Notify " + label, "description", "Fake test product", "condition", "NEW", "price", "99000", "image", "/assets/product.svg", "status", "ACTIVE");
        return post("/seller/products", seller, body, key());
    }

    private long unread(String token) { return get("/me/notifications/unread-count", token).path("unread").asInt(); }

    private JsonNode firstOfKind(String token, String kind) {
        for (JsonNode n : get("/me/notifications", token)) if (n.path("kind").asString().equals(kind)) return n;
        return null;
    }
}
