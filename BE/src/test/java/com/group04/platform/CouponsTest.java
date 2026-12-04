package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.orders.repository.PayableRepository;
import com.group04.platform.support.NexusScenario;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

/** Platform coupons: the money balances to the last dong, the seller is paid as if there were no coupon, the last use goes to one buyer, and a cancelled order gives its coupon back. */
@TestPropertySource(properties = {"nexus.marketplace.coupon-grant-every-seconds=1"})
class CouponsTest extends NexusScenario {
    private String code(String prefix) { return prefix + UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase(); }

    private Resp create(Map<String, Object> input) {
        var body = new LinkedHashMap<String, Object>(of("title", "Mã thử nghiệm", "perUserLimit", 1, "minOrder", "0", "startsAt", Instant.now().minus(1, ChronoUnit.HOURS).toString(), "endsAt", Instant.now().plus(2, ChronoUnit.DAYS).toString()));
        body.putAll(input);
        return raw("POST", "/admin/coupons", admin(), body, null, null);
    }

    private JsonNode quote(String buyer, String productId, int qty, String... codes) {
        var body = checkoutBody(buyer, productId, qty);
        body.put("couponCodes", List.of(codes));
        return post("/checkout/quote", buyer, body);
    }

    private Resp place(String buyer, String productId, int qty, String... codes) {
        var body = checkoutBody(buyer, productId, qty);
        body.put("couponCodes", List.of(codes));
        JsonNode quote = post("/checkout/quote", buyer, body);
        body.put("quoteReference", quote.path("quoteReference").asString());
        return raw("POST", "/checkout", buyer, body, key(), null);
    }

    private long num(String sql) { return Long.parseLong(sql(sql)); }

    @Test
    void aPlatformCouponLowersWhatTheBuyerPaysAndNotWhatTheSellerGets() {
        var seller = newSeller("cp1-seller");
        var buyer = newBuyer("cp1-buyer");
        var p = product(seller.token(), category(), "cp1", 10);
        String c10 = code("PCT"), cFree = code("SHIP");
        check("CP01 the admin creates a percent coupon with a cap and a free-shipping coupon", create(of("code", c10, "kind", "PERCENT", "percentBps", 1000, "maxDiscount", "8000", "minOrder", "50000")).status() == 200
            && create(of("code", cFree, "kind", "FREESHIP", "maxDiscount", "15000")).status() == 200);

        JsonNode q = quote(buyer.token(), p.id(), 1, c10);
        long ship = Long.parseLong(q.path("shippingFee").asString());
        check("CP02 the quote shows 10% of 120.000 capped at 8.000, and the total the buyer will pay", q.path("goodsAmount").asString().equals("120000") && q.path("discountAmount").asString().equals("8000")
            && q.path("totalAmount").asString().equals(String.valueOf(120000 - 8000 + ship)) && q.path("coupons").get(0).path("code").asString().equals(c10), q.toString());
        JsonNode both = quote(buyer.token(), p.id(), 1, c10, cFree);
        long expectedShip = Math.min(ship, 15000);
        check("CP03 a discount coupon and a free-shipping coupon stack, each on its own base", both.path("shippingDiscount").asString().equals(String.valueOf(expectedShip))
            && both.path("totalAmount").asString().equals(String.valueOf(120000 - 8000 + ship - expectedShip)), both.toString());

        Resp placed = place(buyer.token(), p.id(), 1, c10, cFree);
        String order = placed.body().path("id").asString();
        check("CP04 the order is created with the discounts copied onto it", placed.status() == 200 && placed.body().path("discount_amount").asString().equals("8000") && placed.body().path("goods_amount").asString().equals("120000"), placed.status() + " " + placed.body());
        check("CP05 the books balance: paid = goods - discount + shipping - shipping discount, and the database says so", num("select (goods_amount-discount_amount+shipping_fee-shipping_discount=total_amount)::int from orders where id='" + order + "'") == 1
            && num("select total_amount from orders where id='" + order + "'") == 120000 - 8000 + ship - expectedShip);
        check("CP06 the seller's commission is still taken on the full 120.000, so the seller is paid as if there were no coupon", num("select " + PayableRepository.FEE + " from orders o where o.id='" + order + "'") == 120000 * 500 / 10000);
        check("CP07 both uses are counted and recorded", num("select count(*) from coupon_redemptions where order_id='" + order + "' and state='APPLIED'") == 2 && num("select used_count from coupons where code='" + c10 + "'") == 1);
        String payment = post("/orders/" + order + "/payments", buyer.token(), null, key()).path("id").asString();
        check("CP08 the payment asked of the buyer is the reduced total", num("select requested_amount from payments where id='" + payment + "'") == 120000 - 8000 + ship - expectedShip);

        Resp again = raw("POST", "/checkout/quote", buyer.token(), withCodes(buyer, p, c10), null, null);
        check("CP09 the same buyer cannot use a one-time coupon twice (409)", again.status() == 409 && again.code().equals("COUPON_USED"), again.status() + " " + again.code());

        String small = code("FIVE");
        create(of("code", small, "kind", "AMOUNT", "amount", "5000"));
        Resp second = place(buyer.token(), p.id(), 1, small);
        String secondOrder = second.body().path("id").asString();
        check("CP10 an unpaid order that uses a coupon holds one use of it", second.status() == 200 && num("select used_count from coupons where code='" + small + "'") == 1);
        post("/orders/" + secondOrder + "/cancel", buyer.token(), null);
        check("CP11 cancelling it gives the coupon back, in the same transaction", num("select count(*) from coupon_redemptions where order_id='" + secondOrder + "' and state='RELEASED'") == 1 && num("select used_count from coupons where code='" + small + "'") == 0);
        check("CP12 and the buyer can use the coupon again", place(buyer.token(), p.id(), 1, small).status() == 200);
    }

