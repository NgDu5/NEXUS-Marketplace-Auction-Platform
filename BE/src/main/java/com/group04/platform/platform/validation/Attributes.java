package com.group04.platform.platform.validation;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Normalises the list-like fields of a product request: trimmed, blanks dropped. */
public final class Attributes {
    private Attributes() {}

    /** The category fields: trimmed, blanks dropped, never null. */
    public static Map<String, String> clean(Map<String, String> raw) {
        var out = new LinkedHashMap<String, String>();
        if (raw != null) raw.forEach((k, v) -> { if (k != null && v != null && !k.isBlank() && !v.isBlank()) out.put(k.strip(), v.strip().replaceAll("\s+", " ")); });
        return out;
    }

    /** A list of text values without blanks or repeats. {@code keepAbsent}: a missing list stays null (meaning "leave it as it is") instead of becoming empty. */
    public static List<String> cleanList(List<String> raw, boolean keepAbsent) {
        if (raw == null) return keepAbsent ? null : List.of();
        var out = new ArrayList<String>();
        for (String v : raw) if (v != null && !v.isBlank() && !out.contains(v.strip())) out.add(v.strip());
        return out;
    }
}
