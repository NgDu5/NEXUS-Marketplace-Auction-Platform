package com.group04.platform.payments.service;

import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.orders.model.LockedOrder;
import com.group04.platform.orders.service.OrderService;
import com.group04.platform.payments.dto.OutcomeRequest;
import com.group04.platform.payments.dto.PaymentResponses.EventResult;
import com.group04.platform.payments.dto.PaymentResponses.ReturnCheck;
import com.group04.platform.payments.dto.PaymentResponses.Started;
import com.group04.platform.payments.dto.WalletDtos.LedgerEntry;
import com.group04.platform.payments.dto.WalletDtos.TopUpRequest;
import com.group04.platform.payments.dto.WalletDtos.Topup;
import com.group04.platform.payments.dto.WalletDtos.Wallet;
import com.group04.platform.payments.repository.PaymentRepository;
import com.group04.platform.payments.repository.WalletRepository;
import com.group04.platform.payments.repository.WalletWithdrawalRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.audit.AuditRef;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.crypto.Hashing;
import com.group04.platform.platform.idempotency.IdempotencyKey;
import com.group04.platform.platform.integration.payment.PaymentMode;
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
public class WalletService {
    private static final String NOTICE = "Ví nội bộ để demo, số dư thử nghiệm: không phải tiền thật và không chuyển được cho người khác. Rút tiền chỉ là mô phỏng: không có tiền thật chuyển tới ngân hàng.";

    private final WalletRepository wallets;
    private final WalletWithdrawalRepository withdrawals;
    private final long minWithdraw;
    private final long dailyWithdrawLimit;
    private final PaymentRepository payments;
    private final OrderService orders;
    private final VnpayAdapter vnpay;
    private final Notifier notifier;
    private final Access access;
    private final AuditLog audit;
    private final RequestValidator validator;
    private final TransactionTemplate tx;
    private final PaymentMode mode;
    private final long minTopup;
    private final long maxTopup;
    private final int windowMinutes;

    WalletService(WalletRepository wallets, WalletWithdrawalRepository withdrawals, PaymentRepository payments, OrderService orders, VnpayAdapter vnpay, Notifier notifier, Access access, AuditLog audit, RequestValidator validator, PlatformTransactionManager manager,
                  PaymentMode mode,
                  @Value("${nexus.wallet.min-topup:10000}") long minTopup, @Value("${nexus.wallet.max-topup:50000000}") long maxTopup, @Value("${nexus.wallet.topup-window-minutes:15}") int windowMinutes,
                  @Value("${nexus.wallet.min-withdraw:10000}") long minWithdraw, @Value("${nexus.wallet.daily-withdraw-limit:20000000}") long dailyWithdrawLimit) {
        this.withdrawals = withdrawals; this.minWithdraw = minWithdraw; this.dailyWithdrawLimit = dailyWithdrawLimit;
        this.wallets = wallets; this.payments = payments; this.orders = orders; this.vnpay = vnpay; this.notifier = notifier; this.access = access; this.audit = audit; this.validator = validator;
        this.tx = new TransactionTemplate(manager); this.mode = mode; this.minTopup = minTopup; this.maxTopup = maxTopup; this.windowMinutes = windowMinutes;
    }

    public static boolean isTopupReference(String reference) { return reference != null && reference.startsWith("NXW"); }

    @Transactional
    public Wallet wallet() {
        var actor = access.require("WALLET.VIEW");
        wallets.ensure(actor.id());
        var row = wallets.of(actor.id());
        return new Wallet(row.id(), "VND", Long.toString(row.balance()), Long.toString(minTopup), Long.toString(maxTopup), mode.sandbox() ? "SANDBOX" : "SIMULATED", true, NOTICE, Long.toString(minWithdraw), Long.toString(dailyWithdrawLimit), Long.toString(withdrawals.heldTotal(actor.id())));
    }

