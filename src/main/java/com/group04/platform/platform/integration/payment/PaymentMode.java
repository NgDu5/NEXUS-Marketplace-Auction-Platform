package com.group04.platform.platform.integration.payment;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Which payment provider the application runs with. The default and the user-facing runtime is the VNPAY sandbox; the simulator exists for the automated tests and must be chosen explicitly.
 * Anything else, or the sandbox without a merchant code and secret, stops the start-up: there is no silent fallback to the simulator.
 */
@Component
public class PaymentMode {
    private final boolean sandbox;
    private final boolean fakeEndpoints;

    PaymentMode(@Value("${nexus.payment.provider:vnpay}") String provider, @Value("${nexus.payment.vnpay.tmn-code:}") String tmnCode, @Value("${nexus.payment.vnpay.hash-secret:}") String secret,
                @Value("${nexus.simulator-enabled:false}") boolean simulatorEnabled) {
        String chosen = provider == null ? "" : provider.strip().toLowerCase();
        if (!chosen.equals("vnpay") && !chosen.equals("simulator")) throw new IllegalStateException("NEXUS_PAYMENT_PROVIDER must be 'vnpay' (VNPAY sandbox) or 'simulator' (tests only), not '" + provider + "'.");
        this.sandbox = chosen.equals("vnpay");
        if (sandbox && (tmnCode.isBlank() || secret.length() < 16))
            throw new IllegalStateException("NEXUS_PAYMENT_PROVIDER=vnpay needs VNPAY_TMN_CODE and VNPAY_HASH_SECRET (at least 16 characters). Load your own sandbox credentials; the application does not fall back to the simulator.");
        this.fakeEndpoints = !sandbox && simulatorEnabled;
    }

    /** Orders and top-ups are paid at the VNPAY sandbox gateway. */
    public boolean sandbox() { return sandbox; }

    /** The endpoints that play the payment provider (fake payment, top-up and refund results) answer only in simulator mode with the simulator switched on. */
    public boolean fakePaymentEndpoints() { return fakeEndpoints; }
}
