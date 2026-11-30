package com.group04.platform.orders.dto;

import com.group04.platform.orders.dto.SellerFundsResponses.Funds;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class SellerReportDtos {
    private SellerReportDtos() {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Item(UUID productId, String title, String sku, int quantity, String unitPrice) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Row(UUID orderId, String orderNumber, String orderStatus, Instant paidAt, List<Item> items, int itemCount, String gross, String fee, String refund,
                      String net, String moneyState, Instant releasedAt, String shippingSubsidy) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Totals(int orders, int itemsSold, String gross, String fees, String refunds, String net, String released, String shippingSubsidy) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Report(String currency, String timezone, String from, String to, Totals totals, Funds balances, int page, int size, long totalRows, List<Row> rows, Instant asOf) {}
}
