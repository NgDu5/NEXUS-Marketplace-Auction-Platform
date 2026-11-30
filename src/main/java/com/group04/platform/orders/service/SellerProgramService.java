package com.group04.platform.orders.service;

import com.group04.platform.catalog.service.CatalogService;
import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.orders.dto.SellerProgramDtos.DescriptionDraft;
import com.group04.platform.orders.dto.SellerProgramDtos.DescriptionDraftInput;
import com.group04.platform.orders.dto.SellerProgramDtos.BuyPackage;
import com.group04.platform.orders.dto.SellerProgramDtos.Offer;
import com.group04.platform.orders.dto.SellerProgramDtos.Overview;
import com.group04.platform.orders.dto.SellerProgramDtos.PackageBought;
import com.group04.platform.orders.dto.SellerProgramDtos.Progress;
import com.group04.platform.orders.dto.SellerProgramDtos.Review;
import com.group04.platform.orders.dto.SellerProgramDtos.SellerRow;
import com.group04.platform.orders.model.SellerLimits;
import com.group04.platform.orders.repository.SellerFundsRepository;
import com.group04.platform.orders.repository.SellerFundsRepository.Balances;
import com.group04.platform.orders.repository.SellerProgramRepository;
import com.group04.platform.orders.repository.SellerProgramRepository.Profile;
import com.group04.platform.orders.repository.SellerProgramRepository.Stats;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.idempotency.IdempotencyKey;
import com.group04.platform.platform.validation.RequestValidator;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The seller programme. Two separate ideas, deliberately:
 * <ul>
 *   <li>the trust LEVEL (0-3) is earned from the sales history of a seller whose application staff approved (approval = verification) and sets the money limits (value per lot, per day, withdrawals, extra hold days, lots per event);</li>
 *   <li>the PACKAGE (VIP/PRO) is bought and sets capacity and automatic relists; the commission is the standard rate for every package. Money can never buy trust: the effective lots per event are the smaller of the two.</li>
 * </ul>
 */
@Service
@org.springframework.modulith.NamedInterface("api")
public class SellerProgramService {
    static final String[] LEVEL_NAME = {"Chưa xác minh", "Đã xác minh", "Tin cậy", "Ưu tú"};
    static final long[] LOT_CAP = {5_000_000L, 20_000_000L, 100_000_000L, 500_000_000L};
    static final long[] DAY_CAP = {10_000_000L, 50_000_000L, 200_000_000L, 500_000_000L};
    static final long[] WITHDRAW_CAP = {5_000_000L, 30_000_000L, 100_000_000L, 300_000_000L};
    static final int[] HOLD_DAYS = {4, 2, 0, 0};
    static final int[] SLOT_CAP = {3, 10, 30, 30};

    /** A package: code, display name, price, lots per event, auction commission (bps; -1 = the standard rate, packages do not discount it) and automatic relists. */
    public record Pack(String code, String name, long price, int slots, int feeBps, int maxAutoRelist) {}

    private static final Pack BASE = new Pack("NONE", "Thường", 0, 3, -1, 1);
    private static final Pack VIP = new Pack("VIP", "VIP", 199_000, 10, -1, 3);
    private static final Pack PRO = new Pack("PRO", "Pro", 499_000, 30, -1, 5);

    private final SellerProgramRepository program;
    private final SellerFundsRepository funds;
    private final Access access;
    private final AuditLog audit;
    private final Notifier notifier;
    private final RequestValidator validator;
    private final int auctionFeeBps;
    private final long auctionMinFee;
    private final int packageDays;
    private final boolean requireVerifiedWithdrawal;
    private final CatalogService catalog;

    SellerProgramService(SellerProgramRepository program, SellerFundsRepository funds, Access access, AuditLog audit, Notifier notifier, RequestValidator validator, CatalogService catalog,
                         @Value("${nexus.marketplace.auction-fee-bps:800}") int auctionFeeBps, @Value("${nexus.marketplace.auction-min-fee:5000}") long auctionMinFee,
                         @Value("${nexus.marketplace.package-days:30}") int packageDays,
                         @Value("${nexus.marketplace.require-verified-withdrawal:true}") boolean requireVerifiedWithdrawal) {
        this.program = program; this.funds = funds; this.access = access; this.audit = audit; this.notifier = notifier; this.validator = validator;
        this.catalog = catalog;
        this.auctionFeeBps = auctionFeeBps; this.auctionMinFee = auctionMinFee; this.packageDays = packageDays; this.requireVerifiedWithdrawal = requireVerifiedWithdrawal;
    }

