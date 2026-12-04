package com.group04.platform.payments.controller;

import com.group04.platform.payments.service.WalletService;
import com.group04.platform.payments.service.WalletWithdrawalService;
import com.group04.platform.payments.dto.WalletDtos.BankAccount;
import com.group04.platform.payments.dto.WalletDtos.BankOption;
import com.group04.platform.payments.dto.WalletDtos.LinkAccountRequest;
import com.group04.platform.payments.dto.WalletDtos.WithdrawRequest;
import com.group04.platform.payments.dto.WalletDtos.Withdrawal;
import org.springframework.web.bind.annotation.DeleteMapping;
import com.group04.platform.payments.dto.OutcomeRequest;
import com.group04.platform.payments.dto.PaymentResponses.EventResult;
import com.group04.platform.payments.dto.WalletDtos.LedgerEntry;
import com.group04.platform.payments.dto.WalletDtos.TopUpRequest;
import com.group04.platform.payments.dto.WalletDtos.Topup;
import com.group04.platform.payments.dto.WalletDtos.Wallet;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Ví Buyer (demo)")
@RestController
@RequestMapping("/api/v1")
class WalletController {
    private final WalletService wallets;

    private final WalletWithdrawalService withdrawals;

    WalletController(WalletService wallets, WalletWithdrawalService withdrawals) { this.wallets = wallets; this.withdrawals = withdrawals; }

    @GetMapping("/wallet/banks") List<BankOption> banks() { return withdrawals.banks(); }

    @GetMapping("/wallet/bank-accounts") List<BankAccount> accounts() { return withdrawals.accounts(); }

    @PostMapping("/wallet/bank-accounts") BankAccount link(@RequestBody LinkAccountRequest body) { return withdrawals.link(body); }

    @DeleteMapping("/wallet/bank-accounts/{id}") java.util.Map<String, Boolean> unlink(@PathVariable UUID id) { withdrawals.unlink(id); return java.util.Map.of("removed", true); }

    @GetMapping("/wallet/withdrawals") List<Withdrawal> withdrawals() { return withdrawals.mine(); }

    @GetMapping("/wallet/withdrawals/{id}") Withdrawal withdrawal(@PathVariable UUID id) { return withdrawals.one(id); }

    @PostMapping("/wallet/withdrawals") Withdrawal withdraw(@RequestHeader("Idempotency-Key") String key, @RequestBody WithdrawRequest body) { return withdrawals.request(key, body); }

    @GetMapping("/wallet") Wallet wallet() { return wallets.wallet(); }

    @GetMapping("/wallet/ledger")
    List<LedgerEntry> ledger(@RequestParam(required = false) String source, @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) { return wallets.ledger(source, page, size); }

    @GetMapping("/wallet/topups") List<Topup> topups() { return wallets.topups(); }

    @GetMapping("/wallet/topups/{id}") Topup topup(@PathVariable UUID id) { return wallets.topup(id); }

    @PostMapping("/wallet/topups") Topup startTopup(@RequestHeader("Idempotency-Key") String key, @RequestBody TopUpRequest body) { return wallets.startTopup(key, body); }

    @PostMapping("/wallet/topups/{id}/resume") Topup resume(@PathVariable UUID id) { return wallets.resume(id); }

    @PostMapping("/demo/wallet-topups/{id}/events") EventResult simulate(@PathVariable UUID id, @RequestBody OutcomeRequest body) { return wallets.simulate(id, body); }
}
