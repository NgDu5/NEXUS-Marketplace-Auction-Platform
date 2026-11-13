package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** The GHN carrier against a local stand-in for the GHN API (the real one needs the owner's staging token and shop id). */
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_CLASS) // its background jobs (GHN sync, demo carrier) must stop with the class, or they keep touching the shared database during the timing-sensitive tests
class GhnCarrierTest extends NexusScenario {
    private static final JsonMapper JSON = JsonMapper.builder().build();
    private static final HttpServer GHN;
    private static final Map<String, JsonNode> CREATED = new ConcurrentHashMap<>();   // client_order_code -> request body
    private static final Map<String, String> CODE_OF = new ConcurrentHashMap<>();     // client_order_code -> GHN order code
    private static final Map<String, String> STATUS = new ConcurrentHashMap<>();      // GHN order code -> status served by /detail
    private static final AtomicInteger MODE = new AtomicInteger(200);                 // what /create answers next
    private static final AtomicInteger SEQ = new AtomicInteger(1000);
    private static volatile boolean headersOk = true;
    private static final java.util.concurrent.atomic.AtomicReference<JsonNode> PREVIEW = new java.util.concurrent.atomic.AtomicReference<>(); // the last fee preview GHN received
    private static volatile boolean previewDown = false;

    static {
        try {
            GHN = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        } catch (IOException e) { throw new IllegalStateException(e); }
        GHN.createContext("/shiip/public-api/v2/shipping-order/create", (ex) -> {
            headersOk &= "test-token".equals(ex.getRequestHeaders().getFirst("Token")) && "4242".equals(ex.getRequestHeaders().getFirst("ShopId"));
            JsonNode body = JSON.readTree(new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            int mode = MODE.get();
            String answer;
            int status = mode;
            if (mode == 200) {
                String client = body.path("client_order_code").asString();
                CREATED.putIfAbsent(client, body);
                String code = CODE_OF.computeIfAbsent(client, (c) -> "GHN" + SEQ.incrementAndGet());
                STATUS.putIfAbsent(code, "ready_to_pick");
                answer = "{\"code\":200,\"message\":\"Success\",\"data\":{\"order_code\":\"" + code + "\",\"total_fee\":22000,\"expected_delivery_time\":\"2026-11-08T10:00:00Z\"}}";
            } else answer = "{\"code\":" + mode + ",\"code_message_value\":\"simulated GHN answer " + mode + "\"}";
            byte[] bytes = answer.getBytes(StandardCharsets.UTF_8);
            ex.getResponseHeaders().add("Content-Type", "application/json");
            ex.sendResponseHeaders(status, bytes.length);
            ex.getResponseBody().write(bytes);
            ex.close();
        });
        GHN.createContext("/shiip/public-api/v2/shipping-order/preview", (ex) -> {
            PREVIEW.set(JSON.readTree(new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8)));
            if (previewDown) { byte[] no = "{\"code\":500}".getBytes(StandardCharsets.UTF_8); ex.sendResponseHeaders(500, no.length); ex.getResponseBody().write(no); ex.close(); return; }
            reply(ex, "{\"code\":200,\"message\":\"Success\",\"data\":{\"order_code\":\"\",\"total_fee\":47500,\"expected_delivery_time\":\"2026-11-08T10:00:00Z\"}}");
        });
        GHN.createContext("/shiip/public-api/v2/shipping-order/detail", (ex) -> {
            String q = ex.getRequestURI().getQuery();
            String code = q == null ? "" : q.replace("order_code=", "");
            String answer = "{\"code\":200,\"message\":\"Success\",\"data\":{\"status\":\"" + STATUS.getOrDefault(code, "ready_to_pick") + "\",\"updated_date\":\"2026-11-05T10:00:00Z\"}}";
            byte[] bytes = answer.getBytes(StandardCharsets.UTF_8);
            ex.getResponseHeaders().add("Content-Type", "application/json");
            ex.sendResponseHeaders(200, bytes.length);
            ex.getResponseBody().write(bytes);
            ex.close();
        });
        GHN.createContext("/shiip/public-api/v3/master-data/province/all", (ex) -> reply(ex, "{\"code\":200,\"data\":[{\"_id\":1,\"name\":\"Hà Nội\",\"extension_names\":[]},{\"_id\":79,\"name\":\"Hồ Chí Minh\",\"extension_names\":[\"Thành phố Hồ Chí Minh\",\"TP.HCM\"]}]}"));
        GHN.createContext("/shiip/public-api/v3/master-data/ward/all-by-province-id", (ex) -> reply(ex, ex.getRequestURI().getQuery().contains("province_id=79")
            ? "{\"code\":200,\"data\":[{\"_id\":7902,\"name\":\"Sài Gòn\",\"extension_names\":[]},{\"_id\":7901,\"name\":\"Bến Nghé\",\"extension_names\":[\"Phường Bến Nghé\"]}]}" : "{\"code\":200,\"data\":null}"));
        GHN.start();
    }

