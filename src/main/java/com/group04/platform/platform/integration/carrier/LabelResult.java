package com.group04.platform.platform.integration.carrier;

import java.util.Map;

public record LabelResult(String reference, String outcome, String tracking) {
    public Map<String, Object> payload() { return Map.of("reference", reference, "outcome", outcome, "tracking", tracking); }
}
