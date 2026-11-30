package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.List;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/** A buyer attaches photos to a complaint by uploading them, instead of pasting links; only the buyer of the order can upload for it and only their own photos can be attached. */
class ComplaintEvidenceUploadTest extends NexusScenario {
    private static final byte[] PNG = Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==");

    private Placed deliveredOrder(Account seller, Account buyer, String label) {
        Placed order = paidOrder(seller.token(), buyer.token(), label, 1);
        var ship = handOver(seller.token(), order.id());
        carrier(ship.path("id").asString(), "DELIVERED");
        return order;
    }

    @Test
    void aBuyerUploadsPhotosForTheirOwnComplaint() {
        var seller = newSeller("ce-seller");
        var buyer = newBuyer("ce-buyer");
        var other = newBuyer("ce-other");
        Placed order = deliveredOrder(seller, buyer, "ce1");
        Placed theirs = deliveredOrder(seller, other, "ce2");

        Resp up = upload("/orders/" + order.id() + "/complaint-evidence", buyer.token(), "hop-mop.png", "image/png", PNG);
        String url = up.body().path("url").asString();
        check("CE01 the buyer of the order uploads a photo and gets a link to it", up.status() == 200 && url.startsWith("/api/v1/media/"), up.status() + " " + up.body());
        check("CE02 another buyer cannot upload for this order, a seller has no right to, and a non-image is refused", upload("/orders/" + order.id() + "/complaint-evidence", other.token(), "a.png", "image/png", PNG).status() == 404
            && upload("/orders/" + order.id() + "/complaint-evidence", seller.token(), "a.png", "image/png", PNG).status() == 403
            && upload("/orders/" + order.id() + "/complaint-evidence", buyer.token(), "ghi-chu.png", "image/png", "just text".getBytes(StandardCharsets.UTF_8)).status() == 422);

        String foreign = upload("/orders/" + theirs.id() + "/complaint-evidence", other.token(), "x.png", "image/png", PNG).body().path("url").asString();
        check("CE03 a photo uploaded by someone else cannot be attached to my complaint", raw("POST", "/orders/" + order.id() + "/complaints", buyer.token(), of("kind", "DAMAGED", "description", "Hộp bị móp, sản phẩm xước", "evidence", List.of(foreign)), null, null).status() == 422);

        JsonNode complaint = post("/orders/" + order.id() + "/complaints", buyer.token(), of("kind", "DAMAGED", "description", "Hộp bị móp, sản phẩm xước", "evidence", List.of(url)));
        check("CE04 the uploaded photo is part of the complaint and the staff see it", complaint.path("evidence").size() == 1 && complaint.path("evidence").get(0).path("ref").asString().equals(url), complaint.toString());
    }

    @Test
    void aBuyerMayAttachPhotosToARequestToCancelAPaidOrder() {
        var seller = newSeller("ce3-seller");
        var buyer = newBuyer("ce3-buyer");
        var other = newBuyer("ce3-other");
        Placed order = paidOrder(seller.token(), buyer.token(), "ce3a", 1);
        Placed bare = paidOrder(seller.token(), buyer.token(), "ce3b", 1);
        Placed foreignOrder = paidOrder(seller.token(), other.token(), "ce3c", 1);

        String url = upload("/orders/" + order.id() + "/complaint-evidence", buyer.token(), "chung-minh.png", "image/png", PNG).body().path("url").asString();
        String foreign = upload("/orders/" + foreignOrder.id() + "/complaint-evidence", other.token(), "x.png", "image/png", PNG).body().path("url").asString();
        check("CE10 a photo of someone else cannot go with my request to cancel", raw("POST", "/orders/" + order.id() + "/cancel-request", buyer.token(), of("reason", "Đặt nhầm sản phẩm", "evidence", List.of(foreign)), null, null).status() == 422);
        check("CE11 more than five photos are refused", raw("POST", "/orders/" + order.id() + "/cancel-request", buyer.token(), of("reason", "Đặt nhầm sản phẩm", "evidence", List.of(url, url, url, url, url, url)), null, null).status() == 422);
        check("CE12 a link that is not an uploaded or bundled photo is refused", raw("POST", "/orders/" + order.id() + "/cancel-request", buyer.token(), of("reason", "Đặt nhầm sản phẩm", "evidence", List.of("http://example.com/a.png")), null, null).status() == 422);

        JsonNode request = post("/orders/" + order.id() + "/cancel-request", buyer.token(), of("reason", "Đặt nhầm sản phẩm, đây là ảnh đơn đặt", "evidence", List.of(url)));
        check("CE13 the photo is part of the request to cancel, and the buyer sees it", request.path("evidence").size() == 1 && request.path("evidence").get(0).path("ref").asString().equals(url), request.toString());
        String caseId = request.path("header").path("id").asString("");
        JsonNode seen = get("/operations/cases/" + (caseId.isEmpty() ? request.path("id").asString() : caseId), admin());
        check("CE14 the staff who decide see the photo as the buyer's", seen.path("evidence").size() == 1 && seen.path("evidence").get(0).path("side").asString().equals("BUYER"), seen.toString());

        JsonNode plain = post("/orders/" + bare.id() + "/cancel-request", buyer.token(), of("reason", "Không còn nhu cầu mua nữa"));
        check("CE15 photos are optional: a request with none is accepted as before", plain.path("evidence").size() == 0);
    }
}
