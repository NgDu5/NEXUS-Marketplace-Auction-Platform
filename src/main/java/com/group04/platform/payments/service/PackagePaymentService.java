package com.group04.platform.payments.service;

import com.group04.platform.orders.service.SellerProgramService;
import com.group04.platform.payments.dto.PaymentResponses.ReturnCheck;
import com.group04.platform.payments.repository.PackagePaymentRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.idempotency.IdempotencyKey;
import com.group04.platform.platform.integration.payment.PaymentMode;
import com.group04.platform.platform.integration.vnpay.VnpayAdapter;
import com.group04.platform.platform.web.ClientAddress;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * A VIP/Pro package paid straight through VNPAY, for a seller whose available balance is too small.
 * The package starts only on a signed success from VNPAY (the IPN, the signed return when confirm-on-return is on, or a query), with the same amount.
 */
@Service
@org.springframework.modulith.NamedInterface("api")
public class PackagePaymentService {
    /** What the browser needs to go on to the gateway. */
    public record Checkout(UUID id, String status, String paymentUrl) {}

    private static final int WINDOW_MINUTES = 15;

    private final PackagePaymentRepository payments;
    private final SellerProgramService program;
    private final VnpayAdapter vnpay;
    private final PaymentMode mode;
    private final Access access;
    private final AuditLog audit;
    private final TransactionTemplate tx;

    PackagePaymentService(PackagePaymentRepository payments, SellerProgramService program, VnpayAdapter vnpay, PaymentMode mode, Access access, AuditLog audit, PlatformTransactionManager manager) {
        this.payments = payments; this.program = program; this.vnpay = vnpay; this.mode = mode; this.access = access; this.audit = audit; this.tx = new TransactionTemplate(manager);
    }

    public static boolean isReference(String reference) { return reference != null && reference.startsWith("NXG"); }

    @Transactional
    public Checkout start(String idempotencyKey, String code) {
        UUID seller = access.writing("SELLER.PACKAGE.BUY").id();
        String key = IdempotencyKey.require(idempotencyKey);
        long price = program.priceOf(code);
        if (!mode.sandbox() || !vnpay.configured()) throw new Failure(503, "PAYMENT_PROVIDER_NOT_CONFIGURED", "Máy chủ này chưa cấu hình VNPAY; hãy mua gói bằng số dư khả dụng.");
        var again = payments.byKey(seller, key);
        if (again != null) {
            if (!again.packageCode().equals(code)) throw Failure.conflict("IDEMPOTENCY_CONFLICT", "Khóa thanh toán đã dùng cho gói khác.");
            if (!again.status().equals("PENDING")) throw Failure.conflict("PACKAGE_PAYMENT_FINAL", "Lần thanh toán này đã có kết quả; hãy tải lại trang.");
            return checkout(again);
        }
        UUID id = UUID.randomUUID();
        String reference = "NXG" + id.toString().replace("-", "").substring(0, 30);
        payments.insert(id, seller, code, price, key, reference, WINDOW_MINUTES + 2);
        audit.record("seller-package-payment:" + id, seller, "SELLER.PACKAGE_PAYMENT_STARTED", code + " " + price + " VND via VNPAY sandbox");
        return checkout(payments.find(id));
    }

    private Checkout checkout(PackagePaymentRepository.Row row) {
        return new Checkout(row.id(), row.status(), vnpay.paymentUrl(row.reference(), row.amount(), "Mua goi nguoi ban NEXUS", ClientAddress.current(), row.createdAt(), row.createdAt().plusSeconds(WINDOW_MINUTES * 60L)));
    }

    public Map<String, String> ipn(VnpayAdapter.Notice notice) {
        var row = payments.byReference(notice.reference());
        if (row == null) return Map.of("RspCode", "01", "Message", "Order not found");
        if (notice.amount() != row.amount()) return Map.of("RspCode", "04", "Message", "Invalid amount");
        if (!notice.success() && !notice.declined()) {
            tx.executeWithoutResult(s -> payments.unknown(row.id()));
            return Map.of("RspCode", "00", "Message", "Received; held for reconciliation");
        }
        boolean applied = Boolean.TRUE.equals(tx.execute(s -> settle(row.id(), notice.success(), notice.transactionNo())));
        return applied ? Map.of("RspCode", "00", "Message", "Confirm Success") : Map.of("RspCode", "02", "Message", "Order already confirmed");
    }

    /** Applies a final answer once. A package is activated in the same transaction that marks the payment paid. */
    private boolean settle(UUID id, boolean paid, String transaction) {
        var row = payments.lock(id);
        if (row == null || row.status().equals("SUCCEEDED")) return false;
        if (!paid) {
            if (row.status().equals("FAILED")) return false;
            payments.failed(id);
            return true;
        }
        if (transaction == null || transaction.isBlank() || !payments.claimTransaction(transaction, id)) return false;
        payments.succeeded(id, transaction);
        program.activatePaid(row.sellerId(), row.packageCode(), row.amount(), "vnpay-package:" + id);
        return true;
    }

    public ReturnCheck returnCheck(VnpayAdapter.Notice notice) {
        var row = payments.byReference(notice.reference());
        if (row == null) return new ReturnCheck(false, null, null, "INVALID", null);
        String outcome = switch (row.status()) {
            case "SUCCEEDED" -> "CREDITED";
            case "FAILED" -> notice.responseCode().equals("24") ? "CANCELLED" : "FAILED";
            default -> notice.success() || !notice.declined() ? "AWAITING_CONFIRMATION" : notice.responseCode().equals("24") ? "CANCELLED" : "FAILED";
        };
        return new ReturnCheck(true, notice.reference(), null, outcome, row.status(), "SELLER_PACKAGE", row.id());
    }

    public List<UUID> due() { return payments.due(); }

    /** Asks VNPAY about a payment that never reported back. */
    public void query(UUID id) {
        var row = payments.find(id);
        if (row == null || !vnpay.configured()) return;
        VnpayAdapter.QueryAnswer answer;
        try { answer = vnpay.query(row.reference(), row.amount(), "Mua goi nguoi ban NEXUS", row.createdAt() == null ? Instant.now() : row.createdAt(), "127.0.0.1"); }
        catch (RuntimeException unreachable) { tx.executeWithoutResult(s -> payments.unknown(id)); return; }
        if (answer.captured() && answer.amount() == row.amount()) tx.executeWithoutResult(s -> settle(id, true, answer.transactionNo()));
        else if (answer.definitelyNotPaid()) tx.executeWithoutResult(s -> settle(id, false, ""));
        else tx.executeWithoutResult(s -> payments.unknown(id));
    }
}