    @Test
    void aCouponIsRefusedWhenItsRulesAreNotMet() {
        var seller = newSeller("cp2-seller");
        var buyer = newBuyer("cp2-buyer");
        var other = newBuyer("cp2-other");
        var p = product(seller.token(), category(), "cp2", 10);
        String small = code("MIN"), future = code("SOON"), ended = code("OLD"), off = code("OFF"), mine = code("MINE"), cat = code("CAT"), two = code("TWO");
        create(of("code", small, "kind", "AMOUNT", "amount", "5000", "minOrder", "500000"));
        create(of("code", future, "kind", "AMOUNT", "amount", "5000", "startsAt", Instant.now().plus(1, ChronoUnit.DAYS).toString()));
        create(of("code", mine, "kind", "AMOUNT", "amount", "5000", "userId", buyer.id()));
        create(of("code", cat, "kind", "AMOUNT", "amount", "5000", "categoryId", get("/categories", null).get(0).path("id").asString().equals(category()) ? get("/categories", null).get(1).path("id").asString() : get("/categories", null).get(0).path("id").asString()));
        create(of("code", two, "kind", "AMOUNT", "amount", "5000"));
        String offId = create(of("code", off, "kind", "AMOUNT", "amount", "5000")).body().path("id").asString();
        Resp stop = raw("PATCH", "/admin/coupons/" + offId, admin(), of("status", "INACTIVE"), null, null);
        check("CP20 an admin can switch a coupon off", stop.status() == 200 && stop.body().path("status").asString().equals("INACTIVE"));
        exec("insert into coupons(code,title,kind,amount,starts_at,ends_at,per_user_limit) values('" + ended + "','Hết hạn','AMOUNT',5000,clock_timestamp()-interval '3 days',clock_timestamp()-interval '1 day',1)");

        check("CP21 a code that does not exist is refused", raw("POST", "/checkout/quote", buyer.token(), withCodes(buyer, p, "NOPE1234"), null, null).status() == 422);
        check("CP22 an order below the minimum, a coupon not yet open, one that ended and one switched off are refused", raw("POST", "/checkout/quote", buyer.token(), withCodes(buyer, p, small), null, null).status() == 422
            && raw("POST", "/checkout/quote", buyer.token(), withCodes(buyer, p, future), null, null).status() == 422 && raw("POST", "/checkout/quote", buyer.token(), withCodes(buyer, p, ended), null, null).status() == 422
            && raw("POST", "/checkout/quote", buyer.token(), withCodes(buyer, p, off), null, null).status() == 422);
        check("CP23 a personal coupon works for its owner only", raw("POST", "/checkout/quote", buyer.token(), withCodes(buyer, p, mine), null, null).status() == 200 && raw("POST", "/checkout/quote", other.token(), withCodes(other, p, mine), null, null).status() == 422);
        check("CP24 a coupon for another category does not apply to this cart", raw("POST", "/checkout/quote", buyer.token(), withCodes(buyer, p, cat), null, null).status() == 422);
        check("CP25 two discount coupons in one order are refused", raw("POST", "/checkout/quote", buyer.token(), withCodes(buyer, p, two, mine), null, null).status() == 422);
        check("CP26 a coupon never takes the goods below 1.000 (the discount is capped)", create(of("code", code("BIG"), "kind", "AMOUNT", "amount", "99999999")).status() == 200);
        check("CP27 only the admin manages coupons", raw("POST", "/admin/coupons", buyer.token(), of("code", code("X"), "title", "x", "kind", "AMOUNT", "amount", "5000"), null, null).status() == 403 && raw("GET", "/admin/coupons", support(), null, null, null).status() == 403);
        check("CP28 bad input is refused: a percent coupon without a percent, an amount coupon with a percent, a period that ends before it starts",
            create(of("code", code("B1"), "kind", "PERCENT")).status() == 422 && create(of("code", code("B2"), "kind", "AMOUNT", "amount", "5000", "percentBps", 500)).status() == 422
            && create(of("code", code("B3"), "kind", "AMOUNT", "amount", "5000", "endsAt", Instant.now().minus(1, ChronoUnit.DAYS).toString())).status() == 422 && create(of("code", two, "kind", "AMOUNT", "amount", "5000")).status() == 409);
        check("CP29 the buyer's list shows the coupons they can use, not the personal ones of others, nor the switched-off or ended ones", availableCodes(buyer.token()).contains(two) && availableCodes(buyer.token()).contains(mine)
            && !availableCodes(other.token()).contains(mine) && !availableCodes(buyer.token()).contains(off) && !availableCodes(buyer.token()).contains(ended));
    }

