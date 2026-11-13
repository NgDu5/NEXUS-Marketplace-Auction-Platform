package com.group04.platform.platform.validation;

import java.util.LinkedHashMap;
import java.util.Map;

/** Normalises the category fields of a product request: trimmed, blanks dropped, never null. */
public final class Attributes {
    private Attributes() {}

    public static Map<String, String> clean(Map<String, String> raw) {
        var out = new LinkedHashMap<String, String>();
        if (raw != null) raw.forEach((k, v) -> { if (k != null && v != null && !k.isBlank() && !v.isBlank()) out.put(k.strip(), v.strip().replaceAll("\s+", " ")); });
        return out;
    }
}
