package com.group04.platform.orders.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Required;
import com.group04.platform.platform.validation.VndAmount;
import java.time.Instant;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class WithdrawalDtos {
    private WithdrawalDtos() {}

    public record WithdrawRequest(@Required @VndAmount String amount) {
        public WithdrawRequest { amount = strip(amount); }
    }

    public record OutcomeRequest(@Required String outcome) {
        public OutcomeRequest { outcome = strip(outcome); }
    }

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Withdrawal(UUID id, String amount, String status, String provider, boolean demo, String notice, String providerReference, String failureReason, Instant createdAt, Instant completedAt) {}
}