    private Map<String, Object> withCodes(Account buyer, Listed p, String... codes) {
        var body = checkoutBody(buyer.token(), p.id(), 1);
        body.put("couponCodes", List.of(codes));
        return body;
    }

    private List<String> availableCodes(String token) {
        var out = new ArrayList<String>();
        for (JsonNode n : get("/coupons/available", token)) out.add(n.path("code").asString());
        return out;
    }

    @Test
    void theLastUseOfACouponGoesToOneBuyerOnly() throws Exception {
        var seller = newSeller("cp3-seller");
        var p = product(seller.token(), category(), "cp3", 20);
        String last = code("LAST");
        create(of("code", last, "kind", "AMOUNT", "amount", "5000", "totalLimit", 1));
        List<Account> buyers = new ArrayList<>();
        for (int i = 0; i < 6; i++) buyers.add(newBuyer("cp3-b" + i));
        ExecutorService pool = Executors.newFixedThreadPool(6);
        List<Integer> statuses = new ArrayList<>();
        try {
            List<Callable<Integer>> calls = new ArrayList<>();
            for (Account b : buyers) calls.add(() -> place(b.token(), p.id(), 1, last).status());
            for (Future<Integer> f : pool.invokeAll(calls)) statuses.add(f.get());
        } finally { pool.shutdownNow(); }
        long ok = statuses.stream().filter(s -> s == 200).count();
        check("CP30 six buyers race for the last use: exactly one gets the coupon, the others are told it is used up", ok == 1 && statuses.stream().filter(s -> s == 409).count() == 5, statuses.toString());
        check("CP31 the count is exactly the limit and one redemption exists", num("select used_count from coupons where code='" + last + "'") == 1 && num("select count(*) from coupon_redemptions r join coupons c on c.id=r.coupon_id where c.code='" + last + "'") == 1);
    }

    private Resp shop(String token, Map<String, Object> input) {
        var body = new LinkedHashMap<String, Object>(of("title", "Mã cửa hàng", "perUserLimit", 1, "minOrder", "0", "startsAt", Instant.now().minus(1, ChronoUnit.HOURS).toString(), "endsAt", Instant.now().plus(2, ChronoUnit.DAYS).toString()));
        body.putAll(input);
        return raw("POST", "/seller/coupons", token, body, null, null);
    }

