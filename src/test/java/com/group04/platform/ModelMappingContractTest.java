package com.group04.platform;

import static java.util.Map.of;
import static org.assertj.core.api.Assertions.assertThat;

import com.group04.platform.support.NexusScenario;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class ModelMappingContractTest extends NexusScenario {
    private static List<String> keys(JsonNode node) { var out = new ArrayList<String>(); node.propertyNames().forEach(out::add); return out.stream().sorted().toList(); }

    @Test
    void notificationInboxKeepsItsExactShape() {
        var seller = newSeller("m01-seller");
        JsonNode inbox = get("/me/notifications", seller.token());
        assertThat(inbox.size()).isGreaterThan(0);
        JsonNode first = inbox.get(0);
        check("M01 a notification has exactly id, kind, entity_type, entity_id, title, body, created_at, read_at", keys(first).equals(List.of("body", "created_at", "entity_id", "entity_type", "id", "kind", "read_at", "title")));
        check("M01 unread: read_at is null and the type of every field is as before", first.path("read_at").isNull() && first.path("id").isString() && first.path("created_at").isString() && !first.path("title").asString().isBlank());
        JsonNode marked = post("/me/notifications/" + first.path("id").asString() + "/read", seller.token(), null);
        check("M01 marking it read returns the same shape with read_at set", keys(marked).equals(keys(first)) && !marked.path("read_at").isNull() && marked.path("id").asString().equals(first.path("id").asString()));
        check("M01 the unread filter and the counters still work", get("/me/notifications?unread=true", seller.token()).size() == inbox.size() - 1 && get("/me/notifications/unread-count", seller.token()).path("unread").asInt() == inbox.size() - 1);
    }

    @Test
    void operationsViewsKeepTheirExactShapes() {
        String support = support();
        var seller = newSeller("m02-seller");
        var buyer = newBuyer("m02-buyer");
        var p = product(seller.token(), category(), "m02", 2);
        Placed order = checkout(buyer.token(), p.id());
        JsonNode attempt = paid(buyer.token(), support, order.id());
        Map<String, Object> extra = map("reference", attempt.path("merchant_reference").asString(), "amount", attempt.path("requested_amount").asString(), "status", "SUCCEEDED",
            "transactionId", "SIM-EXTRA-M02-" + run, "eventAt", Instant.now().toString());
        raw("POST", "/integrations/payment/NEXUS_PAYMENT_SIMULATOR/callback", null, extra, null, of("X-Demo-Signature", signature(extra)));

        JsonNode queue = get("/operations/exceptions?size=200", support);
        JsonNode mine = null;
        for (JsonNode e : queue) if (e.path("id").asString().equals(order.id())) mine = e;
        check("M02 the order under review is in the exception queue", mine != null);
        check("M02 an exception row has exactly the nine keys and the right values", keys(mine).equals(List.of("delivery_status", "id", "order_number", "payment_id", "payment_review_status", "payment_status", "request_status", "shipment_id", "status"))
            && mine.path("payment_review_status").asString().equals("REQUIRED") && mine.path("status").asString().equals("PAID") && mine.path("payment_status").asString().equals("SUCCEEDED")
            && mine.path("payment_id").asString().equals(attempt.path("id").asString()) && mine.path("shipment_id").isNull() && mine.path("order_number").asString().equals(order.order().path("order_number").asString()));

        JsonNode events = get("/operations/orders/" + order.id() + "/events", support);
        check("M02 the order timeline has entries", events.size() > 0);
        for (JsonNode e : events) check("M02 a timeline entry has exactly the eleven keys and never an actor id", keys(e).equals(List.of("action", "actor_kind", "actor_role", "auction_event", "id", "new_state", "occurred_at", "old_state", "payment_event", "reason", "shipment_event")));
        check("M02 the actor is reduced to SYSTEM / BUYER / SELLER / OPERATIONS and the flags are booleans", events.valueStream().allMatch((e) -> List.of("SYSTEM", "BUYER", "SELLER", "OPERATIONS").contains(e.path("actor_role").asString()) && e.path("payment_event").isBoolean() && e.path("shipment_event").isBoolean() && e.path("auction_event").isBoolean()));
        check("M02 the payment events carry payment_event=true", events.valueStream().anyMatch((e) -> e.path("payment_event").asBoolean()));

        JsonNode audit = get("/operations/audit?size=5&page=0", admin());
        List<String> auditKeys = List.of("action", "actor_id", "actor_kind", "actor_name", "auction_id", "details", "id", "new_state",
            "occurred_at", "old_state", "order_id", "order_number", "payment_id", "product_id", "reason", "shipment_id");
        check("M02 the audit page has 5 entries with the audit response fields", audit.size() == 5 && audit.valueStream().allMatch(e -> keys(e).equals(auditKeys)));
        JsonNode orderAudit = get("/operations/audit?action=PAYMENT.EXTRA_CAPTURE&q=" + order.id(), admin());
        check("M02 the extra capture audit links its order and payment and exposes its reason", orderAudit.size() == 1
            && orderAudit.get(0).path("order_id").asString().equals(order.id())
            && orderAudit.get(0).path("payment_id").asString().equals(attempt.path("id").asString())
            && orderAudit.get(0).path("order_number").asString().equals(order.order().path("order_number").asString())
            && !orderAudit.get(0).path("reason").asString().isBlank());
        JsonNode filtered = get("/operations/audit?action=PAYMENT.&size=20", admin());
        check("M02 the action prefix filter and ordering (newest first) are unchanged", filtered.size() > 0 && filtered.valueStream().allMatch((e) -> e.path("action").asString().startsWith("PAYMENT."))
            && java.util.stream.IntStream.range(1, filtered.size()).allMatch((i) -> Instant.parse(filtered.get(i - 1).path("occurred_at").asString()).compareTo(Instant.parse(filtered.get(i).path("occurred_at").asString())) >= 0));
        check("M02 only staff can read them", raw("GET", "/operations/exceptions", buyer.token(), null, null, null).status() == 403 && raw("GET", "/operations/audit", support, null, null, null).status() == 403);
    }
}