    public List<LedgerEntry> ledger(String source, int page, int size) {
        var actor = access.require("WALLET.VIEW");
        if (page < 0 || page > 10000 || size < 1 || size > 100 || (source != null && !Set.of("TOPUP", "ORDER_PAYMENT", "REFUND", "WITHDRAWAL", "WITHDRAWAL_RETURN").contains(source))) throw Failure.invalid("Bộ lọc không hợp lệ.");
        return wallets.ledger(actor.id(), source, page, size);
    }

    public List<Topup> topups() { Instant now = Instant.now(); return wallets.topupsOf(access.require("WALLET.VIEW").id(), 50).stream().map((t) -> t.withWindow(windowMinutes, now)).toList(); }

    public Topup topup(UUID id) { return wallets.topup(id, access.require("WALLET.VIEW").id()).withWindow(windowMinutes, Instant.now()); }

    public Topup resume(UUID id) {
        var actor = access.require("WALLET.TOPUP");
        var topup = wallets.topup(id, actor.id()).withWindow(windowMinutes, Instant.now());
        if (!"SANDBOX".equals(topup.providerMode())) throw Failure.conflict("TOPUP_NOT_RESUMABLE", "Lần nạp này được tạo ở chế độ mô phỏng cũ (lịch sử): không có cổng VNPAY để quay lại và không thể xác nhận ở bản VNPAY sandbox. Hãy tạo lần nạp mới.");
        if (topup.status().equals("SUCCEEDED") || topup.status().equals("FAILED")) throw Failure.conflict("TOPUP_FINAL", "Lần nạp đã có kết quả cuối (" + topup.status() + "); không còn gì để tiếp tục.");
        if (topup.status().equals("UNKNOWN")) throw Failure.conflict("TOPUP_UNDER_RECONCILIATION", "Lần nạp đang được đối soát với VNPAY. Không mở lại cổng để tránh trả tiền hai lần; số dư chỉ đổi khi VNPAY xác nhận.");
        if (!Boolean.TRUE.equals(topup.resumable())) throw Failure.conflict("TOPUP_EXPIRED", "Phiên thanh toán của lần nạp đã hết hạn lúc " + topup.expiresAt() + ". Nếu bạn đã trả tiền, hệ thống đang đối soát và sẽ cộng ví khi VNPAY xác nhận; nếu chưa, hãy tạo lần nạp mới.");
        if (!vnpay.configured()) throw new Failure(503, "PAYMENT_PROVIDER_NOT_CONFIGURED", "Cổng thanh toán VNPAY chưa được cấu hình.");
        return topup.withUrl(url(topup.merchantReference(), Long.parseLong(topup.amount()), topup.initiatedAt()));
    }

    @Transactional
    public Topup startTopup(String idempotencyKey, TopUpRequest req) {
        var actor = access.writing("WALLET.TOPUP");
        validator.check(req);
        String key = IdempotencyKey.require(idempotencyKey);
        long amount = Vnd.parse(req.amount());
        if (amount < minTopup || amount > maxTopup) throw Failure.invalid("Số tiền nạp từ " + minTopup + " ₫ đến " + maxTopup + " ₫.");
        UUID wallet = wallets.ensure(actor.id());
        String hash = Hashing.sha256(actor.id() + ":" + amount + ":" + key);
        var old = wallets.topupByKey(wallet, key);
        if (old != null) {
            if (!hash.equals(wallets.topupHash(wallet, key))) throw Failure.conflict("IDEMPOTENCY_CONFLICT", "Khóa nạp ví đã dùng cho số tiền khác.");
            var windowed = old.withWindow(windowMinutes, Instant.now());
            return Boolean.TRUE.equals(windowed.resumable()) ? windowed.withUrl(url(old.merchantReference(), amount, old.initiatedAt())) : windowed;
        }
        UUID id = UUID.randomUUID();
        String reference;
        Topup created;
        if (mode.sandbox()) {
            if (!vnpay.configured()) throw new Failure(503, "PAYMENT_PROVIDER_NOT_CONFIGURED", "Cổng thanh toán VNPAY chưa được cấu hình (thiếu mã đơn vị/khóa bí mật).");
            reference = "NXW" + id.toString().replace("-", "").substring(0, 30);
            wallets.registerReference(reference, "WALLET_TOPUP", id);
            created = wallets.insertTopup(id, wallet, actor.id(), key, hash, amount, "VNPAY", "SANDBOX", reference, windowMinutes + 2).withWindow(windowMinutes, Instant.now());
            if (Boolean.TRUE.equals(created.resumable())) created = created.withUrl(url(reference, amount, created.initiatedAt()));
        } else {
            reference = "NX-W-" + id;
            wallets.registerReference(reference, "WALLET_TOPUP", id);
            created = wallets.insertTopup(id, wallet, actor.id(), key, hash, amount, "NEXUS_PAYMENT_SIMULATOR", "SIMULATED", reference, 10).withWindow(windowMinutes, Instant.now());
        }
        audit.record("wallet-topup:" + id, actor.id(), "WALLET.TOPUP_STARTED", (mode.sandbox() ? "VNPAY sandbox intent " : "SIMULATED intent ") + amount + "; no real money");
        return created;
    }

