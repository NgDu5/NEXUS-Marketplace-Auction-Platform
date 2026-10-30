package com.group04.platform.platform.idempotency;

import com.group04.platform.platform.Failure;

public final class IdempotencyKey {
    private IdempotencyKey() {}

    public static String require(String key) {
        if (key == null || !key.matches("[A-Za-z0-9:_-]{8,160}")) throw Failure.invalid("Idempotency-Key phải dài 8–160 ký tự.");
        return key;
    }
}
