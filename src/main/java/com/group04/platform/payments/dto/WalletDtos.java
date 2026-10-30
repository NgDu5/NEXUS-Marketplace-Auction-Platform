package com.group04.platform.payments.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.group04.platform.platform.validation.Required;
import com.group04.platform.platform.validation.VndAmount;
import jakarta.validation.constraints.Pattern;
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
    public record Wallet(UUID id, String currency, String balance, String minTopup, String maxTopup, String providerMode, Boolean demo, String notice) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record LedgerEntry(UUID id, String entryType, String source, String amount, String balanceAfter, String reference, UUID topupId, UUID paymentId, UUID refundId, UUID orderId, String orderNumber, Instant createdAt) {}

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
