package com.group04.platform.orders.service;

import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.platform.integration.payout.PayoutAdapter;
import com.group04.platform.platform.integration.payout.SimulatedPayout;
import com.group04.platform.orders.dto.WithdrawalDtos.OutcomeRequest;
import com.group04.platform.orders.dto.WithdrawalDtos.WithdrawRequest;
import com.group04.platform.orders.dto.WithdrawalDtos.Withdrawal;
import com.group04.platform.orders.repository.SellerFundsRepository;
import com.group04.platform.orders.repository.SellerFundsRepository.Balances;
import com.group04.platform.orders.repository.SellerWithdrawalRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.crypto.Hashing;
import com.group04.platform.platform.idempotency.IdempotencyKey;
import com.group04.platform.platform.validation.RequestValidator;
import com.group04.platform.platform.validation.Vnd;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

@Service
@org.springframework.modulith.NamedInterface("api")
public class SellerWithdrawalService {
    private static final Logger LOG = LoggerFactory.getLogger(SellerWithdrawalService.class);

    private final SellerWithdrawalRepository withdrawals;
    private final SellerFundsRepository funds;
    private final PayoutAdapter adapter;
    private final SimulatedPayout simulator;
    private final Access access;
    private final AuditLog audit;
    private final Notifier notifier;
    private final RequestValidator validator;
    private final TransactionTemplate tx;
    private final boolean simulatorEnabled;
    private final SellerProgramService program;

    SellerWithdrawalService(SellerWithdrawalRepository withdrawals, SellerFundsRepository funds, PayoutAdapter adapter, SimulatedPayout simulator, Access access, AuditLog audit, Notifier notifier, RequestValidator validator,
                            PlatformTransactionManager manager, SellerProgramService program, @Value("${nexus.simulator-enabled:false}") boolean simulatorEnabled) {
        this.program = program;
        this.withdrawals = withdrawals; this.funds = funds; this.adapter = adapter; this.simulator = simulator; this.access = access; this.audit = audit; this.notifier = notifier; this.validator = validator;
        this.tx = new TransactionTemplate(manager); this.simulatorEnabled = simulatorEnabled;
    }

    private record Reserved(UUID id, boolean fresh) {}

    public Withdrawal request(String idempotencyKey, WithdrawRequest req) {
        String key = IdempotencyKey.require(idempotencyKey);
        Reserved reserved = tx.execute(s -> reserve(key, req));
        if (reserved.fresh()) {
            tx.executeWithoutResult(s -> withdrawals.markSubmitted(reserved.id()));
            try {
                var result = adapter.submit(reserved.id().toString(), Vnd.parse(req.amount()));
                finish(reserved.id(), result.status(), result.reference(), result.status().equals("FAILED") ? "Simulated payout declined" : null);
            } catch (RuntimeException unknown) {
                LOG.warn("Payout answer unknown for withdrawal {}: {}", reserved.id(), unknown.getMessage());
                finish(reserved.id(), "UNKNOWN", null, "No answer from the simulator; money stays reserved until a verified outcome");
            }
        }
        return withdrawals.view(reserved.id());
    }

    private Reserved reserve(String key, WithdrawRequest req) {
        var actor = access.writing("WITHDRAWAL.CREATE");
        validator.check(req);
        long amount = Vnd.parse(req.amount());
        String hash = Hashing.sha256("withdraw|" + amount);
        Balances before = funds.lockFunds(actor.id());
        var existing = withdrawals.findByKey(actor.id(), key);
        if (existing != null) {
            if (!existing.requestHash().equals(hash)) throw Failure.conflict("IDEMPOTENCY_CONFLICT", "Khóa này đã dùng cho một yêu cầu rút tiền khác.");
            return new Reserved(existing.id(), false);
        }
        program.requireWithdrawalAllowed(actor.id(), amount);
        if (before.available() < amount) throw Failure.conflict("INSUFFICIENT_FUNDS", "Số dư khả dụng không đủ để rút " + amount + " ₫.");
        UUID id = withdrawals.insert(actor.id(), amount, key, hash);
        Balances after = new Balances(before.available() - amount, before.withdrawing() + amount, before.withdrawn());
        funds.addLedger(actor.id(), "WITHDRAW_HOLD", amount, null, id, "hold:" + id, after);
        funds.setFunds(actor.id(), after);
        audit.record("withdrawal-hold:" + id, actor.id(), "WITHDRAWAL.REQUESTED", "SIMULATED withdrawal of " + amount + " VND reserved");
        return new Reserved(id, true);
    }

