package com.group04.platform;

import com.group04.platform.support.NexusScenario;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import tools.jackson.databind.JsonNode;

/** The demo carrier: GHN staging orders never move, so with nexus.carrier.demo-auto the platform plays the carrier for SANDBOX shipments only. */
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_CLASS) // its background jobs (GHN sync, demo carrier) must stop with the class, or they keep touching the shared database during the timing-sensitive tests
class GhnDemoAutoTest extends NexusScenario {
    private static final HttpServer GHN;
    private static final AtomicInteger SEQ = new AtomicInteger(5000);

    static {
        try { GHN = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0); } catch (IOException e) { throw new IllegalStateException(e); }
        GHN.createContext("/shiip/public-api/v2/shipping-order/create", (ex) -> reply(ex, "{\"code\":200,\"data\":{\"order_code\":\"DEMO" + SEQ.incrementAndGet() + "\",\"total_fee\":22000}}"));
        GHN.createContext("/shiip/public-api/v2/shipping-order/preview", (ex) -> reply(ex, "{\"code\":200,\"data\":{\"total_fee\":21000}}"));
        GHN.createContext("/shiip/public-api/v2/shipping-order/detail", (ex) -> reply(ex, "{\"code\":200,\"data\":{\"status\":\"ready_to_pick\",\"updated_date\":\"2026-11-06T10:00:00Z\"}}"));
        GHN.start();
    }

    private static void reply(com.sun.net.httpserver.HttpExchange ex, String answer) throws IOException {
        ex.getRequestBody().readAllBytes();
        byte[] bytes = answer.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().add("Content-Type", "application/json");
        ex.sendResponseHeaders(200, bytes.length);
        ex.getResponseBody().write(bytes);
        ex.close();
    }

    @DynamicPropertySource
    static void props(DynamicPropertyRegistry r) {
        r.add("nexus.carrier.provider", () -> "ghn");
        r.add("nexus.carrier.ghn.base-url", () -> "http://127.0.0.1:" + GHN.getAddress().getPort());
        r.add("nexus.carrier.ghn.token", () -> "test-token");
        r.add("nexus.carrier.ghn.shop-id", () -> "4242");
        r.add("nexus.carrier.ghn.webhook-token", () -> "hook-secret");
        r.add("nexus.carrier.ghn.sync-minutes", () -> "1000"); // the sync safety net stays out of this test
        r.add("nexus.carrier.demo-auto", () -> "true");
        r.add("nexus.carrier.demo-transit-seconds", () -> "3");
        r.add("nexus.carrier.demo-delivered-seconds", () -> "6");
    }

    private String orderStatus(String id) { return sql("select status from orders where id='" + id + "'"); }

    @Test
    void aSandboxShipmentIsPickedAtOnceThenTravelsAndIsDeliveredOnItsOwn() {
        var seller = newSeller("d1-seller");
        var buyer = newBuyer("d1-buyer", "26740");
        Placed order = paidOrder(seller.token(), buyer.token(), "d1", 2);
        post("/seller/orders/" + order.id() + "/prepare", seller.token(), null);
        JsonNode ship = post("/seller/orders/" + order.id() + "/shipment", seller.token(), null, key());
        check("D01 the GHN shipment is created and is already handed over to the carrier", ship.path("carrier_code").asString().equals("GHN") && ship.path("provider_mode").asString().equals("SANDBOX")
            && ship.path("delivery_status").asString().equals("HANDED_OVER") && ship.path("carrier_status").asString().equals("picked"), ship.toString());
        check("D01 the order is IN_DELIVERY at once", orderStatus(order.id()).equals("IN_DELIVERY"));
        eventually(() -> get("/orders/" + order.id() + "/shipment", buyer.token()), n -> n.path("delivery_status").asString().equals("IN_TRANSIT"), 30);
        check("D01 after the first delay it is in transit and the carrier status says delivering", get("/orders/" + order.id() + "/shipment", buyer.token()).path("carrier_status").asString().equals("delivering"));
        eventually(() -> get("/orders/" + order.id() + "/shipment", buyer.token()), n -> n.path("delivery_status").asString().equals("DELIVERED"), 40);
        check("D01 after the second delay it is delivered and the order waits for the buyer to confirm", orderStatus(order.id()).equals("DELIVERED")
            && get("/orders/" + order.id() + "/shipment", buyer.token()).path("carrier_status").asString().equals("delivered"));
        post("/orders/" + order.id() + "/confirm-receipt", buyer.token(), null);
        check("D01 the buyer still confirms receipt by hand and the order completes", orderStatus(order.id()).equals("COMPLETED"));
    }

    @Test
    void anOldRequestStillTakesTheWholeJourneyFromItsPickup() {
        var seller = newSeller("d3-seller");
        var buyer = newBuyer("d3-buyer", "26740");
        Placed order = paidOrder(seller.token(), buyer.token(), "d3", 2);
        post("/seller/orders/" + order.id() + "/prepare", seller.token(), null);
        String old = java.util.UUID.randomUUID().toString();
        // a request made yesterday (the demo was off, or the first attempt was refused) that only now has a label
        exec("insert into shipments(id,order_id,carrier_code,provider_mode,request_reference,request_hash,tracking_code,request_status,delivery_status,created_at) values('" + old + "','" + order.id() + "','GHN','SANDBOX','NX-S-" + old + "',repeat('c',64),'DEMOOLD" + old.substring(0, 6) + "','SUCCEEDED','AWAITING_HANDOFF',now()-interval '1 day')");
        eventually(() -> get("/orders/" + order.id() + "/shipment", buyer.token()), n -> n.path("delivery_status").asString().equals("DELIVERED"), 40);
        check("D03 it is delivered no sooner than the delivery delay after the pickup", sql("select (delivered_at - handed_over_at >= interval '5 seconds')::text from shipments where id='" + old + "'").equals("true"),
            sql("select (delivered_at - handed_over_at)::text from shipments where id='" + old + "'"));
    }

    @Test
    void aLiveShipmentIsNeverMovedByTheDemoDriver() {
        var seller = newSeller("d2-seller");
        var buyer = newBuyer("d2-buyer", "26740");
        Placed order = paidOrder(seller.token(), buyer.token(), "d2", 2);
        post("/seller/orders/" + order.id() + "/prepare", seller.token(), null);
        String live = java.util.UUID.randomUUID().toString();
        exec("insert into shipments(id,order_id,carrier_code,provider_mode,request_reference,request_hash,tracking_code,request_status,delivery_status) values('" + live + "','" + order.id() + "','GHN','LIVE','NX-S-" + live + "',repeat('a',64),'GHNLIVE" + live.substring(0, 6) + "','SUCCEEDED','AWAITING_HANDOFF')");
        sleep(9000);
        check("D02 a LIVE shipment stays where the carrier left it", sql("select delivery_status from shipments where id='" + live + "'").equals("AWAITING_HANDOFF"));
    }

}
