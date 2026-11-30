package com.group04.platform.payments.service;

import com.group04.platform.orders.model.LockedOrder;
import com.group04.platform.orders.service.OrderService;
import com.group04.platform.payments.dto.OutcomeRequest;
import com.group04.platform.payments.dto.PaymentResponses.EventResult;
import com.group04.platform.payments.dto.PaymentResponses.ExtraCapture;
import com.group04.platform.payments.dto.PaymentResponses.ReturnCheck;
import com.group04.platform.payments.dto.PaymentResponses.ReviewDetail;
import com.group04.platform.payments.dto.PaymentResponses.ReviewResolved;
import com.group04.platform.payments.dto.PaymentResponses.Started;
import com.group04.platform.payments.dto.ProviderEvent;
import com.group04.platform.payments.dto.ReviewResolveRequest;
import com.group04.platform.payments.model.LocatedPayment;
import com.group04.platform.payments.model.SandboxAttempt;
import com.group04.platform.payments.repository.PaymentRepository;
import com.group04.platform.payments.repository.WalletRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.audit.AuditRef;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.crypto.DemoSigner;
import com.group04.platform.platform.crypto.Hashing;
import com.group04.platform.platform.idempotency.Canonical;
import com.group04.platform.platform.idempotency.IdempotencyKey;
import com.group04.platform.platform.idempotency.Payload;
import com.group04.platform.platform.integration.payment.PaymentAdapter;
import com.group04.platform.platform.integration.payment.PaymentMode;
import com.group04.platform.platform.integration.payment.ProviderReceipt;
import com.group04.platform.platform.integration.vnpay.VnpayAdapter;
import com.group04.platform.platform.validation.RequestValidator;
import com.group04.platform.platform.validation.Vnd;
import com.group04.platform.platform.web.ClientAddress;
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

@Service
@org.springframework.modulith.NamedInterface("api")
public class PaymentService {
    private static final String PROVIDER = "NEXUS_PAYMENT_SIMULATOR";

    private final PaymentRepository payments;
    private final OrderService orders;
    private final PaymentAdapter adapter;
    private final DemoSigner signer;
    private final Access access;
    private final AuditLog audit;
    private final RequestValidator validator;
    private final VnpayAdapter vnpay;
    private final WalletService wallets;
    private final PackagePaymentService packages;
    private final WalletRepository walletRepo;
    private final TransactionTemplate tx;
    private final PaymentMode mode;
    private final boolean confirmOnReturn;

    PaymentService(PaymentRepository payments, OrderService orders, PaymentAdapter adapter, DemoSigner signer, Access access, AuditLog audit, RequestValidator validator, VnpayAdapter vnpay,
                   WalletService wallets, PackagePaymentService packages, WalletRepository walletRepo, PlatformTransactionManager manager, PaymentMode mode,
                   @org.springframework.beans.factory.annotation.Value("${nexus.payment.vnpay.confirm-on-return:false}") boolean confirmOnReturn) {
        this.payments = payments; this.orders = orders; this.adapter = adapter; this.signer = signer; this.access = access; this.audit = audit; this.validator = validator; this.vnpay = vnpay; this.wallets = wallets; this.packages = packages; this.walletRepo = walletRepo;
        this.tx = new TransactionTemplate(manager); this.mode = mode; this.confirmOnReturn = confirmOnReturn;
    }

