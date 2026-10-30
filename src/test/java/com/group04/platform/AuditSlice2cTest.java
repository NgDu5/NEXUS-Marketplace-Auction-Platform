package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class AuditSlice2cTest extends NexusScenario {

    @Test
    void a01ThreeAddressesChooseOneAtCheckoutAndKeepASingleDefault() {
        var seller = newSeller("a01-seller");
        var buyer = newBuyerWithoutAddress("a01");
        check("A01 a new account starts with an empty book", get("/me/addresses", buyer.token()).size() == 0);
        JsonNode home = addAddress(buyer.token(), "Nhà riêng", "HCM", "HCM-002", "12 Lê Lợi", false);
        JsonNode office = addAddress(buyer.token(), "Công ty", "HN", "HN-003", "Tòa nhà ABC, 99 Cầu Giấy", false);
        JsonNode third = addAddress(buyer.token(), "Nhà bạn", "DN", "DN-001", "7 Bạch Đằng", false);
        check("A01 the first address became the default automatically", home.path("is_default").asBoolean() && !office.path("is_default").asBoolean() && !third.path("is_default").asBoolean());
        check("A01 the book shows labels, area names and the full line", office.path("province_name").asString().equals("Thành phố Hà Nội") && office.path("full_address").asString().equals("Tòa nhà ABC, 99 Cầu Giấy, Phường Cầu Giấy, Thành phố Hà Nội"));
        var p = product(seller.token(), category(), "a01", 3);
        Placed order = checkoutTo(buyer.token(), p.id(), office.path("id").asString());
        JsonNode detail = get("/orders/" + order.id(), buyer.token());
        check("A01 the order goes to the chosen address B, not the default", detail.path("delivery_address").asString().contains("99 Cầu Giấy") && detail.path("delivery_address").asString().contains("Thành phố Hà Nội")
            && detail.path("recipient_name").asString().equals("Người nhận Công ty"));
        put("/me/addresses/" + third.path("id").asString() + "/default", buyer.token(), null);
        long defaults = countWhere(get("/me/addresses", buyer.token()), "is_default");
        check("A01 changing the default leaves exactly one", defaults == 1 && defaultAddress(buyer.token()).equals(third.path("id").asString())
            && sql("select count(*) from delivery_addresses where user_id='" + buyer.id() + "' and is_default and is_active").equals("1"));
        JsonNode viaNewDefault = get("/orders/" + checkout(buyer.token(), p.id()).id(), buyer.token());
        check("A01 a checkout without choosing uses the new default", viaNewDefault.path("delivery_address").asString().contains("7 Bạch Đằng"));
    }

    @Test
    void a02EditingOrRetiringAnAddressNeverChangesAnOrderAlreadyPlaced() {
        var seller = newSeller("a02-seller");
        var buyer = newBuyer("a02");
        JsonNode other = addAddress(buyer.token(), "Công ty", "HN", "HN-001", "5 Tràng Tiền", false);
        String otherId = other.path("id").asString();
        var p = product(seller.token(), category(), "a02", 2);
        Placed order = checkoutTo(buyer.token(), p.id(), otherId);
        String before = get("/orders/" + order.id(), buyer.token()).path("delivery_address").asString();
        patch("/me/addresses/" + otherId, buyer.token(), map("label", "Công ty mới", "recipientName", "Người khác hẳn", "recipientPhone", "0911111111", "provinceCode", "DN", "wardCode", "DN-002", "streetLine", "100 Nguyễn Văn Linh", "makeDefault", false));
        JsonNode after = get("/orders/" + order.id(), buyer.token());
        check("A02 editing the address after ordering leaves the order's snapshot untouched", after.path("delivery_address").asString().equals(before) && after.path("recipient_name").asString().equals("Người nhận Công ty"));
        Resp wrongDefault = raw("POST", "/me/addresses/" + defaultAddress(buyer.token()) + "/deactivate", buyer.token(), null, null, null);
        check("A02 the default address cannot be retired while another one is active", wrongDefault.status() == 409 && wrongDefault.code().equals("DEFAULT_ADDRESS"));
        JsonNode retired = post("/me/addresses/" + otherId + "/deactivate", buyer.token(), null);
        check("A02 retiring a non-default address keeps the order intact and the address in history", !retired.path("is_active").asBoolean() && get("/orders/" + order.id(), buyer.token()).path("delivery_address").asString().equals(before));
        Resp reuse = raw("POST", "/checkout/quote", buyer.token(), checkoutBodyTo(p.id(), 1, otherId), null, null);
        check("A02 a retired address cannot be used for a new checkout", reuse.status() == 404);
    }

    @Test
    void a03NobodyReadsOrChangesAnotherBuyersAddress() {
        var seller = newSeller("a03-seller");
        var alice = newBuyer("a03-alice");
        var bob = newBuyer("a03-bob");
        String bobAddress = defaultAddress(bob.token());
        var p = product(seller.token(), category(), "a03", 2);
        check("A03 Alice's list contains only her own address", !get("/me/addresses", alice.token()).toString().contains(bobAddress));
        Resp quote = raw("POST", "/checkout/quote", alice.token(), checkoutBodyTo(p.id(), 1, bobAddress), null, null);
        check("A03 Alice cannot quote to Bob's address", quote.status() == 404);
        var body = checkoutBodyTo(p.id(), 1, bobAddress);
        body.put("quoteReference", "1.abc");
        check("A03 nor check out with it", raw("POST", "/checkout", alice.token(), body, key(), null).status() == 404);
        check("A03 nor edit it", raw("PATCH", "/me/addresses/" + bobAddress, alice.token(), map("label", "x", "recipientName", "Alice", "recipientPhone", "0900000021", "provinceCode", "HCM", "wardCode", "HCM-001", "streetLine", "1 Hacker Street", "makeDefault", false), null, null).status() == 404);
        check("A03 nor make it her default", raw("PUT", "/me/addresses/" + bobAddress + "/default", alice.token(), null, null, null).status() == 404);
        check("A03 nor retire it", raw("POST", "/me/addresses/" + bobAddress + "/deactivate", alice.token(), null, null, null).status() == 404);
        check("A03 Bob's address is unchanged", get("/me/addresses", bob.token()).get(0).path("street_line").asString().equals("12 Lê Lợi"));
        get("/me/addresses", null, 401);
    }

    @Test
    void a04PlaceholderAndUndeliverableAddressesAreRejectedBeforeOrdering() {
        var seller = newSeller("a04-seller");
        var buyer = newBuyer("a04");
        String t = buyer.token();
        var good = map("label", "Thử", "recipientName", "Người nhận", "recipientPhone", "0900000021", "provinceCode", "HCM", "wardCode", "HCM-001", "streetLine", "12 Lê Lợi", "makeDefault", false);
        check("A04 the street line 'x' is refused", rejects(t, good, "streetLine", "x"));
        check("A04 a street line without any letter is refused", rejects(t, good, "streetLine", "12345"));
        check("A04 a missing ward is refused", rejects(t, good, "wardCode", ""));
        check("A04 a ward from another province is refused", rejects(t, good, "wardCode", "HN-001"));
        check("A04 an unknown province is refused", rejects(t, good, "provinceCode", "XX"));
        check("A04 a province outside the delivery area is refused", rejects(t, good, "provinceCode", "CT") && rejects(t, withBoth(good, "provinceCode", "CT", "wardCode", "CT-001"), "label", "Cần Thơ"));
        check("A04 a malformed phone number is refused", rejects(t, good, "recipientPhone", "12345"));
        check("A04 the book still has only the original address", get("/me/addresses", t).size() == 1);
        JsonNode profile = patch("/me", t, map("fullName", "Fake a04", "phone", "0900000021", "deliveryAddress", "x"));
        check("A04 the old free-text profile field can no longer store 'x'", !"x".equals(profile.path("delivery_address").asString()) && sql("select coalesce(delivery_address,'-') from users where id='" + buyer.id() + "'").equals("-"));
        var p = product(seller.token(), category(), "a04", 2);
        var body = checkoutBodyTo(p.id(), 1, defaultAddress(t));
        body.put("quoteReference", post("/checkout/quote", t, body).path("quoteReference").asString());
        patch("/me/addresses/" + defaultAddress(t), t, map("label", "Nhà", "recipientName", "Người nhận", "recipientPhone", "0900000021", "provinceCode", "HCM", "wardCode", "HCM-001", "streetLine", "99 Điện Biên Phủ", "makeDefault", false));
        Resp stale = raw("POST", "/checkout", t, body, key(), null);
        check("A04 editing the address after quoting invalidates the quote", stale.status() == 409 && stale.code().equals("PICKUP_QUOTE_CHANGED"));
        JsonNode provinces = get("/geo/provinces", null);
        check("A04 the supported area is public reference data", provinces.size() >= 3 && get("/geo/provinces/HCM/wards", null).size() >= 3);
        var noAddress = newBuyerWithoutAddress("a04-bidder");
        var ap = auctionProduct(seller.token(), category(), "a04-auction", 1);
        String auction = post("/seller/auctions", seller.token(), of("productId", ap.id(), "startingPrice", "100000", "increment", "10000", "eventId", event(1, 120)), key()).path("id").asString();
        post("/seller/auctions/" + auction + "/schedule", seller.token(), null);
        eventually(() -> get("/auctions/" + auction, null), x -> x.path("status").asString().equals("ACTIVE"));
        Resp bid = raw("POST", "/auctions/" + auction + "/bids", noAddress.token(), of("amount", "100000"), key(), null);
        check("A04 a bidder without a delivery address is asked to add one first", bid.status() == 409 && bid.code().equals("ADDRESS_REQUIRED"));
        addAddress(noAddress.token(), "Nhà", "DN", "DN-003", "8 Võ Nguyên Giáp", true);
        check("A04 and may bid once the address exists", raw("POST", "/auctions/" + auction + "/bids", noAddress.token(), of("amount", "100000"), key(), null).status() == 200);
    }

    private static long countWhere(JsonNode list, String flag) {
        long n = 0;
        for (JsonNode a : list) if (a.path(flag).asBoolean()) n++;
        return n;
    }

    private Placed checkoutTo(String buyer, String productId, String addressId) {
        var body = checkoutBodyTo(productId, 1, addressId);
        body.put("quoteReference", post("/checkout/quote", buyer, body).path("quoteReference").asString());
        String k = key();
        return new Placed(post("/checkout", buyer, body, k), body, k);
    }

    private boolean rejects(String token, Map<String, Object> base, String field, String value) {
        var copy = new java.util.LinkedHashMap<>(base);
        copy.put(field, value);
        return raw("POST", "/me/addresses", token, copy, null, null).status() == 422;
    }

    private static Map<String, Object> withBoth(Map<String, Object> base, String f1, String v1, String f2, String v2) {
        var copy = new java.util.LinkedHashMap<>(base);
        copy.put(f1, v1); copy.put(f2, v2);
        return copy;
    }
}
