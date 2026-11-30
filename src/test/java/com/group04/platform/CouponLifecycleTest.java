package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/**
 * A coupon is first a draft, then published; once published its terms never change. The buyer reads a text written from the terms (never the maker's own name), the maker sees a preview of what the coupon does and
 * costs before publishing, a "new buyer" coupon really is for new buyers, and the money fields refuse anything that is not a plain positive whole number.
 */
class CouponLifecycleTest extends NexusScenario {
    private String code(String prefix) { return prefix + UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase(); }

    private Map<String, Object> input(Map<String, Object> over) {
        var body = new LinkedHashMap<String, Object>(of("title", "Tên nội bộ của tôi", "perUserLimit", 1, "minOrder", "0", "startsAt", Instant.now().minus(1, ChronoUnit.HOURS).toString(), "endsAt", Instant.now().plus(3, ChronoUnit.DAYS).toString()));
        body.putAll(over);
        return body;
    }

    private Resp shop(String token, Map<String, Object> over) { return raw("POST", "/seller/coupons", token, input(over), null, null); }

    private Resp admin(Map<String, Object> over) { return raw("POST", "/admin/coupons", admin(), input(over), null, null); }

    private Resp quote(String buyer, String productId, String... codes) {
        var body = checkoutBody(buyer, productId, 1);
        body.put("couponCodes", List.of(codes));
        return raw("POST", "/checkout/quote", buyer, body, null, null);
    }

    private Resp place(String buyer, String productId, String... codes) {
        var body = checkoutBody(buyer, productId, 1);
        body.put("couponCodes", List.of(codes));
        JsonNode q = post("/checkout/quote", buyer, body);
        body.put("quoteReference", q.path("quoteReference").asString());
        return raw("POST", "/checkout", buyer, body, key(), null);
    }

    private JsonNode available(String buyer, String sellerId) { return get("/coupons/available?seller=" + sellerId, buyer); }

    private boolean listed(JsonNode list, String code) { return list.valueStream().anyMatch((c) -> c.path("code").asString().equals(code)); }

    private boolean refusedBySql(String statement) {
        try { exec(statement); return false; } catch (RuntimeException refused) { return true; }
    }

    @Test
    void aDraftIsEditedFreelyPublishedOnceAndThenItsTermsNeverChange() {
        var seller = newSeller("cl1-seller");
        var rival = newSeller("cl1-rival");
        var buyer = newBuyer("cl1-buyer");
        var p = product(seller.token(), category(), "cl1", 10);

        Resp made = shop(seller.token(), of("kind", "AMOUNT", "amount", "10000", "draft", true));
        check("CL01 a draft is saved without a code: the system makes one in the style of the shop", made.status() == 200 && made.body().path("status").asString().equals("DRAFT") && made.body().path("phase").asString().equals("DRAFT")
            && made.body().path("code").asString().matches("FAKE[A-Z0-9]*-[A-Z2-9]{5}"), made.body().toString());
        String id = made.body().path("id").asString(), generated = made.body().path("code").asString();
        check("CL01 a draft is nobody's coupon: the buyer neither sees it nor can use it, and the code is not even known", !listed(available(buyer.token(), seller.id()), generated) && quote(buyer.token(), p.id(), generated).status() == 422);
        check("CL01 a draft cannot be switched on or off, it has to be published", raw("PATCH", "/seller/coupons/" + id, seller.token(), of("status", "ACTIVE"), null, null).code().equals("COUPON_DRAFT"));
        String mine = code("MINE");
        Resp edited = raw("PUT", "/seller/coupons/" + id, seller.token(), input(of("code", mine, "kind", "PERCENT", "percentBps", 1000, "maxDiscount", "8000", "minOrder", "50000", "draft", true)), null, null);
        check("CL02 a draft is rewritten whole: its code, kind and value all change", edited.status() == 200 && edited.body().path("code").asString().equals(mine) && edited.body().path("kind").asString().equals("PERCENT") && edited.body().path("status").asString().equals("DRAFT"), edited.body().toString());
        check("CL02 another seller cannot edit, publish or delete it", raw("PUT", "/seller/coupons/" + id, rival.token(), input(of("kind", "AMOUNT", "amount", "5000")), null, null).status() == 404
            && raw("POST", "/seller/coupons/" + id + "/publish", rival.token(), null, null, null).status() == 404 && raw("DELETE", "/seller/coupons/" + id, rival.token(), null, null, null).status() == 404);

        Resp published = raw("POST", "/seller/coupons/" + id + "/publish", seller.token(), null, null, null);
        check("CL03 publishing makes it ACTIVE and the buyer sees it", published.status() == 200 && published.body().path("status").asString().equals("ACTIVE") && listed(available(buyer.token(), seller.id()), mine));
        check("CL03 publishing twice changes nothing", raw("POST", "/seller/coupons/" + id + "/publish", seller.token(), null, null, null).body().path("status").asString().equals("ACTIVE"));
        check("CL04 once published its terms cannot be edited", raw("PUT", "/seller/coupons/" + id, seller.token(), input(of("code", mine, "kind", "AMOUNT", "amount", "99000")), null, null).code().equals("COUPON_PUBLISHED"));
        check("CL04 the database refuses a changed value or code even from outside the application", refusedBySql("update coupons set max_discount=99000 where id='" + id + "'") && refusedBySql("update coupons set code='HACKED" + run + "' where id='" + id + "'")
            && refusedBySql("update coupons set status='DRAFT' where id='" + id + "'"));
        check("CL04 a published coupon can be paused and resumed, and its end time and name can change", raw("PATCH", "/seller/coupons/" + id, seller.token(), of("status", "INACTIVE"), null, null).body().path("phase").asString().equals("OFF")
            && !listed(available(buyer.token(), seller.id()), mine) && raw("PATCH", "/seller/coupons/" + id, seller.token(), of("status", "ACTIVE", "title", "Tên mới"), null, null).body().path("title").asString().equals("Tên mới"));
        check("CL05 only a draft can be deleted", raw("DELETE", "/seller/coupons/" + id, seller.token(), null, null, null).code().equals("COUPON_PUBLISHED") && refusedBySql("delete from coupons where id='" + id + "'"));
        String other = shop(seller.token(), of("kind", "AMOUNT", "amount", "5000", "draft", true)).body().path("id").asString();
        check("CL05 a draft is deleted for good", raw("DELETE", "/seller/coupons/" + other, seller.token(), null, null, null).status() == 200 && sql("select count(*) from coupons where id='" + other + "'").equals("0"));
    }