    @Transactional
    public Started start(UUID orderId, String idempotencyKey, String method) {
        var actor = access.writing("PAYMENT.START");
        if (!Set.of("WALLET", "VNPAY").contains(method)) throw Failure.invalid("Phương thức thanh toán chỉ là WALLET hoặc VNPAY.");
        var order = orders.lock(orderId);
        if (!order.buyerId().equals(actor.id())) throw Failure.missing();
        IdempotencyKey.require(idempotencyKey);
        orders.retireLegacySimulations(orderId);
        var previous = payments.findByRequestKey(orderId, idempotencyKey);
        if (previous != null) {
            String stored = previous.providerMode().equals("WALLET") ? "WALLET" : "VNPAY";
            if (!stored.equals(method)) throw Failure.conflict("IDEMPOTENCY_CONFLICT", "Khóa này đã dùng cho thanh toán bằng " + (stored.equals("WALLET") ? "ví" : "VNPAY") + "; muốn đổi phương thức hãy dùng khóa mới (chỉ được khi không còn lần thanh toán đang mở).");
            return previous.providerMode().equals("SANDBOX") ? previous.withUrl(resumeUrl(previous.merchantReference(), orderId, order.totalAmount(), payments.initiatedAt(previous.id()), order.paymentDueAt())) : previous;
        }
        if (!order.awaitingPayment() || order.paymentDueAt().isBefore(Instant.now())) throw Failure.conflict("INVALID_STATE", "Đơn không còn nhận yêu cầu thanh toán mới.");
        if (payments.hasOpenAttempt(orderId, mode.sandbox())) throw Failure.conflict("PAYMENT_UNKNOWN", "Đang có lần thanh toán cần đối soát; không tạo lần thu mới.");
        UUID payment = UUID.randomUUID();
        int number = payments.nextAttemptNumber(orderId);
        if (method.equals("WALLET")) return wallets.payOrder(actor.id(), order, number, idempotencyKey);
        if (mode.sandbox()) return startSandbox(actor.id(), orderId, order.totalAmount(), payment, number, idempotencyKey, order.paymentDueAt());
        var started = payments.insertPending(payment, orderId, number, idempotencyKey, Hashing.sha256("pay|" + orderId + "|VNPAY|" + idempotencyKey), "NX-P-" + payment, order.totalAmount());
        audit.record("payment-start:" + payment, actor.id(), "PAYMENT.START", "SIMULATED provider intent; no real money", AuditRef.order(orderId, null, "PENDING").payment(payment).because("Lần thanh toán mô phỏng #" + number));
        return started;
    }

    /**
     * Reopens the VNPAY gateway of a pending sandbox attempt by its immutable id, whatever Idempotency-Key created it: same reference, same original creation time and window (so the deadline is
     * never extended), a freshly signed link. Only the Buyer of the order; only while the attempt is PENDING, the order awaits payment and the window is open.
     */
    @Transactional
    public Started resume(UUID paymentId) {
        var actor = access.writing("PAYMENT.START");
        var sandbox = payments.sandbox(paymentId);
        if (sandbox == null) throw Failure.missing();
        var order = orders.lock(sandbox.orderId());
        if (!order.buyerId().equals(actor.id())) throw Failure.missing();
        String status = payments.lockStatus(paymentId);
        if (status.equals("SUCCEEDED") || status.equals("FAILED")) throw Failure.conflict("PAYMENT_FINAL", "Lần thanh toán đã có kết quả cuối (" + status + "); không còn gì để tiếp tục.");
        if (status.equals("UNKNOWN")) throw Failure.conflict("PAYMENT_UNDER_RECONCILIATION", "Lần thanh toán đang được đối soát với VNPAY. Không mở lại cổng để tránh trả tiền hai lần; đơn chỉ đổi khi VNPAY xác nhận.");
        if (!status.equals("PENDING")) throw Failure.conflict("INVALID_STATE", "Lần thanh toán này không còn mở.");
        if (!order.awaitingPayment()) throw Failure.conflict("INVALID_STATE", "Đơn không còn chờ thanh toán.");
        if (!vnpay.configured()) throw new Failure(503, "PAYMENT_PROVIDER_NOT_CONFIGURED", "Cổng thanh toán VNPAY chưa được cấu hình.");
        return payments.find(paymentId).withUrl(resumeUrl(sandbox.reference(), sandbox.orderId(), sandbox.amount(), sandbox.createdAt(), order.paymentDueAt()));
    }

    private static final int SANDBOX_WINDOW_MINUTES = 15;

    private Started startSandbox(UUID buyer, UUID orderId, long amount, UUID payment, int number, String idempotencyKey, Instant orderDueAt) {
        if (!vnpay.configured()) throw new Failure(503, "PAYMENT_PROVIDER_NOT_CONFIGURED", "Cổng thanh toán VNPAY chưa được cấu hình (thiếu mã đơn vị/khóa bí mật).");
        String reference = VnpayAdapter.reference(payment);
        walletRepo.registerReference(reference, "ORDER_PAYMENT", payment);
        var started = payments.insertPendingSandbox(payment, orderId, number, idempotencyKey, Hashing.sha256("pay|" + orderId + "|VNPAY|" + idempotencyKey), reference, amount, SANDBOX_WINDOW_MINUTES);
        audit.record("payment-start:" + payment, buyer, "PAYMENT.START", "VNPAY sandbox intent; no real money", AuditRef.order(orderId, null, "PENDING").payment(payment).because("Lần thanh toán VNPAY sandbox #" + number));
        return started.withUrl(sandboxUrl(reference, orderId, amount, payments.initiatedAt(payment), orderDueAt));
    }

