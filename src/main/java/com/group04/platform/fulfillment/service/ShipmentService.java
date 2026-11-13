package com.group04.platform.fulfillment.service;

import com.group04.platform.aftersales.service.CaseService;
import com.group04.platform.platform.integration.carrier.CarrierAdapter;
import com.group04.platform.platform.integration.carrier.LabelResult;
import com.group04.platform.fulfillment.dto.FulfillmentRequests.CarrierEvent;
import com.group04.platform.fulfillment.dto.FulfillmentRequests.CarrierEventRequest;
import com.group04.platform.fulfillment.dto.FulfillmentRequests.LabelOutcomeRequest;
import com.group04.platform.fulfillment.dto.FulfillmentRequests.ShipmentRequest;
import com.group04.platform.fulfillment.dto.FulfillmentResponses.EventApplied;
import com.group04.platform.fulfillment.dto.FulfillmentResponses.Prepared;
import com.group04.platform.fulfillment.repository.ShipmentRepository;
import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.orders.service.OrderService;
import com.group04.platform.orders.service.PayoutControlService;
import com.group04.platform.orders.model.ShipmentView;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.audit.AuditRef;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.crypto.DemoSigner;
import com.group04.platform.platform.crypto.Hashing;
import com.group04.platform.platform.idempotency.Canonical;
import com.group04.platform.platform.idempotency.IdempotencyKey;
import com.group04.platform.platform.idempotency.Payload;
import com.group04.platform.platform.validation.RequestValidator;
import com.group04.platform.platform.validation.Text;
import java.time.Instant;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

/** Coordinates shipment preparation, carrier events, and order handoff updates. */
@Service
public class ShipmentService {
    private static final String CARRIER = "NEXUS_CARRIER_SIMULATOR";

    private final ShipmentRepository shipments;
    private final OrderService orders;
    private final CarrierAdapter carrier;
    private final DemoSigner signer;
    private final Access access;
    private final AuditLog audit;
    private final RequestValidator validator;
    private final CaseService cases;
    private final Notifier notifier;
    private final PayoutControlService payoutControl;
    private final TransactionTemplate tx;
    private final boolean simulator;

    ShipmentService(ShipmentRepository shipments, OrderService orders, CarrierAdapter carrier, DemoSigner signer, Access access, AuditLog audit, RequestValidator validator, CaseService cases, Notifier notifier,
                    PlatformTransactionManager manager, PayoutControlService payoutControl, @Value("${nexus.simulator-enabled:false}") boolean simulator) {
        this.payoutControl = payoutControl;
        this.shipments = shipments; this.orders = orders; this.carrier = carrier; this.signer = signer; this.access = access; this.audit = audit; this.validator = validator; this.cases = cases; this.notifier = notifier;
        this.tx = new TransactionTemplate(manager); this.simulator = simulator;
    }

    @Transactional
    public Prepared prepare(UUID orderId) {
        var actor = access.writing("ORDER.PREPARE");
        var order = orders.lock(orderId);
        if (!order.sellerId().equals(actor.id())) throw Failure.missing();
        if (!Set.of("PAID", "PREPARING").contains(order.status())) throw Failure.conflict("INVALID_STATE", "Chỉ chuẩn bị đơn đã trả tiền.");
        if (order.reviewOpen()) throw Failure.conflict("PAYMENT_REVIEW_REQUIRED", "Đơn cần đối soát tiền.");
        if (order.status().equals("PAID")) {
            orders.markPreparing(orderId);
            audit.record("prepare:" + orderId, actor.id(), "ORDER.PREPARING", "Seller started preparation", AuditRef.order(orderId, "PAID", "PREPARING").because("Người bán bắt đầu chuẩn bị hàng"));
        }
        return new Prepared(orderId, "PREPARING");
    }

