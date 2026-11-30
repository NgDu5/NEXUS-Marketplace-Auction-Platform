package com.group04.platform.payments.service;

import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.payments.dto.WalletDtos.BankAccount;
import com.group04.platform.payments.dto.WalletDtos.BankOption;
import com.group04.platform.payments.dto.WalletDtos.LinkAccountRequest;
import com.group04.platform.payments.dto.WalletDtos.WithdrawRequest;
import com.group04.platform.payments.dto.WalletDtos.Withdrawal;
import com.group04.platform.payments.repository.WalletRepository;
import com.group04.platform.payments.repository.WalletWithdrawalRepository;
import com.group04.platform.payments.repository.WalletWithdrawalRepository.Row;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.audit.AuditRef;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.crypto.Hashing;
import com.group04.platform.platform.idempotency.IdempotencyKey;
import com.group04.platform.platform.integration.payout.BankTransfer;
import com.group04.platform.platform.validation.RequestValidator;
import com.group04.platform.platform.validation.Vnd;
import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * A buyer takes the wallet balance out to a bank account. The bank is simulated (no real money moves), but everything around it is not: the account is linked with the holder name the bank shows (it must be the
 * owner's), the amount leaves the balance in the same transaction that records the request (so it cannot be spent twice), the transfer goes out once after the bank's few seconds, a refusal gives the money back exactly
 * once, and a transfer the bank did not answer stays held and is asked about again until the bank settles it. A repeated request with the same key is the same withdrawal.
 */
@Service
@org.springframework.modulith.NamedInterface("api")
public class WalletWithdrawalService {
    private static final Logger LOG = LoggerFactory.getLogger(WalletWithdrawalService.class);
    private static final int MAX_ACCOUNTS = 3;

    private final WalletWithdrawalRepository withdrawals;
    private final WalletRepository wallets;
    private final BankTransfer bank;
    private final Notifier notifier;
    private final Access access;
    private final AuditLog audit;
    private final RequestValidator validator;
    private final TransactionTemplate tx;
    private final long minWithdraw;
    private final long dailyLimit;

    WalletWithdrawalService(WalletWithdrawalRepository withdrawals, WalletRepository wallets, BankTransfer bank, Notifier notifier, Access access, AuditLog audit, RequestValidator validator, PlatformTransactionManager manager,
                            @Value("${nexus.wallet.min-withdraw:10000}") long minWithdraw, @Value("${nexus.wallet.daily-withdraw-limit:20000000}") long dailyLimit) {
        this.withdrawals = withdrawals; this.wallets = wallets; this.bank = bank; this.notifier = notifier; this.access = access; this.audit = audit; this.validator = validator;
        this.tx = new TransactionTemplate(manager); this.minWithdraw = minWithdraw; this.dailyLimit = dailyLimit;
    }

    // ------------------------------------------------------------------------------------------------ bank accounts

    public List<BankOption> banks() {
        access.require("WALLET.WITHDRAW");
        return bank.banks().stream().map((b) -> new BankOption(b.code(), b.name())).toList();
    }

    public List<BankAccount> accounts() { return withdrawals.accountsOf(access.require("WALLET.WITHDRAW").id()).stream().map(this::view).toList(); }

    @Transactional
    public BankAccount link(LinkAccountRequest req) {
        var actor = access.writing("WALLET.WITHDRAW");
        validator.check(req);
        if (bank.banks().stream().noneMatch((b) -> b.code().equals(req.bankCode()))) throw Failure.invalid("Ngân hàng không có trong danh sách.");
        wallets.lockUserShare(actor.id());
        if (withdrawals.accountExists(actor.id(), req.bankCode(), req.accountNumber())) throw Failure.conflict("ACCOUNT_ALREADY_LINKED", "Tài khoản này đã được liên kết.");
        if (withdrawals.accountsOf(actor.id()).size() >= MAX_ACCOUNTS) throw Failure.conflict("TOO_MANY_ACCOUNTS", "Chỉ liên kết tối đa " + MAX_ACCOUNTS + " tài khoản; hãy gỡ một tài khoản cũ.");
        String owner = wallets.fullNameOf(actor.id());
        String shown = bank.lookupHolder(req.bankCode(), req.accountNumber(), owner).orElseThrow(() -> Failure.conflict("ACCOUNT_NOT_FOUND", "Ngân hàng không tìm thấy tài khoản này. Kiểm tra lại ngân hàng và số tài khoản."));
        if (!same(shown, owner)) throw Failure.conflict("HOLDER_NOT_OWNER", "Tài khoản phải đứng tên chính chủ: ngân hàng báo tên \"" + shown + "\", khác tên tài khoản NEXUS.");
        if (req.accountHolder() != null && !same(req.accountHolder(), shown)) throw Failure.conflict("HOLDER_MISMATCH", "Tên chủ tài khoản bạn nhập không khớp với tên ngân hàng báo (" + shown + ").");
        var account = withdrawals.insertAccount(actor.id(), req.bankCode(), req.accountNumber(), shown);
        audit.record("wallet-bank-link:" + account.id(), actor.id(), "WALLET.BANK_ACCOUNT_LINKED", "Linked " + req.bankCode() + " account " + mask(req.accountNumber()) + " (simulated bank)", AuditRef.none());
        return view(account);
    }

    @Transactional
    public void unlink(UUID id) {
        var actor = access.writing("WALLET.WITHDRAW");
        wallets.lockUserShare(actor.id());
        var account = withdrawals.account(actor.id(), id);
        if (withdrawals.accountInUse(account.id())) throw Failure.conflict("ACCOUNT_IN_USE", "Có lệnh rút đang xử lý tới tài khoản này; chờ lệnh hoàn tất rồi gỡ.");
        withdrawals.removeAccount(account.id());
        audit.record("wallet-bank-unlink:" + account.id(), actor.id(), "WALLET.BANK_ACCOUNT_REMOVED", "Removed " + account.bankCode() + " account " + mask(account.accountNumber()), AuditRef.none());
    }

    // ------------------------------------------------------------------------------------------------ withdrawals

    public List<Withdrawal> mine() { return withdrawals.of(access.require("WALLET.WITHDRAW").id(), 50).stream().map(this::view).toList(); }

    public Withdrawal one(UUID id) {
        var actor = access.require("WALLET.WITHDRAW");
        var row = withdrawals.find(id);
        if (!row.userId().equals(actor.id())) throw Failure.missing();
        return view(row);
    }

    @Transactional
    public Withdrawal request(String idempotencyKey, WithdrawRequest req) {
        var actor = access.writing("WALLET.WITHDRAW");
        validator.check(req);
        String key = IdempotencyKey.require(idempotencyKey);
        long amount = Vnd.parse(req.amount());
        UUID accountId;
        try { accountId = UUID.fromString(req.accountId()); } catch (IllegalArgumentException bad) { throw Failure.invalid("Chọn tài khoản nhận tiền."); }
        UUID walletId = wallets.ensure(actor.id());
        wallets.lockUserShare(actor.id());
        var wallet = wallets.lockOf(actor.id());
        String hash = Hashing.sha256("withdraw|" + actor.id() + "|" + accountId + "|" + amount + "|" + key);
        var old = withdrawals.byKey(walletId, key);
        if (old != null) {
            if (!hash.equals(old.requestHash())) throw Failure.conflict("IDEMPOTENCY_CONFLICT", "Khóa này đã dùng cho một lệnh rút khác.");
            return view(old);
        }
        if (amount < minWithdraw) throw Failure.invalid("Số tiền rút tối thiểu là " + minWithdraw + " ₫.");
        var account = withdrawals.account(actor.id(), accountId);
        long today = withdrawals.requestedToday(actor.id());
        if (today + amount > dailyLimit) throw Failure.conflict("DAILY_LIMIT_EXCEEDED", "Vượt hạn mức rút trong ngày: tối đa " + dailyLimit + " ₫, hôm nay bạn đã yêu cầu " + today + " ₫.");
        if (wallet.balance() < amount) throw Failure.conflict("INSUFFICIENT_WALLET_BALANCE", "Số dư ví " + wallet.balance() + " ₫ chưa đủ để rút " + amount + " ₫.");
        UUID id = UUID.randomUUID();
        String reference = "NXWD" + id.toString().replace("-", "").substring(0, 28);
        Row row = withdrawals.insert(id, walletId, actor.id(), account, key, hash, amount, reference, bank.latencySeconds(reference));
        UUID ledger = wallets.postWithdrawal(wallet, -amount, "WITHDRAWAL", "wd:" + id, id, reference);
        audit.record("wallet-withdraw:" + id, actor.id(), "WALLET.WITHDRAWAL_REQUESTED", "Withdrawal of " + amount + " VND to " + account.bankCode() + " " + mask(account.accountNumber()) + " held (ledger " + ledger + "); simulated bank, no real money", AuditRef.none());
        return view(row);
    }

    // ------------------------------------------------------------------------------------------------ the bank's side, driven by the scheduled job

    public List<UUID> dueWithdrawals() { return withdrawals.due(); }

    private record Claim(Row row, boolean sending) {}

    /** Sends the transfer when its time has come (exactly once), or asks the bank again about one whose answer is missing, then records what the bank said. */
    public void advance(UUID id) {
        Claim claim = tx.execute(s -> {
            Row row = withdrawals.find(id);
            if (row.status().equals("SUCCEEDED") || row.status().equals("FAILED")) return null;
            if (row.status().equals("PROCESSING") && row.submittedAt() == null) return withdrawals.claimSubmission(id) ? new Claim(withdrawals.find(id), true) : null;
            return new Claim(row, false);
        });
        if (claim == null) return;
        Row row = claim.row();
        BankTransfer.Answer answer;
        try {
            answer = claim.sending() ? bank.submit(row.reference(), row.bankCode(), row.accountNumber(), row.amount()) : bank.query(row.reference(), row.bankCode(), row.accountNumber(), row.amount(), row.requestedAt());
        } catch (RuntimeException unclear) {
            LOG.warn("Bank did not answer for withdrawal {}: {}", id, unclear.getMessage());
            answer = BankTransfer.Answer.pending();
        }
        BankTransfer.Answer settled = answer;
        tx.executeWithoutResult(s -> apply(id, settled));
    }

    private void apply(UUID id, BankTransfer.Answer answer) {
        Row first = withdrawals.find(id);
        wallets.lockUserShare(first.userId());
        wallets.lockWallet(first.walletId());
        Row row = withdrawals.lock(id);
        if (row.status().equals("SUCCEEDED") || row.status().equals("FAILED")) return;
        String where = row.bankCode() + " " + mask(row.accountNumber());
        switch (answer.status()) {
            case "SUCCEEDED" -> {
                withdrawals.markSucceeded(id, answer.transactionId());
                audit.record("wallet-withdraw-result:" + id + ":SUCCEEDED", null, "WALLET.WITHDRAWAL_SUCCEEDED", "Simulated bank confirmed " + row.amount() + " VND to " + where + " (" + answer.transactionId() + ")", AuditRef.none());
                notifier.notify(row.userId(), "WALLET_WITHDRAWAL_SUCCEEDED", "WALLET_WITHDRAWAL", id, "Rút tiền thành công", "Đã chuyển " + row.amount() + " ₫ tới " + where + " (mô phỏng, không có tiền thật chuyển đi). Mã giao dịch " + answer.transactionId() + ".", "wallet-withdraw:" + id + ":ok");
            }
            case "FAILED" -> {
                withdrawals.markFailed(id, answer.code(), answer.message());
                UUID ledger = wallets.postWithdrawal(wallets.lockOf(row.userId()), row.amount(), "WITHDRAWAL_RETURN", "wd-return:" + id, id, row.reference());
                audit.record("wallet-withdraw-result:" + id + ":FAILED", null, "WALLET.WITHDRAWAL_FAILED", "Simulated bank refused (" + answer.code() + "); " + row.amount() + " VND returned to the wallet (ledger " + ledger + ")", AuditRef.none());
                notifier.notify(row.userId(), "WALLET_WITHDRAWAL_FAILED", "WALLET_WITHDRAWAL", id, "Rút tiền chưa thành công", "Lệnh rút " + row.amount() + " ₫ tới " + where + " bị từ chối: " + answer.message() + ". Số tiền đã được hoàn lại vào ví.", "wallet-withdraw:" + id + ":failed");
            }
            default -> {
                withdrawals.markUnknown(id, "Ngân hàng chưa có kết quả cuối; tiền vẫn được giữ và hệ thống sẽ hỏi lại.");
                audit.record("wallet-withdraw-result:" + id + ":UNKNOWN", null, "WALLET.WITHDRAWAL_UNKNOWN", "The simulated bank gave no final answer; " + row.amount() + " VND stays held", AuditRef.none());
            }
        }
    }

    // ------------------------------------------------------------------------------------------------ views

    private BankAccount view(WalletWithdrawalRepository.Account a) { return new BankAccount(a.id(), a.bankCode(), bankName(a.bankCode()), mask(a.accountNumber()), a.accountHolder(), a.createdAt()); }

    private Withdrawal view(Row r) {
        boolean waiting = r.status().equals("PROCESSING") && r.submittedAt() == null;
        return new Withdrawal(r.id(), r.status(), Long.toString(r.amount()), r.bankCode(), bankName(r.bankCode()), mask(r.accountNumber()), r.accountHolder(), r.reference(), r.bankTransactionId(), r.failureCode(), r.note(), r.requestedAt(), r.finishedAt(),
            waiting ? r.dueAt() : null);
    }

    private String bankName(String code) { return bank.banks().stream().filter((b) -> b.code().equals(code)).map(BankTransfer.Bank::name).findFirst().orElse(code); }

    static String mask(String number) { return number.length() <= 4 ? number : "****" + number.substring(number.length() - 4); }

    private static boolean same(String a, String b) { return normalise(a).equals(normalise(b)); }

    private static String normalise(String name) {
        return Normalizer.normalize(name, Normalizer.Form.NFD).replaceAll("\\p{M}", "").replace('đ', 'd').replace('Đ', 'D').toUpperCase(Locale.ROOT).replaceAll("\\s+", " ").strip();
    }
}
