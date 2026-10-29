package com.group04.platform.payments.service;

import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.orders.model.LockedOrder;
import com.group04.platform.orders.service.OrderService;
import com.group04.platform.payments.dto.OutcomeRequest;
import com.group04.platform.payments.dto.PaymentResponses.RefundRow;
import com.group04.platform.payments.model.LockedRefund;
import com.group04.platform.payments.model.RefundOrigin;
import com.group04.platform.payments.model.VnpayRefundRequest;
import com.group04.platform.payments.repository.PaymentRepository;
import com.group04.platform.payments.repository.RefundRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.audit.AuditRef;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.integration.payment.PaymentMode;
import com.group04.platform.platform.integration.payment.RefundAdapter;
import com.group04.platform.platform.integration.payment.RefundReceipt;
import com.group04.platform.platform.integration.vnpay.VnpayAdapter;
import com.group04.platform.platform.validation.RequestValidator;
import com.group04.platform.platform.web.ClientAddress;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

@Service
@org.springframework.modulith.NamedInterface("api")
public class RefundService {
    private static final Set<String> OUTCOMES = Set.of("SUCCEEDED", "FAILED", "UNKNOWN");

    private final RefundRepository refunds;
    private final PaymentRepository payments;
    private final OrderService orders;
    private final RefundAdapter adapter;
    private final WalletService wallets;
    private final Access access;
    private final AuditLog audit;
    private final Notifier notifier;
    private final RequestValidator validator;
    private final TransactionTemplate tx;
    private final VnpayAdapter vnpay;
    private final PaymentMode mode;

    RefundService(RefundRepository refunds, PaymentRepository payments, OrderService orders, RefundAdapter adapter, WalletService wallets, Access access, AuditLog audit, Notifier notifier, RequestValidator validator,
                  PlatformTransactionManager manager, VnpayAdapter vnpay, PaymentMode mode) {
        this.refunds = refunds; this.payments = payments; this.orders = orders; this.adapter = adapter; this.wallets = wallets; this.access = access; this.audit = audit; this.notifier = notifier; this.validator = validator;
        this.tx = new TransactionTemplate(manager); this.vnpay = vnpay; this.mode = mode;
    }

    public List<UUID> requestFullRefund(LockedOrder order, String reasonCode, UUID caseId, UUID requestedBy, String note) {
        payments.lockAttempts(order.id());
        var ids = new ArrayList<UUID>();
        for (var capture : payments.captures(order.id())) {
            String key = "refund:" + reasonCode + ":" + (caseId != null ? caseId : order.id()) + ":" + capture.paymentId();
            ids.add(payments.requestRefund(order.id(), capture.paymentId(), null, capture.amount(), reasonCode, key, requestedBy, note, caseId));
        }
        if (ids.isEmpty()) throw Failure.conflict("NO_CAPTURE", "Đơn chưa có khoản thu nào để hoàn.");
        return ids;
    }

    public List<RefundRow> list(String status) {
        var actor = access.actor();
        if (!access.permitted(actor.id(), "REFUND.REQUEST") && !access.permitted(actor.id(), "REFUND.APPROVE")) throw new Failure(403, "PERMISSION_DENIED", "Bạn không có quyền thực hiện thao tác này.");
        if (status != null && !Set.of("REQUESTED", "PROCESSING", "SUCCEEDED", "FAILED", "UNKNOWN").contains(status)) throw Failure.invalid("Trạng thái hoàn tiền không hợp lệ.");
        return refunds.list(status);
    }

    public RefundRow approve(UUID id, OutcomeRequest req) {
        if (refunds.isWalletRefund(id)) return approveToWallet(id);
        if (mode.sandbox()) return approveAtVnpay(id);
        enabled();
        String outcome = outcomeOf(req);
        var started = tx.execute(s -> begin(id));
        if (started == null) return refunds.find(id);
        RefundReceipt receipt = adapter.refund(started.merchantReference(), started.amount(), started.captureTransactionId(), outcome);
        tx.executeWithoutResult(s -> finish(id, receipt));
        return refunds.find(id);
    }

    public RefundRow reconcile(UUID id, OutcomeRequest req) {
        enabled();
        validator.check(req);
        if (!Set.of("SUCCEEDED", "FAILED").contains(req.outcome())) throw Failure.invalid("Đối soát hoàn tiền cần kết quả cuối đã xác minh.");
        var current = tx.execute(s -> {
            access.writing("REFUND.APPROVE");
            return refunds.lock(id);
        });
        if (!current.status().equals("UNKNOWN")) return refunds.find(id);
        RefundReceipt receipt = adapter.query(current.merchantReference(), current.amount(), req.outcome());
        tx.executeWithoutResult(s -> finish(id, receipt));
        return refunds.find(id);
    }

