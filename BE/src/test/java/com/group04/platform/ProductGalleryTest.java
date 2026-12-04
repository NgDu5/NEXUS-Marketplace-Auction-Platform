package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.LinkedHashMap;
import java.util.List;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/** The other angles of a product: kept with it, shown to the reviewer and buyers, and a change of photos goes back to review. */
class ProductGalleryTest extends NexusScenario {
    @Test
    void theOtherPhotosAreKeptShownAndReviewedAgain() {
        var seller = newSeller("gallery");
        var body = new LinkedHashMap<String, Object>(of("categoryId", category(), "title", "Binh nhieu goc", "description", "Binh gom chup nhieu goc", "image", "/assets/product.svg", "status", "ACTIVE",
            "saleMode", "FIXED_PRICE", "price", "150000"));
        body.put("gallery", List.of("/assets/side.svg", "/assets/back.svg"));
        JsonNode made = post("/seller/products", seller.token(), body, key());
        String id = made.path("id").asString();
        check("GAL a new product keeps its other photos in order", made.path("gallery").size() == 2 && made.path("gallery").get(1).asString().equals("/assets/back.svg"), made.path("gallery").toString());

        post("/seller/products/" + id + "/submit", seller.token(), null);
        JsonNode waiting = null;
        for (JsonNode row : get("/operations/moderation/products?status=PENDING", admin())) if (row.path("id").asString().equals(id)) waiting = row;
        check("GAL the reviewer sees them", waiting != null && waiting.path("gallery").size() == 2);
        post("/operations/moderation/products/" + id + "/approve", admin(), null);
        check("GAL buyers see them on the public product", get("/products/" + id, null).path("gallery").size() == 2);

        var edit = new LinkedHashMap<String, Object>(body);
        edit.remove("saleMode");
        edit.remove("gallery");
        edit.put("version", get("/products/" + id, null).path("version").asInt());
        JsonNode same = patch("/seller/products/" + id, seller.token(), edit);
        check("GAL an edit that does not mention the photos keeps them and the approval", same.path("gallery").size() == 2 && same.path("moderation_status").asString().equals("APPROVED"), same.path("moderation_status").asString());

        edit.put("version", same.path("version").asInt());
        edit.put("gallery", List.of("/assets/side.svg"));
        JsonNode changed = patch("/seller/products/" + id, seller.token(), edit);
        check("GAL changing the photos sends the product back to review", changed.path("gallery").size() == 1 && changed.path("moderation_status").asString().equals("PENDING"), changed.path("moderation_status").asString());

        var tooMany = new LinkedHashMap<String, Object>(body);
        tooMany.put("gallery", List.of("/assets/1.svg", "/assets/2.svg", "/assets/3.svg", "/assets/4.svg", "/assets/5.svg", "/assets/6.svg", "/assets/7.svg", "/assets/8.svg", "/assets/9.svg"));
        check("GAL at most eight other photos", raw("POST", "/seller/products", seller.token(), tooMany, key(), null).status() == 422);
    }
}
