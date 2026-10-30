package com.group04.platform.orders.controller;

import com.group04.platform.orders.dto.WithdrawalDtos.OutcomeRequest;
import com.group04.platform.orders.dto.WithdrawalDtos.WithdrawRequest;
import com.group04.platform.orders.dto.WithdrawalDtos.Withdrawal;
import com.group04.platform.orders.service.SellerWithdrawalService;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Rút tiền người bán (mô phỏng)")
@RestController
@RequestMapping("/api/v1")
class SellerWithdrawalController {
    private final SellerWithdrawalService withdrawals;

    SellerWithdrawalController(SellerWithdrawalService withdrawals) { this.withdrawals = withdrawals; }

    @PostMapping("/seller/withdrawals") Withdrawal request(@RequestHeader("Idempotency-Key") String key, @RequestBody WithdrawRequest body) { return withdrawals.request(key, body); }

    @GetMapping("/seller/withdrawals") List<Withdrawal> mine() { return withdrawals.mine(); }

    @PostMapping("/demo/withdrawals/{id}/resolve") Withdrawal resolve(@PathVariable UUID id, @RequestBody OutcomeRequest body) { return withdrawals.resolve(id, body); }

    @PutMapping("/demo/payout-simulator") Map<String, String> scenario(@RequestBody OutcomeRequest body) { return Map.of("outcome", withdrawals.scenario(body.outcome())); }
}
