package com.group04.platform.platform.idempotency;

import java.util.Collection;
import java.util.Map;
import java.util.TreeMap;
import tools.jackson.databind.json.JsonMapper;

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