    private String url(String reference, long amount, Instant createdAt) {
        return vnpay.paymentUrl(reference, amount, "Nap vi NEXUS", ClientAddress.current(), createdAt, createdAt.plusSeconds(windowMinutes * 60L));
    }

    public Map<String, String> ipn(VnpayAdapter.Notice notice, Map<String, String> params) {
        var topup = wallets.findByReference("VNPAY", "SANDBOX", notice.reference());
        if (topup == null) return Map.of("RspCode", "01", "Message", "Order not found");
        if (notice.amount() != topup.amount()) {
            audit(topup.id(), "PAYMENT.TOPUP_REJECTED", "VNPAY reported " + notice.amount() + " for a top-up of " + topup.amount());
            return Map.of("RspCode", "04", "Message", "Invalid amount");
        }
        if (!notice.success() && !notice.declined()) {
            audit(topup.id(), "PAYMENT.TOPUP_REJECTED", "VNPAY reported code " + notice.responseCode() + ", status '" + notice.transactionStatus() + "', transaction '" + notice.transactionNo() + "': not conclusive; held for reconciliation");
            tx.executeWithoutResult(s -> wallets.markTopupUnknown(topup.id(), "VNPAY báo kết quả chưa kết luận được; chờ truy vấn"));
            return Map.of("RspCode", "00", "Message", "Received; held for reconciliation");
        }
        String status = notice.success() ? "SUCCEEDED" : "FAILED";
        EventResult result = tx.execute(s -> apply(topup.id(), status, notice.transactionNo(), notice.amount(), Instant.now(), "VNPAY_" + notice.responseCode()));
        return result.effect().equals("APPLIED") ? Map.of("RspCode", "00", "Message", "Confirm Success") : Map.of("RspCode", "02", "Message", "Order already confirmed");
    }

    public ReturnCheck returnCheck(VnpayAdapter.Notice notice) {
        var topup = wallets.findByReference("VNPAY", "SANDBOX", notice.reference());
        if (topup == null) return new ReturnCheck(false, null, null, "INVALID", null);
        String outcome = switch (topup.status()) {
            case "SUCCEEDED" -> "CREDITED";
            case "FAILED" -> notice.responseCode().equals("24") ? "CANCELLED" : "FAILED";
            default -> notice.success() || !notice.declined() ? "AWAITING_CONFIRMATION" : notice.responseCode().equals("24") ? "CANCELLED" : "FAILED";
        };
        return new ReturnCheck(true, notice.reference(), null, outcome, topup.status(), "WALLET_TOPUP", topup.id());
    }