    /**
     * Gives the captured VNPAY money back through the official refund API. Three short transactions around the one HTTP call: (1) the request is stored (PREPARED) and the refund becomes
     * PROCESSING, (2) it is marked SENT, (3) the answer is recorded. A repeat approval, a timeout or a restart never sends a second request.
     */
    private RefundRow approveAtVnpay(UUID id) {
        VnpayRefundRequest prepared = tx.execute(s -> prepareVnpay(id));
        if (prepared == null) return refunds.find(id);
        tx.executeWithoutResult(s -> refunds.markRequestSent(id));
        VnpayAdapter.RefundAnswer answer;
        try {
            answer = vnpay.refund(new VnpayAdapter.RefundRequest(prepared.requestId(), prepared.transactionType(), prepared.reference(), prepared.amount(), prepared.originalTransactionNo(), prepared.originalTransactionDate(),
                prepared.createdBy(), prepared.createDate(), prepared.orderInfo()), ClientAddress.current());
        } catch (RuntimeException unclear) {
            tx.executeWithoutResult(s -> unreadable(id));
            return refunds.find(id);
        }
        tx.executeWithoutResult(s -> recordVnpayAnswer(id, answer));
        return refunds.find(id);
    }

    private VnpayRefundRequest prepareVnpay(UUID id) {
        var actor = access.writing("REFUND.APPROVE");
        UUID orderId = refunds.orderOf(id);
        orders.lock(orderId);
        var refund = refunds.lock(id);
        if (!refund.status().equals("REQUESTED")) return null;
        if (actor.id().equals(refund.requestedBy())) throw Failure.conflict("FOUR_EYES", "Người yêu cầu hoàn tiền không được tự duyệt; cần một quản trị viên khác.");
        RefundOrigin origin = refunds.origin(id);
        if (!origin.providerMode().equals("SANDBOX")) throw Failure.conflict("REFUND_NOT_ON_VNPAY", "Khoản thu này là lịch sử mô phỏng: không có tiền thật ở VNPAY để hoàn, nên không thể hoàn qua VNPAY sandbox.");
        if (origin.transactionNo() == null || origin.transactionNo().isBlank()) throw Failure.conflict("NO_VNPAY_TRANSACTION", "Khoản thu chưa có mã giao dịch VNPAY đã xác minh.");
        String requestId = "NXR" + id.toString().replace("-", "").substring(0, 29);
        var request = new VnpayRefundRequest(requestId, refund.amount() == origin.capturedAmount() ? "02" : "03", origin.reference(), refund.amount(), origin.transactionNo(), VnpayAdapter.vnTime(origin.initiatedAt()),
            "admin-" + actor.id().toString().substring(0, 8), VnpayAdapter.vnTime(java.time.Instant.now()), "Hoan tien " + requestId + " don " + origin.orderNumber());
        refunds.markSandboxProcessing(id, actor.id(), requestId);
        refunds.insertVnpayRequest(id, request);
        audit.record("refund-approve:" + id, actor.id(), "REFUND.APPROVED", "VNPAY sandbox refund of " + refund.amount() + " requested (" + requestId + ")", AuditRef.order(orderId, "REQUESTED", "PROCESSING").because("Duyệt hoàn tiền qua VNPAY sandbox"));
        return request;
    }

    private void unreadable(UUID id) {
        UUID orderId = refunds.orderOf(id);
        orders.lock(orderId);
        var refund = refunds.lock(id);
        if (!refund.status().equals("PROCESSING")) return;
        refunds.markRequestUnreadable(id);
        refunds.markUnknown(id, "VNPAY không trả lời hoặc câu trả lời không xác thực; không gửi lại, chỉ truy vấn và đối soát.");
        audit.record("refund-result:" + id + ":UNKNOWN", null, "REFUND.UNKNOWN", "No authentic answer of the VNPAY refund API", AuditRef.order(orderId, "PROCESSING", "UNKNOWN").because("Kết quả hoàn tiền VNPAY chưa rõ; không hoàn lần hai"));
    }

