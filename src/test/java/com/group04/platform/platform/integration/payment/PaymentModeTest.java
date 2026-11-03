package com.group04.platform.platform.integration.payment;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

/** The payment provider is the VNPAY sandbox unless the simulator is chosen explicitly; a wrong value or missing credentials stop the start-up instead of falling back. */
class PaymentModeTest {
    private static final String SECRET = "0123456789abcdef0123";

    @Test
    void theSandboxNeedsItsMerchantAndNeverFallsBackToTheSimulator() {
        var mode = new PaymentMode("vnpay", "NEXUSTST", SECRET, true);
        assertThat(mode.sandbox()).isTrue();
        assertThat(mode.fakePaymentEndpoints()).as("fake payment/top-up/refund endpoints stay closed even with the global simulator switch on (carrier and payout simulators keep using it)").isFalse();
        assertThat(new PaymentMode(" VNPAY ", "NEXUSTST", SECRET, false).sandbox()).as("case and blanks do not matter").isTrue();
        assertThatThrownBy(() -> new PaymentMode("vnpay", "", SECRET, true)).isInstanceOf(IllegalStateException.class).hasMessageContaining("VNPAY_TMN_CODE");
        assertThatThrownBy(() -> new PaymentMode("vnpay", "NEXUSTST", "", true)).isInstanceOf(IllegalStateException.class).hasMessageContaining("VNPAY_HASH_SECRET");
        assertThatThrownBy(() -> new PaymentMode("vnpay", "NEXUSTST", "short", true)).isInstanceOf(IllegalStateException.class).hasMessageContaining("at least 16");
    }

    @Test
    void anyOtherProviderValueStopsTheStartUp() {
        for (String bad : new String[] {"", "  ", "sim", "VNPAY-LIVE", "wallet", "true", "none"})
            assertThatThrownBy(() -> new PaymentMode(bad, "NEXUSTST", SECRET, true)).as("provider '" + bad + "'").isInstanceOf(IllegalStateException.class).hasMessageContaining("NEXUS_PAYMENT_PROVIDER");
        assertThatThrownBy(() -> new PaymentMode(null, "NEXUSTST", SECRET, true)).isInstanceOf(IllegalStateException.class);
    }

    @Test
    void theSimulatorExistsOnlyWhenChosenAndOnlyPlaysThePaymentProviderWhenSwitchedOn() {
        var on = new PaymentMode("simulator", "", "", true);
        assertThat(on.sandbox()).isFalse();
        assertThat(on.fakePaymentEndpoints()).isTrue();
        assertThat(new PaymentMode("simulator", "", "", false).fakePaymentEndpoints()).isFalse();
    }
}
