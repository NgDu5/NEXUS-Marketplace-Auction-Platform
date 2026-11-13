package com.group04.platform.orders.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.group04.platform.orders.repository.SellerProgramRepository.Profile;
import com.group04.platform.orders.repository.SellerProgramRepository.Stats;
import java.util.List;
import org.junit.jupiter.api.Test;

/** The earned trust level is a pure function of verification, history and a staff override: nothing is bought into it. An approved seller starts at level 1. */
class SellerLevelRulesTest {
    private static Profile profile(String status, boolean enhanced, Integer override) { return new Profile(status, null, null, null, enhanced, override); }

    @Test
    void nobodyAboveLevelZeroWithoutVerification() {
        assertThat(SellerProgramService.levelOf(profile("NONE", false, null), new Stats(500, 0, 400))).isZero();
        assertThat(SellerProgramService.levelOf(profile("PENDING", false, null), new Stats(500, 0, 400))).isZero();
        assertThat(SellerProgramService.levelOf(profile("REJECTED", true, null), new Stats(500, 0, 400))).isZero();
    }

    @Test
    void levelsFollowTheCompletedOrdersTheComplaintRateAndTheAge() {
        var v = profile("VERIFIED", false, null);
        assertThat(SellerProgramService.levelOf(v, new Stats(0, 0, 0))).as("verified, no sales yet: an approved seller is level 1").isEqualTo(1);
        assertThat(SellerProgramService.levelOf(v, new Stats(3, 0, 1))).as("3 orders, no complaint").isEqualTo(1);
        assertThat(SellerProgramService.levelOf(v, new Stats(3, 1, 1))).as("3 orders but a complaint: still level 1").isEqualTo(1);
        assertThat(SellerProgramService.levelOf(v, new Stats(20, 0, 29))).as("20 orders but only 29 days").isEqualTo(1);
        assertThat(SellerProgramService.levelOf(v, new Stats(20, 0, 30))).as("20 orders, 30 days, no complaint").isEqualTo(2);
        assertThat(SellerProgramService.levelOf(v, new Stats(100, 2, 90))).as("2 % complaints is fine for level 2").isEqualTo(2);
        assertThat(SellerProgramService.levelOf(v, new Stats(100, 4, 90))).as("4 % complaints drops to level 1 at best").isLessThanOrEqualTo(1);
        assertThat(SellerProgramService.levelOf(v, new Stats(150, 0, 90))).as("level 3 also needs the enhanced verification").isEqualTo(2);
        assertThat(SellerProgramService.levelOf(profile("VERIFIED", true, null), new Stats(150, 1, 90))).as("100+ orders, under 1 %, enhanced").isEqualTo(3);
    }

    @Test
    void aStaffOverrideWins() {
        assertThat(SellerProgramService.levelOf(profile("NONE", false, 2), new Stats(0, 0, 0))).isEqualTo(2);
        assertThat(SellerProgramService.levelOf(profile("VERIFIED", true, 0), new Stats(500, 0, 400))).as("staff may cap a seller").isZero();
    }

    @Test
    void theNextLevelTellsTheSellerWhatIsMissing() {
        assertThat(SellerProgramService.needsForNext(0, profile("NONE", false, null), new Stats(0, 0, 0))).hasSize(1);
        assertThat(SellerProgramService.needsForNext(1, profile("VERIFIED", false, null), new Stats(1, 0, 0))).anyMatch((n) -> n.contains("19 đơn"));
        List<String> needs = SellerProgramService.needsForNext(2, profile("VERIFIED", false, null), new Stats(40, 0, 10));
        assertThat(needs).anyMatch((n) -> n.contains("60 đơn")).anyMatch((n) -> n.contains("nâng cao"));
    }
}
