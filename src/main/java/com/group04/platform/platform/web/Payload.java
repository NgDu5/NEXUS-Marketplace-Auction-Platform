package com.group04.platform.platform.web;

import com.group04.platform.platform.util.Canonical;
import com.group04.platform.platform.util.Hashing;
import java.util.Map;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

/**
 * A request body kept in its raw JSON-object form next to its typed view. Idempotent endpoints store a hash of the raw body, so the
 * hash is taken from the original parsed map (never from a serialised DTO: defaults, dropped unknown fields or changed number
 * types would change the hash of already-stored operations and break replays).
 */
public record Payload(Map<String, Object> raw) {
    private static final JsonMapper BINDER = JsonMapper.builder().disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES).build();

    /** SHA-256 of the canonical JSON of the raw body. */
    public String hash() { return Hashing.sha256(Canonical.json(raw)); }

    /** Typed view of the body. Unknown keys are ignored (same as the former Map binding); type mismatches surface as 422. */
    public <T> T as(Class<T> type) { return BINDER.convertValue(raw, type); }
}
