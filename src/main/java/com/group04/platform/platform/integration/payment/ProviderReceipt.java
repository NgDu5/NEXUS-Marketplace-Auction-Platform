package com.group04.platform.platform.integration.payment;

import java.util.Map;

public record ProviderReceipt(String reference, String amount, String status, String transactionId, String eventAt) {
    public Map<String, Object> payload() {
        return Map.of("reference", reference, "amount", amount, "status", status, "transactionId", transactionId, "eventAt", eventAt);
    }
}
