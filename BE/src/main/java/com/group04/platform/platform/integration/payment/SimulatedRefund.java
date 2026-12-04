package com.group04.platform.platform.integration.payment;

import org.springframework.stereotype.Component;

@Component
class SimulatedRefund implements RefundAdapter {
    @Override
    public RefundReceipt refund(String reference, long amount, String captureTransactionId, String outcome) { return answer(reference, outcome); }

    @Override
    public RefundReceipt query(String reference, long amount, String outcome) { return answer(reference, outcome); }

    private static RefundReceipt answer(String reference, String outcome) {
        return new RefundReceipt(reference, outcome, outcome.equals("SUCCEEDED") ? "SIM-RF-" + reference : null);
    }
}
