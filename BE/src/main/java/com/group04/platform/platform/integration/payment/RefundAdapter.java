package com.group04.platform.platform.integration.payment;

public interface RefundAdapter {
    RefundReceipt refund(String reference, long amount, String captureTransactionId, String outcome);

    RefundReceipt query(String reference, long amount, String outcome);
}
