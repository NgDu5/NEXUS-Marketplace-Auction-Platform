package com.group04.platform.platform.validation;

import com.group04.platform.platform.Failure;

public final class Vnd {
    public static final long MIN = 1_000;
    public static final long MAX = 100_000_000;
    public static final long BUY_NOW_MAX = 130_000_000;

    private Vnd() {}

    public static boolean isValid(String value) { return isValid(value, MAX); }

    public static boolean isValid(String value, long max) {
        if (value == null || !value.matches("[0-9]{1,12}")) return false;
        long n = Long.parseLong(value);
        return n >= MIN && n <= max;
    }

    public static long parse(String value) { return parse(value, MAX); }

    public static long parse(String value, long max) {
        if (!isValid(value, max)) {
            if (max == MAX) throw Failure.invalid(Messages.VND_AMOUNT);
            throw Failure.invalid("Số tiền phải là chuỗi số nguyên từ 1.000 đến " + String.format(java.util.Locale.GERMANY, "%,d", max) + " VNĐ.");
        }
        return Long.parseLong(value);
    }
}
