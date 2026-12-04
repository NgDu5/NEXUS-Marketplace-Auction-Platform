package com.group04.platform.platform.integration.carrier;

import com.group04.platform.platform.Failure;
import java.util.Set;
import org.springframework.stereotype.Component;

@Component
class SimulatedCarrier implements CarrierAdapter {
    @Override
    public LabelResult createLabel(String reference, String outcome) {
        if (!Set.of("SUCCEEDED", "FAILED", "UNKNOWN").contains(outcome)) throw Failure.invalid("Kết quả vận đơn không hợp lệ.");
        return new LabelResult(reference, outcome, outcome.equals("SUCCEEDED") ? "SIM-" + reference.substring(5) : "");
    }

    @Override
    public LabelResult queryLabel(String reference, String outcome) { return createLabel(reference, outcome); }
}
