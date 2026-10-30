package com.group04.platform.reputation.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;

class SuspensionPolicyTest {
    private final Instant at = Instant.parse("2026-10-23T12:00:00Z");

    @Test void threeViolationsInsideThirtyDaysReachTheThreshold() {
        assertThat(SuspensionPolicy.reached(List.of(at, at.minus(Duration.ofDays(10)), at.minus(Duration.ofDays(29)).minusSeconds(0)), at)).isTrue();
    }

    @Test void theOldestViolationExactlyThirtyDaysAgoIsOutsideTheWindow() {
        assertThat(SuspensionPolicy.reached(List.of(at, at.minus(Duration.ofDays(15)), at.minus(Duration.ofDays(30))), at)).isFalse();
        assertThat(SuspensionPolicy.reached(List.of(at, at.minus(Duration.ofDays(15)), at.minus(Duration.ofDays(30)).plusSeconds(1)), at)).isTrue();
    }

    @Test void twoViolationsOrReversedOnesNeverReachIt() {
        assertThat(SuspensionPolicy.reached(List.of(at, at.minus(Duration.ofDays(1))), at)).isFalse();
        assertThat(SuspensionPolicy.reached(List.of(), at)).isFalse();
    }

    @Test void violationsAfterTheTriggerMomentDoNotJustifyAnEarlierSuspension() {
        assertThat(SuspensionPolicy.reached(List.of(at.plusSeconds(1), at.minus(Duration.ofDays(1)), at.minus(Duration.ofDays(2))), at)).isFalse();
    }

    @Test void theBlockLastsSevenDays() {
        assertThat(SuspensionPolicy.BLOCK).isEqualTo(Duration.ofDays(7));
        assertThat(SuspensionPolicy.WINDOW).isEqualTo(Duration.ofDays(30));
        assertThat(SuspensionPolicy.THRESHOLD).isEqualTo(3);
    }
}
