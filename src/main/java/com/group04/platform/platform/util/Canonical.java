package com.group04.platform.platform.util;

import java.util.Collection;
import java.util.Map;
import java.util.TreeMap;
import tools.jackson.databind.json.JsonMapper;

/**
 * Canonical JSON: object keys sorted recursively, compact, no other normalisation. Request hashes, quote facts and provider
 * signatures are computed over this form, so its output must stay byte-identical for payloads stored before a refactor.
 */
public final class Canonical {
    private static final JsonMapper JSON = JsonMapper.builder().build();

    private Canonical() {}

    public static String json(Object value) { return JSON.writeValueAsString(sorted(value)); }

    private static Object sorted(Object o) {
        if (o instanceof Map<?, ?> m) {
            var tree = new TreeMap<String, Object>();
            m.forEach((k, v) -> tree.put(k.toString(), sorted(v)));
            return tree;
        }
        if (o instanceof Collection<?> c) return c.stream().map(Canonical::sorted).toList();
        return o;
    }
}
