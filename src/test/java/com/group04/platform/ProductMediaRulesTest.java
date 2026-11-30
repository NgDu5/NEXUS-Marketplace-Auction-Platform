package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

/** Posting rules for pictures: the product image and the photos of its papers must be uploaded by the seller; an auction product that says it has papers must show them. */
@TestPropertySource(properties = {"nexus.marketplace.require-uploaded-image=true", "nexus.marketplace.require-estimate=true"})
class ProductMediaRulesTest extends NexusScenario {
    private static final byte[] PNG = Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==");

    private String photo(String token) {
        Resp up = upload("/seller/media", token, "photo.png", "image/png", PNG);
        if (up.status() != 200 && up.status() != 201) throw new AssertionError("upload " + up.status() + " " + up.code());
        return up.body().path("url").asString();
    }

    private String ceramics() {
        for (JsonNode c : get("/categories", null)) if (c.path("code").asString().equals("CERAMICS")) return c.path("id").asString();
        throw new AssertionError("category CERAMICS");
    }

    private static Map<String, String> attributes(String papers) {
        return new LinkedHashMap<>(Map.of("year", "1998", "freshness", "Tốt (80–95%)", "origin", "Bát Tràng", "papers", papers, "material", "Gốm men ngọc", "size", "Cao 18 cm"));
    }

    private Resp createProduct(String token, String image, String papers, List<String> documents) {
        var body = new LinkedHashMap<String, Object>(of("categoryId", ceramics(), "title", "Gom " + System.nanoTime(), "description", "Bat gom men ngoc", "image", image, "status", "DRAFT", "saleMode", "AUCTION", "initialQuantity", 1, "estimatedValue", "2000000", "attributes", attributes(papers)));
        if (documents != null) body.put("documents", documents);
        return raw("POST", "/seller/products", token, body, key(), null);
    }

    @Test
    void theProductImageMustBeUploadedByTheSeller() {
        var seller = newSeller("pm1-seller");
        var other = newSeller("pm1-other");
        check("PM01 a bundled image is refused", createProduct(seller.token(), "/assets/product.svg", "Không có giấy tờ", null).status() == 422);
        check("PM01 an outside link is refused", createProduct(seller.token(), "https://example.com/a.png", "Không có giấy tờ", null).status() == 422);
        check("PM01 an image uploaded by someone else is refused", createProduct(seller.token(), photo(other.token()), "Không có giấy tờ", null).status() == 422);
        Resp ok = createProduct(seller.token(), photo(seller.token()), "Không có giấy tờ", null);
        check("PM02 an image the seller uploaded is accepted", ok.status() == 200 && ok.body().path("documents").size() == 0, ok.status() + " " + ok.body());
    }

    @Test
    void anAuctionProductWithPapersMustShowThem() {
        var seller = newSeller("pm3-seller");
        var other = newSeller("pm3-other");
        String image = photo(seller.token());
        check("PM03 'Có giấy tờ kèm theo' without a photo of the papers is refused", createProduct(seller.token(), image, "Có giấy tờ kèm theo", List.of()).status() == 422);
        check("PM03 a photo uploaded by someone else is refused", createProduct(seller.token(), image, "Có giấy tờ kèm theo", List.of(photo(other.token()))).status() == 422);
        check("PM03 a bundled image is not a photo of papers", createProduct(seller.token(), image, "Có giấy tờ kèm theo", List.of("/assets/product.svg")).status() == 422);
        String doc = photo(seller.token());
        Resp ok = createProduct(seller.token(), image, "Có giấy tờ kèm theo", List.of(doc));
        check("PM04 with an uploaded photo of the papers the product is accepted and keeps it", ok.status() == 200 && ok.body().path("documents").size() == 1 && ok.body().path("documents").get(0).asString().equals(doc), ok.status() + " " + ok.body());
        check("PM04 no papers: no photo needed", createProduct(seller.token(), image, "Không có giấy tờ", List.of()).status() == 200);
        List<String> six = List.of(doc, photo(seller.token()), photo(seller.token()), photo(seller.token()), photo(seller.token()), photo(seller.token()));
        check("PM05 more than five photos of papers is refused", createProduct(seller.token(), image, "Có giấy tờ kèm theo", six).status() == 422);

        String id = ok.body().path("id").asString();
        post("/seller/products/" + id + "/submit", seller.token(), null);
        boolean staffSees = false;
        for (JsonNode row : get("/operations/moderation/products?status=PENDING", admin())) if (row.path("id").asString().equals(id)) staffSees = row.path("documents").size() == 1;
        check("PM06 the reviewer sees the photos of the papers in the moderation queue", staffSees);
    }
}