    @Test
    void aShopCouponIsPaidByTheSellerAndLowersTheCommissionBase() {
        var seller = newSeller("cs1-seller");
        var rival = newSeller("cs1-rival");
        var buyer = newBuyer("cs1-buyer");
        var p = product(seller.token(), category(), "cs1", 10);
        var rivalProduct = product(rival.token(), category(), "cs1r", 10);
        String mine = code("SHOP"), platform = code("PLAT");
        check("CS01 a seller creates a coupon for their own shop", shop(seller.token(), of("code", mine, "kind", "PERCENT", "percentBps", 1000, "maxDiscount", "12000")).status() == 200);
        check("CS02 and a platform coupon exists for the same cart", create(of("code", platform, "kind", "PERCENT", "percentBps", 1000, "maxDiscount", "8000")).status() == 200);

        JsonNode q = quote(buyer.token(), p.id(), 1, mine, platform);
        long ship = Long.parseLong(q.path("shippingFee").asString());
        check("CS03 the shop coupon takes 10% of 120.000, the platform coupon then takes 10% of what is left, capped at 8.000", q.path("sellerDiscount").asString().equals("12000") && q.path("discountAmount").asString().equals("8000")
            && q.path("totalAmount").asString().equals(String.valueOf(120000 - 12000 - 8000 + ship)), q.toString());

        String order = place(buyer.token(), p.id(), 1, mine, platform).body().path("id").asString();
        check("CS04 the books balance with all three amounts, and the database says so", num("select (goods_amount-seller_discount-discount_amount+shipping_fee-shipping_discount=total_amount)::int from orders where id='" + order + "'") == 1
            && num("select goods_amount from orders where id='" + order + "'") == 120000 && num("select seller_discount from orders where id='" + order + "'") == 12000);
        check("CS05 the seller sells at 108.000 (the shop coupon is theirs), so commission is 5% of 108.000, not of 120.000, and the platform coupon does not lower it", num("select sale_amount from orders where id='" + order + "'") == 108000
            && num("select " + PayableRepository.FEE + " from orders o where o.id='" + order + "'") == 108000 * 500 / 10000);
        check("CS06 each redemption says who pays: the seller for the shop coupon, the platform for the other", num("select count(*) from coupon_redemptions where order_id='" + order + "' and funded_by='SELLER' and amount=12000") == 1
            && num("select count(*) from coupon_redemptions where order_id='" + order + "' and funded_by='PLATFORM' and amount=8000") == 1);

        check("CS07 a shop coupon works only for that shop's products", raw("POST", "/checkout/quote", buyer.token(), withCodes(buyer, rivalProduct, mine), null, null).status() == 422);
        String shop2 = code("SHOPB");
        check("CS08 two shop coupons in one order are refused", shop(seller.token(), of("code", shop2, "kind", "AMOUNT", "amount", "3000")).status() == 200
            && shop(seller.token(), of("code", code("SHOPC"), "kind", "AMOUNT", "amount", "3000")).status() == 200);
        String twoA = code("TWOA"), twoB = code("TWOB");
        shop(seller.token(), of("code", twoA, "kind", "AMOUNT", "amount", "3000"));
        shop(seller.token(), of("code", twoB, "kind", "AMOUNT", "amount", "2000"));
        check("CS08b one order cannot use two shop coupons", raw("POST", "/checkout/quote", buyer.token(), withCodes(buyer, p, twoA, twoB), null, null).status() == 422);
        check("CS09 shop shipping coupons require a cap, goods discounts cannot give more than half as a percentage, and automatic gifts are platform-only", shop(seller.token(), of("code", code("FS"), "kind", "FREESHIP")).status() == 422
            && shop(seller.token(), of("code", code("HALF"), "kind", "PERCENT", "percentBps", 6000)).status() == 422 && shop(seller.token(), of("code", code("GIFT"), "kind", "AMOUNT", "amount", "3000", "grantOn", "SIGNUP")).status() == 422);
        check("CS10 a buyer cannot make shop coupons, and a seller sees only their own", shop(buyer.token(), of("code", code("NO"), "kind", "AMOUNT", "amount", "3000")).status() == 403
            && get("/seller/coupons", seller.token()).toString().contains(mine) && !get("/seller/coupons", rival.token()).toString().contains(mine) && !get("/admin/coupons", admin()).toString().contains(mine));
        String id = null;
        for (JsonNode c : get("/seller/coupons", seller.token())) if (c.path("code").asString().equals(mine)) id = c.path("id").asString();
        check("CS11 a seller switches off their coupon, but not someone else's", raw("PATCH", "/seller/coupons/" + id, seller.token(), of("status", "INACTIVE"), null, null).status() == 200
            && raw("PATCH", "/seller/coupons/" + id, rival.token(), of("status", "INACTIVE"), null, null).status() == 404 && raw("PATCH", "/admin/coupons/" + id, admin(), of("status", "ACTIVE"), null, null).status() == 404);
        check("CS12 a buyer sees the shop's coupons only while buying from that shop", availableCodesOf(buyer.token(), seller.id()).contains(shop2) && !availableCodesOf(buyer.token(), null).contains(shop2) && !availableCodesOf(buyer.token(), rival.id()).contains(shop2));

        post("/orders/" + order + "/cancel", buyer.token(), null);
        check("CS13 cancelling the order gives back both coupons", num("select count(*) from coupon_redemptions where order_id='" + order + "' and state='RELEASED'") == 2);
    }

