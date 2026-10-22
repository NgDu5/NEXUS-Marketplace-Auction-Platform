package com.group04.platform.platform.validation;

import com.group04.platform.platform.exception.Failure;
import java.util.UUID;

/** Text normalisation used by request DTOs (compact constructors) and by services that parse identifiers. */
public final class Text {
    private Text() {}

    /** Trim surrounding whitespace; null stays null so @Required can report it. */
    public static String strip(String value) { return value == null ? null : value.strip(); }

    /** Parse an identifier supplied as text; 422 with the standard message when malformed. */
    public static UUID uuid(String value) {
        try { return UUID.fromString(value); } catch (Exception e) { throw Failure.invalid(Messages.ID); }
    }
}
