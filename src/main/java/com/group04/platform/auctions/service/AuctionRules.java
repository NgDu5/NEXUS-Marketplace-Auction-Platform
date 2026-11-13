package com.group04.platform.auctions.service;

import com.group04.platform.auctions.dto.AuctionRequests.Create;
import com.group04.platform.auctions.dto.AuctionRequests.Edit;
import com.group04.platform.auctions.model.AuctionEventRecord;
import com.group04.platform.orders.model.SellerLimits;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.validation.Vnd;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/** The price and timing rules of an auction lot. Pure arithmetic over configuration, so they are the same for create, edit, schedule and relist. */
@Component
class AuctionRules {
    /** Start, bid step, optional hidden reserve, optional buy-it-now (all VND). */
    record Prices(long start, long increment, Long reserve, Long buyNow) {}

    private final long minStart;
    private final int estimateMinPercent, estimateMaxPercent, buyNowMinPercent, buyNowMaxPercent;
    private final long exposureSeconds;

    AuctionRules(@Value("${nexus.marketplace.min-start-price:50000}") long minStart, @Value("${nexus.marketplace.start-min-percent-of-estimate:10}") int estimateMinPercent,
                 @Value("${nexus.marketplace.start-max-percent-of-estimate:100}") int estimateMaxPercent, @Value("${nexus.marketplace.buy-now-min-percent-of-start:130}") int buyNowMinPercent,
                 @Value("${nexus.marketplace.buy-now-max-percent-of-estimate:150}") int buyNowMaxPercent, @Value("${nexus.marketplace.day-event-min-exposure-minutes:360}") long exposureMinutes) {
        this.minStart = minStart; this.estimateMinPercent = estimateMinPercent; this.estimateMaxPercent = estimateMaxPercent; this.buyNowMinPercent = buyNowMinPercent;
        this.buyNowMaxPercent = buyNowMaxPercent; this.exposureSeconds = exposureMinutes * 60;
    }

    static String vnd(long v) { return String.format(Locale.GERMANY, "%,d", v) + " ₫"; }

    /** The smallest bid step allowed for a given start price (bigger lots need bigger steps). */
    static long minIncrement(long start) { return start < 500_000 ? 10_000 : start < 5_000_000 ? 50_000 : start < 50_000_000 ? 200_000 : 1_000_000; }

    Prices prices(Create r) { return of(r.startingPrice(), r.increment(), r.reservePrice(), r.buyNowPrice()); }

    Prices prices(Edit r) { return of(r.startingPrice(), r.increment(), r.reservePrice(), r.buyNowPrice()); }

    private static Prices of(String start, String increment, String reserve, String buyNow) {
        return new Prices(Vnd.parse(start), Vnd.parse(increment), reserve == null ? null : Vnd.parse(reserve), buyNow == null ? null : Vnd.parse(buyNow));
    }

    /** Throws a 409 with a specific code and a message the seller can act on. {@code estimate} is the staff-approved estimated value, null when the product has none. */
    void check(Prices p, SellerLimits limits, Long estimate) {
        if (p.start() < minStart) throw Failure.conflict("PRICE_TOO_LOW", "Giá khởi điểm tối thiểu là " + vnd(minStart) + ".");
        long minStep = minIncrement(p.start()), maxStep = Math.max(minStep, p.start() / 5);
        if (p.increment() < minStep || p.increment() > maxStep)
            throw Failure.conflict("INCREMENT_INVALID", "Bước giá với giá khởi điểm " + vnd(p.start()) + " phải từ " + vnd(minStep) + " đến " + vnd(maxStep) + " (tối đa 20% giá khởi điểm).");
        if (p.reserve() != null && p.reserve() < p.start()) throw Failure.conflict("RESERVE_INVALID", "Giá sàn phải từ giá khởi điểm trở lên.");
        if (p.buyNow() != null) {
            if (p.buyNow() * 100 < p.start() * buyNowMinPercent) throw Failure.conflict("BUY_NOW_INVALID", "Giá mua ngay phải từ " + buyNowMinPercent + "% giá khởi điểm (tối thiểu " + vnd((p.start() * buyNowMinPercent + 99) / 100) + ").");
            if (p.reserve() != null && p.buyNow() < p.reserve()) throw Failure.conflict("BUY_NOW_INVALID", "Giá mua ngay không được thấp hơn giá sàn.");
        }
        long highest = Math.max(p.start(), Math.max(p.reserve() == null ? 0 : p.reserve(), p.buyNow() == null ? 0 : p.buyNow()));
        if (highest > limits.lotCap())
            throw Failure.conflict("LOT_CAP_EXCEEDED", "Giá vượt hạn mức giá trị mỗi lot của cấp " + limits.level() + " (" + limits.levelName() + "): tối đa " + vnd(limits.lotCap()) + ". Hạn mức tăng khi cấp tin cậy tăng.");
        if (estimate != null) {
            if (p.start() * 100 < estimate * estimateMinPercent || p.start() * 100 > estimate * estimateMaxPercent)
                throw Failure.conflict("ESTIMATE_RANGE", "Giá khởi điểm phải trong khoảng " + estimateMinPercent + "% đến " + estimateMaxPercent + "% giá trị ước tính (" + vnd(estimate) + ").");
            if (p.buyNow() != null && p.buyNow() * 100 > estimate * buyNowMaxPercent) throw Failure.conflict("ESTIMATE_RANGE", "Giá mua ngay không được vượt " + buyNowMaxPercent + "% giá trị ước tính (" + vnd(estimate) + ").");
            if (p.reserve() != null && p.reserve() * 100 > estimate * buyNowMaxPercent) throw Failure.conflict("ESTIMATE_RANGE", "Giá sàn không được vượt " + buyNowMaxPercent + "% giá trị ước tính (" + vnd(estimate) + ").");
        }
    }

    /** A lot of a Wednesday/Friday event must keep a minimum exposure before the event closes; hand-made demo events (any length) are exempt. */
    void checkExposure(AuctionEventRecord event, Instant now) {
        if (event == null || exposureSeconds <= 0 || !(event.kind().equals("WEDNESDAY") || event.kind().equals("FRIDAY"))) return;
        Instant from = event.startsAt().isAfter(now) ? event.startsAt() : now;
        if (Duration.between(from, event.baseEndsAt()).getSeconds() < exposureSeconds)
            throw Failure.conflict("LISTING_TOO_LATE", "Phiên chung chỉ còn " + Math.max(0, Duration.between(from, event.baseEndsAt()).toMinutes()) + " phút. Lot cần được đăng ít nhất " + (exposureSeconds / 3600) + " giờ trước khi phiên kết thúc để người mua kịp xem.");
    }
}