    public ShipmentView create(UUID orderId, String idempotencyKey, ShipmentRequest body) {
        enabled();
        String outcome = body == null || body.outcome() == null ? "SUCCEEDED" : body.outcome();
        if (!Set.of("SUCCEEDED", "FAILED", "UNKNOWN").contains(outcome)) throw Failure.invalid("Kết quả vận đơn chưa hợp lệ.");
        if (!outcome.equals("SUCCEEDED")) access.require("SHIPPING.UPDATE_STATUS");
        String hash = Hashing.sha256(orderId + ":" + IdempotencyKey.require(idempotencyKey) + ":" + outcome);
        ShipmentView intent = tx.execute(s -> requestLabel(orderId, hash));
        if (!intent.requestStatus().equals("INITIATED")) return intent;
        LabelResult result = carrier.createLabel(intent.requestReference(), outcome);
        return applyLabel(intent.id(), signer.sign(Canonical.json(result.payload())), result);
    }

    public EventApplied simulateEvent(UUID shipmentId, String idempotencyKey, CarrierEventRequest req) {
        enabled();
        access.require("SHIPPING.UPDATE_STATUS");
        validator.check(req);
        String eventKey = CARRIER + ":SIMULATED:" + shipmentId + ":" + IdempotencyKey.require(idempotencyKey);
        Instant first = shipments.firstEventTime(eventKey, shipmentId);
        String at = req.eventAt() != null ? req.eventAt() : first != null ? first.toString() : nextEventTime(shipmentId).toString();
        Map<String, Object> receipt = Map.of("shipmentId", shipmentId.toString(), "eventKey", eventKey, "status", req.status(), "eventAt", at);
        return carrierCallback(CARRIER, signer.sign(Canonical.json(receipt)), receipt);
    }

    private Instant nextEventTime(UUID shipmentId) {
        Instant now = Instant.now(), last = shipments.lastEventAt(shipmentId);
        return last != null && !now.isAfter(last) ? last.plusNanos(1_000) : now;
    }

    public EventApplied carrierCallback(String carrierCode, String signature, Map<String, Object> rawBody) {
        enabled();
        if (!carrierCode.equals(CARRIER)) throw Failure.invalid("Carrier chưa tích hợp.");
        signer.verify(Canonical.json(rawBody), signature);
        CarrierEvent event = new Payload(rawBody).as(CarrierEvent.class);
        validator.check(event);
        UUID id = Text.uuid(event.shipmentId());
        if (!Set.of("HANDED_OVER", "IN_TRANSIT", "DELIVERED", "DELIVERY_FAILED").contains(event.status())) throw Failure.invalid("Sự kiện vận chuyển chưa hỗ trợ.");
        Instant at = Instant.parse(event.eventAt());
        if (!event.eventKey().startsWith(carrierCode + ":SIMULATED:" + id + ":")) throw Failure.invalid("Namespace sự kiện không đúng.");
        return tx.execute(s -> {
            String effect = shipments.applyEvent(id, event.eventKey(), event.status(), at);
            if (effect.equals("APPLIED")) afterCarrierEvent(id, event.status());
            return new EventApplied(id, effect);
        });
    }

    private void afterCarrierEvent(UUID shipmentId, String status) {
        UUID orderId = shipments.orderOf(shipmentId);
        var head = orders.headline(orderId);
        UUID[] parties = orders.partiesOf(orderId);
        switch (status) {
            case "HANDED_OVER", "IN_TRANSIT" -> notifier.notify(parties[0], "ORDER_SHIPPED", "ORDER", orderId, "Đơn " + head.orderNumber() + " đang được giao", "Đơn vị vận chuyển đã nhận hàng của người bán.", "shipment:" + shipmentId + ":shipped");
            case "DELIVERED" -> {
                notifier.notify(parties[0], "ORDER_DELIVERED", "ORDER", orderId, "Đơn " + head.orderNumber() + " đã được giao", "Hãy kiểm tra hàng rồi bấm \"Đã nhận hàng\", hoặc báo sự cố trong 3 ngày. Sau thời hạn này đơn tự hoàn tất.", "shipment:" + shipmentId + ":delivered:buyer");
                notifier.notify(parties[1], "ORDER_DELIVERED", "ORDER", orderId, "Đơn " + head.orderNumber() + " đã giao thành công", "Đơn hoàn tất khi người mua xác nhận hoặc hết thời hạn khiếu nại.", "shipment:" + shipmentId + ":delivered:seller");
            }
            case "DELIVERY_FAILED" -> cases.openSystemCase(orderId, "DELIVERY_FAILURE", "Giao hàng thất bại cho đơn " + head.orderNumber() + ": cần xác minh hàng hoàn về và quyết định hoàn tiền");
            default -> { }
        }
    }