    private static void reply(com.sun.net.httpserver.HttpExchange ex, String answer) throws IOException {
        byte[] bytes = answer.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().add("Content-Type", "application/json");
        ex.sendResponseHeaders(200, bytes.length);
        ex.getResponseBody().write(bytes);
        ex.close();
    }

    @DynamicPropertySource
    static void ghn(DynamicPropertyRegistry r) {
        r.add("nexus.carrier.provider", () -> "ghn");
        r.add("nexus.carrier.ghn.base-url", () -> "http://127.0.0.1:" + GHN.getAddress().getPort());
        r.add("nexus.carrier.ghn.token", () -> "test-token");
        r.add("nexus.carrier.ghn.shop-id", () -> "4242");
        r.add("nexus.carrier.ghn.webhook-token", () -> "hook-secret");
        r.add("nexus.carrier.ghn.sync-minutes", () -> "0");
        r.add("nexus.carrier.ghn.from-name", () -> "Kho Nexus");
        r.add("nexus.carrier.ghn.from-phone", () -> "0900000020");
        r.add("nexus.carrier.ghn.from-address", () -> "12 Le Loi");
        r.add("nexus.carrier.ghn.from-ward", () -> "Phường Sài Gòn");
        r.add("nexus.carrier.ghn.from-province", () -> "Hồ Chí Minh");
    }

    private Resp webhook(String token, Map<String, Object> body) {
        return raw("POST", "/integrations/carrier/GHN/webhook", null, body, null, token == null ? null : Map.of("X-Nexus-Webhook-Token", token));
    }

    private Map<String, Object> event(String orderCode, String status, String time) { return of("OrderCode", orderCode, "Status", status, "Time", time, "Type", "switch_status"); }

    private String orderStatus(String id) { return sql("select status from orders where id='" + id + "'"); }