    static Instant linkExpiry(Instant attemptCreatedAt, Instant orderPaymentDueAt) {
        Instant window = attemptCreatedAt.plusSeconds(SANDBOX_WINDOW_MINUTES * 60L);
        return orderPaymentDueAt != null && orderPaymentDueAt.isBefore(window) ? orderPaymentDueAt : window;
    }

    private String sandboxUrl(String reference, UUID orderId, long amount, Instant createdAt, Instant orderDueAt) {
        return vnpay.paymentUrl(reference, amount, "Thanh toan don " + orders.headline(orderId).orderNumber(), ClientAddress.current(), createdAt, linkExpiry(createdAt, orderDueAt));
    }

    private String resumeUrl(String reference, UUID orderId, long amount, Instant createdAt, Instant orderDueAt) {
        if (!linkExpiry(createdAt, orderDueAt).isAfter(Instant.now())) throw Failure.conflict("PAYMENT_WINDOW_CLOSED", "Hạn thanh toán của đơn đã hết; không thể mở lại liên kết VNPAY.");
        return sandboxUrl(reference, orderId, amount, createdAt, orderDueAt);
    }

    public Map<String, String> ipn(Map<String, String> params) {
        var notice = vnpay.verify(params);
        if (notice == null) return Map.of("RspCode", "97", "Message", "Invalid Checksum");
        if (WalletService.isTopupReference(notice.reference())) return wallets.ipn(notice, params);
        if (PackagePaymentService.isReference(notice.reference())) return packages.ipn(notice);
        LocatedPayment located;
        try { located = payments.locate(notice.reference(), "VNPAY"); } catch (Failure missing) { return Map.of("RspCode", "01", "Message", "Order not found"); }
        var sandbox = payments.sandbox(located.id());
        if (sandbox == null) return Map.of("RspCode", "01", "Message", "Order not found");
        if (notice.amount() != sandbox.amount()) {
            traceRejected(new ProviderEvent(notice.reference(), notice.success() ? "SUCCEEDED" : "FAILED", notice.transactionNo(), Long.toString(notice.amount()), Instant.now().toString()),
                Failure.conflict("PAYMENT_AMOUNT_MISMATCH", "VNPAY báo số tiền " + notice.amount() + " khác yêu cầu " + sandbox.amount()), Canonical.json(new java.util.TreeMap<>(params)));
            return Map.of("RspCode", "04", "Message", "Invalid amount");
        }
        String status = notice.success() ? "SUCCEEDED" : "FAILED";
        var event = new ProviderEvent(notice.reference(), status, notice.transactionNo(), Long.toString(notice.amount()), Instant.now().toString());
        if (!notice.success() && !notice.declined()) {
            traceRejected(event, Failure.conflict("PAYMENT_NOTICE_INCONCLUSIVE", "VNPAY báo mã " + notice.responseCode() + " / trạng thái '" + notice.transactionStatus() + "' / mã giao dịch '" + notice.transactionNo() + "': chưa kết luận được."), Canonical.json(new java.util.TreeMap<>(params)));
            tx.executeWithoutResult(s -> queryDueSimulated(sandbox.id()));
            return Map.of("RspCode", "00", "Message", "Received; held for reconciliation");
        }
        Instant paidAt = null;
        if (notice.success()) {
            paidAt = verifiedPayDate(notice.payDate(), sandbox.createdAt());
            if (paidAt == null) {
                traceRejected(event, Failure.conflict("PAYMENT_PAYDATE_INVALID", "vnp_PayDate thiếu, sai định dạng hoặc ngoài khoảng hợp lệ: " + notice.payDate()), Canonical.json(new java.util.TreeMap<>(params)));
                tx.executeWithoutResult(s -> queryDueSimulated(sandbox.id()));
                return Map.of("RspCode", "00", "Message", "Received; held for reconciliation");
            }
        }
        final Instant providerPaidAt = paidAt;
        EventResult result = tx.execute(s -> apply("VNPAY", event, notice.amount(), Instant.now(), Canonical.json(new java.util.TreeMap<>(params)), "VNPAY_" + notice.responseCode(), providerPaidAt, notice.payDate()));
        return result.effect().equals("APPLIED") ? Map.of("RspCode", "00", "Message", "Confirm Success") : Map.of("RspCode", "02", "Message", "Order already confirmed");
    }