    public DescriptionDraft descriptionDraft(DescriptionDraftInput req) {
        UUID seller = access.require("PRODUCT.CREATE").id();
        var active = program.activePackage(seller);
        if (active == null || !(VIP.code().equals(active.code()) || PRO.code().equals(active.code())))
            throw new Failure(403, "PACKAGE_REQUIRED", "Tạo bản nháp mô tả cần gói VIP hoặc Pro còn hiệu lực.");
        validator.check(req);
        return new DescriptionDraft(catalog.descriptionDraft(req.categoryId(), req.title(), req.condition(), req.attributes()));
    }

    // ---- pure rules (unit-testable) ------------------------------------------------------------------------------------------------------------------------------

    /** The earned level. A staff override wins; an unverified seller (refused or revoked) is level 0; an approved seller starts at level 1 and moves up with sales history. */
    public static int levelOf(Profile p, Stats s) {
        if (p.levelOverride() != null) return p.levelOverride();
        if (!"VERIFIED".equals(p.status())) return 0;
        double rate = s.completed() == 0 ? 0 : Math.min(1.0, (double) s.complaints() / s.completed());
        if (s.completed() >= 100 && rate < 0.01 && p.enhanced() && s.daysSinceFirstSale() >= 30) return 3;
        if (s.completed() >= 20 && rate < 0.03 && s.daysSinceFirstSale() >= 30) return 2;
        return 1;
    }

    static List<String> needsForNext(int level, Profile p, Stats s) {
        var out = new ArrayList<String>();
        boolean verified = "VERIFIED".equals(p.status());
        if (!verified) { out.add("Hồ sơ người bán hiện không ở trạng thái xác minh (đã bị từ chối hoặc thu hồi). Liên hệ nhân viên để được xem lại."); return out; }
        double rate = s.completed() == 0 ? 0 : (double) s.complaints() / s.completed();
        switch (level) {
            case 0 -> out.add("Cấp đang do nhân viên đặt thủ công; liên hệ nhân viên để được xem lại.");
            case 1 -> { if (s.completed() < 20) out.add("Hoàn tất thêm " + (20 - s.completed()) + " đơn (cần 20)."); if (rate >= 0.03) out.add("Tỷ lệ khiếu nại phải dưới 3%."); if (s.daysSinceFirstSale() < 30) out.add("Cần hoạt động trên 30 ngày."); }
            case 2 -> { if (s.completed() < 100) out.add("Hoàn tất thêm " + (100 - s.completed()) + " đơn (cần 100)."); if (rate >= 0.01) out.add("Tỷ lệ khiếu nại phải dưới 1%."); if (!p.enhanced()) out.add("Nộp giấy tờ để được xác minh nâng cao."); }
            default -> { }
        }
        return out;
    }

    // ---- reads --------------------------------------------------------------------------------------------------------------------------------------------------

    /** The limits that apply to this seller now. Cheap enough to call on every listing, order and withdrawal. */
    public SellerLimits limitsOf(UUID seller) {
        Profile p = program.profile(seller);
        Stats s = program.stats(seller);
        int level = levelOf(p, s);
        var active = program.activePackage(seller);
        Pack pack = active == null ? BASE : "PRO".equals(active.code()) ? PRO : VIP;
        int slots = Math.min(pack.slots(), SLOT_CAP[level]);
        int bps = feeOf(pack);
        return new SellerLimits(level, LEVEL_NAME[level], p.status(), LOT_CAP[level], DAY_CAP[level], WITHDRAW_CAP[level], HOLD_DAYS[level], SLOT_CAP[level], slots, bps, auctionMinFee, pack.maxAutoRelist(),
            active == null ? "NONE" : active.code(), active == null ? null : active.expiresAt());
    }

    public Overview mine() {
        UUID seller = access.require("SELLER.PROGRAM.VIEW").id();
        SellerLimits limits = limitsOf(seller);
        Profile p = program.profile(seller);
        Stats s = program.stats(seller);
        double rate = s.completed() == 0 ? 0 : Math.min(1.0, (double) s.complaints() / s.completed());
        Integer next = limits.level() >= 3 ? null : limits.level() + 1;
        var progress = new Progress(s.completed(), s.complaints(), Math.round(rate * 10000) / 10000.0, s.daysSinceFirstSale(), "VERIFIED".equals(p.status()), p.enhanced(), p.levelOverride(), next,
            next == null ? List.of() : needsForNext(limits.level(), p, s));
        return new Overview(limits, progress, List.of(offer(VIP, limits), offer(PRO, limits)));
    }

    /** The auction commission under a package: the standard rate. Packages buy capacity and relists, not a discount. */
    private int feeOf(Pack pack) { return pack.feeBps() < 0 ? auctionFeeBps : Math.min(auctionFeeBps, pack.feeBps()); }