    public EventResult simulate(UUID topupId, OutcomeRequest req) {
        if (!mode.fakePaymentEndpoints()) throw new Failure(404, "SIMULATOR_DISABLED", "Chỉ có ở chế độ thử nghiệm: bản chạy VNPAY sandbox không có thao tác giả lập nạp ví.");
        access.require("PAYMENT.REVIEW");
        validator.check(req);
        if (!Set.of("SUCCEEDED", "FAILED", "UNKNOWN").contains(req.outcome())) throw Failure.invalid("Kết quả mô phỏng không hợp lệ.");
        return tx.execute(s -> {
            var topup = wallets.lockTopup(topupId);
            if (!topup.providerMode().equals("SIMULATED")) throw Failure.missing();
            if (req.outcome().equals("UNKNOWN")) {
                if (topup.status().equals("PENDING") && wallets.markTopupUnknown(topupId, "Simulator: kết quả chưa rõ, cần đối soát") > 0) {
                    audit(topupId, "WALLET.TOPUP_UNKNOWN", "Simulated provider gave no final answer");
                    return new EventResult(topupId, "UNKNOWN", "APPLIED", null);
                }
                return new EventResult(topupId, topup.status(), "REPLAY_OR_TERMINAL", null);
            }
            return apply(topupId, req.outcome(), "SIM-TOPUP-" + topupId, topup.amount(), Instant.now(), "SIMULATED_DECLINED");
        });
    }

    public void queryTopup(UUID id) {
        var due = wallets.due(id);
        if (due == null) return;
        if (!due.providerMode().equals("SANDBOX")) { tx.executeWithoutResult(s -> wallets.markTopupUnknown(id, "Chưa có kết quả xác minh; đối soát thủ công")); return; }
        if (!vnpay.configured()) return;
        VnpayAdapter.QueryAnswer answer;
        try { answer = vnpay.query(due.reference(), due.amount(), "Nap vi NEXUS", due.createdAt(), "127.0.0.1"); }
        catch (RuntimeException unreachable) { tx.executeWithoutResult(s -> wallets.markTopupUnknown(id, "VNPAY không phản hồi; sẽ hỏi lại")); return; }
        if (!answer.captured() && !answer.definitelyNotPaid()) { tx.executeWithoutResult(s -> wallets.markTopupUnknown(id, "VNPAY chưa có kết quả cuối; sẽ hỏi lại")); return; }
        String status = answer.captured() ? "SUCCEEDED" : "FAILED";
        long amount = answer.captured() ? answer.amount() : due.amount();
        String transaction = answer.captured() ? answer.transactionNo() : "";
        try {
            tx.execute(s -> apply(id, status, transaction, amount, Instant.now(), "VNPAY_QUERY"));
            tx.executeWithoutResult(s -> wallets.noteReconciled(id, "VNPAY querydr " + status));
        } catch (Failure rejected) {
            tx.executeWithoutResult(s -> wallets.markTopupUnknown(id, "Kết quả không khớp (" + rejected.code + "); chờ đối soát"));
        }
    }

    public List<UUID> dueTopups() { return wallets.dueForQuery(); }

