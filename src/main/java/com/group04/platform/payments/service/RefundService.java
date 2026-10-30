package com.group04.platform.payments.service;

import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.orders.model.LockedOrder;
import com.group04.platform.orders.service.OrderService;
import com.group04.platform.payments.dto.OutcomeRequest;
import com.group04.platform.payments.dto.PaymentResponses.RefundRow;
import com.group04.platform.payments.model.LockedRefund;
import com.group04.platform.payments.repository.PaymentRepository;
import com.group04.platform.payments.repository.RefundRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.audit.AuditRef;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.integration.payment.PaymentMode;
import com.group04.platform.platform.integration.payment.RefundAdapter;
import com.group04.platform.platform.integration.payment.RefundReceipt;
import com.group04.platform.platform.validation.RequestValidator;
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
    private final PaymentMode mode;

    RefundService(RefundRepository refunds, PaymentRepository payments, OrderService orders, RefundAdapter adapter, WalletService wallets, Access access, AuditLog audit, Notifier notifier, RequestValidator validator,
                  PlatformTransactionManager manager, PaymentMode mode) {
        this.refunds = refunds; this.payments = payments; this.orders = orders; this.adapter = adapter; this.wallets = wallets; this.access = access; this.audit = audit; this.notifier = notifier; this.validator = validator;
        this.tx = new TransactionTemplate(manager); this.mode = mode;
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
            afterSuccess(order, id, refund.amount(), true);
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
                afterSuccess(order, id, refund.amount(), false);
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

    private void afterSuccess(LockedOrder order, UUID refundId, long amount, boolean toWallet) {
        boolean full = refunds.succeededTotal(order.id()) >= order.totalAmount();
        boolean closed = full && orders.markRefundedLocked(order, null, "Full refund succeeded");
        var head = orders.headline(order.id());
        notifier.notify(order.buyerId(), "REFUND_SUCCEEDED", "ORDER", order.id(), "Đã hoàn tiền đơn " + head.orderNumber(), (toWallet ? "Số tiền " + amount + " ₫ đã được hoàn vào ví demo của bạn." : "Số tiền " + amount + " ₫ đã được hoàn lại (mô phỏng, không có tiền thật).") + (closed ? " Đơn được đóng với trạng thái đã hoàn tiền." : ""), "refund-succeeded:" + refundId + ":buyer");
        if (closed) notifier.notify(order.sellerId(), "ORDER_REFUNDED", "ORDER", order.id(), "Đơn " + head.orderNumber() + " đã hoàn tiền cho người mua", "Đơn đã được hoàn tiền toàn bộ; khoản này không còn được tính vào doanh thu.", "refund-succeeded:" + refundId + ":seller");
    }

    private String outcomeOf(OutcomeRequest req) {
        String outcome = req == null || req.outcome() == null || req.outcome().isBlank() ? "SUCCEEDED" : req.outcome();
        if (!OUTCOMES.contains(outcome)) throw Failure.invalid("Kết quả mô phỏng không hợp lệ.");
        return outcome;
    }

        private void enabled() { if (!mode.fakePaymentEndpoints()) throw new Failure(404, "SIMULATOR_DISABLED", "Chỉ có ở chế độ thử nghiệm: hoàn tiền qua VNPAY sandbox không có thao tác giả lập."); }
}