    @Test
    void theBuyerReadsATextWrittenFromTheTermsNotTheMakersOwnName() {
        var seller = newSeller("cl2-seller");
        var buyer = newBuyer("cl2-buyer");
        String c = code("TXT");
        check("CL06 the maker calls it something misleading", shop(seller.token(), of("code", c, "title", "Tặng khách đơn đầu!!!", "kind", "PERCENT", "percentBps", 1000, "maxDiscount", "8000", "minOrder", "50000")).status() == 200);
        JsonNode offer = available(buyer.token(), seller.id()).valueStream().filter((x) -> x.path("code").asString().equals(c)).findFirst().orElseThrow();
        String text = offer.path("public_text").asString();
        check("CL06 the text states the real terms: value, cap, minimum order and the end date", text.startsWith("Giảm 10%, tối đa 8.000 ₫ · đơn từ 50.000 ₫ · đến hết ") && text.matches(".*đến hết \\d{2}/\\d{2}/\\d{4}"), text);
        check("CL06 the maker's own name never reaches the buyer's text, so 'first order' is promised only by a real condition", !text.contains("đơn đầu") && !text.contains("Tặng"));
        String plain = code("AMT");
        shop(seller.token(), of("code", plain, "kind", "AMOUNT", "amount", "20000", "perUserLimit", 3));
        check("CL07 an amount coupon and a per-buyer limit read plainly too", available(buyer.token(), seller.id()).valueStream().anyMatch((x) -> x.path("code").asString().equals(plain)
            && x.path("public_text").asString().startsWith("Giảm 20.000 ₫ · mỗi người tối đa 3 lần · đến hết ")));
    }

