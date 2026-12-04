package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class ProductSkuStockTest extends NexusScenario {
    /** Category prefix, year and month, running number: CER-2611-0007. */
    private static final String SKU = "[A-Z]{3}-[0-9]{4}-[0-9]{4,}";
    private Map<String, Object> body(String label, Object... extra) {
        Map<String, Object> m = new LinkedHashMap<>(of("categoryId", category(), "title", "Sku " + label + " " + run, "description", "Mô tả sản phẩm thử " + label, "condition", "NEW", "price", "250000", "image", "/assets/product.svg", "status", "ACTIVE", "saleMode", "FIXED_PRICE"));
        for (int i = 0; i < extra.length; i += 2) m.put((String) extra[i], extra[i + 1]);
        return m;
    }

    private JsonNode approved(String seller, JsonNode created) {
        post("/seller/products/" + created.path("id").asString() + "/submit", seller, null);
        return post("/operations/moderation/products/" + created.path("id").asString() + "/approve", admin(), null);
    }

    @Test
    void theServerGeneratesAUniqueRuleBasedSkuAndRefusesAnythingTheClientTypes() throws Exception {
        var seller = newSeller("sku01");
        var rival = newSeller("sku01-rival");
        JsonNode a = post("/seller/products", seller.token(), body("a"), key());
        JsonNode b = post("/seller/products", rival.token(), body("b"), key());
        check("SKU01 the SKU is category prefix, year and month, running number; stored as text and different for each product", a.path("sku_code").asString().matches(SKU) && b.path("sku_code").asString().matches(SKU) && !a.path("sku_code").asString().equals(b.path("sku_code").asString())
            && sql("select data_type from information_schema.columns where table_name='products' and column_name='sku_code'").equals("text"));
        check("SKU01 a SKU typed by the client is refused (whatever its spelling)", raw("POST", "/seller/products", seller.token(), body("c", "sku", "MY-OWN-1"), key(), null).status() == 422 && raw("POST", "/seller/products", seller.token(), body("c", "skuCode", "123456789"), key(), null).status() == 422
            && raw("POST", "/seller/products", seller.token(), body("c", "sku_code", "123456789"), key(), null).status() == 422);
        check("SKU01 the SKU cannot be changed afterwards: not by the edit API, not by the database", rejected("update products set sku_code='000000001' where id='" + a.path("id").asString() + "'")
            && raw("PATCH", "/seller/products/" + a.path("id").asString(), seller.token(), of("condition", "NEW", "status", "ACTIVE", "image", "/assets/product.svg", "categoryId", category(), "title", "Sửa tên " + run, "description", "Mô tả đã sửa của sản phẩm", "price", "250000", "version", a.path("version").asInt(), "sku", "999999999"), null, null).status() == 200
            && sql("select sku_code from products where id='" + a.path("id").asString() + "'").equals(a.path("sku_code").asString()));
        check("SKU01 uniqueness is decided by the database across sellers (generated codes and legacy codes alike)", rejected("insert into products(seller_id,category_id,sku_code,title,description,condition,price_amount,main_image_ref,fixed_sale_enabled,auction_enabled,status) select '" + rival.id() + "',category_id,sku_code,'dup','dup','NEW',1000,'/x',true,false,'DRAFT' from products where id='" + a.path("id").asString() + "'")
            && rejected("insert into products(seller_id,category_id,sku_code,title,description,condition,price_amount,main_image_ref,fixed_sale_enabled,auction_enabled,status) select '" + rival.id() + "',category_id,'MOUSE-01','dup','dup','NEW',1000,'/x',true,false,'DRAFT' from products where id='" + a.path("id").asString() + "'"));
        ExecutorService pool = Executors.newFixedThreadPool(8);
        List<String> skus = new ArrayList<>();
        try {
            List<Callable<String>> calls = new ArrayList<>();
            for (int i = 0; i < 24; i++) { int n = i; calls.add(() -> { var acct = n % 2 == 0 ? seller : rival; return post("/seller/products", acct.token(), body("race" + n), key()).path("sku_code").asString(); }); }
            for (Future<String> f : pool.invokeAll(calls)) skus.add(f.get());
        } finally { pool.shutdownNow(); }
        check("SKU01 24 products created at once from two sellers all have distinct valid SKUs", skus.size() == 24 && skus.stream().distinct().count() == 24 && skus.stream().allMatch(s -> s.matches(SKU)));
        check("SKU01 the month in the code is the current month and the running numbers of one category are consecutive", a.path("sku_code").asString().substring(4, 8).equals(sql("select to_char(now() at time zone 'Asia/Ho_Chi_Minh','YYMM')"))
            && skus.stream().map(c -> c.substring(0, 8)).distinct().count() == 1 && skus.stream().mapToInt(c -> Integer.parseInt(c.substring(9))).max().getAsInt() - skus.stream().mapToInt(c -> Integer.parseInt(c.substring(9))).min().getAsInt() == 23);
        check("SKU01 a code of the new shape that is malformed is not in the data", sql("select count(*) from products where sku_code ~ '^[A-Z]{3}-' and sku_code !~ '^[A-Z]{3}-[0-9]{4}-[0-9]{4,}$'").equals("0"));
        approved(seller.token(), a);
        check("SKU01 buyers can find the approved product by its SKU", get("/products?q=" + a.path("sku_code").asString(), null).toString().contains(a.path("id").asString()));
    }

    @Test
    void openingStockIsALedgerMovementTakenOnceEvenWhenTheRequestIsRetried() throws Exception {
        var seller = newSeller("sku02");
        String key = key();
        Map<String, Object> request = body("stock", "initialQuantity", 7);
        JsonNode first = post("/seller/products", seller.token(), request, key);
        String id = first.path("id").asString();
        check("SKU02 the opening stock is on hand and available, recorded as one INTAKE movement tied to the product", first.path("available_quantity").asInt() == 7 && first.path("ever_stocked").asBoolean()
            && sql("select count(*) from inventory_movements where product_id='" + id + "' and kind='INTAKE' and quantity=7").equals("1") && sql("select on_hand_quantity from products where id='" + id + "'").equals("7"));
        check("SKU02 a retried request (lost response, reload) returns the same product and takes no second opening stock", post("/seller/products", seller.token(), request, key).path("id").asString().equals(id)
            && sql("select on_hand_quantity from products where id='" + id + "'").equals("7") && sql("select count(*) from inventory_movements where product_id='" + id + "'").equals("1") && sql("select count(*) from products where seller_id='" + seller.id() + "'").equals("1"));
        check("SKU02 the same key with another body is a conflict", raw("POST", "/seller/products", seller.token(), body("stock", "initialQuantity", 9), key, null).code().equals("IDEMPOTENCY_CONFLICT"));
        check("SKU02 a create without an Idempotency-Key is refused", raw("POST", "/seller/products", seller.token(), body("nokey"), null, null).status() >= 400);
        Map<String, Object> twin = body("twin", "initialQuantity", 3);
        String twinKey = key();
        ExecutorService pool = Executors.newFixedThreadPool(5);
        List<String> ids = new ArrayList<>();
        try {
            List<Callable<String>> calls = new ArrayList<>();
            for (int i = 0; i < 5; i++) calls.add(() -> post("/seller/products", seller.token(), twin, twinKey).path("id").asString());
            for (Future<String> f : pool.invokeAll(calls)) ids.add(f.get());
        } finally { pool.shutdownNow(); }
        check("SKU02 five identical requests at once make ONE product and take the opening stock once", ids.stream().distinct().count() == 1 && sql("select on_hand_quantity from products where id='" + ids.get(0) + "'").equals("3")
            && sql("select count(*) from inventory_movements where product_id='" + ids.get(0) + "'").equals("1"));
        JsonNode empty = post("/seller/products", seller.token(), body("empty"), key());
        check("SKU02 the default opening stock is 0 (nothing is invented) and nothing is recorded in the ledger", empty.path("available_quantity").asInt() == 0 && !empty.path("ever_stocked").asBoolean() && sql("select count(*) from inventory_movements where product_id='" + empty.path("id").asString() + "'").equals("0"));
        check("SKU02 negative, fractional and absurd quantities are validation errors", raw("POST", "/seller/products", seller.token(), body("neg", "initialQuantity", -1), key(), null).status() == 422 && raw("POST", "/seller/products", seller.token(), body("frac", "initialQuantity", 1.5), key(), null).status() == 422
            && raw("POST", "/seller/products", seller.token(), body("big", "initialQuantity", 100001), key(), null).status() == 422);
        post("/seller/products/" + empty.path("id").asString() + "/adjustments", seller.token(), of("delta", 4, "reason", "Nhập thêm"), key());
        check("SKU02 later changes still go through the stock API and the ledger", sql("select on_hand_quantity from products where id='" + empty.path("id").asString() + "'").equals("4") && sql("select count(*) from inventory_movements where product_id='" + empty.path("id").asString() + "'").equals("1"));
        check("SKU02 ledger and counters agree for every product", sql("select count(*) from products p where on_hand_quantity<>(select coalesce(sum(delta_on_hand),0) from inventory_movements m where m.product_id=p.id) or reserved_quantity<>(select coalesce(sum(delta_reserved),0) from inventory_movements m where m.product_id=p.id)").equals("0"));
    }

    @Test
    void neverStockedIsNotTheSameAsSoldOutAndTheAuctionPickerAgreesWithTheServer() {
        var seller = newSeller("sku03");
        var rival = newSeller("sku03-rival");
        var buyer = newBuyer("sku03-buyer");
        JsonNode never = post("/seller/products", seller.token(), body("never", "saleMode", "AUCTION"), key());
        approved(seller.token(), never);
        JsonNode soldOut = post("/seller/products", seller.token(), body("soldout", "saleMode", "AUCTION", "initialQuantity", 1), key());
        approved(seller.token(), soldOut);
        JsonNode fixedOnly = post("/seller/products", seller.token(), body("fixed", "initialQuantity", 2), key());
        approved(seller.token(), fixedOnly);
        JsonNode pending = post("/seller/products", seller.token(), body("pending", "saleMode", "AUCTION", "initialQuantity", 2), key());
        post("/seller/products/" + pending.path("id").asString() + "/submit", seller.token(), null);
        JsonNode inactive = post("/seller/products", seller.token(), body("inactive", "saleMode", "AUCTION", "initialQuantity", 2, "status", "INACTIVE"), key());
        approved(seller.token(), inactive);
        JsonNode good = post("/seller/products", seller.token(), body("good", "saleMode", "AUCTION", "initialQuantity", 2), key());
        approved(seller.token(), good);
        post("/seller/products/" + soldOut.path("id").asString() + "/adjustments", seller.token(), of("delta", -1, "reason", "Bán hết ngoài sàn"), key());
        JsonNode picker = get("/seller/auction-candidates", seller.token());
        Map<String, JsonNode> byTitle = new LinkedHashMap<>();
        for (JsonNode c : picker) byTitle.put(c.path("title").asString(), c);
        JsonNode never2 = byTitle.get(never.path("title").asString()), sold2 = byTitle.get(soldOut.path("title").asString()), fixed2 = byTitle.get(fixedOnly.path("title").asString()), pend2 = byTitle.get(pending.path("title").asString()),
            inactive2 = byTitle.get(inactive.path("title").asString()), good2 = byTitle.get(good.path("title").asString());
        check("SKU03 a listing with no stock ever says 'chưa nhập tồn' and how to fix it", !never2.path("eligible").asBoolean() && never2.path("reasons").toString().contains("NOT_STOCKED") && !never2.path("ever_stocked").asBoolean() && never2.path("reasons").get(0).path("next_step").asString().contains("Nhập"));
        check("SKU03 a listing that was stocked and is now empty says 'hết hàng', which is different", !sold2.path("eligible").asBoolean() && sold2.path("reasons").toString().contains("OUT_OF_STOCK") && !sold2.path("reasons").toString().contains("NOT_STOCKED") && sold2.path("ever_stocked").asBoolean());
        check("SKU03 a fixed-price-only listing is not an auction candidate", !fixed2.path("eligible").asBoolean() && fixed2.path("reasons").toString().contains("AUCTION_NOT_ENABLED"));
        check("SKU03 an unreviewed listing says it is waiting for moderation", !pend2.path("eligible").asBoolean() && pend2.path("reasons").toString().contains("PRODUCT_NOT_APPROVED"));
        check("SKU03 a switched-off listing says so", !inactive2.path("eligible").asBoolean() && inactive2.path("reasons").toString().contains("PRODUCT_NOT_ACTIVE"));
        check("SKU03 an approved, active, stocked, auction-enabled listing is eligible with no reasons", good2.path("eligible").asBoolean() && good2.path("reasons").size() == 0 && good2.path("available_quantity").asInt() == 2);
        Map<String, Object> window = of("startingPrice", "100000", "increment", "10000", "eventId", event(30, 600));
        for (JsonNode ineligible : List.of(never, soldOut, fixedOnly, pending, inactive)) {
            Map<String, Object> req = new LinkedHashMap<>(window); req.put("productId", ineligible.path("id").asString());
            Resp refused = raw("POST", "/seller/auctions", seller.token(), req, key(), null);
            check("SKU03 the server refuses an auction for the same listings the picker marked (" + ineligible.path("title").asString() + ")", refused.status() == 409 && (refused.code().equals("PRODUCT_UNAVAILABLE") || refused.code().equals("OUT_OF_STOCK")));
        }
        Map<String, Object> goodReq = new LinkedHashMap<>(window); goodReq.put("productId", good.path("id").asString());
        String auction = post("/seller/auctions", seller.token(), goodReq, key()).path("id").asString();
        post("/seller/auctions/" + auction + "/schedule", seller.token(), null);
        JsonNode after = get("/seller/auction-candidates", seller.token());
        boolean open = false, availableNow = false;
        for (JsonNode c : after) if (c.path("title").asString().equals(good.path("title").asString())) { open = c.path("reasons").toString().contains("AUCTION_OPEN"); availableNow = c.path("available_quantity").asInt() == 1; }
        check("SKU03 once scheduled, the listing is held (one unit) and no longer a candidate until the auction ends", open && availableNow && !after.toString().isEmpty());
        check("SKU03 other sellers and buyers cannot read the picker", !get("/seller/auction-candidates", rival.token()).toString().contains(good.path("title").asString()) && raw("GET", "/seller/auction-candidates", buyer.token(), null, null, null).status() == 403);
    }
}