    public ReturnCheck returnCheck(Map<String, String> params) {
        var notice = vnpay.verify(params);
        if (notice == null) return new ReturnCheck(false, null, null, "INVALID", null);
        // Optional fast path for demos and for gateways whose IPN cannot reach us: a SUCCESS return is signed by VNPAY like the IPN and goes through exactly the same checks (merchant,
        // amount, pay date, transaction number, one claim per transaction), so applying it is idempotent with the IPN that may follow. Off by default; IPN stays the source of truth.
        boolean settleNow = confirmOnReturn && notice.success();
        if (WalletService.isTopupReference(notice.reference())) {
            if (settleNow) { try { wallets.ipn(notice, params); } catch (RuntimeException notSettled) { } }
            return wallets.returnCheck(notice);
        }
        if (settleNow) { try { ipn(params); } catch (RuntimeException notSettled) { } }
        if (PackagePaymentService.isReference(notice.reference())) return packages.returnCheck(notice);
        var located = payments.locate(notice.reference(), "VNPAY");
        var head = orders.headline(located.orderId());
        String outcome = notice.success() ? "AWAITING_CONFIRMATION" : !notice.declined() ? "AWAITING_CONFIRMATION" : notice.responseCode().equals("24") ? "CANCELLED" : "FAILED";
        return new ReturnCheck(true, notice.reference(), located.orderId(), outcome, head.status());
    }

    public EventResult simulate(UUID paymentId, OutcomeRequest req) {
        enabled();
        access.require("PAYMENT.REVIEW");
        validator.check(req);
        if (!Set.of("SUCCEEDED", "FAILED", "UNKNOWN").contains(req.outcome())) throw Failure.invalid("Kết quả mô phỏng không hợp lệ.");
        return deliver(receipt(paymentId, req.outcome()));
    }

    public EventResult reconcile(UUID paymentId, OutcomeRequest req) {
        enabled();
        access.require("PAYMENT.REVIEW");
        validator.check(req);
        if (!Set.of("SUCCEEDED", "FAILED").contains(req.outcome())) throw Failure.invalid("Đối soát cần kết quả cuối đã xác minh.");
        EventResult result = deliver(receipt(paymentId, req.outcome()));
        tx.executeWithoutResult(s -> payments.noteReconciled(paymentId, "SIMULATED verified query " + req.outcome()));
        return result;
    }

    public EventResult callback(String provider, String signature, Map<String, Object> rawBody) {
        enabled();
        if (!provider.equals(PROVIDER)) throw Failure.invalid("Provider chưa hỗ trợ trong demo.");
        signer.verify(Canonical.json(rawBody), signature);
        ProviderEvent event = new Payload(rawBody).as(ProviderEvent.class);
        validator.check(event);
        long amount = Vnd.parse(event.amount());
        Instant when;
        try { when = Instant.parse(event.eventAt()); } catch (Exception e) { throw Failure.invalid("Thời điểm callback không hợp lệ."); }
        if (!Set.of("SUCCEEDED", "FAILED", "UNKNOWN").contains(event.status())) throw Failure.invalid("Trạng thái callback không hợp lệ.");
        String canonical = Canonical.json(rawBody);
        try {
            return tx.execute(s -> apply(provider, event, amount, when, canonical, "SIMULATED_DECLINED", when, null));
        } catch (Failure rejected) {
            traceRejected(event, rejected, canonical);
            throw rejected;
        }
    }

    private void traceRejected(ProviderEvent event, Failure why, String canonicalBody) {
        try {
            tx.executeWithoutResult(s -> audit.record("payment-rejected:" + Hashing.sha256(event.reference() + canonicalBody), null, "PAYMENT.CALLBACK_REJECTED",
                event.reference() + " " + event.status() + " rejected: " + why.code, AuditRef.none().because(why.getMessage())));
        } catch (RuntimeException ignored) { }
    }

    private static final Set<String> DECISIONS = Set.of("CONFIRM_SINGLE_CAPTURE", "REFUND_EXTRA_CAPTURES", "REFUND_ALL");