    private void recordVnpayAnswer(UUID id, VnpayAdapter.RefundAnswer answer) {
        UUID orderId = refunds.orderOf(id);
        LockedOrder order = orders.lock(orderId);
        var refund = refunds.lock(id);
        if (!refund.status().equals("PROCESSING")) return;
        // The refund transaction number becomes THIS refund's identity only from an answer that is correlated with this very request (command, reference, amount, type, OrderInfo) and is not the
        // original payment's number. A foreign or malformed answer keeps its other fields as evidence but never lends its number: it must not become what a later query is matched against.
        String identity = answer.correlated() && answer.newTransactionNo() ? answer.transactionNo() : "";
        refunds.recordAnswer(id, answer.responseId(), answer.responseCode(), answer.message(), answer.transactionStatus(), answer.transactionType(), identity, answer.orderInfo(), answer.payDate());
        String seen = "mã " + answer.responseCode() + ", trạng thái " + (answer.transactionStatus().isBlank() ? "(trống)" : answer.transactionStatus());
        if (!identity.isBlank() && refunds.refundNoHeldByOther(id, identity)) {
            refunds.markUnknown(id, "VNPAY trả mã giao dịch hoàn " + identity + " đã thuộc một khoản hoàn khác (" + seen + "): không thể xác định khoản nào; không gửi lại, chờ đối chiếu.");
            audit.record("refund-result:" + id + ":UNKNOWN", null, "REFUND.UNKNOWN", "VNPAY returned a refund transaction number already held by another refund (" + seen + ")", AuditRef.order(orderId, "PROCESSING", "UNKNOWN").because("Mã giao dịch hoàn trùng; không xác định được"));
            return;
        }
        if (answer.confirmed()) {
            refunds.markSucceeded(id, answer.transactionNo());
            audit.record("refund-result:" + id + ":SUCCEEDED", null, "REFUND.SUCCEEDED", "VNPAY sandbox confirmed the refund of " + refund.amount() + " (" + seen + ", refund transaction " + answer.transactionNo() + ")",
                AuditRef.order(orderId, "PROCESSING", "SUCCEEDED").because("VNPAY xác nhận hoàn tiền (sandbox; không phải chứng từ ngân hàng)"));
            afterSuccess(order, id, refund.amount(), "VNPAY");
        } else if (answer.rejected()) {
            refunds.markFailed(id, "VNPAY từ chối hoàn tiền (" + seen + ")");
            audit.record("refund-result:" + id + ":FAILED", null, "REFUND.FAILED", "VNPAY refused the refund (" + seen + ")", AuditRef.order(orderId, "PROCESSING", "FAILED").because("VNPAY từ chối hoàn tiền"));
        } else if (answer.pending()) {
            refunds.noteProvider(id, "VNPAY đã nhận yêu cầu hoàn tiền (" + seen + ") và đang xử lý; chưa phải kết quả cuối. Hệ thống không tự coi là đã hoàn.");
            audit.record("refund-result:" + id + ":PENDING", null, "REFUND.PROVIDER_PENDING", "VNPAY is processing the refund (" + seen + "); not final", AuditRef.order(orderId, "PROCESSING", "PROCESSING").because("VNPAY đang xử lý hoàn tiền"));
        } else {
            refunds.markUnknown(id, "VNPAY trả " + seen + ": chưa đủ dữ liệu xác thực để kết luận; không hoàn lần hai.");
            audit.record("refund-result:" + id + ":UNKNOWN", null, "REFUND.UNKNOWN", "Unclear or uncorrelated VNPAY refund answer (" + seen + ")", AuditRef.order(orderId, "PROCESSING", "UNKNOWN").because("Kết quả hoàn tiền chưa rõ"));
        }
    }

    public List<UUID> dueForQuery() { return refunds.dueForQuery(); }

    /**
     * Asks VNPAY (querydr) about a refund that is not final. The querydr answer describes the ORIGINAL payment, so it settles nothing unless it is about THIS refund: type 02/03 equal to the request,
     * and the very refund transaction number VNPAY gave for this request (so a payment answer of type 01, or another partial refund of the same payment, can never settle it). No answer is ever turned into
     * a result by hand; whatever does not correlate only leaves a note and the refund stays open.
     */
    public RefundRow query(UUID id) {
        tx.executeWithoutResult(s -> access.writing("REFUND.APPROVE"));
        queryProvider(id);
        return refunds.find(id);
    }

    public void queryDue(UUID id) { queryProvider(id); }

