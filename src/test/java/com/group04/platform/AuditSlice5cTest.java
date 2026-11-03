package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Base64;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class AuditSlice5cTest extends NexusScenario {
    private static final byte[] PNG = Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==");
    private static final byte[] JPEG = concat(new byte[] {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0}, "JFIF-demo-body".getBytes(StandardCharsets.UTF_8));

    private static byte[] concat(byte[] a, byte[] b) {
        byte[] out = Arrays.copyOf(a, a.length + b.length);
        System.arraycopy(b, 0, out, a.length, b.length);
        return out;
    }

    private Map<String, Object> productBody(String label, String image) {
        return map("categoryId", category(), "title", "Upload " + label, "description", "Fake test product", "condition", "NEW", "price", "99000", "image", image, "status", "ACTIVE", "saleMode", "FIXED_PRICE");
    }

    @Test
    void c04OnlyRealImagesOfTheSellerAreAcceptedAndServed() {
        var seller = newSeller("c04-seller");
        var rival = newSeller("c04-rival");
        var buyer = newBuyer("c04-buyer");
        Resp ok = upload("/seller/media", seller.token(), "anh-san-pham.png", "image/png", PNG);
        check("C04 a PNG is accepted and the type comes from its content", ok.status() == 200 && ok.body().path("content_type").asString().equals("image/png") && ok.body().path("url").asString().startsWith("/api/v1/media/") && ok.body().path("size_bytes").asInt() == PNG.length);
        String url = ok.body().path("url").asString();
        var served = download(url);
        check("C04 the image is public, byte-identical, typed and not sniffable", served.statusCode() == 200 && Arrays.equals(served.body(), PNG) && served.headers().firstValue("Content-Type").orElse("").equals("image/png")
            && served.headers().firstValue("X-Content-Type-Options").orElse("").equals("nosniff"));
        check("C04 a JPEG is accepted even when it is declared as something else", upload("/seller/media", seller.token(), "x.bin", "application/octet-stream", JPEG).body().path("content_type").asString().equals("image/jpeg"));
        byte[] svg = "<svg xmlns=\"http://www.w3.org/2000/svg\"><script>alert(1)</script></svg>".getBytes(StandardCharsets.UTF_8);
        check("C04 an SVG pretending to be a PNG is refused", upload("/seller/media", seller.token(), "logo.png", "image/png", svg).status() == 422);
        check("C04 a text file named .png is refused", upload("/seller/media", seller.token(), "ghi-chu.png", "image/png", "just some text".getBytes(StandardCharsets.UTF_8)).status() == 422);
        check("C04 an empty file is refused", upload("/seller/media", seller.token(), "empty.png", "image/png", new byte[0]).status() == 422);
        byte[] big = new byte[2 * 1024 * 1024 + 1];
        System.arraycopy(PNG, 0, big, 0, PNG.length);
        check("C04 a file over 2 MB is refused with 413", upload("/seller/media", seller.token(), "big.png", "image/png", big).status() == 413);
        check("C04 a buyer without the right and an anonymous caller cannot upload", upload("/seller/media", buyer.token(), "a.png", "image/png", PNG).status() == 403 && upload("/seller/media", null, "a.png", "image/png", PNG).status() == 401);
        check("C04 unknown ids are 404", download("/api/v1/media/" + UUID.randomUUID()).statusCode() == 404);

        JsonNode p = post("/seller/products", seller.token(), productBody("c04", url), key());
        check("C04 a product may use the seller's own upload", p.path("main_image_ref").asString().equals(url));
        check("C04 another seller cannot attach somebody else's upload", raw("POST", "/seller/products", rival.token(), productBody("c04-steal", url), key(), null).status() == 422);
        check("C04 nor an id that was never uploaded, nor a malformed one", raw("POST", "/seller/products", seller.token(), productBody("c04-ghost", "/api/v1/media/" + UUID.randomUUID()), key(), null).status() == 422
            && raw("POST", "/seller/products", seller.token(), productBody("c04-bad", "/api/v1/media/not-a-uuid"), key(), null).status() == 422);
        check("C04 bundled /assets/ pictures and HTTPS links still work", raw("POST", "/seller/products", seller.token(), productBody("c04-asset", "/assets/product.svg"), key(), null).status() == 200);
        check("C04 uploaded files can never be changed or removed", rejected("update media_files set content_type='image/jpeg' where id='" + ok.body().path("id").asString() + "'") && rejected("delete from media_files where id='" + ok.body().path("id").asString() + "'"));

        String id = p.path("id").asString();
        post("/seller/products/" + id + "/submit", seller.token(), null);
        post("/operations/moderation/products/" + id + "/approve", admin(), null);
        post("/seller/products/" + id + "/adjustments", seller.token(), of("delta", 2, "reason", "Test intake"), key());
        Placed order = checkout(buyer.token(), id);
        String second = upload("/seller/media", seller.token(), "moi.png", "image/png", PNG).body().path("url").asString();
        var edit = productBody("c04", second);
        edit.put("version", find(get("/seller/products", seller.token()), id).path("version").asInt());
        JsonNode changed = patch("/seller/products/" + id, seller.token(), edit);
        check("C04 replacing the image sends the product back to PENDING review", changed.path("moderation_status").asString().equals("PENDING") && changed.path("main_image_ref").asString().equals(second));
        check("C04 the order placed earlier still shows the old image", get("/orders/" + order.id(), buyer.token()).path("items").get(0).path("image_ref_snapshot").asString().equals(url) && download(url).statusCode() == 200);
    }

    private static JsonNode find(JsonNode list, String id) {
        for (JsonNode n : list) if (n.path("id").asString().equals(id)) return n;
        throw new AssertionError("not found " + id);
    }
}
