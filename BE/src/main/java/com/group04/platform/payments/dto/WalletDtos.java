package com.group04.platform.payments.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.group04.platform.platform.validation.Required;
import com.group04.platform.platform.validation.VndAmount;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class WalletDtos {
    private WalletDtos() {}

    public record TopUpRequest(@Required @VndAmount String amount) {
        public TopUpRequest { amount = strip(amount); }
    }

    public record StartPaymentRequest(@Pattern(regexp = "WALLET|VNPAY", message = "Phương thức thanh toán chỉ là WALLET hoặc VNPAY.") String method) {
        public StartPaymentRequest { method = method == null || method.isBlank() ? "VNPAY" : method.strip(); }
    }

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Wallet(UUID id, String currency, String balance, String minTopup, String maxTopup, String providerMode, Boolean demo, String notice, String minWithdraw, String dailyWithdrawLimit, String withdrawing) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record LedgerEntry(UUID id, String entryType, String source, String amount, String balanceAfter, String reference, UUID topupId, UUID paymentId, UUID refundId, UUID orderId, String orderNumber, Instant createdAt, UUID withdrawalId) {}

    /** A linked bank account of the buyer: the holder name is the one the bank showed, never typed in freely. */
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record BankAccount(UUID id, String bankCode, String bankName, String accountNumber, String accountHolder, Instant createdAt) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record BankOption(String code, String name) {}

    public record LinkAccountRequest(
        @Required @Pattern(regexp = "[A-Z0-9]{2,12}", message = "Chọn ngân hàng trong danh sách.") String bankCode,
        @Required @Pattern(regexp = "[0-9]{6,19}", message = "Số tài khoản gồm 6 đến 19 chữ số.") String accountNumber,
        @Size(max = 100, message = "Tên chủ tài khoản tối đa 100 ký tự.") String accountHolder) {
        public LinkAccountRequest {
            bankCode = strip(bankCode);
            accountNumber = strip(accountNumber);
            accountHolder = accountHolder == null || accountHolder.isBlank() ? null : accountHolder.strip();
        }
    }

    public record WithdrawRequest(@Required String accountId, @Required @VndAmount String amount) {
        public WithdrawRequest {
            accountId = strip(accountId);
            amount = strip(amount);
        }
    }

    /** A withdrawal as the buyer sees it. PROCESSING: the money is held and the bank has not answered yet; UNKNOWN: the bank has not said, the money stays held. */
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record Withdrawal(UUID id, String status, String amount, String bankCode, String bankName, String accountNumber, String accountHolder, String reference, String bankTransactionId, String failureCode, String note,
                             Instant requestedAt, Instant finishedAt, Instant expectedAt) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record Topup(UUID id, String status, String amount, String providerMode, String merchantReference, String paymentUrl, Instant initiatedAt, Instant verifiedAt, String failureCode, String note, Instant expiresAt, Boolean resumable) {
        public Topup withUrl(String url) { return new Topup(id, status, amount, providerMode, merchantReference, url, initiatedAt, verifiedAt, failureCode, note, expiresAt, resumable); }

        public Topup withWindow(int minutes, Instant now) {
            if (!"SANDBOX".equals(providerMode)) return new Topup(id, status, amount, providerMode, merchantReference, paymentUrl, initiatedAt, verifiedAt, failureCode, note, null, false);
            Instant until = initiatedAt.plusSeconds(minutes * 60L);
            return new Topup(id, status, amount, providerMode, merchantReference, paymentUrl, initiatedAt, verifiedAt, failureCode, note, until, "PENDING".equals(status) && now.isBefore(until));
        }
    }
}
