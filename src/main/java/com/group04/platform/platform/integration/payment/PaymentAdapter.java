package com.group04.platform.platform.integration.payment;

public interface PaymentAdapter {
    ProviderReceipt query(String reference, String amount, String paymentId, String outcome);
}