    public Object reconcile(UUID shipmentId, String idempotencyKey, Payload body) {
        enabled();
        access.require("SHIPPING.UPDATE_STATUS");
        if (body.raw().containsKey("status")) return simulateEvent(shipmentId, idempotencyKey, body.as(CarrierEventRequest.class));
        LabelOutcomeRequest req = body.as(LabelOutcomeRequest.class);
        validator.check(req);
        if (!Set.of("SUCCEEDED", "FAILED").contains(req.outcome())) throw Failure.invalid("Đối soát vận đơn cần kết quả cuối.");
        var shipment = shipments.findSimulated(shipmentId);
        LabelResult result = carrier.queryLabel(shipment.requestReference(), req.outcome());
        return applyLabel(shipmentId, signer.sign(Canonical.json(result.payload())), result);
    }

    private ShipmentView requestLabel(UUID orderId, String hash) {
        var actor = access.writing("SHIPPING.CREATE_SHIPMENT");
        var order = orders.lock(orderId);
        if (!order.sellerId().equals(actor.id()) && !orders.isOperations(actor.id())) throw Failure.missing();
        var old = shipments.findByOrder(orderId);
        if (old != null) {
            if (!old.requestHash().equals(hash)) throw Failure.conflict("IDEMPOTENCY_CONFLICT", "Đơn đã có yêu cầu vận đơn khác; dùng kết quả hiện tại.");
            return old;
        }
        if (!Set.of("PAID", "PREPARING").contains(order.status()) || order.reviewOpen()) throw Failure.conflict("INVALID_STATE", "Vận đơn cần đơn đã trả tiền, không bị giữ đối soát.");
        payoutControl.requirePackingEvidence(orderId);
        UUID id = UUID.randomUUID();
        var created = shipments.insertInitiated(id, orderId, "NX-S-" + id, hash);
        audit.record("shipment-request:" + id, actor.id(), "SHIPMENT.REQUESTED", "SIMULATED label intent committed before adapter call", AuditRef.order(orderId, null, "INITIATED").shipment(id).because("Yêu cầu vận đơn mô phỏng"));
        return created;
    }

    private ShipmentView applyLabel(UUID shipmentId, String signature, LabelResult result) {
        signer.verify(Canonical.json(result.payload()), signature);
        return tx.execute(s -> {
            UUID orderId = shipments.orderOf(shipmentId);
            orders.lock(orderId);
            var current = shipments.lock(shipmentId);
            if (!current.requestReference().equals(result.reference())) throw Failure.invalid("Vận đơn không khớp reference.");
            if (current.requestStatus().equals("SUCCEEDED") || current.requestStatus().equals(result.outcome())) return current;
            String outcome = result.outcome();
            shipments.updateLabel(shipmentId, outcome, outcome.equals("SUCCEEDED") ? result.tracking() : null);
            audit.record("label:" + shipmentId + ":" + outcome, access.actor().id(), "SHIPMENT.VERIFIED_LABEL", "SIMULATED " + outcome,
                AuditRef.order(orderId, current.requestStatus(), outcome).shipment(shipmentId).because(outcome.equals("SUCCEEDED") ? "Đã có mã vận đơn mô phỏng" : outcome.equals("UNKNOWN") ? "Kết quả tạo vận đơn chưa rõ; cần đối soát cùng reference" : "Tạo vận đơn thất bại xác định"));
            return shipments.find(shipmentId);
        });
    }

    private void enabled() { if (!simulator) throw Failure.missing(); }
}
