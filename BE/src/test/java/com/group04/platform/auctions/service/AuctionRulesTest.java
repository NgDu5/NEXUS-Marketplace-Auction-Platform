package com.group04.platform.auctions.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.group04.platform.auctions.model.AuctionEventRecord;
import com.group04.platform.orders.model.SellerLimits;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.validation.Vnd;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;

/** Arithmetic of the auction price and timing rules, without a database. */
class AuctionRulesTest {
    private final AuctionRules rules = new AuctionRules(50_000, 10, 100, 130, 150, 360);
    private final SellerLimits level0 = limits(0, 5_000_000L);
    private final SellerLimits level2 = limits(2, 100_000_000L);

    private static SellerLimits limits(int level, long lotCap) { return new SellerLimits(level, "x", "NONE", lotCap, 0, 0, 0, 3, 3, 800, 5000, 1, "NONE", null); }

    private static String codeOf(Runnable r) {
        try { r.run(); return null; } catch (Failure f) { return f.code; }
    }

    @Test
    void theStepGrowsWithThePrice() {
        assertThat(AuctionRules.minIncrement(50_000)).isEqualTo(10_000);
        assertThat(AuctionRules.minIncrement(499_999)).isEqualTo(10_000);
        assertThat(AuctionRules.minIncrement(500_000)).isEqualTo(50_000);
        assertThat(AuctionRules.minIncrement(5_000_000)).isEqualTo(200_000);
        assertThat(AuctionRules.minIncrement(50_000_000)).isEqualTo(1_000_000);
    }

    @Test
    void startPriceFloorAndStepWindow() {
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(49_999, 10_000, null, null), level0, null))).isEqualTo("PRICE_TOO_LOW");
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(50_000, 10_000, null, null), level0, null))).isNull();
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(100_000, 9_999, null, null), level0, null))).isEqualTo("INCREMENT_INVALID");
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(100_000, 20_000, null, null), level0, null))).as("exactly 20 %").isNull();
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(100_000, 20_001, null, null), level0, null))).isEqualTo("INCREMENT_INVALID");
    }

    @Test
    void reserveAndBuyItNow() {
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(100_000, 10_000, 99_999L, null), level0, null))).isEqualTo("RESERVE_INVALID");
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(100_000, 10_000, null, 129_999L), level0, null))).isEqualTo("BUY_NOW_INVALID");
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(100_000, 10_000, null, 130_000L), level0, null))).as("exactly 130 %").isNull();
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(100_000, 10_000, 200_000L, 150_000L), level0, null))).isEqualTo("BUY_NOW_INVALID");
    }

    @Test
    void theTrustLevelCapsEveryPriceOfTheLot() {
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(5_000_000, 200_000, null, null), level0, null))).as("exactly the cap").isNull();
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(5_000_000, 200_000, null, 6_600_000L), level0, null))).isEqualTo("LOT_CAP_EXCEEDED");
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(5_000_000, 200_000, 5_500_000L, null), level0, null))).isEqualTo("LOT_CAP_EXCEEDED");
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(5_000_000, 200_000, 5_500_000L, 6_600_000L), level2, null))).isNull();
    }

    @Test
    void anApprovedEstimateBoundsStartReserveAndBuyItNow() {
        long estimate = 1_000_000;
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(99_999, 10_000, null, null), level2, estimate))).as("under 10 % of the estimate").isEqualTo("ESTIMATE_RANGE");
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(100_000, 10_000, null, null), level2, estimate))).isNull();
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(1_000_001, 200_000, null, null), level2, estimate))).as("start above the estimate (laundering style)").isEqualTo("ESTIMATE_RANGE");
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(500_000, 50_000, null, 1_500_001L), level2, estimate))).as("buy-it-now has no ceiling against the estimate").isNull();
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(500_000, 50_000, null, 1_500_000L), level2, estimate))).isNull();
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(500_000, 50_000, 1_600_000L, null), level2, estimate))).isEqualTo("ESTIMATE_RANGE");
    }

    @Test
    void aLotOfADayEventKeepsAMinimumExposureButADemoEventDoesNot() {
        Instant now = Instant.now();
        var lateWednesday = new AuctionEventRecord(UUID.randomUUID(), "WED-x", "WEDNESDAY", now.minusSeconds(80_000), now.plusSeconds(3_600));
        var earlyWednesday = new AuctionEventRecord(UUID.randomUUID(), "WED-y", "WEDNESDAY", now.minusSeconds(3_600), now.plusSeconds(82_800));
        var shortDemo = new AuctionEventRecord(UUID.randomUUID(), "DEMO-z", "DEMO", now.minusSeconds(10), now.plusSeconds(60));
        assertThat(codeOf(() -> rules.checkExposure(lateWednesday, now))).isEqualTo("LISTING_TOO_LATE");
        assertThat(codeOf(() -> rules.checkExposure(earlyWednesday, now))).isNull();
        assertThat(codeOf(() -> rules.checkExposure(shortDemo, now))).isNull();
        assertThatThrownBy(() -> rules.checkExposure(lateWednesday, now)).hasMessageContaining("6 giờ");
    }

    @Test
    void buyNowSupportsUpTo130MillionWhenSellerLotCapAllowsIt() {
        var level3 = limits(3, 500_000_000L);
        assertThat(Vnd.parse("130000000", Vnd.BUY_NOW_MAX)).isEqualTo(130_000_000L);
        assertThatThrownBy(() -> Vnd.parse("130000001", Vnd.BUY_NOW_MAX)).isInstanceOf(Failure.class);
        assertThat(codeOf(() -> rules.check(new AuctionRules.Prices(100_000_000L, 1_000_000L, null, 130_000_000L), level3, 100_000_000L))).isNull();
    }
}
