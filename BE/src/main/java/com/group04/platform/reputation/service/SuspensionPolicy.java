package com.group04.platform.reputation.service;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

public final class SuspensionPolicy {
    public static final int THRESHOLD = 3;
    public static final Duration WINDOW = Duration.ofDays(30), BLOCK = Duration.ofDays(7);

    private SuspensionPolicy() {}

    public static boolean reached(List<Instant> validViolationTimes, Instant at) {
        Instant from = at.minus(WINDOW);
        return validViolationTimes.stream().filter(t -> t.isAfter(from) && !t.isAfter(at)).count() >= THRESHOLD;
    }
}