    private EventResult apply(UUID topupId, String status, String transactionId, long amount, Instant when, String failureCode) {
        var owner = wallets.ownerOfTopup(topupId);
        wallets.lockUserShare(owner.userId());
        wallets.lockWallet(owner.walletId());
        var topup = wallets.lockTopup(topupId);
        if (amount != topup.amount()) throw Failure.conflict("PAYMENT_AMOUNT_MISMATCH", "Số tiền provider không khớp yêu cầu nạp.");
        if (topup.status().equals("SUCCEEDED")) return new EventResult(topupId, "SUCCEEDED", "REPLAY_OR_TERMINAL", null);
        if (topup.status().equals("FAILED")) {
            if (status.equals("SUCCEEDED")) audit(topupId, "PAYMENT.TOPUP_CONTRADICTION", "A final failure was already recorded and the provider now reports success (" + transactionId + "); staff must reconcile, nothing was credited");
            return new EventResult(topupId, "FAILED", "REPLAY_OR_TERMINAL", null);
        }
        if (topup.lastProviderEventAt() != null && when.isBefore(topup.lastProviderEventAt())) return new EventResult(topupId, topup.status(), "STALE", null);
        UUID user = topup.userId();
        if (status.equals("SUCCEEDED")) {
            wallets.claimTransaction(topup.providerCode(), topup.providerMode(), transactionId, "WALLET_TOPUP", topupId);
            wallets.markTopupSucceeded(topupId, transactionId, amount, when);
            UUID ledger = wallets.post(wallets.lockOf(user), amount, "TOPUP", "topup:" + topupId, topupId, null, null, topup.merchantReference(), null);
            audit.record("wallet-topup-credit:" + topupId, null, "WALLET.TOPUP_CREDITED", "Verified " + topup.providerCode() + " " + topup.providerMode() + " " + amount + " ledger " + ledger, AuditRef.none());
            notifier.notify(user, "WALLET_TOPUP_SUCCEEDED", "WALLET_TOPUP", topupId, "Nạp ví thành công", "Đã cộng " + amount + " ₫ vào ví demo của bạn.", "wallet-topup:" + topupId + ":ok");
        } else {
            wallets.markTopupFailed(topupId, when, failureCode);
            audit(topupId, "WALLET.TOPUP_FAILED", failureCode);
            notifier.notify(user, "WALLET_TOPUP_FAILED", "WALLET_TOPUP", topupId, "Nạp ví chưa thành công", "Lần nạp " + amount + " ₫ không thành công; tài khoản của bạn không bị trừ trên ví.", "wallet-topup:" + topupId + ":failed");
        }
        return new EventResult(topupId, status, "APPLIED", null);
    }

    private void audit(UUID topupId, String action, String details) {
        tx.executeWithoutResult(s -> audit.record("wallet-topup-event:" + UUID.randomUUID(), null, action, "top-up " + topupId + ": " + details, AuditRef.none()));
    }

    public Started payOrder(UUID buyer, LockedOrder order, int attempt, String idempotencyKey) {
        access.require("WALLET.PAY");
        wallets.ensure(buyer);
        var wallet = wallets.lockOf(buyer);
        long total = order.totalAmount();
        if (wallet.balance() < total) throw Failure.conflict("INSUFFICIENT_WALLET_BALANCE", "Số dư ví " + wallet.balance() + " ₫ chưa đủ: còn thiếu " + (total - wallet.balance()) + " ₫. Hãy nạp thêm hoặc chọn thanh toán VNPAY.");
        UUID payment = UUID.randomUUID();
        String reference = "NX-WP-" + payment;
        wallets.registerReference(reference, "ORDER_PAYMENT", payment);
        String transaction = "WALLET-" + payment;
        var started = payments.insertWalletPayment(payment, order.id(), attempt, idempotencyKey, Hashing.sha256("pay|" + order.id() + "|WALLET|" + idempotencyKey), reference, total, transaction);
        UUID ledger = wallets.post(wallet, -total, "ORDER_PAYMENT", "pay:" + payment, null, payment, null, reference, buyer);
        orders.markPaid(order.id());
        audit.record("payment-start:" + payment, buyer, "PAYMENT.WALLET_PAID", "Wallet debit " + total + " ledger " + ledger + "; demo balance, no real money", AuditRef.order(order.id(), "AWAITING_PAYMENT", "PAID").payment(payment).because("Thanh toán bằng ví demo"));
        return started;
    }

    public void lockBuyer(UUID buyer) { wallets.lockUserShare(buyer); }

    public UUID refundCredit(UUID buyer, long amount, UUID refund, UUID actor) {
        wallets.ensure(buyer);
        var wallet = wallets.lockOf(buyer);
        return wallets.post(wallet, amount, "REFUND", "refund:" + refund, null, null, refund, "NX-WR-" + refund, actor);
    }
}