    void finish(UUID id, String status, String reference, String reason) {
        tx.executeWithoutResult(s -> {
            UUID seller = withdrawals.sellerOf(id);
            Balances before = funds.lockFunds(seller);
            var row = withdrawals.lock(id);
            if (row == null || Set.of("SUCCEEDED", "FAILED").contains(row.status())) return;
            if (status.equals("UNKNOWN") && row.status().equals("UNKNOWN")) return;
            if (withdrawals.finish(id, status, reference, reason) == 0) return;
            if (status.equals("SUCCEEDED")) {
                Balances after = new Balances(before.available(), before.withdrawing() - row.amount(), before.withdrawn() + row.amount());
                funds.addLedger(seller, "WITHDRAW_SETTLE", row.amount(), null, id, "settle:" + id, after);
                funds.setFunds(seller, after);
                audit.record("withdrawal-settle:" + id, null, "WITHDRAWAL.SUCCEEDED", "SIMULATED payout " + row.amount() + " VND");
                notifier.notify(seller, "WITHDRAWAL_SUCCEEDED", null, null, "Rút tiền (mô phỏng) thành công", "Đã rút " + row.amount() + " ₫ qua PayoutSimulator. Đây là mô phỏng, không có tiền thật chuyển đi.", "withdrawal-settle:" + id);
            } else if (status.equals("FAILED")) {
                Balances after = new Balances(before.available() + row.amount(), before.withdrawing() - row.amount(), before.withdrawn());
                funds.addLedger(seller, "WITHDRAW_RELEASE", row.amount(), null, id, "release-w:" + id, after);
                funds.setFunds(seller, after);
                audit.record("withdrawal-release:" + id, null, "WITHDRAWAL.FAILED", "SIMULATED payout failed; " + row.amount() + " VND returned to available");
                notifier.notify(seller, "WITHDRAWAL_FAILED", null, null, "Rút tiền (mô phỏng) thất bại", "Yêu cầu rút " + row.amount() + " ₫ thất bại; số tiền đã trả lại số dư khả dụng.", "withdrawal-release:" + id);
            } else {
                audit.record("withdrawal-unknown:" + id, null, "WITHDRAWAL.UNKNOWN", "No verified answer; " + row.amount() + " VND stays reserved");
            }
        });
    }

    public List<UUID> dueStuck() { return withdrawals.stuckProcessing(); }

    public void markUnknown(UUID id) { finish(id, "UNKNOWN", null, "No result was recorded for this request; money stays reserved until a verified outcome"); }

    public Withdrawal resolve(UUID id, OutcomeRequest req) {
        if (!simulatorEnabled) throw new Failure(404, "SIMULATOR_DISABLED", "Simulator đã tắt.");
        access.require("PAYMENT.REVIEW");
        validator.check(req);
        if (!Set.of("SUCCEEDED", "FAILED").contains(req.outcome())) throw Failure.invalid("Kết quả cuối phải là SUCCEEDED hoặc FAILED.");
        withdrawals.sellerOf(id);
        finish(id, req.outcome(), req.outcome().equals("SUCCEEDED") ? "SIM-PAYOUT-" + id : null, req.outcome().equals("FAILED") ? "Verified failed by staff (simulator)" : null);
        return withdrawals.view(id);
    }

    public String scenario(String outcome) {
        if (!simulatorEnabled) throw new Failure(404, "SIMULATOR_DISABLED", "Simulator đã tắt.");
        access.require("PAYMENT.REVIEW");
        if (!Set.of("SUCCEEDED", "FAILED", "UNKNOWN").contains(outcome)) throw Failure.invalid("Kịch bản mô phỏng không hợp lệ.");
        simulator.setOutcome(outcome);
        return simulator.outcome();
    }

    public List<Withdrawal> mine() { return withdrawals.ofSeller(access.require("PAYABLE.VIEW").id()); }
}
