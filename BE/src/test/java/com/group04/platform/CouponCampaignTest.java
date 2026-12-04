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
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

/**
 * Discount campaigns: the minimum order and the ceiling of a percent or free-shipping campaign are required, a shop can limit a campaign to one of its own products, and the status stored in the database follows
 * the calendar through a scheduled job (SCHEDULED, then ACTIVE, then ENDED), with the database itself refusing the changes that must never happen.
 */
@TestPropertySource(properties = "nexus.marketplace.coupon-status-every-seconds=1")
class CouponCampaignTest extends NexusScenario {
    private String code(String prefix) { return prefix + UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase(); }

    /** Every required field filled in, the way a form would send it; `over` changes or (with a null value) removes fields. */
    private Map<String, Object> input(Map<String, Object> over) {
        var body = new LinkedHashMap<String, Object>(of("title", "Chiến dịch thử", "perUserLimit", 1, "minOrder", "0", "startsAt", Instant.now().minus(1, ChronoUnit.HOURS).toString(), "endsAt", Instant.now().plus(3, ChronoUnit.DAYS).toString()));
        body.putAll(over);
        return body;
    }

    private Map<String, Object> without(Map<String, Object> body, String field) { var copy = new LinkedHashMap<>(body); copy.remove(field); return copy; }

    private Resp shop(String token, Map<String, Object> over) { return raw("POST", "/seller/coupons", token, input(over), null, null); }

    private Resp admin(Map<String, Object> over) { return raw("POST", "/admin/coupons", admin(), input(over), null, null); }

    private Resp quote(String buyer, List<Map<String, Object>> items, String... codes) {
        var body = checkoutBody(buyer, String.valueOf(items.get(0).get("productId")), 1);
        body.put("items", items);
        body.put("couponCodes", List.of(codes));
        return raw("POST", "/checkout/quote", buyer, body, null, null);
    }

    private String status(String code) { return sql("select status from coupons where code='" + code + "'"); }

    private void waitForStatus(String code, String wanted) {
        for (int i = 0; i < 40 && !status(code).equals(wanted); i++) sleep(500);
        check("the job moved " + code + " to " + wanted, status(code).equals(wanted), status(code));
    }

    @Test
    void theMinimumOrderAndTheCeilingAreRequired() {
        var seller = newSeller("cc1-seller");
        String c1 = code("MIN"), c2 = code("MIN"), c3 = code("PCT"), c4 = code("FSH"), c5 = code("AMT");
        check("CC01 a campaign without a minimum order is refused, for a shop and for the platform", raw("POST", "/seller/coupons", seller.token(), without(input(of("code", c1, "kind", "AMOUNT", "amount", "5000")), "minOrder"), null, null).status() == 422
            && raw("POST", "/admin/coupons", admin(), without(input(of("code", c1, "kind", "AMOUNT", "amount", "5000")), "minOrder"), null, null).status() == 422
            && shop(seller.token(), of("code", c1, "kind", "AMOUNT", "amount", "5000", "minOrder", "")).status() == 422);
        Resp noMin = raw("POST", "/seller/coupons", seller.token(), without(input(of("code", c1, "kind", "AMOUNT", "amount", "5000")), "minOrder"), null, null);
        check("CC01 and it says what to type", noMin.body().path("detail").asString().contains("đơn tối thiểu") && noMin.body().path("detail").asString().contains("0"), noMin.body().toString());
        check("CC02 0 is a valid minimum order (no minimum), for a shop and for the platform", shop(seller.token(), of("code", c1, "kind", "AMOUNT", "amount", "5000", "minOrder", "0")).status() == 200
            && admin(of("code", c2, "kind", "AMOUNT", "amount", "5000", "minOrder", "0")).status() == 200);
        check("CC03 a percent campaign without a ceiling is refused, with it it is accepted", shop(seller.token(), of("code", c3, "kind", "PERCENT", "percentBps", 1000)).status() == 422
            && admin(of("code", c3, "kind", "PERCENT", "percentBps", 1000)).status() == 422
            && shop(seller.token(), of("code", c3, "kind", "PERCENT", "percentBps", 1000, "maxDiscount", "8000")).status() == 200);
        check("CC04 free shipping without a ceiling is refused for the platform as well as for a shop", admin(of("code", c4, "kind", "FREESHIP")).status() == 422 && shop(seller.token(), of("code", c4, "kind", "FREESHIP")).status() == 422
            && admin(of("code", c4, "kind", "FREESHIP", "maxDiscount", "15000")).status() == 200);
        check("CC05 a fixed amount has nothing to cap and needs no ceiling", shop(seller.token(), of("code", c5, "kind", "AMOUNT", "amount", "5000")).status() == 200);
        check("CC06 the preview follows the same rules", raw("POST", "/seller/coupons/preview", seller.token(), without(input(of("kind", "AMOUNT", "amount", "5000")), "minOrder"), null, null).status() == 422
            && raw("POST", "/seller/coupons/preview", seller.token(), input(of("kind", "PERCENT", "percentBps", 1000)), null, null).status() == 422);
    }

