package com.group04.platform;

import com.group04.platform.support.NexusScenario;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class DossierTest extends NexusScenario {
    private static final byte[] PHOTO = Base64.getDecoder().decode(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==");

    @Test
    void declarationsAreReviewedPrivatelyAndFrozenForTheBuyer() {
        var seller = newSeller("dossier-seller");
        var buyer = newBuyer("dossier-buyer");
        var stranger = newBuyer("dossier-other");
        String ceramic = category("CERAMICS");
        String photo = upload("/seller/media", seller.token(), "sample.png", "image/png", PHOTO).body().path("url").asString();
        String id = post("/seller/products", seller.token(), map(
            "categoryId", ceramic, "title", "Bình gốm " + run, "description", "Bình gốm nghiệm thu",
            "status", "ACTIVE", "price", "300000", "initialQuantity", 1, "image", photo), key()).path("id").asString();
        String dossier = "/seller/products/" + id + "/dossier";
        String publication = "/products/" + id + "/dossier";
        String review = "/operations/moderation/products/" + id;
        String document = upload(dossier + "/evidence", seller.token(), "evidence.png", "image/png", PHOTO).body().path("id").asString();
        var declaration = map("revision", 0, "material", "Gốm", "dimensions", "18 cm",
            "conditionDescription", "Vết xước ở miệng bình", "photos", Map.of("front", photo, "base", photo), "evidenceIds", List.of(document));
        put(dossier, seller.token(), declaration);
        check("private document is hidden on the ordinary media route", raw("GET", "/media/" + document, null, null, null, null).status() == 404);
        check("declaration is unavailable before product approval", raw("GET", publication, null, null, null, null).status() == 404);
        post("/seller/products/" + id + "/submit", seller.token(), null);
        post(review + "/dossier/check", support(), map("revision", 1));
        post(review + "/approve", support(), map("reason", ""));
        var published = get(publication, null);
        check("public dossier shows check and count while withholding document metadata",
            published.hasNonNull("checkedAt") && published.path("evidenceCount").asInt() == 1 && !published.has("evidenceIds"));

        String order = checkout(buyer.token(), id).id();
        declaration.put("revision", 1);
        declaration.put("conditionDescription", "Mô tả mới sau khi đặt đơn");
        var next = put(dossier, seller.token(), declaration);
        check("editing starts a fresh moderation and evidence review",
            next.path("revision").asInt() == 2 && !next.hasNonNull("checkedAt") && raw("GET", publication, null, null, null, null).status() == 404);
        check("stale seller edit is rejected", raw("PUT", dossier, seller.token(), declaration, null, null).status() == 409);
        post(review + "/approve", admin(), map("reason", ""));
        String archive = "/orders/" + order + "/dossiers";
        var archived = get(archive, buyer.token()).get(0).path("dossier");
        check("buyer receives the historical description and no private document IDs",
            archived.path("revision").asInt() == 1 && archived.path("conditionDescription").asString().equals("Vết xước ở miệng bình")
                && archived.hasNonNull("checkedAt") && !archived.has("evidenceIds"));
        check("operations can locate the historical document and an unrelated buyer cannot view the order",
            get(archive, support()).get(0).path("dossier").path("evidenceIds").get(0).asString().equals(document)
                && raw("GET", archive, stranger.token(), null, null, null).status() == 404);
    }

    @Test
    void cameraAppraisalTracksThePublishedRevisionAndProtectsTheSerialNumber() {
        var seller = newSeller("camera-dossier");
        var buyer = newBuyer("camera-buyer");
        var otherSeller = newSeller("camera-other");
        String photo = upload("/seller/media", seller.token(), "camera.png", "image/png", PHOTO).body().path("url").asString();
        String cameraCategory = category("CAMERAS");
        var product = map("categoryId", cameraCategory, "title", "Máy ảnh " + run, "description", "Máy ảnh nghiệm thu",
            "status", "ACTIVE", "price", "390000", "initialQuantity", 2, "image", photo);
        String id = post("/seller/products", seller.token(), product, key()).path("id").asString();
        String sellerProduct = "/seller/products/" + id;
        String dossier = sellerProduct + "/dossier";
        String requests = dossier + "/appraisals";
        String publication = "/products/" + id + "/dossier";
        String moderation = "/operations/moderation/products/" + id;
        String queue = "/operations/moderation/dossier-appraisals";
        String document = upload(dossier + "/evidence", seller.token(), "serial.png", "image/png", PHOTO).body().path("id").asString();
        var declaration = map("revision", 0, "material", "Kim loại", "dimensions", "14 cm", "conditionDescription", "Máy đã qua sử dụng",
            "photos", Map.of("front", photo, "base", photo), "evidenceIds", List.of(document), "serialNumber", "NEX-573120",
            "bodyCondition", "Thân có xước nhẹ", "lensCondition", "Ống kính không trầy");
        req("PUT", dossier, seller.token(), declaration, null, 422);
        declaration.put("cameraModel", "Nexus Camera 77");
        int revision = put(dossier, seller.token(), declaration).path("revision").asInt();
        req("POST", requests, seller.token(), map("revision", revision), null, 409);
        post(sellerProduct + "/submit", seller.token(), null);
        post(moderation + "/dossier/check", support(), map("revision", revision));
        post(moderation + "/approve", support(), null);
        var published = get(publication, null);
        check("public camera fields expose a masked identifier and no document IDs",
            published.path("serialNumber").asString().equals("••••3120") && published.path("cameraModel").asString().equals("Nexus Camera 77")
                && !published.has("appraisal") && !published.has("evidenceIds"));
        check("camera seller sees their full identifier", get(dossier, seller.token()).path("serialNumber").asString().equals("NEX-573120"));
        req("GET", requests, otherSeller.token(), null, null, 404);
        req("GET", queue, buyer.token(), null, null, 403);
        var requestBody = map("revision", revision);
        var request = post(requests, seller.token(), requestBody);
        String appraisalId = request.path("id").asString();
        check("seller request retries preserve the same work item without private staff details",
            post(requests, seller.token(), requestBody).path("id").asString().equals(appraisalId) && !request.has("dossier"));
        boolean queued = false;
        for (var row : get(queue, support())) {
            if (row.path("id").asString().equals(appraisalId)) {
                queued = row.path("categoryCode").asString().equals("CAMERAS")
                    && row.path("dossier").path("evidenceIds").get(0).asString().equals(document);
            }
        }
        check("staff receives the frozen declaration and evidence metadata", queued);

        String staffRequest = queue + "/" + appraisalId;
        var result = map("outcome", "INCONCLUSIVE", "note", "Ảnh hiện có chưa đủ để kết luận về nguồn gốc.");
        req("POST", staffRequest + "/complete", support(), result, null, 409);
        var accepted = post(staffRequest + "/claim", support(), null);
        check("claim records the processing state", accepted.path("status").asString().equals("IN_REVIEW") && accepted.hasNonNull("claimedBy"));
        req("POST", staffRequest + "/claim", admin(), null, null, 409);
        req("POST", staffRequest + "/complete", admin(), result, null, 409);
        var completed = post(staffRequest + "/complete", support(), result);
        check("staff completion retries preserve the result",
            completed.equals(post(staffRequest + "/complete", support(), result))
                && get(publication, null).path("appraisal").path("outcome").asString().equals("INCONCLUSIVE"));

        String order = checkout(buyer.token(), id).id();
        String archive = "/orders/" + order + "/dossiers";
        check("checkout alone does not reveal the full identifier",
            get(archive, buyer.token()).get(0).path("dossier").path("serialNumber").asString().equals("••••3120"));
        paid(buyer.token(), support(), order);

        for (var candidate : get("/seller/products", seller.token())) {
            if (candidate.path("id").asString().equals(id)) product.put("version", candidate.path("version").asInt());
        }
        product.remove("initialQuantity");
        product.put("categoryId", category());
        var changed = patch(sellerProduct, seller.token(), product);
        product.put("categoryId", cameraCategory);
        product.put("version", changed.path("version").asInt());
        patch(sellerProduct, seller.token(), product);
        declaration.put("bodyCondition", "Thân đã vệ sinh lại");
        int nextRevision = put(dossier, seller.token(), declaration).path("revision").asInt();
        post(moderation + "/approve", support(), null);
        check("category changes cannot reuse a revision or reattach an old result",
            nextRevision > revision && !get(publication, null).has("appraisal"));
        req("POST", requests, seller.token(), requestBody, null, 409);
        var archived = get(archive, buyer.token()).get(0).path("dossier");
        check("paid buyer sees the original serial number and appraisal without evidence metadata",
            archived.path("serialNumber").asString().equals("NEX-573120") && archived.path("revision").asInt() == revision
                && archived.path("appraisal").path("outcome").asString().equals("INCONCLUSIVE") && !archived.has("evidenceIds"));
    }

    @Test
    void cameraLotKeepsItsPublishedDossierWhenAnAppraisalFinishesLater() {
        var seller = newSeller("camera-lot");
        String cameraCategory = category("CAMERAS");
        String photo = upload("/seller/media", seller.token(), "camera-lot.png", "image/png", PHOTO).body().path("url").asString();
        var attributes = map("year", "1978", "freshness", "Tốt (80–95%)", "origin", "Nhật Bản", "papers", "Không có giấy tờ",
            "brand", "Nexus", "model", "Nexus Camera 78", "lens", "Ống kính sạch");
        String id = post("/seller/products", seller.token(), map("categoryId", cameraCategory, "title", "Máy ảnh đấu giá " + run,
            "description", "Máy ảnh dùng để nghiệm thu", "status", "ACTIVE", "saleMode", "AUCTION", "estimatedValue", "500000",
            "initialQuantity", 1, "image", photo, "attributes", attributes), key()).path("id").asString();
        String product = "/seller/products/" + id;
        var declaration = map("revision", 0, "material", "Kim loại", "dimensions", "14 cm", "conditionDescription", "Có nắp ống kính",
            "photos", Map.of("front", photo, "base", photo), "evidenceIds", List.of(), "serialNumber", "ABC-573018", "cameraModel", "Nexus Camera 78",
            "bodyCondition", "Thân có xước nhẹ");
        int revision = put(product + "/dossier", seller.token(), declaration).path("revision").asInt();
        post(product + "/submit", seller.token(), null);
        post("/operations/moderation/products/" + id + "/approve", support(), null);
        var event = post("/operations/auction-events/demo", admin(), map("durationMinutes", 10, "startsInSeconds", 480));
        var draft = post("/seller/auctions", seller.token(), map("productId", id, "eventId", event.path("id").asString(),
            "startingPrice", "500000", "increment", "50000"), key());
        String lot = draft.path("id").asString();
        post("/seller/auctions/" + lot + "/schedule", seller.token(), null);
        String lotDossier = "/auctions/" + lot + "/dossier";
        var frozen = get(lotDossier, null);
        check("public auction snapshot masks the camera serial number",
            frozen.path("revision").asInt() == revision && frozen.path("serialNumber").asString().equals("••••3018"));

        String appraisalId = post(product + "/dossier/appraisals", seller.token(), map("revision", revision)).path("id").asString();
        String staff = "/operations/moderation/dossier-appraisals/" + appraisalId;
        post(staff + "/claim", support(), null);
        post(staff + "/complete", support(), map("outcome", "CONSISTENT", "note", "Mô tả tình trạng phù hợp với ảnh đã nộp."));
        check("late appraisal leaves the frozen auction dossier intact",
            frozen.equals(get(lotDossier, null)) && get("/products/" + id + "/dossier", null).has("appraisal"));
    }

    private String category(String code) {
        for (var category : get("/categories", null)) {
            if (category.path("code").asString().equals(code)) return category.path("id").asString();
        }
        throw new AssertionError("Missing category: " + code);
    }
}
