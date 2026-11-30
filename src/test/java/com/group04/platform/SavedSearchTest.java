package com.group04.platform;

import static java.util.Map.of;
import static org.assertj.core.api.Assertions.assertThat;

import com.group04.platform.catalog.service.SavedSearchService;
import com.group04.platform.support.NexusScenario;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import tools.jackson.databind.JsonNode;

class SavedSearchTest extends NexusScenario {
    private static final String PATH = "/me/saved-searches";
    @Autowired SavedSearchService searches;

    @Test
    void filtersAndAlertsShareMatchingAndRespectOwnershipAndPreferences() {
        var buyer = newBuyerWithoutAddress("saved-search-buyer");
        var silent = newBuyerWithoutAddress("saved-search-silent");
        var seller = newSeller("saved-search-seller");
        String ceramics = StreamSupport.stream(get("/categories", null).spliterator(), false)
            .filter(category -> category.path("code").asString().equals("CERAMICS"))
            .findFirst().orElseThrow().path("id").asString();
        String q = "may phim " + run;
        Map<String, Object> filters = of("q", q, "category", ceramics, "maker", "hai an", "period", "1984",
            "minPrice", 150000, "maxPrice", 250000, "inStock", true);

        String old = publish(seller.token(), ceramics, "Máy phim " + run, "1984");
        var saved = save(buyer.token(), "Phim cổ", filters);
        var overlap = save(buyer.token(), "Xưởng Hải An", filters);
        var paused = save(silent.token(), "Bộ lọc tạm dừng", filters);
        String id = saved.path("id").asString();
        String path = PATH + "/" + id;
        assertThat(raw("GET", PATH, null, null, null, null).status()).isEqualTo(401);
        assertThat(raw("GET", PATH, seller.token(), null, null, null).status()).isEqualTo(403);
        assertThat(raw("PATCH", path + "/alerts", silent.token(), of("alerts", false), null, null).status()).isEqualTo(404);
        assertThat(get(PATH, buyer.token()).size()).isEqualTo(2);
        assertThat(get(PATH, silent.token()).size()).isEqualTo(1);
        req("PUT", path, buyer.token(), of("name", "Máy phim thập niên 80", "filters", filters, "alerts", true), null, 200);
        assertThat(get(PATH, buyer.token()).toString()).contains("Máy phim thập niên 80");
        req("PATCH", PATH + "/" + paused.path("id").asString() + "/alerts", silent.token(), of("alerts", false), null, 200);

        String wrong = publish(seller.token(), ceramics, "Máy phim " + run, "1994");
        String match = publish(seller.token(), ceramics, "Máy phim " + run, "1984");
        searches.sendDue();
        searches.sendDue();

        var hits = get("/products?q=" + URLEncoder.encode(q, StandardCharsets.UTF_8) + "&category=" + ceramics
            + "&maker=hai+an&period=1984&minPrice=150000&maxPrice=250000&inStock=true", null);
        assertThat(hits.toString()).contains(old, match).doesNotContain(wrong);
        assertThat(notificationCount(buyer.id(), match)).isEqualTo("1");
        assertThat(notificationCount(buyer.id(), wrong)).isEqualTo("0");
        assertThat(notificationCount(buyer.id(), old)).isEqualTo("0");
        assertThat(notificationCount(silent.id(), match)).isEqualTo("0");

        req("DELETE", PATH + "/" + overlap.path("id").asString(), buyer.token(), null, null, 200);
        req("DELETE", path, buyer.token(), null, null, 200);
        assertThat(get(PATH, buyer.token()).size()).isZero();
    }

    private JsonNode save(String buyer, String name, Map<String, Object> filters) {
        return req("POST", PATH, buyer, of("name", name, "filters", filters, "alerts", true), null, 201);
    }

    private String publish(String seller, String category, String title, String year) {
        var product = post("/seller/products", seller, map("categoryId", category, "title", title,
            "description", "Hiện vật dùng để nghiệm thu tìm kiếm.", "condition", "NEW", "price", "200000",
            "image", "/assets/product.svg", "status", "ACTIVE", "saleMode", "FIXED_PRICE", "initialQuantity", 1,
            "attributes", of("maker", "Xưởng Hải An", "year", year)), key());
        String id = product.path("id").asString();
        post("/seller/products/" + id + "/submit", seller, null);
        post("/operations/moderation/products/" + id + "/approve", admin(), null);
        return id;
    }

    private String notificationCount(String buyer, String product) {
        return sql("select count(*) from notifications where kind='SAVED_SEARCH_MATCH' and user_id='"
            + buyer + "' and entity_id='" + product + "'");
    }
}