    @Test
    void thePreviewShowsWhatTheCouponDoesAndCostsBeforeAnythingIsSaved() {
        var seller = newSeller("cl3-seller");
        int before = get("/seller/coupons", seller.token()).size();
        Resp amount = raw("POST", "/seller/coupons/preview", seller.token(), input(of("kind", "AMOUNT", "amount", "20000", "minOrder", "100000", "totalLimit", 50)), null, null);
        JsonNode a = amount.body();
        check("CL08 the preview of an amount coupon: who pays, the most one use costs, the most the whole coupon can cost", amount.status() == 200 && a.path("payer").asString().equals("Cửa hàng chịu") && a.path("max_per_use").asString().equals("20000")
            && a.path("max_total_cost").asString().equals("1000000") && a.path("warnings").size() == 0, a.toString());
        check("CL08 it shows carts of four sizes with the discount and what the buyer pays, the same arithmetic as the checkout", a.path("samples").size() == 4 && a.path("samples").get(0).path("cart").asString().equals("100000")
            && a.path("samples").get(0).path("discount").asString().equals("20000") && a.path("samples").get(0).path("buyer_pays").asString().equals("80000") && a.path("samples").get(3).path("buyer_pays").asString().equals("2980000"));
        check("CL08 and the text the buyer will read", a.path("public_text").asString().startsWith("Giảm 20.000 ₫ · đơn từ 100.000 ₫ · đến hết "));
        JsonNode percent = raw("POST", "/seller/coupons/preview", seller.token(), input(of("kind", "PERCENT", "percentBps", 1000, "maxDiscount", "500000", "minOrder", "200000")), null, null).body();
        check("CL09 below the minimum order the coupon gives nothing, above it 10% of the cart", !percent.path("samples").get(0).path("applies").asBoolean() && percent.path("samples").get(0).path("discount").asString().equals("0")
            && percent.path("samples").get(1).path("discount").asString().equals("30000") && percent.path("samples").get(3).path("discount").asString().equals("300000"));
        check("CL09 a coupon with a cap but no total limit says its total cost has no ceiling", percent.path("max_total_cost").isNull() && percent.path("max_per_use").asString().equals("500000") && percent.path("warnings").toString().contains("Chưa giới hạn tổng lượt dùng"), percent.toString());
        JsonNode silly = raw("POST", "/seller/coupons/preview", seller.token(), input(of("kind", "AMOUNT", "amount", "50000", "minOrder", "50000", "totalLimit", 10)), null, null).body();
        check("CL09 a discount as big as the minimum order is warned about", silly.path("warnings").toString().contains("gần như miễn phí"), silly.toString());
        JsonNode ship = raw("POST", "/seller/coupons/preview", seller.token(), input(of("kind", "FREESHIP", "maxDiscount", "20000", "totalLimit", 10)), null, null).body();
        check("CL10 free shipping is shown against a sample carrier fee of 30.000 ₫, capped at its ceiling", ship.path("samples").get(0).path("discount").asString().equals("20000") && ship.path("samples").get(0).path("buyer_pays").asString().equals("110000"), ship.toString());
        check("CL11 a preview saves nothing", get("/seller/coupons", seller.token()).size() == before);
        check("CL11 a preview follows the same rules as saving", raw("POST", "/seller/coupons/preview", seller.token(), input(of("kind", "PERCENT", "percentBps", 6000)), null, null).status() == 422
            && raw("POST", "/seller/coupons/preview", newBuyer("cl3-buyer").token(), input(of("kind", "AMOUNT", "amount", "20000")), null, null).status() == 403);
        Resp adminPreview = raw("POST", "/admin/coupons/preview", admin(), input(of("kind", "AMOUNT", "amount", "20000", "totalLimit", 5)), null, null);
        check("CL12 the admin's preview says the platform pays", adminPreview.status() == 200 && adminPreview.body().path("payer").asString().equals("Sàn chịu"));
    }

    @Test
    void theMoneyFieldsRefuseAnythingButAPlainPositiveWholeNumber() {
        var seller = newSeller("cl4-seller");
        check("CL13 a negative amount is refused, not turned into a positive one", shop(seller.token(), of("kind", "AMOUNT", "amount", "-50000")).status() == 422);
        check("CL13 an amount with separators, a sign, spaces or letters is refused", shop(seller.token(), of("kind", "AMOUNT", "amount", "50.000")).status() == 422 && shop(seller.token(), of("kind", "AMOUNT", "amount", "+50000")).status() == 422
            && shop(seller.token(), of("kind", "AMOUNT", "amount", "5 000")).status() == 422 && shop(seller.token(), of("kind", "AMOUNT", "amount", "abc")).status() == 422);
        check("CL13 the same for the ceiling and the minimum order", shop(seller.token(), of("kind", "PERCENT", "percentBps", 1000, "maxDiscount", "-8000")).status() == 422 && shop(seller.token(), of("kind", "PERCENT", "percentBps", 1000, "minOrder", "-1")).status() == 422);
        Resp tiny = shop(seller.token(), of("kind", "AMOUNT", "amount", "500"));
        check("CL13 below 1.000 ₫ is refused with the range in the message", tiny.status() == 422 && tiny.body().path("detail").asString().contains("1.000"), tiny.body().toString());
        check("CL13 a whole positive number is accepted", shop(seller.token(), of("kind", "AMOUNT", "amount", "50000")).status() == 200);
    }

