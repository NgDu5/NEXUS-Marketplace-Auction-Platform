package com.group04.platform.platform.integration.carrier;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;

/** Matching the names of our address book (for example "Thành phố Hồ Chí Minh", "Phường Sài Gòn") to the canonical names GHN wants for the two-level address system ("Hồ Chí Minh"). */
public final class GhnNames {
    private GhnNames() {}

    private static final List<String> PREFIXES = List.of("thanh pho", "tinh", "phuong", "xa", "dac khu", "thi tran", "quan", "huyen", "thi xa");

    /** Lower case, no accents, no administrative prefix (province, city, ward, commune...), single spaces. */
    public static String normalize(String name) {
        if (name == null) return "";
        String s = Normalizer.normalize(name.strip(), Normalizer.Form.NFD).replaceAll("\\p{M}+", "").replace('đ', 'd').replace('Đ', 'D').toLowerCase(Locale.ROOT);
        s = s.replaceAll("[^a-z0-9 ]", " ").replaceAll("\\s+", " ").strip();
        boolean stripped = true;
        while (stripped) {
            stripped = false;
            for (String prefix : PREFIXES) {
                if (s.startsWith(prefix + " ")) { s = s.substring(prefix.length() + 1).strip(); stripped = true; }
            }
        }
        return s;
    }

    /** True when the name matches the canonical name or one of its variants once both are normalized. */
    public static boolean matches(String ours, String canonical, List<String> variants) {
        String key = normalize(ours);
        if (key.isEmpty()) return false;
        if (key.equals(normalize(canonical))) return true;
        return variants != null && variants.stream().anyMatch((v) -> key.equals(normalize(v)));
    }
}