    public ReviewDetail reviewDetail(UUID orderId) {
        access.require("PAYMENT.REVIEW");
        var order = orders.headline(orderId);
        var state = payments.reviewState(orderId);
        var captures = payments.captures(orderId);
        var extras = payments.extraCaptures(orderId);
        List<String> allowed = state.status().equals("REQUIRED") ? allowedDecisions(order.status(), captures.size(), extras.size(), payments.unresolvedAttempts(orderId)) : List.of();
        return new ReviewDetail(order.id(), order.orderNumber(), order.status(), order.totalAmount(), state.status(), state.reason(), state.openedAt(), state.resolvedAt(), state.resolution(), state.note(),
            payments.attempts(orderId), extras.stream().map(e -> new ExtraCapture(e.eventId(), e.paymentId(), Long.toString(e.amount()), e.eventAt())).toList(), payments.refundsOf(orderId), allowed);
    }

    @Transactional
    public ReviewResolved resolveReview(UUID orderId, ReviewResolveRequest req) {
        var actor = access.writing("PAYMENT.REVIEW");
        validator.check(req);
        var order = orders.lock(orderId);
        if (actor.id().equals(order.buyerId()) || actor.id().equals(order.sellerId())) throw Failure.missing();
        payments.lockAttempts(orderId);
        String decision = req.decision();
        if (!DECISIONS.contains(decision)) throw Failure.invalid("Quyết định xử lý không hợp lệ.");
        var state = payments.reviewState(orderId);
        if (state.status().equals("RESOLVED") && decision.equals(state.resolution())) return resolved(orderId, decision);
        if (!state.status().equals("REQUIRED")) throw Failure.conflict("NO_REVIEW_OPEN", "Đơn không có review tài chính đang mở.");
        if (payments.unresolvedAttempts(orderId) > 0) throw Failure.conflict("PAYMENT_UNRESOLVED", "Còn lần thanh toán chưa rõ kết quả; đối soát xong mới xử lý được.");
        var captures = payments.captures(orderId);
        var extras = payments.extraCaptures(orderId);
        if (!allowedDecisions(order.status(), captures.size(), extras.size(), 0).contains(decision)) throw Failure.conflict("DECISION_NOT_ALLOWED", "Quyết định này không phù hợp với tình trạng tiền/đơn hiện tại.");
        switch (decision) {
            case "CONFIRM_SINGLE_CAPTURE" -> { }
            case "REFUND_EXTRA_CAPTURES" -> {
                for (int i = 1; i < captures.size(); i++) {
                    var c = captures.get(i);
                    payments.requestRefund(orderId, c.paymentId(), null, c.amount(), "EXTRA_CAPTURE", "review-refund:" + c.paymentId(), actor.id(), req.note());
                }
                for (var e : extras) payments.requestRefund(orderId, e.paymentId(), e.eventId(), e.amount(), "EXTRA_CAPTURE", "review-refund-event:" + e.eventId(), actor.id(), req.note());
            }
            default -> {
                for (var c : captures) payments.requestRefund(orderId, c.paymentId(), null, c.amount(), "LATE_CAPTURE", "review-refund:" + c.paymentId(), actor.id(), req.note());
                for (var e : extras) payments.requestRefund(orderId, e.paymentId(), e.eventId(), e.amount(), "LATE_CAPTURE", "review-refund-event:" + e.eventId(), actor.id(), req.note());
            }
        }
        payments.markReviewResolved(orderId, actor.id(), decision, req.note());
        audit.record("payment-review-resolved:" + orderId + ":" + UUID.randomUUID(), actor.id(), "PAYMENT.REVIEW_RESOLVED", decision, AuditRef.order(orderId, "REQUIRED", "RESOLVED").because(req.note()));
        return resolved(orderId, decision);
    }

    private ReviewResolved resolved(UUID orderId, String decision) { return new ReviewResolved(orderId, decision, payments.reviewStatusOf(orderId), payments.refundsOf(orderId)); }

    private static List<String> allowedDecisions(String orderStatus, int captures, int extras, int unresolved) {
        if (unresolved > 0) return List.of();
        boolean cancelled = orderStatus.equals("CANCELLED");
        var out = new java.util.ArrayList<String>();
        if (cancelled && captures + extras > 0) out.add("REFUND_ALL");
        if (!cancelled && captures == 1 && extras == 0) out.add("CONFIRM_SINGLE_CAPTURE");
        if (!cancelled && captures >= 1 && captures + extras > 1) out.add("REFUND_EXTRA_CAPTURES");
        return out;
    }

