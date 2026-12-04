package com.group04.platform;

import com.group04.platform.support.NexusScenario;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/** The public page of a seller and the products they list. */
class ShopCatalogTest extends NexusScenario {
    private boolean contains(JsonNode list, String id) {
        for (JsonNode n : list) if (n.path("id").asString().equals(id)) return true;
        return false;
    }

    @Test
    void aShopShowsOnlyItsOwnerAndTheirProducts() {
        var seller = newSeller("shop1-seller");
        var other = newSeller("shop1-other");
        var buyer = newBuyer("shop1-buyer");
        var mine = product(seller.token(), category(), "shop1a", 3);
        var theirs = product(other.token(), category(), "shop1b", 3);

        Resp shop = raw("GET", "/shops/" + seller.id(), null, null, null, null);
        check("SH01 a shop is public and shows its name, since when and how many products it lists", shop.status() == 200 && shop.body().path("id").asString().equals(seller.id().toString())
            && !shop.body().path("name").asString().isBlank() && shop.body().path("product_count").asInt() >= 1 && shop.body().path("in_stock_count").asInt() >= 1 && shop.body().has("member_since"), shop.status() + " " + shop.body());
        JsonNode list = get("/products?seller=" + seller.id(), null);
        check("SH02 the product list of a shop holds only that seller's products", contains(list, mine.id()) && !contains(list, theirs.id()));
        check("SH03 a buyer has no shop and an unknown id is not found", raw("GET", "/shops/" + buyer.id(), null, null, null, null).status() == 404
            && raw("GET", "/shops/" + java.util.UUID.randomUUID(), null, null, null, null).status() == 404);
    }

    @Test
    void retiredWishlistRoutesAreUnavailable() {
        String buyer = login("buyer-a");
        String item = "/wishlist/" + java.util.UUID.randomUUID();
        for (String method : java.util.List.of("GET", "PUT", "DELETE")) {
            String path = method.equals("GET") ? "/wishlist" : item;
            check("SH04 retired wishlist route " + method + " is unavailable", raw(method, path, buyer, null, null, null).status() == 404);
        }
    }
}