    @Test
    void aShopLimitsACampaignToOneOfItsProducts() {
        var seller = newSeller("cc2-seller");
        var rival = newSeller("cc2-rival");
        var buyer = newBuyer("cc2-buyer");
        var onSale = product(seller.token(), category(), "cc2a", 5);
        var other = product(seller.token(), category(), "cc2b", 5);
        var foreign = product(rival.token(), category(), "cc2c", 5);
        String mine = code("ONE");

        Resp made = shop(seller.token(), of("code", mine, "kind", "PERCENT", "percentBps", 1000, "maxDiscount", "100000", "productId", onSale.id()));
        check("CC10 a shop creates a campaign for one of its products, and the answer names the product and the buyer's text says so", made.status() == 200 && made.body().path("product_id").asString().equals(onSale.id())
            && made.body().path("product_title").asString().length() > 0 && made.body().path("public_text").asString().contains("sản phẩm " + made.body().path("product_title").asString()), made.body().toString());
        check("CC11 a product of another shop, a free-shipping campaign, a category together with a product, and the platform are all refused",
            shop(seller.token(), of("code", code("X"), "kind", "AMOUNT", "amount", "5000", "productId", foreign.id())).status() == 422
            && shop(seller.token(), of("code", code("X"), "kind", "FREESHIP", "maxDiscount", "15000", "productId", onSale.id())).status() == 422
            && shop(seller.token(), of("code", code("X"), "kind", "AMOUNT", "amount", "5000", "productId", onSale.id(), "categoryId", category())).status() == 422
            && admin(of("code", code("X"), "kind", "AMOUNT", "amount", "5000", "productId", onSale.id())).status() == 422
            && shop(seller.token(), of("code", code("X"), "kind", "AMOUNT", "amount", "5000", "productId", UUID.randomUUID().toString())).status() == 422);

        Resp both = quote(buyer.token(), List.of(of("productId", onSale.id(), "quantity", 1), of("productId", other.id(), "quantity", 1)), mine);
        check("CC12 in a cart of both products the campaign takes 10% of the one product only", both.status() == 200 && both.body().path("sellerDiscount").asString().equals("12000"), both.status() + " " + both.body());
        Resp wrong = quote(buyer.token(), List.of(of("productId", other.id(), "quantity", 1)), mine);
        check("CC13 a cart without that product cannot use it, and is told which product it is for", wrong.status() == 422 && wrong.body().path("detail").asString().contains("chỉ áp dụng cho sản phẩm"), wrong.status() + " " + wrong.body());
        check("CC14 the buyer sees it among the shop's offers with the product named", get("/coupons/available?seller=" + seller.id(), buyer.token()).valueStream().anyMatch(c -> c.path("code").asString().equals(mine) && c.path("product_title").asString().length() > 0));

        String draft = shop(seller.token(), of("code", code("DRF"), "kind", "AMOUNT", "amount", "5000", "productId", onSale.id(), "draft", true)).body().path("id").asString();
        check("CC15 the database refuses to point a campaign at a product of another shop", rejected("update coupons set product_id='" + foreign.id() + "' where id='" + draft + "'"));
        check("CC16 and, once published, the product can never change", rejected("update coupons set product_id='" + other.id() + "' where code='" + mine + "'") && rejected("update coupons set product_id=null where code='" + mine + "'"));
        check("CC17 a campaign for a product cannot be free shipping or a platform campaign (checked by the database too)", rejected("update coupons set kind='FREESHIP', percent_bps=null, amount=null where id='" + draft + "'"));
    }

