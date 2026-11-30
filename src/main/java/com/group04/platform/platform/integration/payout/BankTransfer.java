package com.group04.platform.platform.integration.payout;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

/**
 * The bank that receives a buyer's withdrawal. Nexus only asks it three things: which banks exist, whose account a number is, and to move money (then, if it did not answer, what became of that transfer).
 * The only implementation is a simulator: no real money moves anywhere. The rest of the withdrawal (limits, the held balance, references, reconciliation, the ledger) is ordinary Nexus code around this port.
 */
public interface BankTransfer {
    record Bank(String code, String name) {}

    /** SUCCEEDED and FAILED are final answers; PENDING means the bank cannot say yet. */
    record Answer(String status, String transactionId, String code, String message) {
        public static Answer succeeded(String transactionId) { return new Answer("SUCCEEDED", transactionId, "00", "Chuyển khoản thành công"); }

        public static Answer failed(String code, String message) { return new Answer("FAILED", null, code, message); }

        public static Answer pending() { return new Answer("PENDING", null, "PENDING", "Ngân hàng chưa có kết quả"); }
    }

    List<Bank> banks();

    /** The holder name the bank shows for this account, or empty when the bank does not know the number. */
    Optional<String> lookupHolder(String bankCode, String accountNumber, String ownerName);

    /** How many seconds the bank takes to answer this transfer; a real transfer is not instant. */
    int latencySeconds(String reference);

    /** Moves the money. May throw when the bank does not answer: the caller must then treat the transfer as unknown, never as failed. */
    Answer submit(String reference, String bankCode, String accountNumber, long amountVnd);

    /** Asks again about a transfer whose answer was lost. Never moves money. */
    Answer query(String reference, String bankCode, String accountNumber, long amountVnd, Instant requestedAt);
}