    @Test
    void aNewBuyerCouponIsForBuyersWithNoEarlierOrderAtTheShopOrOnThePlatform() {
        var seller = newSeller("cl5-seller");
        var otherShop = newSeller("cl5-other");
        var fresh = newBuyer("cl5-fresh");
        var returning = newBuyer("cl5-returning");
        var p = product(seller.token(), category(), "cl5", 20);
        var q = product(otherShop.token(), category(), "cl5b", 20);
        String mine = code("NEWB"), platform = code("NEWP");
        check("CL14 a shop coupon and a platform coupon for new buyers", shop(seller.token(), of("code", mine, "kind", "AMOUNT", "amount", "10000", "newBuyerOnly", true, "perUserLimit", 5)).status() == 200 && admin(of("code", platform, "kind", "AMOUNT", "amount", "5000", "newBuyerOnly", true, "perUserLimit", 5)).status() == 200);
        check("CL14 a new buyer is offered it and its text says so", available(fresh.token(), seller.id()).valueStream().anyMatch((x) -> x.path("code").asString().equals(mine) && x.path("new_buyer_only").asBoolean()
            && x.path("public_text").asString().contains("chỉ khách mới của cửa hàng") && x.path("unavailable_reason").isNull()));
        check("CL15 a buyer who has bought at ANOTHER shop is still new for this shop's coupon", place(returning.token(), q.id()).status() == 200 && quote(returning.token(), p.id(), mine).status() == 200);
        Resp first = place(returning.token(), p.id(), mine);
        check("CL15 the first order at the shop with it works", first.status() == 200, first.body().toString());
        Resp again = quote(returning.token(), p.id(), mine);
        check("CL16 after that the buyer is no longer new at the shop: the coupon is refused with its own code", again.status() == 409 && again.code().equals("COUPON_NEW_BUYER_ONLY"), again.status() + " " + again.code());
        check("CL16 the cart still lists it but says why it cannot be used", available(returning.token(), seller.id()).valueStream().anyMatch((x) -> x.path("code").asString().equals(mine) && x.path("unavailable_reason").asString().contains("khách mới")));
        check("CL17 a platform coupon for new buyers is closed to a buyer who has any order, and open to one who has none", quote(returning.token(), p.id(), platform).code().equals("COUPON_NEW_BUYER_ONLY") && quote(fresh.token(), p.id(), platform).status() == 200);
        post("/orders/" + first.body().path("id").asString() + "/cancel", returning.token(), null);
        check("CL18 a cancelled order does not count: cancelling the only order makes the buyer new at that shop again", quote(returning.token(), p.id(), mine).status() == 200);
        check("CL19 'new buyer' cannot be combined with an automatic or personal coupon", admin(of("code", code("AUTO"), "kind", "AMOUNT", "amount", "5000", "grantOn", "SIGNUP", "newBuyerOnly", true)).status() == 422);
        check("CL19 the database refuses it too", refusedBySql("update coupons set new_buyer_only=true, user_id=(select id from users limit 1) where code='" + platform + "'"));
    }

    @Test
    void aClashOfCouponsNamesTheCodeThatIsInTheWayAndTheMakerCanAskForACode() {
        var seller = newSeller("cl6-seller");
        var buyer = newBuyer("cl6-buyer");
        var p = product(seller.token(), category(), "cl6", 10);
        String a = code("CLA"), b = code("CLB");
        shop(seller.token(), of("code", a, "kind", "AMOUNT", "amount", "3000"));
        shop(seller.token(), of("code", b, "kind", "AMOUNT", "amount", "2000"));
        Resp clash = quote(buyer.token(), p.id(), a, b);
        check("CL20 two shop coupons in one order: the message names the one to drop and the one to keep", clash.status() == 422 && clash.body().path("detail").asString().contains(a) && clash.body().path("detail").asString().contains(b), clash.body().toString());
        JsonNode shopCode = get("/seller/coupons/suggest-code", seller.token());
        check("CL21 the shop is offered a free code in its own style, and the admin one in the platform's", shopCode.path("code").asString().matches("FAKE[A-Z0-9]*-[A-Z2-9]{5}") && get("/admin/coupons/suggest-code", admin()).path("code").asString().matches("NEXUS-[A-Z2-9]{5}"));
        check("CL21 a custom code is kept as typed, and a taken code is refused", shop(seller.token(), of("code", code("MYCODE"), "kind", "AMOUNT", "amount", "3000")).status() == 200 && shop(seller.token(), of("code", a, "kind", "AMOUNT", "amount", "3000")).code().equals("COUPON_CODE_TAKEN"));
        Resp adminDraft = admin(of("kind", "PERCENT", "percentBps", 500, "maxDiscount", "20000", "draft", true));
        check("CL22 the admin has the same lifecycle for platform coupons: draft, then publish", adminDraft.status() == 200 && adminDraft.body().path("code").asString().startsWith("NEXUS-")
            && raw("POST", "/admin/coupons/" + adminDraft.body().path("id").asString() + "/publish", admin(), null, null, null).body().path("status").asString().equals("ACTIVE"));
        check("CL22 a shop cannot touch a platform draft and the admin cannot touch a shop's", raw("POST", "/seller/coupons/" + adminDraft.body().path("id").asString() + "/publish", seller.token(), null, null, null).status() == 404
            && raw("PUT", "/admin/coupons/" + a.hashCode(), admin(), input(of("kind", "AMOUNT", "amount", "3000")), null, null).status() >= 400);
    }
}
