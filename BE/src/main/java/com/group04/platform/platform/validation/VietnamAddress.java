package com.group04.platform.platform.validation;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

/**
 * What a delivery or pickup address must look like before it is saved: a courier cannot use "asdasd" or a phone number that does not exist.
 * Each method answers with the sentence to show, or null when the value is fine. The frontend has the same rules (identity/addressRules.ts).
 */
public final class VietnamAddress {
    private VietnamAddress() {}

    private static final Pattern MOBILE = Pattern.compile("0[35789][0-9]{8}");
    private static final Pattern NAME = Pattern.compile("(?=.*\\p{L})[\\p{L}\\p{M}0-9 .,'()\\-]{2,150}");
    private static final Pattern STREET_CHARACTERS = Pattern.compile("[\\p{L}\\p{M}0-9 .,/\\\\\\-–#()'\":;+&º°]+");
    private static final Pattern REPEATED_LETTER = Pattern.compile("(\\p{L})\\1{3,}", Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    /** Words that say where a house is when it has no number; matched without accents. */
    private static final Pattern PLACE_WORD = Pattern.compile("(?:^|[ ,./-])(duong|pho|ngo|ngach|hem|kiet|thon|ap|xom|to|khu|kp|doi|cum|khom|day|ban|lang|buon|soc|chung cu|toa|nha|so|lo|can|tang|lau|block|"
        + "dai lo|quoc lo|tinh lo|ql|tl|ktx|ky tuc|truong|cong ty|benh vien|trung tam|kho|cua hang|cho|xa|thi tran)(?=$|[ ,./-])");

    public static String phoneProblem(String phone) {
        return phone != null && MOBILE.matcher(phone).matches() ? null : "Số điện thoại cần đủ 10 số di động Việt Nam, bắt đầu bằng 03, 05, 07, 08 hoặc 09.";
    }

    public static String nameProblem(String name) {
        return name != null && NAME.matcher(name.strip()).matches() && !REPEATED_LETTER.matcher(name).find() ? null
            : "Họ tên chưa hợp lệ: nhập tên người thật, không dùng ký hiệu đặc biệt.";
    }

    public static String streetProblem(String street) {
        String value = street == null ? "" : street.strip().replaceAll("\\s+", " ");
        if (value.length() < 5 || value.length() > 200) return "Số nhà, tên đường cần 5–200 ký tự.";
        if (!STREET_CHARACTERS.matcher(value).matches()) return "Địa chỉ chỉ gồm chữ, số và các dấu , . / - # ( ).";
        if (value.codePoints().noneMatch(Character::isLetter)) return "Địa chỉ phải có tên đường (hoặc thôn, ấp, tổ…), không chỉ có số.";
        if (REPEATED_LETTER.matcher(value).find()) return "Địa chỉ có ký tự lặp bất thường, hãy kiểm tra lại.";
        if (value.split("[ ,]+").length < 2) return "Ghi đủ địa chỉ, ví dụ: 12 Nguyễn Huệ hoặc Thôn 3.";
        if (value.codePoints().noneMatch(Character::isDigit) && !PLACE_WORD.matcher(plain(value)).find())
            return "Ghi rõ số nhà, hoặc đường, ngõ, thôn, ấp, tổ… để bên giao hàng tìm được.";
        return null;
    }

    /** Lower case without accents. */
    private static String plain(String value) {
        return Normalizer.normalize(value, Normalizer.Form.NFD).replaceAll("\\p{M}+", "").replace('đ', 'd').replace('Đ', 'D').toLowerCase(Locale.ROOT);
    }
}
