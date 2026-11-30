package com.group04.platform.aftersales.service;

import java.util.regex.Pattern;

/** What leaves the system for the AI service is first stripped of the things that identify a person or pay for something. Order numbers and ordinary prices stay: they mean nothing outside Nexus. */
final class AssistantMasking {
    private static final Pattern EMAIL = Pattern.compile("[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+");
    private static final Pattern LINK = Pattern.compile("(?i)(?:https?://|www\\.)\\S+");
    // a Vietnamese phone number: 0 or +84 / 84 followed by nine or ten digits, with spaces, dots or dashes between them
    private static final Pattern PHONE = Pattern.compile("(?<![\\w])(?:\\+?84|0)(?:[\\s.-]?\\d){8,10}(?!\\d)");
    // any other run of nine or more digits (card, account or identity numbers, one-time codes written long)
    private static final Pattern LONG_NUMBER = Pattern.compile("(?<!\\d)\\d(?:[ -]?\\d){8,}(?!\\d)");
    private static final Pattern CONTROL = Pattern.compile("[\\p{Cntrl}&&[^\\n\\t]]");

    private AssistantMasking() {}

    /** The text with email addresses, links, phone numbers and long numbers replaced by a short label, control characters removed and the length capped. */
    static String mask(String text, int max) {
        if (text == null) return "";
        String s = CONTROL.matcher(text).replaceAll(" ").strip();
        s = EMAIL.matcher(s).replaceAll("[email]");
        s = LINK.matcher(s).replaceAll("[liên kết]");
        s = PHONE.matcher(s).replaceAll("[số điện thoại]");
        s = LONG_NUMBER.matcher(s).replaceAll("[số]");
        return s.length() > max ? s.substring(0, max) : s;
    }
}