    public void queryDue(UUID paymentId) {
        var sandbox = payments.sandbox(paymentId);
        if (sandbox != null) {
            if (vnpay.configured()) querySandbox(sandbox);
            return;
        }
        tx.executeWithoutResult(s -> queryDueSimulated(paymentId));
    }

    private void querySandbox(SandboxAttempt attempt) {
        VnpayAdapter.QueryAnswer answer;
        try {
            answer = vnpay.query(attempt.reference(), attempt.amount(), "Thanh toan don " + attempt.orderNumber(), attempt.createdAt(), "127.0.0.1");
        } catch (RuntimeException unreachable) {
            tx.executeWithoutResult(s -> queryDueSimulated(attempt.id()));
            return;
        }
        if (!answer.captured() && !answer.definitelyNotPaid()) { tx.executeWithoutResult(s -> queryDueSimulated(attempt.id())); return; }
        Instant paidAt = answer.captured() ? verifiedPayDate(answer.payDate(), attempt.createdAt()) : null;
        if (answer.captured() && paidAt == null) { tx.executeWithoutResult(s -> queryDueSimulated(attempt.id())); return; }
        String status = answer.captured() ? "SUCCEEDED" : "FAILED";
        long amount = answer.captured() ? answer.amount() : attempt.amount();
        var event = new ProviderEvent(attempt.reference(), status, answer.captured() ? answer.transactionNo() : "", Long.toString(amount), Instant.now().toString());
        try {
            tx.execute(s -> apply("VNPAY", event, amount, Instant.now(), "query:" + attempt.reference() + ":" + status, "VNPAY_QUERY", paidAt, answer.payDate()));
            tx.executeWithoutResult(s -> payments.noteReconciled(attempt.id(), "VNPAY querydr " + status));
        } catch (Failure rejected) {
            traceRejected(event, rejected, "query:" + attempt.reference());
            tx.executeWithoutResult(s -> queryDueSimulated(attempt.id()));
        }
    }

    private static final long CLOCK_SKEW_SECONDS = 120;

    private static Instant verifiedPayDate(String raw, Instant attemptCreatedAt) {
        Instant paid = VnpayAdapter.parsePayDate(raw);
        if (paid == null || paid.isAfter(Instant.now().plusSeconds(CLOCK_SKEW_SECONDS)) || paid.isBefore(attemptCreatedAt.minusSeconds(CLOCK_SKEW_SECONDS))) return null;
        return paid;
    }

    private void queryDueSimulated(UUID paymentId) {
        UUID order = payments.orderOf(paymentId);
        orders.lock(order);
        String before = payments.lockStatus(paymentId);
        int changed = payments.markQueryUnknown(paymentId);
        if (changed > 0 && before.equals("PENDING"))
            audit.record("payment-unknown:" + paymentId, null, "PAYMENT.QUERY_UNKNOWN", "Reconciliation query had no verified final result", AuditRef.order(order, "PENDING", "UNKNOWN").payment(paymentId).because("Quá hạn xác minh; chờ đối soát, không nhả hàng"));
    }

    public List<UUID> dueForQuery() { return payments.dueForQuery(); }

    private ProviderReceipt receipt(UUID paymentId, String outcome) {
        var p = payments.simulated(paymentId);
        return adapter.query(p.merchantReference(), p.requestedAmount(), paymentId.toString(), outcome);
    }

    private EventResult deliver(ProviderReceipt receipt) {
        Map<String, Object> payload = receipt.payload();
        return callback(PROVIDER, signer.sign(Canonical.json(payload)), payload);
    }

