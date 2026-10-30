package com.group04.platform.platform.validation;

import com.group04.platform.platform.Failure;

public final class Vnd {
    public static final long MIN = 1_000;
    public static final long MAX = 100_000_000;

    private Vnd() {}

    public static boolean isValid(String value) {
        if (value == null || !value.matches("[0-9]{1,12}")) return false;
        long n = Long.parseLong(value);
        return n >= MIN && n <= MAX;
    }

    public static long parse(String value) {
        if (!isValid(value)) throw Failure.invalid(Messages.VND_AMOUNT);
        return Long.parseLong(value);
    }
}