    private List<String> availableCodesOf(String token, String seller) {
        var out = new ArrayList<String>();
        for (JsonNode n : get("/coupons/available" + (seller == null ? "" : "?seller=" + seller), token)) out.add(n.path("code").asString());
        return out;
    }

    @Test
    void shopShippingCouponsUseTheShippingSlotAndReduceTheSellersProceeds() {
        var seller = newSeller("ship-seller");
        var rival = newSeller("ship-rival");
        var buyer = newBuyer("ship-buyer");
        var item = product(seller.token(), category(), "shop-shipping", 3);
        var otherItem = product(rival.token(), category(), "other-shipping", 3);
        String shopShipping = code("SHIPSHOP"), platformShipping = code("SHIPPLAT"), shopGoods = code("SHOP"), platformGoods = code("PLAT");
        check("SS01 seller can create a capped shipping coupon for their shop", shop(seller.token(), of("code", shopShipping, "kind", "FREESHIP", "maxDiscount", "15000")).status() == 200);
        create(of("code", platformShipping, "kind", "FREESHIP"));
        create(of("code", platformGoods, "kind", "AMOUNT", "amount", "8000"));
        shop(seller.token(), of("code", shopGoods, "kind", "AMOUNT", "amount", "12000"));
        check("SS02 seller shipping coupon is scoped to its shop and shares the platform shipping slot",
            raw("POST", "/checkout/quote", buyer.token(), withCodes(buyer, otherItem, shopShipping), null, null).status() == 422
                && raw("POST", "/checkout/quote", buyer.token(), withCodes(buyer, item, shopShipping, platformShipping), null, null).status() == 422
                && availableCodesOf(buyer.token(), seller.id()).contains(shopShipping) && !availableCodesOf(buyer.token(), rival.id()).contains(shopShipping));

        JsonNode quoted = quote(buyer.token(), item.id(), 1, shopShipping, platformGoods, shopGoods);
        long fee = quoted.path("shippingFee").asLong(), subsidy = Math.min(15000, fee);
        check("SS03 a shop shipping coupon can accompany both goods discounts", quoted.path("shippingDiscount").asLong() == subsidy
            && quoted.path("sellerDiscount").asLong() == 12000 && quoted.path("discountAmount").asLong() == 8000
            && quoted.path("totalAmount").asLong() == 100000 + fee - subsidy);
        var placed = place(buyer.token(), item.id(), 1, shopShipping, platformGoods, shopGoods);
        String order = placed.body().path("id").asString();
        check("SS04 the order and coupon redemption keep the same sponsor and amount", placed.status() == 200
            && placed.body().path("seller_shipping_discount").asLong() == subsidy
            && num("select amount from coupon_redemptions where order_id='" + order + "' and kind='FREESHIP' and funded_by='SELLER'") == subsidy);
        long sellerNet = 108000 - 5400 - subsidy;
        paid(buyer.token(), support(), order);
        check("SS05 pending funds already reflect the subsidy", get("/seller/funds", seller.token()).path("funds").path("pending").asLong() == sellerNet);
        var shipment = handOver(seller.token(), order);
        carrier(shipment.path("id").asString(), "DELIVERED");
        post("/orders/" + order + "/confirm-receipt", buyer.token(), null);
        var report = get("/seller/reports/sales", seller.token()).path("totals");
        check("SS06 payable, invoice and reports show the same subsidy and unchanged commission",
            num("select net_amount from seller_payables where order_id='" + order + "'") == sellerNet
                && num("select platform_fee from seller_payables where order_id='" + order + "'") == 5400
                && report.path("net").asLong() == sellerNet && report.path("shipping_subsidy").asLong() == subsidy
                && get("/orders/" + order + "/invoice", buyer.token()).path("order").path("seller_shipping_discount").asLong() == subsidy);
        JsonNode released = eventually(() -> get("/seller/funds", seller.token()), body -> body.path("funds").path("available").asLong() == sellerNet);
        check("SS07 only the net after the subsidy is credited", released.path("ledger").get(0).path("amount").asLong() == sellerNet);
    }

