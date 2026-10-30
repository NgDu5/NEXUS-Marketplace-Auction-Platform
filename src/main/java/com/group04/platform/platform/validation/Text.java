package com.group04.platform.platform.validation;

import com.group04.platform.platform.Failure;
import java.util.UUID;

public final class Text {
    private Text() {}

    public static String strip(String value) { return value == null ? null : value.strip(); }

    public static UUID uuid(String value) {
        try { return UUID.fromString(value); } catch (Exception e) { throw Failure.invalid(Messages.ID); }
    }
}