    private Offer offer(Pack pack, SellerLimits limits) {
        // a package is open to every approved seller: it changes capacity and relists, never the trust level or the commission
        return new Offer(pack.code(), pack.name(), pack.price(), packageDays, pack.slots(), feeOf(pack), pack.maxAutoRelist(), true, null);
    }

    // ---- a package paid at the gateway -----------------------------------------------------------------------------------------------------------------------------

    /** The price of a package on sale (VIP or PRO). */
    public long priceOf(String code) { return packageNamed(code).price(); }

    private static Pack packageNamed(String code) {
        if (VIP.code().equals(code)) return VIP;
        if (PRO.code().equals(code)) return PRO;
        throw Failure.invalid("Gói chỉ có VIP hoặc PRO.");
    }

    /** Starts a package that was paid for outside the seller's balance; the caller has verified the payment and holds the transaction. */
    public void activatePaid(UUID seller, String code, long price, String reference) {
        Pack pack = packageNamed(code);
        Instant now = Instant.now();
        Instant last = program.lastExpiry(seller, pack.code());
        Instant starts = last != null && last.isAfter(now) ? last : now;
        Instant expires = starts.plus(Duration.ofDays(packageDays));
        program.insertPackage(seller, pack.code(), starts, expires, price, reference);
        audit.record("seller-package:" + reference, seller, "SELLER.PACKAGE_BOUGHT", pack.code() + " " + price + " VND (VNPAY) until " + expires);
        notifier.notify(seller, "SELLER_PACKAGE", null, null, "Đã mua gói " + pack.name(), "Thanh toán qua VNPAY thành công. Gói có hiệu lực đến " + expires + " (UTC).", reference);
    }

    // ---- seller actions -------------------------------------------------------------------------------------------------------------------------------------------

    @Transactional
    public PackageBought buy(String idempotencyKey, BuyPackage req) {
        UUID seller = access.writing("SELLER.PACKAGE.BUY").id();
        validator.check(req);
        String key = IdempotencyKey.require(idempotencyKey);
        Pack pack = "PRO".equals(req.code()) ? PRO : VIP;
        String reference = "package:" + seller + ":" + key;
        Balances before = funds.lockFunds(seller);
        var again = funds.ledgerByReference(reference);
        if (again != null) {
            var bought = program.activePackage(seller);
            return new PackageBought(pack.code(), bought == null ? null : bought.startedAt(), bought == null ? null : bought.expiresAt(), pack.price(), Long.toString(before.available()));
        }
        if (before.available() < pack.price()) throw Failure.conflict("INSUFFICIENT_FUNDS", "Số dư khả dụng không đủ để mua gói " + pack.name() + " (" + pack.price() + " ₫).");
        Instant now = Instant.now();
        Instant last = program.lastExpiry(seller, pack.code());
        Instant starts = last != null && last.isAfter(now) ? last : now;
        Instant expires = starts.plus(Duration.ofDays(packageDays));
        Balances after = new Balances(before.available() - pack.price(), before.withdrawing(), before.withdrawn());
        program.insertPackage(seller, pack.code(), starts, expires, pack.price(), reference);
        funds.addLedger(seller, "PACKAGE_PURCHASE", pack.price(), null, null, reference, after);
        funds.setFunds(seller, after);
        audit.record("seller-package:" + reference, seller, "SELLER.PACKAGE_BOUGHT", pack.code() + " " + pack.price() + " VND until " + expires);
        notifier.notify(seller, "SELLER_PACKAGE", null, null, "Đã mua gói " + pack.name(), "Gói có hiệu lực đến " + expires + " (UTC). Hoa hồng đấu giá " + (feeOf(pack) / 100.0) + "%.", reference);
        return new PackageBought(pack.code(), starts, expires, pack.price(), Long.toString(after.available()));
    }

    // ---- staff ---------------------------------------------------------------------------------------------------------------------------------------------------

    public List<SellerRow> queue(String status, int page, int size) {
        access.require("SELLER.VERIFY");
        if (page < 0 || page > 10000 || size < 1 || size > 100 || (status != null && !List.of("NONE", "PENDING", "VERIFIED", "REJECTED").contains(status))) throw Failure.invalid("Bộ lọc không hợp lệ.");
        return program.reviewQueue(status, page, size).stream().map((r) -> new SellerRow(r.sellerId(), r.name(), r.email(), r.verificationStatus(), r.requestedAt(), levelOf(program.profile(r.sellerId()), program.stats(r.sellerId())), r.completedOrders())).toList();
    }