    @Test
    void ghnCreatesTheOrderAndItsWebhookDrivesTheDelivery() {
        var seller = newSeller("g1-seller");
        var buyer = newBuyer("g1-buyer");
        Placed order = paidOrder(seller.token(), buyer.token(), "g1", 2);
        post("/seller/orders/" + order.id() + "/prepare", seller.token(), null);
        String key = key();
        JsonNode ship = post("/seller/orders/" + order.id() + "/shipment", seller.token(), null, key);
        String code = ship.path("tracking_code").asString();
        check("G01 the shipment is a GHN sandbox shipment with GHN's order code as tracking code", ship.path("carrier_code").asString().equals("GHN") && ship.path("provider_mode").asString().equals("SANDBOX")
            && ship.path("request_status").asString().equals("SUCCEEDED") && code.startsWith("GHN") && ship.path("delivery_status").asString().equals("AWAITING_HANDOFF"), ship.toString());
        JsonNode sent = CREATED.get(ship.path("request_reference").asString());
        check("G01 GHN received the receiver, the declared value and the items, with the Token and ShopId headers", sent != null && headersOk && sent.path("to_name").asString().contains("g1-buyer")
            && sent.path("insurance_value").asLong() == 120000 && sent.path("items").size() == 1 && sent.path("is_new_to_address").asBoolean() && sent.path("cod_amount").asLong() == 0, String.valueOf(sent));
        check("G01 the province and the ward are sent with GHN's own spelling (the address book says 'Thành phố Hồ Chí Minh' / 'Phường Bến Nghé')", sent != null && sent.path("to_province_name").asString().equals("Hồ Chí Minh") && sent.path("to_ward_name").asString().equals("Bến Nghé"), String.valueOf(sent));
        check("G01 the platform pickup point is sent with GHN's spelling of its ward and province", sent != null && sent.path("from_name").asString().equals("Kho Nexus") && sent.path("from_ward_name").asString().equals("Sài Gòn") && sent.path("from_province_name").asString().equals("Hồ Chí Minh") && sent.path("is_new_from_address").asBoolean(), String.valueOf(sent));
        check("G01 repeating the request with the same key returns the same shipment and creates nothing new", post("/seller/orders/" + order.id() + "/shipment", seller.token(), null, key).path("id").asString().equals(ship.path("id").asString()) && CREATED.size() >= 1);

        check("G01 a webhook without the right token is refused (401)", webhook("wrong", event(code, "picked", "2026-11-05T10:00:00Z")).status() == 401 && webhook(null, event(code, "picked", "2026-11-05T10:00:00Z")).status() == 401);
        check("G01 an unknown GHN order is acknowledged and ignored", webhook("hook-secret", event("NOPE1", "picked", "2026-11-05T10:00:00Z")).body().path("effect").asString().equals("UNKNOWN_ORDER"));
        check("G01 'ready_to_pick' changes nothing", webhook("hook-secret", event(code, "ready_to_pick", "2026-11-05T10:00:00Z")).body().path("effect").asString().equals("IGNORED"));
        Resp picked = webhook("hook-secret", event(code, "picked", "2026-11-05T10:05:00Z"));
        check("G01 'picked' hands the parcel over and the order is IN_DELIVERY", picked.status() == 200 && picked.body().path("effect").asString().equals("APPLIED") && orderStatus(order.id()).equals("IN_DELIVERY"));
        check("G01 the same event again changes nothing", !webhook("hook-secret", event(code, "picked", "2026-11-05T10:05:00Z")).body().path("effect").asString().equals("APPLIED") && orderStatus(order.id()).equals("IN_DELIVERY"));
        check("G01 'delivering' moves it on the road", webhook("hook-secret", event(code, "delivering", "2026-11-05T11:00:00Z")).body().path("effect").asString().equals("APPLIED")
            && get("/orders/" + order.id() + "/shipment", seller.token()).path("delivery_status").asString().equals("IN_TRANSIT"));
        check("G01 'delivered' completes the delivery and the buyer is told to confirm", webhook("hook-secret", event(code, "delivered", "2026-11-05T12:00:00Z")).body().path("effect").asString().equals("APPLIED")
            && orderStatus(order.id()).equals("DELIVERED"));
        check("G01 an older event arriving late is stale and cannot undo it", !webhook("hook-secret", event(code, "delivering", "2026-11-05T09:00:00Z")).body().path("effect").asString().equals("APPLIED") && orderStatus(order.id()).equals("DELIVERED"));
        post("/orders/" + order.id() + "/confirm-receipt", buyer.token(), null);
        check("G01 the buyer confirms and the order completes", orderStatus(order.id()).equals("COMPLETED"));
    }

    @Test
    void ghnMayJumpAheadAndAFailedDeliveryOpensACase() {
        var seller = newSeller("g2-seller");
        var buyer = newBuyer("g2-buyer");
        Placed order = paidOrder(seller.token(), buyer.token(), "g2", 2);
        post("/seller/orders/" + order.id() + "/prepare", seller.token(), null);
        String code = post("/seller/orders/" + order.id() + "/shipment", seller.token(), null, key()).path("tracking_code").asString();
        check("G02 a first event 'delivering' passes through HANDED_OVER and lands IN_TRANSIT", webhook("hook-secret", event(code, "delivering", "2026-11-05T10:00:00Z")).body().path("effect").asString().equals("APPLIED")
            && get("/orders/" + order.id() + "/shipment", seller.token()).path("delivery_status").asString().equals("IN_TRANSIT") && orderStatus(order.id()).equals("IN_DELIVERY"));
        check("G02 'delivery_fail' marks the delivery failed", webhook("hook-secret", event(code, "delivery_fail", "2026-11-05T14:00:00Z")).body().path("effect").asString().equals("APPLIED")
            && get("/orders/" + order.id() + "/shipment", seller.token()).path("delivery_status").asString().equals("DELIVERY_FAILED"));
        check("G02 and a delivery-failure case is opened for staff", sql("select count(*) from order_cases where order_id='" + order.id() + "' and case_type='DELIVERY_FAILURE'").equals("1"));
        check("G02 later return events do not change a final state", !webhook("hook-secret", event(code, "returned", "2026-11-06T10:00:00Z")).body().path("effect").asString().equals("APPLIED"));
    }

