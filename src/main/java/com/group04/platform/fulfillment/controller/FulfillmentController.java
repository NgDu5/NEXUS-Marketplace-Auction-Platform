package com.group04.platform.fulfillment.controller;

import com.group04.platform.fulfillment.service.OperationsService;
import com.group04.platform.fulfillment.service.ShipmentService;
import com.group04.platform.fulfillment.dto.FulfillmentRequests.CarrierEventRequest;
import com.group04.platform.fulfillment.dto.FulfillmentRequests.ShipmentRequest;
import com.group04.platform.fulfillment.dto.FulfillmentResponses.AuditEntry;
import com.group04.platform.fulfillment.dto.FulfillmentResponses.EventApplied;
import com.group04.platform.fulfillment.dto.FulfillmentResponses.ExceptionRow;
import com.group04.platform.fulfillment.dto.FulfillmentResponses.OrderEvent;
import com.group04.platform.fulfillment.dto.FulfillmentResponses.Prepared;
import com.group04.platform.fulfillment.dto.FulfillmentResponses.ReconciliationPage;
import com.group04.platform.fulfillment.model.AuditFilter;
import com.group04.platform.orders.service.OrderService;
import com.group04.platform.orders.model.ShipmentView;
import com.group04.platform.platform.idempotency.Payload;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Chuẩn bị, vận đơn mô phỏng và hàng đợi ngoại lệ")
@RestController
@RequestMapping("/api/v1")
class FulfillmentController {
    private final ShipmentService shipments;
    private final OperationsService operations;
    private final OrderService orders;

    FulfillmentController(ShipmentService shipments, OperationsService operations, OrderService orders) { this.shipments = shipments; this.operations = operations; this.orders = orders; }

    @PostMapping("/seller/orders/{id}/prepare") Prepared prepare(@PathVariable UUID id) { return shipments.prepare(id); }

    @PostMapping({"/seller/orders/{id}/shipment", "/operations/orders/{id}/shipment"})
    ShipmentView create(@PathVariable UUID id, @RequestHeader("Idempotency-Key") String key, @RequestBody(required = false) ShipmentRequest body) { return shipments.create(id, key, body); }

    @GetMapping("/orders/{id}/shipment") ShipmentView shipment(@PathVariable UUID id) { return orders.shipment(id); }

    @PostMapping("/demo/shipments/{id}/events")
    EventApplied simulate(@PathVariable UUID id, @RequestHeader("Idempotency-Key") String key, @RequestBody CarrierEventRequest body) { return shipments.simulateEvent(id, key, body); }

    @PostMapping("/integrations/carrier/{carrier}/events")
    EventApplied carrierEvent(@PathVariable String carrier, @RequestHeader(value = "X-Demo-Signature", required = false) String signature, @RequestBody Map<String, Object> body) {
        return shipments.carrierCallback(carrier, signature, body);
    }

    @PostMapping("/integrations/carrier/GHN/webhook")
    EventApplied ghnWebhook(@RequestHeader(value = "X-Nexus-Webhook-Token", required = false) String token, @RequestBody Map<String, Object> body) { return shipments.ghnWebhook(token, body); }

    @PostMapping("/operations/shipments/{id}/reconcile")
    Object reconcile(@PathVariable UUID id, @RequestHeader("Idempotency-Key") String key, @RequestBody Map<String, Object> body) { return shipments.reconcile(id, key, new Payload(body)); }

    @GetMapping("/operations/exceptions") List<ExceptionRow> exceptions(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "100") int size) { return operations.exceptions(page, size); }

    @GetMapping("/operations/reconciliation")
    ReconciliationPage reconciliation(@RequestParam(defaultValue = "all") String kind, @RequestParam(required = false) String q,
                                       @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "30") int size) {
        return operations.reconciliation(kind, q, page, size);
    }

    @GetMapping("/operations/orders/{id}/events") List<OrderEvent> orderEvents(@PathVariable UUID id) { return operations.orderEvents(id); }

    @GetMapping("/operations/audit")
    List<AuditEntry> audit(@RequestParam(required = false) String action, @RequestParam(required = false) String q,
                           @RequestParam(required = false) String actor, @RequestParam(required = false) Instant since,
                           @RequestParam(required = false) Instant until, @RequestParam(required = false) String scopes,
                           @RequestParam(defaultValue = "false") boolean excludeScopes, @RequestParam(required = false) String labelActions,
                           @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "100") int size) {
        return operations.audit(new AuditFilter(action, q, actor, since, until, scopes, excludeScopes, labelActions), page, size);
    }
}
