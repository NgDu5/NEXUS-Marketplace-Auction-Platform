package com.group04.platform.platform.integration.payment;

import java.time.Instant;
import org.springframework.stereotype.Component;

@Component
class SimulatedPayment implements PaymentAdapter {
    @Override
    public ProviderReceipt query(String reference, String amount, String paymentId, String outcome) {
        return new ProviderReceipt(reference, amount, outcome, "SIM-TX-" + paymentId, Instant.now().toString());
    }
}