    @Test
    void theStatusFollowsTheCalendarThroughAJob() {
        var seller = newSeller("cc3-seller");
        var buyer = newBuyer("cc3-buyer");
        var p = product(seller.token(), category(), "cc3", 5);
        String later = code("LATER"), shortLived = code("SHORT");

        Resp scheduled = shop(seller.token(), of("code", later, "kind", "AMOUNT", "amount", "5000", "startsAt", Instant.now().plusSeconds(4).toString(), "endsAt", Instant.now().plus(2, ChronoUnit.DAYS).toString()));
        check("CC20 a published campaign that starts later is SCHEDULED, and the screen calls it \"soon\"", scheduled.status() == 200 && scheduled.body().path("status").asString().equals("SCHEDULED") && scheduled.body().path("phase").asString().equals("SOON"), scheduled.body().toString());
        Resp early = quote(buyer.token(), List.of(of("productId", p.id(), "quantity", 1)), later);
        check("CC21 until its first day the buyer is told it has not started", early.status() == 422 && early.body().path("detail").asString().contains("chưa đến thời gian"), early.status() + " " + early.body());
        waitForStatus(later, "ACTIVE");
        check("CC22 once the job has made it ACTIVE it can be used", quote(buyer.token(), List.of(of("productId", p.id(), "quantity", 1)), later).status() == 200);

        Resp brief = shop(seller.token(), of("code", shortLived, "kind", "AMOUNT", "amount", "5000", "endsAt", Instant.now().plusSeconds(3).toString()));
        check("CC23 a running campaign is ACTIVE", brief.status() == 200 && brief.body().path("status").asString().equals("ACTIVE"));
        waitForStatus(shortLived, "ENDED");
        JsonNode row = get("/seller/coupons", seller.token()).valueStream().filter(c -> c.path("code").asString().equals(shortLived)).findFirst().orElseThrow();
        check("CC24 past its end it is ENDED in the database and on the screen, and cannot be used", row.path("status").asString().equals("ENDED") && row.path("phase").asString().equals("ENDED")
            && quote(buyer.token(), List.of(of("productId", p.id(), "quantity", 1)), shortLived).status() == 422);
        check("CC25 the job wrote what it did to the audit log", Integer.parseInt(sql("select count(*) from audit_logs where action='COUPON.STATUS_ROLLED'")) >= 1);

        JsonNode extended = patch("/seller/coupons/" + row.path("id").asString(), seller.token(), of("endsAt", Instant.now().plus(5, ChronoUnit.DAYS).toString()));
        check("CC26 giving an ended campaign a later last day makes it ACTIVE again", extended.path("status").asString().equals("ACTIVE") && status(shortLived).equals("ACTIVE"), extended.toString());
        JsonNode paused = patch("/seller/coupons/" + row.path("id").asString(), seller.token(), of("status", "INACTIVE"));
        sleep(2500);
        check("CC27 a paused campaign is left alone by the job", paused.path("status").asString().equals("INACTIVE") && status(shortLived).equals("INACTIVE"));
        check("CC28 the database refuses a status that does not exist and a draft that goes back to being one", rejected("update coupons set status='BOGUS' where code='" + shortLived + "'") && rejected("update coupons set status='DRAFT' where code='" + shortLived + "'"));
    }

    @Test
    void theDatabaseItselfRefusesACampaignWithoutItsCeiling() {
        var seller = newSeller("cc4-seller");
        String c = code("CEIL");
        check("CC30 a percent campaign cannot be written without its ceiling, whatever wrote it", rejected("insert into coupons(code,title,kind,percent_bps,min_order,starts_at,ends_at,per_user_limit) values('" + c + "','Không trần','PERCENT',1000,0,clock_timestamp()-interval '1 hour',clock_timestamp()+interval '1 day',1)")
            && rejected("insert into coupons(code,title,kind,min_order,starts_at,ends_at,per_user_limit) values('" + c + "X','Không trần','FREESHIP',0,clock_timestamp()-interval '1 hour',clock_timestamp()+interval '1 day',1)"));
        String made = code("CEIL");
        check("CC31 with its ceiling it is accepted, and the ceiling cannot be taken away afterwards", shop(seller.token(), of("code", made, "kind", "PERCENT", "percentBps", 1000, "maxDiscount", "8000", "draft", true)).status() == 200
            && rejected("update coupons set max_discount=null where code='" + made + "'"));
        check("CC32 a negative minimum order is refused by the database too", rejected("update coupons set min_order=-1 where code='" + made + "'"));
    }
}