    @Test
    void ghnAnswersAreNeverGuessed() {
        var seller = newSeller("g3-seller");
        var buyer = newBuyer("g3-buyer");
        Placed rejected = paidOrder(seller.token(), buyer.token(), "g3a", 2);
        post("/seller/orders/" + rejected.id() + "/prepare", seller.token(), null);
        MODE.set(400);
        JsonNode failed = post("/seller/orders/" + rejected.id() + "/shipment", seller.token(), null, key());
        check("G03 when GHN refuses, the shipment request is FAILED and has no tracking code", failed.path("request_status").asString().equals("FAILED") && failed.path("tracking_code").isNull());
        MODE.set(200);

        Placed unknown = paidOrder(seller.token(), buyer.token(), "g3b", 2);
        post("/seller/orders/" + unknown.id() + "/prepare", seller.token(), null);
        String key = key();
        MODE.set(500);
        JsonNode lost = post("/seller/orders/" + unknown.id() + "/shipment", seller.token(), null, key);
        check("G03 when GHN does not answer properly the outcome is UNKNOWN, not guessed", lost.path("request_status").asString().equals("UNKNOWN"));
        MODE.set(200);
        JsonNode retried = post("/seller/orders/" + unknown.id() + "/shipment", seller.token(), null, key);
        check("G03 retrying with the same key asks GHN again and settles it", retried.path("id").asString().equals(lost.path("id").asString()) && retried.path("request_status").asString().equals("SUCCEEDED") && retried.path("tracking_code").asString().startsWith("GHN"));
    }

    @Test
    void aMissedWebhookIsCaughtByTheSafetyNetSync() {
        var seller = newSeller("g4-seller");
        var buyer = newBuyer("g4-buyer");
        Placed order = paidOrder(seller.token(), buyer.token(), "g4", 2);
        post("/seller/orders/" + order.id() + "/prepare", seller.token(), null);
        String code = post("/seller/orders/" + order.id() + "/shipment", seller.token(), null, key()).path("tracking_code").asString();
        STATUS.put(code, "delivered");
        eventually(() -> get("/orders/" + order.id() + "/shipment", seller.token()), n -> n.path("delivery_status").asString().equals("DELIVERED"), 40);
        check("G04 without any webhook the sync reads 'delivered' from GHN and completes the delivery", orderStatus(order.id()).equals("DELIVERED"));
    }

    @Test
    void aStagingShipmentMayBeMovedByHandForTheDemoButALiveOneOnlyByTheCarrier() {
        var seller = newSeller("g5-seller");
        var buyer = newBuyer("g5-buyer");
        Placed order = paidOrder(seller.token(), buyer.token(), "g5", 2);
        post("/seller/orders/" + order.id() + "/prepare", seller.token(), null);
        JsonNode ship = post("/seller/orders/" + order.id() + "/shipment", seller.token(), null, key());
        String id = ship.path("id").asString();
        check("G05 on the GHN staging gateway (SANDBOX) staff may simulate a carrier event for the demo", raw("POST", "/demo/shipments/" + id + "/events", support(), of("status", "HANDED_OVER"), key(), null).status() == 200
            && get("/orders/" + order.id() + "/shipment", seller.token()).path("delivery_status").asString().equals("HANDED_OVER"));
        Placed liveOrder = paidOrder(seller.token(), buyer.token(), "g5live", 2);
        post("/seller/orders/" + liveOrder.id() + "/prepare", seller.token(), null);
        String live = java.util.UUID.randomUUID().toString();
        exec(tpl("insert into shipments(id,order_id,carrier_code,provider_mode,request_reference,request_hash,tracking_code,request_status,delivery_status) values('{id}','{o}','GHN','LIVE','NX-S-{id}',repeat('a',64),'GHNLIVE{n}','SUCCEEDED','AWAITING_HANDOFF')", "id", live, "o", liveOrder.id(), "n", live.substring(0, 6)));
        check("G05 a LIVE shipment cannot be moved by a simulated event", raw("POST", "/demo/shipments/" + live + "/events", support(), of("status", "HANDED_OVER"), key(), null).status() == 404
            && sql("select delivery_status from shipments where id='" + live + "'").equals("AWAITING_HANDOFF"));
    }

