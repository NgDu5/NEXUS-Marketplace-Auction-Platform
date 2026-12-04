package com.group04.platform.fulfillment.service;

import com.group04.platform.aftersales.service.CaseService;
import com.group04.platform.platform.integration.carrier.CarrierAdapter;
import com.group04.platform.platform.integration.carrier.GhnApi;
import com.group04.platform.platform.integration.carrier.GhnStatus;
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
import java.util.List;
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
@org.springframework.modulith.NamedInterface("api")
public class ShipmentService {
    private static final String CARRIER = "NEXUS_CARRIER_SIMULATOR";
    private static final org.slf4j.Logger LOG = org.slf4j.LoggerFactory.getLogger(ShipmentService.class);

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
    private final GhnApi ghn;
    private final boolean ghnMode;
    private final boolean demoAuto;
    private final int demoTransitSeconds, demoDeliveredSeconds;
    private final String ghnProviderMode, webhookToken;
    private final int syncMinutes;

    ShipmentService(ShipmentRepository shipments, OrderService orders, CarrierAdapter carrier, DemoSigner signer, Access access, AuditLog audit, RequestValidator validator, CaseService cases, Notifier notifier,
                    PlatformTransactionManager manager, PayoutControlService payoutControl, GhnApi ghn, @Value("${nexus.carrier.provider:simulator}") String carrierProvider, @Value("${nexus.carrier.ghn.mode:SANDBOX}") String ghnProviderMode,
                    @Value("${nexus.carrier.ghn.webhook-token:}") String webhookToken, @Value("${nexus.carrier.ghn.sync-minutes:10}") int syncMinutes, @Value("${nexus.simulator-enabled:false}") boolean simulator,
                    @Value("${nexus.carrier.demo-auto:false}") boolean demoAuto, @Value("${nexus.carrier.demo-transit-seconds:30}") int demoTransitSeconds, @Value("${nexus.carrier.demo-delivered-seconds:60}") int demoDeliveredSeconds) {
        this.payoutControl = payoutControl; this.ghn = ghn; this.ghnMode = carrierProvider.equalsIgnoreCase("ghn"); this.demoAuto = demoAuto; this.demoTransitSeconds = demoTransitSeconds; this.demoDeliveredSeconds = demoDeliveredSeconds; this.ghnProviderMode = ghnProviderMode.equalsIgnoreCase("LIVE") ? "LIVE" : "SANDBOX"; this.webhookToken = webhookToken; this.syncMinutes = syncMinutes;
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
        if (ghnMode) return createGhn(orderId, idempotencyKey);
        enabled();
        String outcome = body == null || body.outcome() == null ? "SUCCEEDED" : body.outcome();
        if (!Set.of("SUCCEEDED", "FAILED", "UNKNOWN").contains(outcome)) throw Failure.invalid("Kết quả vận đơn chưa hợp lệ.");
        if (!outcome.equals("SUCCEEDED")) access.require("SHIPPING.UPDATE_STATUS");
        String hash = Hashing.sha256(orderId + ":" + IdempotencyKey.require(idempotencyKey) + ":" + outcome);
        ShipmentView intent = tx.execute(s -> requestLabel(orderId, hash, CARRIER, "SIMULATED"));
        if (!intent.requestStatus().equals("INITIATED")) return intent;
        LabelResult result = carrier.createLabel(intent.requestReference(), outcome);
        return applyLabel(intent.id(), signer.sign(Canonical.json(result.payload())), result);
    }

