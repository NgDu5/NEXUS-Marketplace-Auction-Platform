package com.group04.platform.platform.integration.carrier;

public interface CarrierAdapter {
    LabelResult createLabel(String reference, String outcome);

    LabelResult queryLabel(String reference, String outcome);
}
