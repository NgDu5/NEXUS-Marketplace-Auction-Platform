package com.group04.platform.payments.service;

import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.orders.model.LockedOrder;
import com.group04.platform.orders.service.OrderService;
import com.group04.platform.payments.dto.ManualClosureRequest;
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
    private final boolean toWallet;

    /**
     * `destination` says where a refund of money collected at VNPAY goes: WALLET (the default: the amount is credited to the Buyer's Nexus wallet, which they can spend or withdraw) or ORIGINAL (back through the
     * VNPAY refund API, as before). It only matters in the VNPAY sandbox runtime; a refund that is already with VNPAY, and a refund of a wallet payment, never change route.
     */
    RefundService(RefundRepository refunds, PaymentRepository payments, OrderService orders, RefundAdapter adapter, WalletService wallets, Access access, AuditLog audit, Notifier notifier, RequestValidator validator,
                  PlatformTransactionManager manager, VnpayAdapter vnpay, PaymentMode mode, @org.springframework.beans.factory.annotation.Value("${nexus.refund.destination:WALLET}") String destination) {
        this.toWallet = "WALLET".equalsIgnoreCase(destination == null ? "" : destination.strip());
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

    public RefundRow approve(UUID id, OutcomeRequest req) { return approve(id, req, false); }

    /**
     * Refunds of an order that never left the seller (cancelled after payment, before handoff) run without an administrator: nothing was delivered, so there is no dispute to weigh, and the staff
     * decision that cancelled the order is the control. Every refund that follows a delivery (complaint, failed delivery) and every payment-review refund still waits for an administrator.
     */
    public static final List<String> AUTOMATIC_REASONS = List.of("ORDER_CANCELLED", "SELLER_UNAVAILABLE");

    /** Refunds waiting for the automatic route: asked for, of an order cancelled before handoff, oldest first. */
    public List<UUID> dueForAutoApproval() { return refunds.dueForAutoApproval(AUTOMATIC_REASONS); }

    /** Runs one such refund by the job; the system is the approver (no user, so no four-eyes check). Anything not of an automatic reason is refused. */
    public void autoApprove(UUID id) {
        try { approve(id, null, true); }
        catch (Failure refused) {
            // a refusal is final for the automatic route (e.g. the payment was a simulated one that VNPAY cannot refund): leave a note and let an administrator decide, instead of trying every second
            tx.executeWithoutResult(s -> refunds.holdForAdmin(id, "Không tự hoàn được: " + refused.getMessage() + " Chờ quản trị viên duyệt."));
        }
    }

    private RefundRow approve(UUID id, OutcomeRequest req, boolean automatic) {
        if (refunds.isWalletRefund(id) || (mode.sandbox() && toWallet)) return approveToWallet(id, automatic);
        if (mode.sandbox()) return approveAtVnpay(id, automatic);
        enabled();
        String outcome = outcomeOf(req);
        var started = tx.execute(s -> begin(id, automatic));
        if (started == null) return refunds.find(id);
        RefundReceipt receipt = adapter.refund(started.merchantReference(), started.amount(), started.captureTransactionId(), outcome);
        tx.executeWithoutResult(s -> finish(id, receipt));
        return refunds.find(id);
    }

    /** Who approves: the signed-in administrator, or nobody (null) for the automatic route, which only exists for the reasons above. */
    private UUID approver(UUID id, boolean automatic) {
        if (!automatic) return access.writing("REFUND.APPROVE").id();
        if (!AUTOMATIC_REASONS.contains(refunds.reasonOf(id))) throw Failure.conflict("NOT_AUTOMATIC", "Khoản hoàn này cần quản trị viên duyệt.");
        return null;
    }

    private void notSelf(UUID approver, LockedRefund refund) {
        if (approver != null && approver.equals(refund.requestedBy())) throw Failure.conflict("FOUR_EYES", "Người yêu cầu hoàn tiền không được tự duyệt; cần một quản trị viên khác.");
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
     * Closes a VNPAY refund that stayed UNKNOWN, by hand, on written evidence from the provider side. It is the only way to settle such a refund without VNPAY's own authentic answer, so it is narrow:
     * only an UNKNOWN sandbox refund (never one still PROCESSING), only by an administrator who neither requested nor approved it, only with an evidence kind and reference, and "no refund exists"
     * only on VNPAY's or the bank's written word (the table enforces that too). Nothing is sent to VNPAY: the original request is never resent. The closure is an immutable record and a later
     * automatic query can no longer touch the refund.
     */
    public RefundRow manualClose(UUID id, ManualClosureRequest req) {
        validator.check(req);
        tx.executeWithoutResult(s -> {
            var actor = access.writing("REFUND.APPROVE");
            UUID orderId = refunds.orderOf(id);
            LockedOrder order = orders.lock(orderId);
            var refund = refunds.lock(id);
            if (refund.status().equals("SUCCEEDED") || refund.status().equals("FAILED")) {
                if (refunds.hasManualClosure(id)) return;
                throw Failure.conflict("REFUND_ALREADY_FINAL", "Khoản hoàn đã có kết quả cuối từ VNPAY; không đóng thủ công.");
            }
            if (!refund.status().equals("UNKNOWN")) throw Failure.conflict("REFUND_NOT_UNKNOWN", "Chỉ đóng thủ công được khoản hoàn đang ở trạng thái \"Chưa rõ kết quả\"; khoản này còn " + refund.status() + ".");
            RefundOrigin origin = refunds.origin(id);
            if (!origin.providerMode().equals("SANDBOX")) throw Failure.conflict("REFUND_NOT_ON_VNPAY", "Chỉ khoản hoàn qua VNPAY mới đóng thủ công; khoản khác đã có đường xử lý riêng.");
            if (actor.id().equals(refund.requestedBy()) || actor.id().equals(refunds.approverOf(id))) throw Failure.conflict("FOUR_EYES", "Người yêu cầu hoặc người duyệt khoản hoàn này không được tự đóng thủ công; cần một quản trị viên khác.");
            if (req.outcome().equals("FAILED") && req.evidenceKind().equals("VNPAY_PORTAL")) throw Failure.conflict("EVIDENCE_TOO_WEAK", "Chỉ kết luận \"không hoàn\" khi có văn bản của VNPAY hoặc sao kê ngân hàng; màn hình cổng không có dòng hoàn chưa đủ (có thể chỉ chưa kịp hiện).");
            refunds.insertManualClosure(id, req.outcome(), req.evidenceKind(), req.evidenceRef(), req.note(), actor.id());
            String basis = "bằng chứng " + req.evidenceKind() + " (" + req.evidenceRef() + ")";
            if (req.outcome().equals("SUCCEEDED")) {
                refunds.markSucceeded(id, "MANUAL-" + id);
                audit.record("refund-manual-close:" + id, actor.id(), "REFUND.MANUALLY_CLOSED", "Refund of " + refund.amount() + " closed by hand as SUCCEEDED on " + basis, AuditRef.order(orderId, "UNKNOWN", "SUCCEEDED").because("Đóng thủ công có bằng chứng: đã hoàn"));
                afterSuccess(order, id, refund.amount(), "VNPAY");
            } else {
                refunds.markFailed(id, "Đóng thủ công: VNPAY xác nhận không có khoản hoàn (" + basis + ")");
                audit.record("refund-manual-close:" + id, actor.id(), "REFUND.MANUALLY_CLOSED", "Refund of " + refund.amount() + " closed by hand as FAILED on " + basis, AuditRef.order(orderId, "UNKNOWN", "FAILED").because("Đóng thủ công có bằng chứng: không hoàn"));
            }
        });
        return refunds.find(id);
    }

    /**
     * Gives the captured VNPAY money back through the official refund API. Three short transactions around the one HTTP call: (1) the request is stored (PREPARED) and the refund becomes
     * PROCESSING, (2) it is marked SENT, (3) the answer is recorded. A repeat approval, a timeout or a restart never sends a second request.
     */
    private RefundRow approveAtVnpay(UUID id, boolean automatic) {
        VnpayRefundRequest prepared = tx.execute(s -> prepareVnpay(id, automatic));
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

    private VnpayRefundRequest prepareVnpay(UUID id, boolean automatic) {
        UUID by = approver(id, automatic);
        UUID orderId = refunds.orderOf(id);
        orders.lock(orderId);
        var refund = refunds.lock(id);
        if (!refund.status().equals("REQUESTED")) return null;
        notSelf(by, refund);
        RefundOrigin origin = refunds.origin(id);
        if (!origin.providerMode().equals("SANDBOX")) throw Failure.conflict("REFUND_NOT_ON_VNPAY", "Khoản thu này là lịch sử mô phỏng: không có tiền thật ở VNPAY để hoàn, nên không thể hoàn qua VNPAY sandbox.");
        if (origin.transactionNo() == null || origin.transactionNo().isBlank()) throw Failure.conflict("NO_VNPAY_TRANSACTION", "Khoản thu chưa có mã giao dịch VNPAY đã xác minh.");
        String requestId = "NXR" + id.toString().replace("-", "").substring(0, 29);
        var request = new VnpayRefundRequest(requestId, refund.amount() == origin.capturedAmount() ? "02" : "03", origin.reference(), refund.amount(), origin.transactionNo(), VnpayAdapter.vnTime(origin.initiatedAt()),
            by == null ? "nexus-auto" : "admin-" + by.toString().substring(0, 8), VnpayAdapter.vnTime(java.time.Instant.now()), "Hoan tien " + requestId + " don " + origin.orderNumber());
        refunds.markSandboxProcessing(id, by, requestId);
        refunds.insertVnpayRequest(id, request);
        audit.record("refund-approve:" + id, by, "REFUND.APPROVED", "VNPAY sandbox refund of " + refund.amount() + " requested (" + requestId + ")", AuditRef.order(orderId, "REQUESTED", "PROCESSING").because(by == null ? "Tự động hoàn tiền qua VNPAY sandbox: đơn hủy trước khi giao hàng" : "Duyệt hoàn tiền qua VNPAY sandbox"));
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

    private RefundRow approveToWallet(UUID id, boolean automatic) {
        tx.executeWithoutResult(s -> {
            UUID by = approver(id, automatic);
            UUID orderId = refunds.orderOf(id);
            wallets.lockBuyer(orders.partiesOf(orderId)[0]);
            LockedOrder order = orders.lock(orderId);
            var refund = refunds.lock(id);
            if (!refund.status().equals("REQUESTED")) return;
            notSelf(by, refund);
            refunds.markWalletProcessing(id, by);
            UUID ledger = wallets.refundCredit(order.buyerId(), refund.amount(), id, by);
            refunds.markSucceeded(id, "WALLET-" + ledger);
            audit.record("refund-approve:" + id, by, "REFUND.APPROVED", "Refund of " + refund.amount() + " credited to the buyer's wallet (ledger " + ledger + ")", AuditRef.order(orderId, "REQUESTED", "SUCCEEDED").because(by == null ? "Tự động hoàn tiền về ví: đơn hủy trước khi giao hàng" : "Hoàn tiền về ví demo"));
            afterSuccess(order, id, refund.amount(), "WALLET");
        });
        return refunds.find(id);
    }

    private LockedRefund begin(UUID id, boolean automatic) {
        UUID by = approver(id, automatic);
        UUID orderId = refunds.orderOf(id);
        orders.lock(orderId);
        var refund = refunds.lock(id);
        if (!refund.status().equals("REQUESTED")) return null;
        notSelf(by, refund);
        refunds.markProcessing(id, by);
        audit.record("refund-approve:" + id, by, "REFUND.APPROVED", "SIMULATED refund of " + refund.amount(), AuditRef.order(orderId, "REQUESTED", "PROCESSING").because(by == null ? "Tự động hoàn tiền (mô phỏng): đơn hủy trước khi giao hàng" : "Duyệt hoàn tiền (mô phỏng)"));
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