    private EventResult apply(String provider, ProviderEvent event, long amount, Instant when, String canonicalBody, String failureCode, Instant providerPaidAt, String payDateRaw) {
        var found = payments.locate(event.reference(), provider);
        LockedOrder order = orders.lock(found.orderId());
        orders.retireLegacySimulations(order.id());
        var payment = payments.lock(found.id());
        if (amount != payment.requestedAmount()) throw Failure.conflict("PAYMENT_AMOUNT_MISMATCH", "Số tiền provider không khớp yêu cầu.");
        String status = event.status();
        if (payment.status().equals("SUCCEEDED")) {
            if (status.equals("SUCCEEDED") && !event.transactionId().equals(payment.providerTransactionId())) return extraCapture(order, payment.id(), event, amount, when, canonicalBody);
            return new EventResult(payment.id(), "SUCCEEDED", "REPLAY_OR_TERMINAL", null);
        }
        if (payment.status().equals("FAILED") && !status.equals("SUCCEEDED")) return new EventResult(payment.id(), "FAILED", "REPLAY_OR_TERMINAL", null);
        if (payment.lastProviderEventAt() != null && when.isBefore(payment.lastProviderEventAt())) return new EventResult(payment.id(), payment.status(), "STALE", null);
        String review = null;
        boolean opened = false;
        if (status.equals("SUCCEEDED")) {
            boolean onTime = order.paymentDueAt() != null && !providerPaidAt.isAfter(order.paymentDueAt());
            payments.markSucceeded(payment.id(), event.transactionId(), amount, when, providerPaidAt, payDateRaw, onTime);
            if (provider.equals("VNPAY")) walletRepo.claimTransaction("VNPAY", "SANDBOX", event.transactionId(), "ORDER_PAYMENT", payment.id());
            int prior = payments.otherSucceeded(order.id(), payment.id());
            int unresolved = payments.otherInFlight(order.id(), payment.id());
            String reason = order.cancelled() ? "Verified late capture after cancellation; manual financial resolution outside MVP"
                : !onTime ? "Verified capture whose provider time is after the order payment deadline; the order is not confirmed, refund decision needed"
                : prior > 0 ? "Verified extra capture; manual financial resolution outside MVP"
                : unresolved > 0 ? "Verified capture while another payment attempt is unresolved; reconcile before handoff" : null;
            if (!order.cancelled() && onTime) orders.markPaid(order.id());
            if (reason != null) { opened = payments.openReview(order.id(), reason); review = reason; }
        } else payments.markNotSucceeded(payment.id(), status, when, failureCode);
        audit.record("payment-event:" + Hashing.sha256(event.reference() + canonicalBody), null, "PAYMENT.VERIFIED_CALLBACK", event.reference() + " " + status + (provider.equals("VNPAY") ? " VNPAY-SANDBOX" : " SIMULATED"),
            AuditRef.order(order.id(), payment.status(), status).payment(payment.id()).because(review != null ? review : "Kết quả mô phỏng đã xác minh chữ ký"));
        if (opened) audit.record("payment-review:" + order.id() + ":" + payment.id(), null, "PAYMENT.REVIEW_REQUIRED", review, AuditRef.order(order.id(), "NONE", "REQUIRED").payment(payment.id()).because(review));
        return new EventResult(payment.id(), status, "APPLIED", payments.reviewStatusOf(order.id()));
    }

    private EventResult extraCapture(LockedOrder order, UUID paymentId, ProviderEvent event, long amount, Instant when, String canonicalBody) {
        boolean fresh = payments.recordExtraCapture(paymentId, order.id(), event.transactionId(), amount, when, Hashing.sha256(event.reference() + canonicalBody));
        if (fresh) {
            String reason = "Verified extra capture on attempt " + paymentId + " (transaction " + event.transactionId() + "); money received twice, staff must decide the refund";
            audit.record("payment-extra-capture:" + paymentId + ":" + event.transactionId(), null, "PAYMENT.EXTRA_CAPTURE", event.reference() + " extra " + amount,
                AuditRef.order(order.id(), null, "EXTRA_CAPTURE").payment(paymentId).because(reason));
            if (payments.openReview(order.id(), reason))
                audit.record("payment-review:" + order.id() + ":" + paymentId + ":" + event.transactionId(), null, "PAYMENT.REVIEW_REQUIRED", reason, AuditRef.order(order.id(), "NONE", "REQUIRED").payment(paymentId).because(reason));
        }
        return new EventResult(paymentId, "SUCCEEDED", fresh ? "EXTRA_CAPTURE_RECORDED" : "REPLAY_OR_TERMINAL", payments.reviewStatusOf(order.id()));
    }

    private void enabled() { if (!mode.fakePaymentEndpoints()) throw new Failure(404, "SIMULATOR_DISABLED", "Chỉ có ở chế độ thử nghiệm: bản chạy VNPAY sandbox không có thao tác giả lập thanh toán."); }
}