    private void queryProvider(UUID id) {
        record Snapshot(RefundOrigin origin, VnpayRefundRequest request, String refundNo, long amount) {}
        Snapshot snap = tx.execute(s -> {
            var refund = refunds.lock(id);
            if (!refund.status().equals("PROCESSING") && !refund.status().equals("UNKNOWN")) return null;
            var request = refunds.vnpayRequest(id);
            return request == null ? null : new Snapshot(refunds.origin(id), request, refunds.refundTransactionNo(id), refund.amount());
        });
        if (snap == null || !snap.origin().providerMode().equals("SANDBOX")) return;
        if (snap.refundNo() == null) {
            tx.executeWithoutResult(s -> refunds.noteProvider(id, "VNPAY chưa từng trả mã giao dịch hoàn cho yêu cầu này nên không có gì để đối chiếu: truy vấn không thể kết luận, khoản hoàn vẫn mở."));
            return;
        }
        VnpayAdapter.QueryAnswer answer;
        try {
            answer = vnpay.query(snap.origin().reference(), snap.origin().capturedAmount(), "Thanh toan don " + snap.origin().orderNumber(), snap.origin().initiatedAt(), ClientAddress.current());
        } catch (RuntimeException unclear) {
            tx.executeWithoutResult(s -> refunds.noteProvider(id, "Chưa hỏi được VNPAY (không phản hồi hoặc phản hồi không xác thực); sẽ hỏi lại."));
            return;
        }
        boolean mine = answer.transactionType().equals(snap.request().transactionType()) && answer.transactionNo().equals(snap.refundNo()) && answer.amount() == snap.amount();
        String seen = "mã " + answer.responseCode() + ", trạng thái " + (answer.transactionStatus().isBlank() ? "(trống)" : answer.transactionStatus()) + ", loại " + (answer.transactionType().isBlank() ? "(trống)" : answer.transactionType());
        tx.executeWithoutResult(s -> {
            UUID orderId = refunds.orderOf(id);
            LockedOrder order = orders.lock(orderId);
            var refund = refunds.lock(id);
            if (!refund.status().equals("PROCESSING") && !refund.status().equals("UNKNOWN")) return;
            if (mine && refunds.refundNoHeldByOther(id, snap.refundNo())) {
                refunds.noteProvider(id, "Mã giao dịch hoàn " + snap.refundNo() + " cũng đang được ghi cho một khoản hoàn khác: không thể xác định khoản nào, khoản hoàn vẫn mở.");
            } else if (!mine || !answer.responseCode().equals("00")) {
                refunds.noteProvider(id, "VNPAY truy vấn trả " + seen + ": không phải giao dịch hoàn này (cần loại " + snap.request().transactionType() + " và mã hoàn " + snap.refundNo() + "); không kết luận, khoản hoàn vẫn mở.");
            } else if (answer.transactionStatus().equals("00")) {
                refunds.markSucceeded(id, snap.refundNo());
                audit.record("refund-result:" + id + ":SUCCEEDED", null, "REFUND.SUCCEEDED", "VNPAY querydr confirmed this refund (" + seen + ", refund transaction " + snap.refundNo() + ")",
                    AuditRef.order(orderId, refund.status(), "SUCCEEDED").because("VNPAY xác nhận hoàn tiền (sandbox; không phải chứng từ ngân hàng)"));
                afterSuccess(order, id, refund.amount(), "VNPAY");
            } else if (answer.transactionStatus().equals("09")) {
                refunds.markFailed(id, "VNPAY báo từ chối hoàn tiền (" + seen + ")");
                audit.record("refund-result:" + id + ":FAILED", null, "REFUND.FAILED", "VNPAY querydr reports this refund refused (" + seen + ")", AuditRef.order(orderId, refund.status(), "FAILED").because("VNPAY từ chối hoàn tiền"));
            } else {
                refunds.noteProvider(id, "VNPAY truy vấn đúng khoản hoàn này: " + seen + (answer.transactionStatus().equals("05") || answer.transactionStatus().equals("06") ? " (VNPAY đang xử lý)." : ": chưa phải kết quả cuối."));
            }
        });
    }

    private RefundRow approveToWallet(UUID id) {
        tx.executeWithoutResult(s -> {
            var actor = access.writing("REFUND.APPROVE");
            UUID orderId = refunds.orderOf(id);
            wallets.lockBuyer(orders.partiesOf(orderId)[0]);
            LockedOrder order = orders.lock(orderId);
            var refund = refunds.lock(id);
            if (!refund.status().equals("REQUESTED")) return;
            if (actor.id().equals(refund.requestedBy())) throw Failure.conflict("FOUR_EYES", "Người yêu cầu hoàn tiền không được tự duyệt; cần một quản trị viên khác.");
            refunds.markWalletProcessing(id, actor.id());
            UUID ledger = wallets.refundCredit(order.buyerId(), refund.amount(), id, actor.id());
            refunds.markSucceeded(id, "WALLET-" + ledger);
            audit.record("refund-approve:" + id, actor.id(), "REFUND.APPROVED", "Refund of " + refund.amount() + " credited to the buyer's wallet (ledger " + ledger + ")", AuditRef.order(orderId, "REQUESTED", "SUCCEEDED").because("Hoàn tiền về ví demo"));
            afterSuccess(order, id, refund.amount(), "WALLET");
        });
        return refunds.find(id);
    }