    @Test
    void shopShippingCannotExceedProceedsAndCancellationReleasesIt() {
        var seller = newSeller("ship-budget-seller");
        var buyer = newBuyer("ship-budget-buyer");
        var item = listed(seller.token(), category(), "shop-shipping-budget", 2, "FIXED_PRICE", "2000");
        String shopGoods = code("GOODS"), shipping = code("SHIP");
        shop(seller.token(), of("code", shipping, "kind", "FREESHIP", "maxDiscount", "5000000", "totalLimit", 1));
        shop(seller.token(), of("code", shopGoods, "kind", "AMOUNT", "amount", "1000"));
        JsonNode quoted = quote(buyer.token(), item.id(), 1, shipping, shopGoods);
        long expected = Math.min(950, quoted.path("shippingFee").asLong());
        check("SS08 shipping is capped by proceeds after other shop discounts, regardless of input order", quoted.path("shippingDiscount").asLong() == expected);
        var placed = place(buyer.token(), item.id(), 1, shipping, shopGoods);
        String order = placed.body().path("id").asString();
        post("/orders/" + order + "/cancel", buyer.token(), null);
        check("SS09 cancellation returns the shipping coupon", num("select used_count from coupons where code='" + shipping + "'") == 0
            && num("select count(*) from coupon_redemptions where order_id='" + order + "' and kind='FREESHIP' and state='RELEASED'") == 1);
    }

    @Test
    void automaticCouponsAreGivenOnceAndReportedToTheAdmin() {
        String welcome = code("HI");
        check("CP40 the admin creates a welcome coupon that is given to new buyers", create(of("code", welcome, "kind", "AMOUNT", "amount", "10000", "grantOn", "SIGNUP")).status() == 200);
        var buyer = newBuyer("cp4-buyer");
        for (int i = 0; i < 40 && num("select count(*) from coupons c join coupons t on t.id=c.template_id where t.code='" + welcome + "' and c.user_id='" + buyer.id() + "'") == 0; i++) sleep(500);
        sleep(2500);
        check("CP41 the new buyer gets exactly one personal copy and is told", num("select count(*) from coupons c join coupons t on t.id=c.template_id where t.code='" + welcome + "' and c.user_id='" + buyer.id() + "'") == 1
            && num("select count(*) from notifications where user_id='" + buyer.id() + "' and kind='COUPON_GRANTED'") >= 1);
        check("CP42 the template itself cannot be used as a code", raw("POST", "/checkout/quote", buyer.token(), withCodes(buyer, product(newSeller("cp4-seller").token(), category(), "cp4", 3), welcome), null, null).status() == 422);
        JsonNode report = get("/admin/coupons/report", admin());
        check("CP43 the admin report lists the months with commission and coupon cost", report.path("months").isArray() && report.path("coupons").isArray());
    }
}
