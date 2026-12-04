package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.LinkedHashMap;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

/** An auction product carries a staff-reviewed estimated value; the auction price rules are measured against it. The catalog search finds a product by its seller too. */
@TestPropertySource(properties = {"nexus.marketplace.require-estimate=true"})
class EstimateAndSearchTest extends NexusScenario {
    private Resp createProduct(String seller, String label, java.util.Map<String, Object> extra) {
        var body = new LinkedHashMap<String, Object>(of("categoryId", category(), "title", "Tranh " + label, "description", "Tranh son dau " + label, "condition", "NEW", "image", "/assets/product.svg", "status", "ACTIVE", "saleMode", "AUCTION", "initialQuantity", 1));
        body.putAll(extra);
        return raw("POST", "/seller/products", seller, body, key(), null);
    }

    private int versionOf(String token, String id) {
        for (JsonNode n : get("/seller/products", token)) if (n.path("id").asString().equals(id)) return n.path("version").asInt();
        throw new AssertionError("product not listed");
    }

    @Test
    void anAuctionProductNeedsAnEstimateWithABasisAndItsLotsAreMeasuredAgainstIt() {
        var seller = newSeller("e1-seller");
        check("E01 an auction product without an estimated value is refused", createProduct(seller.token(), "e1a", of()).status() == 422);
        check("E01 an estimate below 50.000 is refused", createProduct(seller.token(), "e1b", of("estimatedValue", "30000", "estimateBasis", "Hoa don mua nam 2021 so 123")).status() == 422);
        check("E01 an estimate needs a basis the reviewer can check (10+ characters)", createProduct(seller.token(), "e1c", of("estimatedValue", "1000000", "estimateBasis", "ngan")).status() == 422);
        Resp ok = createProduct(seller.token(), "e1d", of("estimatedValue", "1000000", "estimateBasis", "Hoa don mua nam 2021 so 123, tac pham tuong tu ban 1.100.000 d"));
        check("E01 with an estimate and a basis the product is created, priced at its estimate", ok.status() == 200 && ok.body().path("estimated_value").asString().equals("1000000") && ok.body().path("price_amount").asString().equals("1000000")
            && ok.body().path("sale_mode").asString().equals("AUCTION"), ok.body().toString());
        check("E01 a sale product needs a price, not an estimate", raw("POST", "/seller/products", seller.token(), of("categoryId", category(), "title", "Coc e1", "description", "Coc gom", "image", "/assets/product.svg", "status", "ACTIVE", "saleMode", "FIXED_PRICE"), key(), null).status() == 422);
        check("E01 the condition is optional now (it defaults to NEW)", raw("POST", "/seller/products", seller.token(), of("categoryId", category(), "title", "Coc e1b", "description", "Coc gom", "image", "/assets/product.svg", "status", "ACTIVE", "saleMode", "FIXED_PRICE", "price", "150000"), key(), null).body().path("condition").asString().equals("NEW"));

        String productId = ok.body().path("id").asString();
        post("/seller/products/" + productId + "/submit", seller.token(), null);
        post("/operations/moderation/products/" + productId + "/approve", admin(), null);
        String ev = event(1, 3600);
        Resp tooLow = raw("POST", "/seller/auctions", seller.token(), of("productId", productId, "eventId", ev, "startingPrice", "50000", "increment", "10000"), key(), null);
        check("E01 a start price under 10 % of the estimate is refused (ESTIMATE_RANGE)", tooLow.code().equals("ESTIMATE_RANGE"), tooLow.status() + " " + tooLow.code());
        Resp tooHigh = raw("POST", "/seller/auctions", seller.token(), of("productId", productId, "eventId", ev, "startingPrice", "1200000", "increment", "200000"), key(), null);
        check("E01 a start price above the estimate is refused (the laundering pattern: cheap item, huge start)", tooHigh.code().equals("ESTIMATE_RANGE"));
        Resp bin = raw("POST", "/seller/auctions", seller.token(), of("productId", productId, "eventId", ev, "startingPrice", "500000", "increment", "50000", "reservePrice", "1600000"), key(), null);
        check("E01 a reserve above 150 % of the estimate is refused", bin.code().equals("ESTIMATE_RANGE") || bin.code().equals("LOT_CAP_EXCEEDED"), bin.code());
        Resp fine = raw("POST", "/seller/auctions", seller.token(), of("productId", productId, "eventId", ev, "startingPrice", "500000", "increment", "50000", "buyNowPrice", "1600000"), key(), null);
        check("E01 a buy-it-now has no ceiling against the estimate: 160 % is accepted", fine.status() == 200, fine.status() + " " + fine.code() + " " + fine.body().path("detail").asString());
        JsonNode edited = patch("/seller/products/" + productId, seller.token(), new LinkedHashMap<String, Object>(of("categoryId", category(), "title", "Tranh e1d", "description", "Tranh son dau e1d", "image", "/assets/product.svg", "status", "ACTIVE",
            "version", versionOf(seller.token(), productId), "estimatedValue", "2000000", "estimateBasis", "Tham dinh moi cua nguoi ban 2026")));
        check("E01 changing the estimate of an approved product sends it back to the reviewer", edited.path("moderation_status").asString().equals("PENDING") && edited.path("estimated_value").asString().equals("2000000"));
    }

    @Test
    void theCatalogSearchFindsAProductBySellerNameToo() {
        var seller = newSeller("e2-seller");
        var p = product(seller.token(), category(), "e2zzunique", 3);
        JsonNode byTitle = get("/products?q=e2zzunique", null);
        check("E02 the search still finds a product by its title", byTitle.size() >= 1);
        String sellerName = get("/products/" + p.id(), null).path("seller_name").asString();
        JsonNode bySeller = get("/products?q=" + java.net.URLEncoder.encode(sellerName, java.nio.charset.StandardCharsets.UTF_8), null);
        boolean found = false;
        for (JsonNode n : bySeller) if (n.path("id").asString().equals(p.id())) found = true;
        check("E02 and by the name of its seller, as the search box promises", found, sellerName + " -> " + bySeller.size());
        var soldOut = product(seller.token(), category(), "e2zzunique-soldout", 0);
        JsonNode all = get("/products?q=e2zzunique", null);
        JsonNode inStock = get("/products?q=e2zzunique&inStock=true", null);
        boolean allHasSoldOut = false, stockHasSoldOut = false, stockHasItem = false;
        for (JsonNode n : all) if (n.path("id").asString().equals(soldOut.id())) allHasSoldOut = true;
        for (JsonNode n : inStock) { if (n.path("id").asString().equals(soldOut.id())) stockHasSoldOut = true; if (n.path("id").asString().equals(p.id())) stockHasItem = true; }
        check("E02 the in-stock facet hides a sold-out product and keeps the available one", allHasSoldOut && !stockHasSoldOut && stockHasItem);
    }

    @Test
    void theSearchIgnoresVietnameseDiacriticsAndCase() {
        var seller = newSeller("e2-accent");
        var p = product(seller.token(), category(), "Đồng hồ cổ e2accent", 2);
        for (String q : new String[] {"dong ho co e2accent", "ĐỒNG HỒ CỔ E2ACCENT", "đồng hồ", "Dong Ho"}) {
            boolean found = false;
            for (JsonNode n : get("/products?q=" + java.net.URLEncoder.encode(q, java.nio.charset.StandardCharsets.UTF_8), null)) if (n.path("id").asString().equals(p.id())) found = true;
            check("E02 the search finds \"Đồng hồ cổ\" with the query \"" + q + "\"", found);
        }
    }
}