    private LockedRefund begin(UUID id) {
        var actor = access.writing("REFUND.APPROVE");
        UUID orderId = refunds.orderOf(id);
        orders.lock(orderId);
        var refund = refunds.lock(id);
        if (!refund.status().equals("REQUESTED")) return null;
        if (actor.id().equals(refund.requestedBy())) throw Failure.conflict("FOUR_EYES", "Người yêu cầu hoàn tiền không được tự duyệt; cần một quản trị viên khác.");
        refunds.markProcessing(id, actor.id());
        audit.record("refund-approve:" + id, actor.id(), "REFUND.APPROVED", "SIMULATED refund of " + refund.amount(), AuditRef.order(orderId, "REQUESTED", "PROCESSING").because("Duyệt hoàn tiền (mô phỏng)"));
        return refunds.lock(id);
    }

    private void finish(UUID id, RefundReceipt receipt) {
        UUID orderId = refunds.orderOf(id);
        LockedOrder order = orders.lock(orderId);
        var refund = refunds.lock(id);
        if (!refund.status().equals("PROCESSING") && !refund.status().equals("UNKNOWN")) return;
        switch (receipt.outcome()) {
            case "SUCCEEDED" -> {
                refunds.markSucceeded(id, receipt.transactionId());
                audit.record("refund-result:" + id + ":SUCCEEDED", null, "REFUND.SUCCEEDED", "SIMULATED provider confirmed " + refund.amount(), AuditRef.order(orderId, refund.status(), "SUCCEEDED").because("Hoàn tiền đã được provider xác nhận (mô phỏng)"));
                afterSuccess(order, id, refund.amount(), "SIMULATOR");
            }
            case "FAILED" -> {
                refunds.markFailed(id, "Provider từ chối hoàn tiền");
                audit.record("refund-result:" + id + ":FAILED", null, "REFUND.FAILED", "SIMULATED provider declined", AuditRef.order(orderId, refund.status(), "FAILED").because("Hoàn tiền thất bại xác định"));
            }
            default -> {
                refunds.markUnknown(id, "Chưa có kết quả xác minh; cần đối soát");
                audit.record("refund-result:" + id + ":UNKNOWN", null, "REFUND.UNKNOWN", "No verified answer", AuditRef.order(orderId, refund.status(), "UNKNOWN").because("Kết quả hoàn tiền chưa rõ; chỉ truy vấn, không hoàn lần hai"));
            }
        }
    }

    private void afterSuccess(LockedOrder order, UUID refundId, long amount, String channel) {
        boolean full = refunds.isSaleRefund(refundId) && refunds.saleSucceededTotal(order.id()) >= order.totalAmount();
        boolean closed = full && orders.markRefundedLocked(order, null, "Full refund of the sale succeeded");
        var head = orders.headline(order.id());
        notifier.notify(order.buyerId(), "REFUND_SUCCEEDED", "ORDER", order.id(), "Đã hoàn tiền đơn " + head.orderNumber(), (channel.equals("WALLET") ? "Số tiền " + amount + " ₫ đã được hoàn vào ví demo của bạn." : channel.equals("VNPAY") ? "VNPAY sandbox đã xác nhận hoàn " + amount + " ₫ cho giao dịch của bạn (giao dịch thử, không phải sao kê ngân hàng)." : "Số tiền " + amount + " ₫ đã được hoàn lại (mô phỏng, không có tiền thật).") + (closed ? " Đơn được đóng với trạng thái đã hoàn tiền." : ""), "refund-succeeded:" + refundId + ":buyer");
        if (closed) notifier.notify(order.sellerId(), "ORDER_REFUNDED", "ORDER", order.id(), "Đơn " + head.orderNumber() + " đã hoàn tiền cho người mua", "Đơn đã được hoàn tiền toàn bộ; khoản này không còn được tính vào doanh thu.", "refund-succeeded:" + refundId + ":seller");
    }

    private String outcomeOf(OutcomeRequest req) {
        String outcome = req == null || req.outcome() == null || req.outcome().isBlank() ? "SUCCEEDED" : req.outcome();
        if (!OUTCOMES.contains(outcome)) throw Failure.invalid("Kết quả mô phỏng không hợp lệ.");
        return outcome;
    }

    private void enabled() { if (!mode.fakePaymentEndpoints()) throw new Failure(404, "SIMULATOR_DISABLED", "Chỉ có ở chế độ thử nghiệm: hoàn tiền qua VNPAY sandbox không có thao tác giả lập."); }
}
