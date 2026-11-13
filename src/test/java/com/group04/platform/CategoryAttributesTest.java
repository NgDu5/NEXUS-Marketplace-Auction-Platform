package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.LinkedHashMap;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

/** Each category asks for its own fields (year, condition, origin, papers, material...); only "Khác" keeps the free-text basis of the estimate. */
@TestPropertySource(properties = {"nexus.marketplace.require-estimate=true"})
class CategoryAttributesTest extends NexusScenario {
    private JsonNode categoryByCode(String code) {
        for (JsonNode c : get("/categories", null)) if (c.path("code").asString().equals(code)) return c;
        throw new AssertionError("category " + code);
    }

    private Resp create(String seller, String categoryId, String label, Map<String, Object> extra) {
        var body = new LinkedHashMap<String, Object>(of("categoryId", categoryId, "title", "Gom " + label, "description", "Bat gom " + label, "image", "/assets/product.svg", "status", "ACTIVE", "saleMode", "AUCTION", "initialQuantity", 1, "estimatedValue", "2000000"));
        body.putAll(extra);
        return raw("POST", "/seller/products", seller, body, key(), null);
    }

    private static Map<String, String> ceramics() {
        return new LinkedHashMap<>(Map.of("year", "1998", "freshness", "Tốt (80–95%)", "origin", "Bát Tràng", "papers", "Không có giấy tờ", "material", "Gốm men ngọc", "size", "Cao 18 cm"));
    }

    @Test
    void aCategoryOffersItsFieldsAndAnAuctionProductMustFillTheRequiredOnes() {
        JsonNode ceramic = categoryByCode("CERAMICS");
        check("CA01 the ceramics category lists its fields (year, condition, origin, papers, material, size, maker)", ceramic.path("attribute_schema").size() == 7 && ceramic.path("attribute_schema").get(0).path("key").asString().equals("year")
            && ceramic.path("attribute_schema").get(1).path("options").size() == 4, ceramic.toString());
        check("CA01 the category Khác has no fields (it keeps the free-text basis)", categoryByCode("OTHER").path("attribute_schema").size() == 0);

        var seller = newSeller("ca1-seller");
        String id = ceramic.path("id").asString();
        check("CA02 an auction product of ceramics without its fields is refused", create(seller.token(), id, "ca2a", of()).status() == 422);
        var missing = ceramics(); missing.remove("material");
        check("CA02 a required field left out is refused", create(seller.token(), id, "ca2b", of("attributes", missing)).status() == 422);
        var badYear = ceramics(); badYear.put("year", "abcd");
        check("CA02 a year that is not a number is refused", create(seller.token(), id, "ca2c", of("attributes", badYear)).status() == 422);
        var badChoice = ceramics(); badChoice.put("freshness", "Tuyệt đẹp");
        check("CA02 a condition outside the choices is refused", create(seller.token(), id, "ca2d", of("attributes", badChoice)).status() == 422);
        var unknown = ceramics(); unknown.put("lens", "50mm");
        check("CA02 a field that does not belong to the category is refused", create(seller.token(), id, "ca2e", of("attributes", unknown)).status() == 422);

        Resp ok = create(seller.token(), id, "ca2f", of("attributes", ceramics()));
        check("CA03 with the fields filled, no free-text basis is needed and the fields come back on the product", ok.status() == 200 && ok.body().path("attributes").path("origin").asString().equals("Bát Tràng") && ok.body().path("attributes").path("year").asString().equals("1998"), ok.status() + " " + ok.body());
        post("/seller/products/" + ok.body().path("id").asString() + "/submit", seller.token(), null);
        boolean staffSees = false;
        for (JsonNode row : get("/operations/moderation/products?status=PENDING", admin())) if (row.path("id").asString().equals(ok.body().path("id").asString())) staffSees = row.path("attributes").path("material").asString().equals("Gốm men ngọc");
        check("CA03 the reviewer sees the fields in the moderation queue", staffSees);

        String productId = ok.body().path("id").asString();
        post("/operations/moderation/products/" + productId + "/approve", admin(), null);
        int version = 0;
        for (JsonNode n : get("/seller/products", seller.token())) if (n.path("id").asString().equals(productId)) version = n.path("version").asInt();
        var changed = ceramics(); changed.put("year", "1995");
        Resp edit = raw("PATCH", "/seller/products/" + productId, seller.token(), new LinkedHashMap<>(of("categoryId", id, "title", "Gom ca2f", "description", "Bat gom ca2f", "image", "/assets/product.svg", "status", "ACTIVE", "saleMode", "AUCTION",
            "estimatedValue", "2000000", "version", version, "attributes", changed)), null, null);
        check("CA04 changing a field of an approved product sends it back to review", edit.status() == 200 && edit.body().path("moderation_status").asString().equals("PENDING") && edit.body().path("attributes").path("year").asString().equals("1995"), edit.status() + " " + edit.body());
    }

    @Test
    void theCategoryKhacKeepsTheFreeTextBasisAndNeedsNoFields() {
        var seller = newSeller("ca5-seller");
        String other = categoryByCode("OTHER").path("id").asString();
        check("CA05 Khác without a basis is refused", create(seller.token(), other, "ca5a", of()).status() == 422);
        Resp ok = create(seller.token(), other, "ca5b", of("estimateBasis", "Hoa don mua nam 2021 so 123, tac pham tuong tu ban 2.100.000 d"));
        check("CA05 Khác with a basis is accepted and stores no fields", ok.status() == 200 && ok.body().path("attributes").size() == 0, ok.status() + " " + ok.body());
    }
}