    public EventApplied simulateEvent(UUID shipmentId, String idempotencyKey, CarrierEventRequest req) {
        enabled();
        access.require("SHIPPING.UPDATE_STATUS");
        validator.check(req);
        shipments.findSimulatable(shipmentId); // a LIVE carrier shipment moves only on the carrier's word; the simulator's and a staging (SANDBOX) shipment may be moved by hand for the demo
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

    private ShipmentView requestLabel(UUID orderId, String hash, String carrierCode, String providerMode) {
        var actor = access.writing("SHIPPING.CREATE_SHIPMENT");
        var order = orders.lock(orderId);
        if (!order.sellerId().equals(actor.id()) && !orders.isOperations(actor.id())) throw Failure.missing();
        var old = shipments.findByOrder(orderId);
        if (old != null) {
            if (old.requestHash().equals(hash)) return old;
            boolean sameCarrier = old.carrierCode().equals(carrierCode) && old.providerMode().equals(providerMode);
            // a refusal is final for that attempt only: the seller may try again. The carrier reference stays, so there is never a second carrier order.
            if (sameCarrier && old.requestStatus().equals("FAILED")) {
                requireShippable(orderId, order.status(), order.reviewOpen());
                shipments.reopen(old.id(), hash);
                audit.record("shipment-retry:" + hash, actor.id(), "SHIPMENT.REQUESTED", "Label attempt repeated after a refusal", AuditRef.order(orderId, "FAILED", "INITIATED").shipment(old.id()).because("Tạo lại vận đơn sau khi bị từ chối"));
                return shipments.find(old.id());
            }
            // an answer GHN never gave is asked again under the same reference (GHN deduplicates on it)
            if (sameCarrier && carrierCode.equals("GHN") && old.requestStatus().equals("UNKNOWN")) return old;
            throw Failure.conflict("IDEMPOTENCY_CONFLICT", "Đơn đã có yêu cầu vận đơn khác; dùng kết quả hiện tại.");
        }
        requireShippable(orderId, order.status(), order.reviewOpen());
        UUID id = UUID.randomUUID();
        var created = shipments.insertInitiated(id, orderId, "NX-S-" + id, hash, carrierCode, providerMode);
        audit.record("shipment-request:" + id, actor.id(), "SHIPMENT.REQUESTED", "SIMULATED label intent committed before adapter call", AuditRef.order(orderId, null, "INITIATED").shipment(id).because("Yêu cầu vận đơn mô phỏng"));
        return created;
    }

    private void requireShippable(UUID orderId, String status, boolean reviewOpen) {
        if (!Set.of("PAID", "PREPARING").contains(status) || reviewOpen) throw Failure.conflict("INVALID_STATE", "Vận đơn cần đơn đã trả tiền, không bị giữ đối soát.");
        payoutControl.requirePackingEvidence(orderId);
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
            shipments.updateLabel(shipmentId, outcome, outcome.equals("SUCCEEDED") ? result.tracking() : null, null);
            audit.record(labelEvent(current, outcome), access.actor().id(), "SHIPMENT.VERIFIED_LABEL", "SIMULATED " + outcome,
                AuditRef.order(orderId, current.requestStatus(), outcome).shipment(shipmentId).because(outcome.equals("SUCCEEDED") ? "Đã có mã vận đơn mô phỏng" : outcome.equals("UNKNOWN") ? "Kết quả tạo vận đơn chưa rõ; cần đối soát cùng reference" : "Tạo vận đơn thất bại xác định"));
            return shipments.find(shipmentId);
        });
    }

    // ---------------------------------------------------------------- GHN (nexus.carrier.provider=ghn)

    /** Creates the GHN order for the seller's shipment. The intent row is committed first, so a crash or a timeout never loses track of the request; a retry with the same key asks GHN again (it deduplicates on the client order code). */
    private ShipmentView createGhn(UUID orderId, String idempotencyKey) {
        String hash = Hashing.sha256(orderId + ":" + IdempotencyKey.require(idempotencyKey) + ":GHN");
        ShipmentView intent = tx.execute(s -> requestLabel(orderId, hash, "GHN", ghnProviderMode));
        if (!Set.of("INITIATED", "UNKNOWN").contains(intent.requestStatus())) return intent;
        var order = shipments.carrierOrder(orderId);
        int weight = 500;
        var names = ghn.resolve(order.province(), order.ward());
        var parcel = new GhnApi.Parcel(intent.requestReference(), order.recipientName(), order.recipientPhone(), order.deliveryAddress(), names.ward(), names.province(), weight, 20, 15, 10,
            Math.min(order.goods(), 5_000_000L), order.goods(), "Nexus " + order.orderNumber() + ". Lấy hàng: " + order.pickupName() + " " + order.pickupPhone() + " - " + order.pickupAddress(), order.items());
        try {
            // pick up at the seller's own pickup point when it has a structured address; an old free-text point falls back to the platform warehouse from the settings
            var pickup = order.pickupStreet() == null || order.pickupWard() == null || order.pickupProvince() == null ? null
                : new GhnApi.Pickup(order.pickupName(), order.pickupPhone(), order.pickupStreet(), order.pickupWard(), order.pickupProvince());
            var created = ghn.create(parcel, pickup);
            var done = finishGhn(intent.id(), "SUCCEEDED", created.orderCode(), null);
            if (demoAuto && ghnProviderMode.equals("SANDBOX")) {
                try { demoAdvance(done.id()); done = shipments.find(done.id()); } catch (RuntimeException later) { /* the job tries again on its next tick */ }
            }
            return done;
        } catch (GhnApi.Rejected rejected) {
            String why = reasonText(rejected.getMessage());
            LOG.warn("GHN refused shipment {} (HTTP {}): {}", intent.id(), rejected.httpStatus, why);
            return finishGhn(intent.id(), "FAILED", null, why);
        } catch (Failure notConfigured) {
            throw notConfigured;
        } catch (RuntimeException unknown) {
            LOG.warn("GHN gave no answer for shipment {}: {}", intent.id(), unknown.getMessage());
            return finishGhn(intent.id(), "UNKNOWN", null, null);
        }
    }

    /** The carrier's own words, on one line and short enough to store and show. */
    private static String reasonText(String message) {
        String text = message == null ? "" : message.replaceAll("[\\p{Cntrl}\\s]+", " ").strip();
        if (text.isEmpty()) return "GHN từ chối yêu cầu mà không nêu lý do.";
        return text.length() <= 300 ? text : text.substring(0, 299) + "…";
    }

    /** One audit entry per attempt and outcome: a repeated attempt has its own hash, so its result is not swallowed by the first one. */
    private static String labelEvent(ShipmentView current, String outcome) {
        return "label:" + current.id() + ":" + current.requestHash().substring(0, 16) + ":" + outcome;
    }

    private ShipmentView finishGhn(UUID shipmentId, String outcome, String tracking, String failureReason) {
        return tx.execute(s -> {
            UUID orderId = shipments.orderOf(shipmentId);
            orders.lock(orderId);
            var current = shipments.lock(shipmentId);
            if (current.requestStatus().equals("SUCCEEDED") || current.requestStatus().equals(outcome)) return current;
            shipments.updateLabel(shipmentId, outcome, outcome.equals("SUCCEEDED") ? tracking : null, failureReason);
            audit.record(labelEvent(current, outcome), access.actor().id(), "SHIPMENT.VERIFIED_LABEL", "GHN " + outcome + (tracking == null ? "" : " " + tracking),
                AuditRef.order(orderId, current.requestStatus(), outcome).shipment(shipmentId).because(outcome.equals("SUCCEEDED") ? "Đã tạo vận đơn GHN" : outcome.equals("UNKNOWN") ? "GHN chưa trả lời; thử lại cùng khóa để hỏi lại" : failureReason == null ? "GHN từ chối tạo vận đơn" : "GHN từ chối tạo vận đơn: " + failureReason));
            return shipments.find(shipmentId);
        });
    }

    /** GHN webhook. GHN lets the client configure a header, which carries our shared token; unknown orders are acknowledged and ignored so GHN does not retry them. */
    public EventApplied ghnWebhook(String tokenHeader, Map<String, Object> body) {
        if (!ghnMode) throw Failure.missing();
        if (webhookToken.isBlank() || tokenHeader == null || !java.security.MessageDigest.isEqual(Hashing.sha256(tokenHeader).getBytes(java.nio.charset.StandardCharsets.UTF_8), Hashing.sha256(webhookToken).getBytes(java.nio.charset.StandardCharsets.UTF_8)))
            throw new Failure(401, "BAD_WEBHOOK_TOKEN", "Webhook không hợp lệ.");
        String orderCode = String.valueOf(body.getOrDefault("OrderCode", "")), status = String.valueOf(body.getOrDefault("Status", "")), time = String.valueOf(body.getOrDefault("Time", ""));
        UUID shipment = orderCode.isBlank() ? null : shipments.findByTracking("GHN", orderCode);
        if (shipment == null) return new EventApplied(null, "UNKNOWN_ORDER");
        return applyGhn(shipment, status, parseTime(time), "GHN:" + orderCode + ":" + status + ":" + time);
    }

    private static Instant parseTime(String text) {
        try { return java.time.OffsetDateTime.parse(text).toInstant(); } catch (RuntimeException e) { /* try the next format */ }
        try { return Instant.parse(text); } catch (RuntimeException e) { return Instant.now(); }
    }

    /** Moves the shipment to the delivery state of a GHN status, one allowed step at a time (GHN may skip steps; the missing ones are applied first, a millisecond apart). */
    EventApplied applyGhn(UUID shipmentId, String ghnStatus, Instant at, String eventKey) {
        String target = GhnStatus.toDelivery(ghnStatus);
        if (ghnStatus != null && !ghnStatus.isBlank()) shipments.setCarrierStatus(shipmentId, ghnStatus);
        if (target == null) return new EventApplied(shipmentId, "IGNORED");
        return tx.execute(s -> {
            UUID orderId = shipments.orderOf(shipmentId);
            orders.lock(orderId);
            var current = shipments.lock(shipmentId);
            var path = GhnStatus.path(current.deliveryStatus(), target);
            String effect = path.isEmpty() ? "NO_CHANGE" : "STALE";
            for (int i = 0; i < path.size(); i++) {
                String state = path.get(i);
                Instant when = at.minusMillis(path.size() - 1 - i);
                effect = shipments.applyEvent(shipmentId, eventKey + ":" + state, state, when);
                if (effect.equals("APPLIED")) afterCarrierEvent(shipmentId, state);
            }
            shipments.touchSynced(shipmentId);
            return new EventApplied(shipmentId, effect);
        });
    }

    public List<UUID> dueForDemo() { return demoAuto && ghnMode && ghnProviderMode.equals("SANDBOX") ? shipments.dueForDemo(demoTransitSeconds, demoDeliveredSeconds) : List.of(); }

    /**
     * Demo only (nexus.carrier.demo-auto, SANDBOX shipments only): GHN's staging orders never move, so the platform plays the carrier. A shipment is picked up at once,
     * in transit after demo-transit-seconds and delivered after demo-delivered-seconds counted from the pickup (not from the request: a request refused and repeated later must not skip the journey), through the same path as a real GHN event.
     */
    public void demoAdvance(UUID shipmentId) {
        var shipment = shipments.find(shipmentId);
        if (!"GHN".equals(shipment.carrierCode()) || !"SANDBOX".equals(shipment.providerMode()) || shipment.trackingCode() == null) return;
        long age = Instant.now().getEpochSecond() - (shipment.handedOverAt() != null ? shipment.handedOverAt() : shipment.createdAt()).getEpochSecond();
        String status = switch (shipment.deliveryStatus()) {
            case "AWAITING_HANDOFF" -> "picked";
            case "HANDED_OVER" -> age >= demoTransitSeconds ? "delivering" : null;
            case "IN_TRANSIT" -> age >= demoDeliveredSeconds ? "delivered" : null;
            default -> null;
        };
        if (status != null) applyGhn(shipmentId, status, Instant.now(), "DEMO:" + shipmentId + ":" + status);
    }

    public List<UUID> dueForCarrierSync() { return ghnMode ? shipments.dueForCarrierSync("GHN", syncMinutes) : List.of(); }

    /** Safety net for a missed webhook: ask GHN for the order and apply what it says. */
    public void syncCarrier(UUID shipmentId) {
        var shipment = shipments.find(shipmentId);
        if (shipment.trackingCode() == null) return;
        var info = ghn.info(shipment.trackingCode());
        applyGhn(shipmentId, info.status(), Instant.now(), "GHN:" + shipment.trackingCode() + ":" + info.status() + ":sync:" + info.updatedDate());
    }

    private void enabled() { if (!simulator) throw Failure.missing(); }
}
