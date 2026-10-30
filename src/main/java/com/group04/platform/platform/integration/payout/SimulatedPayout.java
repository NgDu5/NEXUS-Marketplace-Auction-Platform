package com.group04.platform.platform.integration.payout;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class SimulatedPayout implements PayoutAdapter {
    private volatile String outcome;

    SimulatedPayout(@Value("${nexus.payout.simulator.outcome:SUCCEEDED}") String outcome) { this.outcome = outcome; }

    public String outcome() { return outcome; }

    public void setOutcome(String outcome) { this.outcome = outcome; }

    @Override
    public Result submit(String reference, long amountVnd) {
        return switch (outcome) {
            case "FAILED" -> new Result("FAILED", "SIM-PAYOUT-" + reference);
            case "UNKNOWN" -> throw new IllegalStateException("PayoutSimulator did not answer (simulated timeout)");
            default -> new Result("SUCCEEDED", "SIM-PAYOUT-" + reference);
        };
    }
}
