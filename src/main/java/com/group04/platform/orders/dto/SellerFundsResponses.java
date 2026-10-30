package com.group04.platform.orders.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class SellerFundsResponses {
    private SellerFundsResponses() {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Funds(String currency, String pending, String held, String available, String withdrawing, String withdrawn, boolean demo, Instant asOf) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record LedgerLine(UUID id, String entryType, String amount, UUID orderId, UUID withdrawalId, String availableAfter, String withdrawingAfter, String withdrawnAfter, Instant createdAt) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Overview(Funds funds, List<LedgerLine> ledger) {}
}
