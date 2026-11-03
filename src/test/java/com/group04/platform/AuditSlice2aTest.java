package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class AuditSlice2aTest extends NexusScenario {

    private Map<String, Object> draft(String categoryId, String label, String saleMode) {
        return map("categoryId", categoryId, "title", "Moderation " + label, "description", "Fake test product", "condition", "NEW", "price", "150000",
            "image", "/assets/product.svg", "status", "ACTIVE", "saleMode", saleMode);
    }

    @Test
    void nx06ProductIsPublicOnlyAfterApprovalAndContentEditsGoBackToReview() {
        var seller = newSeller(admin(), "nx06-seller");
        var buyer = newBuyer("nx06-buyer");
        String support = login("support");
        var body = draft(category(), "nx06", "FIXED_PRICE");
        body.put("moderationStatus", "APPROVED");
        JsonNode created = post("/seller/products", seller.token(), body, key());
        String id = created.path("id").asString();
        post("/seller/products/" + id + "/adjustments", seller.token(), of("delta", 4, "reason", "Test intake"), key());
        check("NX-06 a new product starts as DRAFT whatever the seller sends", created.path("moderation_status").asString().equals("DRAFT") && created.path("status").asString().equals("ACTIVE"));
        check("NX-06 not public while DRAFT", raw("GET", "/products/" + id, null, null, null, null).status() == 404);
        check("NX-06 not in the public list while DRAFT", !listContains(get("/products?q=" + run + "-nx06", null), id));
        Resp quote = raw("POST", "/checkout/quote", buyer.token(), checkoutBody(buyer.token(), id, 1), null, null);
        check("NX-06 no quote for an unapproved product", quote.status() == 409 && quote.code().equals("PRODUCT_UNAVAILABLE"));
        check("NX-06 cannot be added to a cart", raw("PUT", "/me/cart", buyer.token(), of("productId", id, "quantity", 1), null, null).status() == 404);
        post("/operations/moderation/products/" + id + "/approve", seller.token(), null, null, 403);
        post("/operations/moderation/products/" + id + "/approve", support, null, null, 409);
        check("NX-06 staff cannot approve a DRAFT (the seller has not submitted it)", true);
        JsonNode pending = post("/seller/products/" + id + "/submit", seller.token(), null);
        check("NX-06 submit moves it to PENDING and it stays hidden", pending.path("moderation_status").asString().equals("PENDING") && raw("GET", "/products/" + id, null, null, null, null).status() == 404);
        check("NX-06 submitting again is a no-op", post("/seller/products/" + id + "/submit", seller.token(), null).path("moderation_status").asString().equals("PENDING"));
        check("NX-06 the PENDING product is in the staff queue", queueContains(support, "PENDING", id));
        Resp noReason = raw("POST", "/operations/moderation/products/" + id + "/reject", support, of("reason", ""), null, null);
        check("NX-06 rejecting needs a reason", noReason.status() == 422);
        JsonNode rejected = post("/operations/moderation/products/" + id + "/reject", support, of("reason", "Ảnh sản phẩm không rõ ràng, hãy chụp lại"));
        check("NX-06 rejection keeps the reason for the seller", rejected.path("moderation_status").asString().equals("REJECTED") && rejected.path("moderation_reason").asString().contains("chụp lại"));
        check("NX-06 the seller sees the rejection reason", find(get("/seller/products", seller.token()), id).path("moderation_reason").asString().contains("chụp lại"));
        check("NX-06 still hidden after rejection", raw("GET", "/products/" + id, null, null, null, null).status() == 404);
        post("/seller/products/" + id + "/submit", seller.token(), null);
        JsonNode approved = post("/operations/moderation/products/" + id + "/approve", support, null);
        check("NX-06 approval publishes it", approved.path("moderation_status").asString().equals("APPROVED") && raw("GET", "/products/" + id, null, null, null, null).status() == 200);
        check("NX-06 approving again is a replay", post("/operations/moderation/products/" + id + "/approve", support, null).path("moderation_status").asString().equals("APPROVED"));
        check("NX-06 an approved product can be bought", checkout(buyer.token(), id).order().path("status").asString().equals("AWAITING_PAYMENT"));
        JsonNode current = find(get("/seller/products", seller.token()), id);
        var edit = draft(category(), "nx06", "FIXED_PRICE");
        edit.put("version", current.path("version").asInt());
        edit.put("price", "175000");
        JsonNode priceOnly = patch("/seller/products/" + id, seller.token(), edit);
        check("NX-06 a price change does not need a new review", priceOnly.path("moderation_status").asString().equals("APPROVED"));
        edit.put("version", priceOnly.path("version").asInt());
        edit.put("title", "Moderation nx06 - tên mới");
        JsonNode retitled = patch("/seller/products/" + id, seller.token(), edit);
        check("NX-06 a title change sends the product back to PENDING and hides it", retitled.path("moderation_status").asString().equals("PENDING") && raw("GET", "/products/" + id, null, null, null, null).status() == 404);
        Resp hiddenQuote = raw("POST", "/checkout/quote", buyer.token(), checkoutBody(buyer.token(), id, 1), null, null);
        check("NX-06 and cannot be quoted until approved again", hiddenQuote.status() == 409);
        post("/operations/moderation/products/" + id + "/approve", support, null);
        check("NX-06 re-approval publishes the edited version", get("/products/" + id, null).path("title").asString().endsWith("tên mới"));
        JsonNode reviewOrder = get("/orders?view=buy", buyer.token()).get(0);
        check("NX-06 the order placed earlier keeps its own snapshot", reviewOrder.path("first_title").asString().equals("Moderation nx06"));
    }

    @Test
    void nx06ReviewerCannotApproveTheirOwnProduct() {
        String adminToken = admin();
        String category = category();
        JsonNode mine = post("/seller/products", adminToken, draft(category, "nx06-self", "FIXED_PRICE"), key());
        String id = mine.path("id").asString();
        post("/seller/products/" + id + "/submit", adminToken, null);
        Resp self = raw("POST", "/operations/moderation/products/" + id + "/approve", adminToken, null, null, null);
        check("NX-06 a reviewer cannot approve their own product", self.status() == 409 && self.code().equals("SELF_REVIEW_FORBIDDEN"));
        post("/operations/moderation/products/" + id + "/approve", login("support"), null);
        check("NX-06 a different reviewer can", get("/seller/products", adminToken).toString().contains("\"moderation_status\":\"APPROVED\""));
    }

    @Test
    void nx26SaleModeSeparatesFixedPriceFromAuction() {
        var seller = newSeller(admin(), "nx26-seller");
        var buyer = newBuyer("nx26-buyer");
        var fixed = listed(seller.token(), category(), "nx26-fixed", 2, "FIXED_PRICE");
        var auction = listed(seller.token(), category(), "nx26-auction", 2, "AUCTION");
        check("NX-26 the mode is part of the listing", fixed.product().path("sale_mode").asString().equals("FIXED_PRICE") && auction.product().path("sale_mode").asString().equals("AUCTION"));
        check("NX-26 an auction-only product cannot be added to the cart", raw("PUT", "/me/cart", buyer.token(), of("productId", auction.id(), "quantity", 1), null, null).status() == 404);
        Resp quote = raw("POST", "/checkout/quote", buyer.token(), checkoutBody(buyer.token(), auction.id(), 1), null, null);
        check("NX-26 an auction-only product cannot be bought outright", quote.status() == 409 && quote.code().equals("PRODUCT_UNAVAILABLE"));
        Resp noAuction = raw("POST", "/seller/auctions", seller.token(), of("productId", fixed.id(), "startingPrice", "100000", "increment", "10000", "eventId", event(30, 300)), key(), null);
        check("NX-26 a fixed-price product cannot be auctioned", noAuction.status() == 409 && noAuction.code().equals("PRODUCT_UNAVAILABLE"));
        String auctionId = post("/seller/auctions", seller.token(), of("productId", auction.id(), "startingPrice", "100000", "increment", "10000", "eventId", event(30, 300)), key()).path("id").asString();
        post("/seller/auctions/" + auctionId + "/schedule", seller.token(), null);
        JsonNode current = find(get("/seller/products", seller.token()), auction.id());
        var edit = new java.util.LinkedHashMap<>(auction.body());
        edit.put("version", current.path("version").asInt());
        edit.put("saleMode", "FIXED_PRICE");
        Resp locked = raw("PATCH", "/seller/products/" + auction.id(), seller.token(), edit, null, null);
        check("NX-26 the auction mode cannot be removed while an auction is open", locked.status() == 409 && locked.code().equals("SALE_MODE_LOCKED"));
        check("NX-26 the hold of the scheduled auction is untouched", sql("select reserved_quantity from products where id='" + auction.id() + "'").equals("1"));
        JsonNode fixedNow = find(get("/seller/products", seller.token()), fixed.id());
        var toAuction = new java.util.LinkedHashMap<>(fixed.body());
        toAuction.put("version", fixedNow.path("version").asInt());
        toAuction.put("saleMode", "AUCTION");
        check("NX-26 a seller can switch a fixed-price product to auction", patch("/seller/products/" + fixed.id(), seller.token(), toAuction).path("sale_mode").asString().equals("AUCTION"));
        check("NX-26 after the switch it can no longer be bought outright", raw("POST", "/checkout/quote", buyer.token(), checkoutBody(buyer.token(), fixed.id(), 1), null, null).status() == 409);
    }

    @Test
    void nx25AdminManagesCategoriesWithoutSql() {
        String admin = admin(), support = login("support");
        String code = "NX25" + run.toUpperCase();
        get("/admin/categories", support, 403);
        post("/admin/categories", support, of("code", code, "name", "Không được tạo"), null, 403);
        check("NX-25 only CATEGORY.MANAGE can administer categories", true);
        post("/admin/categories", admin, of("code", "bad code", "name", "x"), null, 422);
        JsonNode created = post("/admin/categories", admin, of("code", code, "name", "Danh mục thử nghiệm"));
        check("NX-25 admin creates a category", created.path("status").asString().equals("ACTIVE") && created.path("product_count").asInt() == 0);
        Resp duplicate = raw("POST", "/admin/categories", admin, of("code", code, "name", "Trùng mã"), null, null);
        check("NX-25 codes are unique", duplicate.status() == 409 && duplicate.code().equals("CATEGORY_EXISTS"));
        String id = created.path("id").asString();
        check("NX-25 a new category is offered to sellers", get("/categories", null).toString().contains(id));
        var seller = newSeller(admin, "nx25-seller");
        var buyer = newBuyer("nx25-buyer");
        var p = product(seller.token(), id, "nx25", 2);
        check("NX-25 products are counted per category", find(get("/admin/categories", admin), id).path("product_count").asInt() == 1);
        JsonNode off = patch("/admin/categories/" + id, admin, of("name", "Danh mục thử nghiệm (tạm ngừng)", "status", "INACTIVE", "version", created.path("version").asInt()));
        check("NX-25 switching a category off", off.path("status").asString().equals("INACTIVE") && !get("/categories", null).toString().contains(id));
        check("NX-25 its products stop trading exactly like NX-05", raw("GET", "/products/" + p.id(), null, null, null, null).status() == 404
            && raw("POST", "/checkout/quote", buyer.token(), checkoutBody(buyer.token(), p.id(), 1), null, null).status() == 409);
        Resp stale = raw("PATCH", "/admin/categories/" + id, admin, of("name", "Phiên bản cũ", "status", "ACTIVE", "version", created.path("version").asInt()), null, null);
        check("NX-25 a stale edit is rejected (optimistic lock)", stale.status() == 409 && stale.code().equals("VERSION_CONFLICT"));
        patch("/admin/categories/" + id, admin, of("name", "Danh mục thử nghiệm", "status", "ACTIVE", "version", off.path("version").asInt()));
        check("NX-25 switching it back on restores trading", raw("GET", "/products/" + p.id(), null, null, null, null).status() == 200);
        check("NX-25 categories cannot be deleted at the database level", rejected("delete from categories where id='" + id + "'"));
        check("NX-25 category changes are audited", sql("select count(*) from audit_logs where action in ('CATEGORY.CREATED','CATEGORY.UPDATED') and details like '" + code + "%'").equals("3"));
    }

    @Test
    void nx24PriceSortAndRangeAreAppliedBeforePaging() {
        var seller = newSeller(admin(), "nx24-seller");
        String categoryId = UUID.randomUUID().toString();
        exec(tpl("insert into categories(id,code,name,status) values('{id}','NX24-{run}','Sorting {run}','ACTIVE')", "id", categoryId, "run", run.toUpperCase()));
        List<Long> prices = new ArrayList<>();
        for (int i = 0; i < 26; i++) {
            long price = (26 - i) * 10_000L;
            prices.add(price);
            listed(seller.token(), categoryId, "nx24-" + i, 1, "FIXED_PRICE", Long.toString(price));
        }
        String base = "/products?category=" + categoryId;
        JsonNode asc0 = get(base + "&sort=price_asc&page=0", null), asc1 = get(base + "&sort=price_asc&page=1", null);
        check("NX-24 ascending page 0 holds the 24 cheapest and starts with the minimum", asc0.size() == 24 && asc0.get(0).path("price_amount").asString().equals("10000") && sorted(asc0, true));
        check("NX-24 ascending page 1 continues with the two dearest", asc1.size() == 2 && asc1.get(0).path("price_amount").asString().equals("250000") && asc1.get(1).path("price_amount").asString().equals("260000"));
        JsonNode desc0 = get(base + "&sort=price_desc&page=0", null);
        check("NX-24 descending page 0 starts with the maximum", desc0.get(0).path("price_amount").asString().equals("260000") && sorted(desc0, false));
        JsonNode ranged = get(base + "&sort=price_asc&minPrice=100000&maxPrice=150000", null);
        check("NX-24 the price range filters on the server", ranged.size() == 6 && ranged.get(0).path("price_amount").asString().equals("100000") && ranged.get(5).path("price_amount").asString().equals("150000"));
        check("NX-24 an unknown sort or an inverted range is a validation error", raw("GET", base + "&sort=cheapest", null, null, null, null).status() == 422 && raw("GET", base + "&minPrice=9&maxPrice=1", null, null, null, null).status() == 422);
    }

    private static boolean sorted(JsonNode list, boolean ascending) {
        long previous = ascending ? Long.MIN_VALUE : Long.MAX_VALUE;
        for (JsonNode p : list) {
            long v = Long.parseLong(p.path("price_amount").asString());
            if (ascending ? v < previous : v > previous) return false;
            previous = v;
        }
        return true;
    }

    private static boolean listContains(JsonNode list, String id) {
        for (JsonNode n : list) if (n.path("id").asString().equals(id)) return true;
        return false;
    }

    private boolean queueContains(String token, String status, String id) { return listContains(get("/operations/moderation/products?status=" + status, token), id); }

    private static JsonNode find(JsonNode list, String id) {
        for (JsonNode n : list) if (n.path("id").asString().equals(id)) return n;
        throw new AssertionError("not found: " + id);
    }
}
