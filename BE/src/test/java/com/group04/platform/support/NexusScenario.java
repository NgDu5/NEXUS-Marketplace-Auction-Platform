package com.group04.platform.support;

import java.util.List;
import java.util.Map;
import tools.jackson.databind.JsonNode;

public abstract class NexusScenario extends AcceptanceTestBase {
    public record Listed(JsonNode product, Map<String, Object> body) { public String id() { return product.path("id").asString(); } }
    public record Placed(JsonNode order, Map<String, Object> body, String key) { public String id() { return order.path("id").asString(); } }
    public record Account(String id, String token, String email) {}

    private static volatile String adminToken;

    protected String admin() {
        if (adminToken == null) adminToken = login("admin");
        return adminToken;
    }

    private static volatile String supportToken;

    protected String support() {
        if (supportToken == null) supportToken = login("support");
        return supportToken;
    }

    protected Account newStaff(String label) {
        Account account = newBuyer(label);
        put("/users/" + account.id() + "/role", admin(), map("role", "SUPPORT"));
        String token = post("/auth/login", null, map("email", account.email(), "password", PASSWORD)).path("token").asString();
        return new Account(account.id(), token, account.email());
    }

    protected JsonNode handOver(String seller, String orderId) {
        post("/seller/orders/" + orderId + "/prepare", seller, null);
        JsonNode ship = post("/seller/orders/" + orderId + "/shipment", seller, null, key());
        carrier(ship.path("id").asString(), "HANDED_OVER");
        return ship;
    }

    protected JsonNode carrier(String shipmentId, String status) { return post("/demo/shipments/" + shipmentId + "/events", support(), map("status", status), key()); }

    protected Placed paidOrder(String seller, String buyer, String label, int stock) {
        var p = product(seller, category(), label, stock);
        Placed order = checkout(buyer, p.id());
        paid(buyer, support(), order.id());
        return order;
    }

    protected String category() { for (var c : get("/categories", null)) if (c.path("code").asString().equals("OTHER")) return c.path("id").asString(); throw new AssertionError("category OTHER is missing"); }

    protected Map<String, Object> applicationBody(String label) {
        return map("applicantType", "INDIVIDUAL", "shopName", "Shop " + label, "identityNumber", "012345678901", "contactName", "Fake " + label, "contactPhone", "0900000020",
            "pickupAddress", "Fake pickup of " + label + ", Viet Nam", "payoutBank", "Demo Bank", "payoutAccountName", "FAKE " + label.toUpperCase(), "payoutAccountNumber", "9704123456789012",
            "documents", java.util.List.of(map("kind", "PAPER", "data", TINY_PNG)));
    }

    /** A 1x1 PNG standing in for the photo of a paper. */
    protected static final String TINY_PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

    protected Account newSeller(String label) {
        Account seller = newUnapprovedSeller(label);
        JsonNode application = get("/me/seller-application", seller.token()).get(0);
        post("/operations/seller-applications/" + application.path("id").asString() + "/approve", admin(), null);
        return seller;
    }

    protected Account newUnapprovedSeller(String label) {
        String email = run + "-" + label + "@test.invalid";
        JsonNode reg = post("/auth/register", null, map("email", email, "password", PASSWORD, "fullName", "Fake " + label, "phone", "0900000021", "accountType", "SELLER", "application", applicationBody(label)));
        String token = post("/auth/login", null, map("email", email, "password", PASSWORD)).path("token").asString();
        return new Account(reg.path("id").asString(), token, email);
    }

    protected Account newSeller(String ignoredAdmin, String label) { return newSeller(label); }

    protected Account newBuyer(String label) {
        return newBuyer(label, "HCM-001");
    }

    protected Account newBuyer(String label, String ward) {
        Account account = newBuyerWithoutAddress(label);
        addAddress(account.token(), "Nhà " + label, "HCM", ward, "12 Lê Lợi", true);
        return account;
    }

    protected Account newBuyerWithoutAddress(String label) {
        String email = run + "-" + label + "@test.invalid";
        JsonNode reg = post("/auth/register", null, map("email", email, "password", PASSWORD, "fullName", "Fake " + label, "phone", "0900000021"));
        String token = post("/auth/login", null, map("email", email, "password", PASSWORD)).path("token").asString();
        return new Account(reg.path("id").asString(), token, email);
    }

    protected JsonNode addAddress(String token, String label, String province, String ward, String street, boolean makeDefault) {
        return post("/me/addresses", token, map("label", label, "recipientName", "Người nhận " + label, "recipientPhone", "0900000021", "provinceCode", province, "wardCode", ward, "streetLine", street, "makeDefault", makeDefault));
    }

    protected String defaultAddress(String token) {
        for (JsonNode a : get("/me/addresses", token)) if (a.path("is_default").asBoolean()) return a.path("id").asString();
        throw new AssertionError("buyer has no default address");
    }

    protected Listed product(String seller, String category, String label, int qty) { return listed(seller, category, label, qty, "FIXED_PRICE"); }

    protected Listed product(String seller, String category, String label) { return product(seller, category, label, 3); }

    protected Listed auctionProduct(String seller, String category, String label, int qty) { return listed(seller, category, label, qty, "AUCTION"); }

    protected Listed listed(String seller, String category, String label, int qty, String saleMode) { return listed(seller, category, label, qty, saleMode, "120000"); }

    protected Listed listed(String seller, String category, String label, int qty, String saleMode, String price) {
        var body = map("categoryId", category, "title", "Acceptance " + label, "description", "Fake test product", "condition", "NEW", "price", price,
            "image", "/assets/product.svg", "status", "ACTIVE", "saleMode", saleMode);
        body.put("initialQuantity", qty);
        JsonNode p = post("/seller/products", seller, body, key());
        String id = p.path("id").asString();
        post("/seller/products/" + id + "/submit", seller, null);
        p = post("/operations/moderation/products/" + id + "/approve", admin(), null);
        return new Listed(p, body);
    }

    protected Map<String, Object> checkoutBody(String buyer, String productId, int qty) { return checkoutBodyTo(productId, qty, defaultAddress(buyer)); }

    protected Map<String, Object> checkoutBodyTo(String productId, int qty, String addressId) {
        return map("items", List.of(map("productId", productId, "quantity", qty)), "addressId", addressId);
    }

    protected Placed checkout(String buyer, String productId, int qty) {
        var body = checkoutBody(buyer, productId, qty);
        JsonNode quote = post("/checkout/quote", buyer, body);
        body.put("quoteReference", quote.path("quoteReference").asString());
        String k = key();
        return new Placed(post("/checkout", buyer, body, k), body, k);
    }

    protected Placed checkout(String buyer, String productId) { return checkout(buyer, productId, 1); }

    protected JsonNode paid(String buyer, String ops, String orderId) {
        String k = key();
        JsonNode p = post("/orders/" + orderId + "/payments", buyer, null, k);
        check("payment retry returns same attempt", post("/orders/" + orderId + "/payments", buyer, null, k).path("id").asString().equals(p.path("id").asString()));
        post("/demo/payments/" + p.path("id").asString() + "/events", ops, map("outcome", "SUCCEEDED"));
        check("callback replay terminal", post("/demo/payments/" + p.path("id").asString() + "/events", ops, map("outcome", "SUCCEEDED")).path("effect").asString().equals("REPLAY_OR_TERMINAL"));
        return p;
    }
}