    @Transactional
    public Overview review(UUID seller, Review req) {
        var actor = access.writing("SELLER.VERIFY");
        validator.check(req);
        if (!program.isSeller(seller)) throw Failure.missing();
        Profile p = program.lockProfile(seller);
        Integer override = req.levelOverride() == null || req.levelOverride().isBlank() ? null : Integer.valueOf(req.levelOverride());
        if (!req.decision().equals("APPROVE") && (req.note() == null || req.note().length() < 5)) throw Failure.invalid("Từ chối hoặc thu hồi cần ghi chú ít nhất 5 ký tự.");
        String status = switch (req.decision()) { case "APPROVE" -> "VERIFIED"; case "REJECT" -> "REJECTED"; default -> "NONE"; };
        if (req.decision().equals("REVOKE") && !"VERIFIED".equals(p.status())) throw Failure.conflict("NOT_VERIFIED", "Chỉ thu hồi được hồ sơ đã xác minh.");
        if (req.decision().equals("APPROVE") && "VERIFIED".equals(p.status()) && req.enhanced() == null && override == null) throw Failure.conflict("ALREADY_VERIFIED", "Hồ sơ đã được xác minh.");
        program.decide(seller, status, req.note(), actor.id(), req.enhanced(), req.decision().equals("APPROVE") ? override : null);
        audit.record("seller-verification:" + seller + ":" + Instant.now().toEpochMilli(), actor.id(), "SELLER.VERIFICATION_" + req.decision(), req.note() == null ? "-" : req.note());
        notifier.notify(seller, "SELLER_VERIFICATION", null, null,
            req.decision().equals("APPROVE") ? "Hồ sơ người bán đã được xác minh" : "Hồ sơ người bán chưa được xác minh",
            req.decision().equals("APPROVE") ? "Hồ sơ người bán được khôi phục trạng thái xác minh." : "Lý do: " + req.note(), "seller-verification:" + seller + ":" + status + ":" + Instant.now().toEpochMilli());
        return overviewOf(seller);
    }

    private Overview overviewOf(UUID seller) {
        SellerLimits limits = limitsOf(seller);
        Profile p = program.profile(seller);
        Stats s = program.stats(seller);
        double rate = s.completed() == 0 ? 0 : Math.min(1.0, (double) s.complaints() / s.completed());
        Integer next = limits.level() >= 3 ? null : limits.level() + 1;
        return new Overview(limits, new Progress(s.completed(), s.complaints(), Math.round(rate * 10000) / 10000.0, s.daysSinceFirstSale(), "VERIFIED".equals(p.status()), p.enhanced(), p.levelOverride(), next,
            next == null ? List.of() : needsForNext(limits.level(), p, s)), List.of(offer(VIP, limits), offer(PRO, limits)));
    }

    /** Staff view of one seller's programme state. */
    public Overview of(UUID seller) {
        access.require("SELLER.VERIFY");
        if (!program.isSeller(seller)) throw Failure.missing();
        return overviewOf(seller);
    }

    // ---- checks used by other services ------------------------------------------------------------------------------------------------------------------------------

    /** Used by withdrawals: the seller must be verified (first withdrawal), and today's withdrawals plus this one may not exceed the level's daily limit. */
    public void requireWithdrawalAllowed(UUID seller, long amount) {
        if (requireVerifiedWithdrawal && !"VERIFIED".equals(program.profile(seller).status()))
            throw Failure.conflict("VERIFICATION_REQUIRED", "Cần được nhân viên xác minh hồ sơ người bán trước khi rút tiền.");
        SellerLimits limits = limitsOf(seller);
        long used = program.withdrawnToday(seller);
        if (used + amount > limits.withdrawDayCap()) {
            throw Failure.conflict("WITHDRAWAL_LIMIT", "Vượt hạn mức rút trong ngày của cấp " + limits.level() + " (" + limits.withdrawDayCap() + " ₫, đã rút " + used + " ₫). Hạn mức tăng khi cấp tin cậy tăng.");
        }
    }

    /** Extra days the money of a newly completed order waits, by trust level. */
    public int extraHoldDays(UUID seller) { return limitsOf(seller).extraHoldDays(); }

    /** Auction commission (basis points, floor) for a new auction order of this seller. */
    public int[] auctionFee(UUID seller) {
        SellerLimits limits = limitsOf(seller);
        return new int[] {limits.auctionFeeBps(), (int) limits.auctionMinFee()};
    }

    /** True when the goods of the orders created today (this one included) are above the level's daily sales limit. */
    public boolean overDailyLimit(UUID seller) {
        return program.soldToday(seller) > limitsOf(seller).dayCap();
    }
}
