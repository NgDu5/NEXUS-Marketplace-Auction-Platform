package com.group04.platform.platform.idempotency;

import com.group04.platform.platform.crypto.Hashing;
import java.util.Map;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

public record Payload(Map<String, Object> raw) {
    private static final JsonMapper BINDER = JsonMapper.builder().disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES).build();

    public String hash() { return Hashing.sha256(Canonical.json(raw)); }

    public <T> T as(Class<T> type) { return BINDER.convertValue(raw, type); }
}
