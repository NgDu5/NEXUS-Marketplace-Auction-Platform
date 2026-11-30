package com.group04.platform.platform.integration.payout;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Component;

/**
 * A pretend bank for the demo. The account number decides what it does, so every outcome can be shown on purpose without staff help:
 * ends in 111 = the bank does not know the account (it cannot even be linked); ends in 000 = the transfer is refused (account closed); ends in 999 = the bank does not answer and the transfer is
 * only confirmed when asked again after half a minute; anything else succeeds. No real money moves.
 */
@Component
class SimulatedBankTransfer implements BankTransfer {
    private static final List<Bank> BANKS = List.of(new Bank("VCB", "Vietcombank"), new Bank("TCB", "Techcombank"), new Bank("BIDV", "BIDV"), new Bank("CTG", "VietinBank"), new Bank("ACB", "ACB"),
        new Bank("MBB", "MB Bank"), new Bank("VPB", "VPBank"), new Bank("TPB", "TPBank"), new Bank("STB", "Sacombank"), new Bank("NCB", "NCB"));
    private static final int SILENT_SECONDS = 30;

    @Override
    public List<Bank> banks() { return BANKS; }

    @Override
    public Optional<String> lookupHolder(String bankCode, String accountNumber, String ownerName) { return accountNumber.endsWith("111") ? Optional.empty() : Optional.of(ownerName); }

    /** Between 5 and 10 seconds, fixed for a given reference. */
    @Override
    public int latencySeconds(String reference) { return 5 + Math.floorMod(reference.hashCode(), 6); }

    @Override
    public Answer submit(String reference, String bankCode, String accountNumber, long amountVnd) {
        if (accountNumber.endsWith("000")) return Answer.failed("ACCOUNT_CLOSED", "Ngân hàng từ chối: tài khoản nhận đã đóng");
        if (accountNumber.endsWith("999")) throw new IllegalStateException("The simulated bank did not answer (timeout)");
        return Answer.succeeded("SIMBANK-" + reference);
    }

    @Override
    public Answer query(String reference, String bankCode, String accountNumber, long amountVnd, Instant requestedAt) {
        if (accountNumber.endsWith("999")) return Instant.now().isAfter(requestedAt.plusSeconds(SILENT_SECONDS)) ? Answer.succeeded("SIMBANK-" + reference) : Answer.pending();
        return submit(reference, bankCode, accountNumber, amountVnd);
    }
}