    @Test
    void theBuyerPaysGhnsOwnPriceFromTheSellersPickupPointAndGhnPicksUpThere() {
        var seller = newSeller("g6-seller");
        var buyer = newBuyer("g6-buyer");
        JsonNode pickup = post("/me/pickup-addresses", seller.token(), of("label", "Kho Q1", "contactName", "Kho Q1", "contactPhone", "0900000031", "provinceCode", "HCM", "wardCode", "HCM-001", "streetLine", "25 Nguyen Hue"));
        check("G06 a pickup point takes province, ward and street like the buyer's address book, and the full text is built from them", pickup.path("address_line").asString().equals("25 Nguyen Hue, Phường Bến Nghé, Thành phố Hồ Chí Minh")
            && pickup.path("ward_name").asString().equals("Phường Bến Nghé") && pickup.path("street_line").asString().equals("25 Nguyen Hue"), pickup.toString());
        check("G06 a ward that does not belong to the province is refused", raw("POST", "/me/pickup-addresses", seller.token(), of("label", "Sai", "contactName", "Sai", "contactPhone", "0900000032", "provinceCode", "HCM", "wardCode", "ZZZ-999", "streetLine", "1 Nguyen Hue"), null, null).status() == 422);
        check("G06 a pickup point with neither the structured address nor a text is refused", raw("POST", "/me/pickup-addresses", seller.token(), of("label", "Rong", "contactName", "Rong", "contactPhone", "0900000033"), null, null).status() == 422);
        raw("PUT", "/me/pickup-addresses/" + pickup.path("id").asString() + "/default", seller.token(), null, key(), null);

        var product = product(seller.token(), category(), "g6", 3);
        var body = checkoutBody(buyer.token(), product.id(), 1);
        previewDown = false;
        JsonNode quote = post("/checkout/quote", buyer.token(), body);
        JsonNode preview = PREVIEW.get();
        check("G06 the quote carries GHN's price, not the flat fee", quote.path("shippingFee").asString().equals("47500") && quote.path("mode").asString().equals("GHN"), quote.toString());
        check("G06 GHN was asked from the seller's pickup point to the buyer's address, with its own spelling", preview != null && preview.path("from_address").asString().equals("25 Nguyen Hue") && preview.path("from_phone").asString().equals("0900000031")
            && preview.path("from_ward_name").asString().equals("Bến Nghé") && preview.path("from_province_name").asString().equals("Hồ Chí Minh") && preview.path("to_province_name").asString().equals("Hồ Chí Minh"), String.valueOf(preview));

        body.put("quoteReference", quote.path("quoteReference").asString());
        String tampered = quote.path("quoteReference").asString().replaceFirst("[.]47500[.]", ".1000.");
        var cheat = new java.util.LinkedHashMap<>(body); cheat.put("quoteReference", tampered);
        check("G06 a quote whose fee was edited is refused", raw("POST", "/checkout", buyer.token(), cheat, key(), null).status() == 409);
        Placed order = new Placed(post("/checkout", buyer.token(), body, key()), body, key());
        check("G06 the order charges exactly the quoted fee", sql("select shipping_fee from orders where id='" + order.id() + "'").equals("47500")
            && sql("select total_amount - shipping_fee from orders where id='" + order.id() + "'").equals(sql("select sum(unit_price_snapshot*quantity) from order_items where order_id='" + order.id() + "'")));
        paid(buyer.token(), support(), order.id());
        post("/seller/orders/" + order.id() + "/prepare", seller.token(), null);
        JsonNode ship = post("/seller/orders/" + order.id() + "/shipment", seller.token(), null, key());
        JsonNode sent = CREATED.get(ship.path("request_reference").asString());
        check("G06 GHN picks the parcel up at the seller's pickup point, not at the platform warehouse", sent != null && sent.path("from_address").asString().equals("25 Nguyen Hue") && sent.path("from_name").asString().equals("Kho Q1")
            && sent.path("from_ward_name").asString().equals("Bến Nghé"), String.valueOf(sent));

        previewDown = true;
        JsonNode estimate = post("/checkout/quote", buyer.token(), checkoutBody(buyer.token(), product(seller.token(), category(), "g6b", 2).id(), 1));
        previewDown = false;
        check("G06 when GHN cannot answer, the quote falls back to the flat fee and says it is an estimate", estimate.path("shippingFee").asString().equals("30000") && estimate.path("mode").asString().equals("ESTIMATE"), estimate.toString());
    }
}
