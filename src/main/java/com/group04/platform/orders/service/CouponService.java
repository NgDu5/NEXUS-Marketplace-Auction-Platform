package com.group04.platform.orders.service;

import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.orders.dto.CouponDtos.Available;
import com.group04.platform.orders.dto.CouponDtos.CouponInput;
import com.group04.platform.orders.dto.CouponDtos.CouponReport;
import com.group04.platform.orders.dto.CouponDtos.CouponRow;
import com.group04.platform.orders.dto.CouponDtos.CouponUpdate;
import com.group04.platform.orders.dto.CouponDtos.Preview;
import com.group04.platform.orders.dto.CouponDtos.PreviewSample;
import com.group04.platform.orders.dto.CouponDtos.SuggestedCode;
import com.group04.platform.orders.model.CouponEvaluation;
import com.group04.platform.orders.model.CouponEvaluation.Applied;
import com.group04.platform.orders.model.CouponLine;
import com.group04.platform.orders.model.CouponRecord;
import com.group04.platform.orders.model.CouponTerms;
import com.group04.platform.orders.repository.CouponRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.validation.RequestValidator;
import com.group04.platform.platform.validation.Vnd;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * A buyer may use one platform goods coupon, one seller goods coupon, and one shipping coupon per order.
 * The checkout evaluates them under row locks, so the last use of a coupon goes to one buyer only, and the discount it gives is signed into the quote and copied onto the order.
 * An order that is cancelled gives its coupons back (a database trigger does it, whichever path cancels the order).
 */
@Service
@org.springframework.modulith.NamedInterface("api")
public class CouponService {
    /** The goods must stay worth at least this much after the discount (the smallest price a product can have). */
    static final long MIN_GOODS_AFTER_DISCOUNT = 1000;
    private static final long MAX_AMOUNT = 100_000_000;

    private final CouponRepository coupons;
    private final Access access;
    private final AuditLog audit;
    private final RequestValidator validator;
    private final Notifier notifier;
    private final AtomicReference<Instant> lastGrant = new AtomicReference<>(Instant.EPOCH);

    private final long grantEverySeconds;
    private final long rollEverySeconds;

    CouponService(CouponRepository coupons, Access access, AuditLog audit, RequestValidator validator, Notifier notifier,
                  @org.springframework.beans.factory.annotation.Value("${nexus.marketplace.coupon-grant-every-seconds:60}") long grantEverySeconds,
                  @org.springframework.beans.factory.annotation.Value("${nexus.marketplace.coupon-status-every-seconds:30}") long rollEverySeconds) {
        this.rollEverySeconds = rollEverySeconds; this.grantEverySeconds = grantEverySeconds; this.coupons = coupons; this.access = access; this.audit = audit; this.validator = validator; this.notifier = notifier;
    }

    private static String normal(String code) { return code == null ? "" : code.strip().toUpperCase(Locale.ROOT); }

    /**
     * What the given codes come to for this cart. Throws a clear refusal for the first code that cannot be used. With {@code lock} the coupons are locked first (checkout),
     * so the counts that are read cannot change before the use is taken.
     */
    @Transactional
    public CouponEvaluation evaluate(UUID buyer, UUID seller, List<String> codes, List<CouponLine> lines, long goods, long shippingFee, int feeBps, boolean lock) {
        var distinct = new LinkedHashMap<String, CouponRecord>();
        for (String raw : codes == null ? List.<String>of() : codes) {
            String code = normal(raw);
            if (code.isEmpty()) continue;
            if (distinct.containsKey(code)) throw Failure.invalid("Mã " + code + " bị nhập hai lần.");
            CouponRecord c = coupons.byCode(code);
            if (c == null || c.template() || "DRAFT".equals(c.status())) throw Failure.invalid("Mã " + code + " không tồn tại.");
            distinct.put(code, c);
        }
        if (distinct.isEmpty()) return CouponEvaluation.none();
        if (distinct.size() > 3) throw Failure.invalid("Mỗi đơn dùng tối đa một mã của sàn, một mã của cửa hàng và một mã miễn phí vận chuyển.");
        if (lock) coupons.lock(distinct.values().stream().map(CouponRecord::id).toList());
        String goodsCoupon = null, shopCoupon = null, shippingCoupon = null;
        long discount = 0, sellerDiscount = 0, shippingDiscount = 0, sellerShippingDiscount = 0;
        var applied = new ArrayList<Applied>();
        Instant now = Instant.now();
        // A shop goods coupon lowers the base for the platform goods coupon and the seller's shipping budget.
        var ordered = new ArrayList<>(distinct.entrySet());
        ordered.sort(Comparator.comparing(entry -> {
            CouponRecord c = entry.getValue();
            return c.sellerId() == null || c.kind().equals("FREESHIP");
        }));
        for (var entry : ordered) {
            String code = entry.getKey();
            CouponRecord c = lock ? coupons.find(entry.getValue().id()) : entry.getValue();
            if ("ENDED".equals(c.status())) throw Failure.invalid("Mã " + code + " đã hết hạn.");
            if (!"ACTIVE".equals(c.status()) && !"SCHEDULED".equals(c.status())) throw Failure.invalid("Mã " + code + " đã ngừng áp dụng.");
            if (now.isBefore(c.startsAt())) throw Failure.invalid("Mã " + code + " chưa đến thời gian áp dụng.");
            if (!now.isBefore(c.endsAt())) throw Failure.invalid("Mã " + code + " đã hết hạn.");
            if (c.sellerId() != null && !c.sellerId().equals(seller)) throw Failure.invalid("Mã " + code + " chỉ dùng cho sản phẩm của cửa hàng phát hành mã.");
            if (c.userId() != null && !c.userId().equals(buyer)) throw Failure.invalid("Mã " + code + " không dành cho tài khoản của bạn.");
            if (c.totalLimit() != null && c.usedCount() >= c.totalLimit()) throw Failure.conflict("COUPON_EXHAUSTED", "Mã " + code + " đã hết lượt dùng.");
            if (coupons.usedBy(c.id(), buyer) >= c.perUserLimit()) throw Failure.conflict("COUPON_USED", "Bạn đã dùng hết số lượt của mã " + code + ".");
            if (c.newBuyerOnly() && coupons.hasEarlierOrder(buyer, c.sellerId()))
                throw Failure.conflict("COUPON_NEW_BUYER_ONLY", "Mã " + code + " chỉ dành cho khách mới: tài khoản của bạn đã có đơn hàng" + (c.sellerId() != null ? " ở cửa hàng này" : "") + ".");
            long base = 0;
            for (CouponLine line : lines) if ((c.categoryId() == null || c.categoryId().equals(line.categoryId())) && (c.productId() == null || c.productId().equals(line.productId()))) base += line.amount();
            if (c.productId() != null && base == 0) throw Failure.invalid("Mã " + code + " chỉ áp dụng cho sản phẩm " + c.productTitle() + ".");
            if (c.categoryId() != null && base == 0) throw Failure.invalid("Mã " + code + " chỉ áp dụng cho sản phẩm thuộc danh mục " + c.categoryName() + ".");
            if (goods < c.minOrder()) throw Failure.invalid("Mã " + code + " áp dụng cho đơn từ " + java.text.NumberFormat.getIntegerInstance(Locale.forLanguageTag("vi-VN")).format(c.minOrder()) + " ₫" + " (tiền hàng).");
            long given;
            if (c.kind().equals("FREESHIP")) {
                if (shippingCoupon != null) throw Failure.invalid("Mỗi đơn chỉ dùng một mã miễn phí vận chuyển: bỏ mã " + shippingCoupon + " để dùng mã " + code + ".");
                shippingCoupon = code;
                given = CouponMath.shippingDiscount(shippingFee, c.maxDiscount());
                if (c.sellerId() != null) {
                    long sale = goods - sellerDiscount;
                    given = Math.min(given, sale - sale * feeBps / 10000);
                    sellerShippingDiscount = given;
                }
                if (given <= 0) throw Failure.invalid("Mã " + code + " không giảm được phí vận chuyển cho đơn này.");
                shippingDiscount = given;
            } else {
                boolean shop = c.sellerId() != null;
                String held = shop ? shopCoupon : goodsCoupon;
                if (held != null) throw Failure.invalid((shop ? "Mỗi đơn chỉ dùng một mã của cửa hàng" : "Mỗi đơn chỉ dùng một mã giảm giá của sàn") + ": bỏ mã " + held + " để dùng mã " + code + ".");
                if (shop) shopCoupon = code; else goodsCoupon = code;
                // a platform coupon is worked out on what is left of its goods after the shop coupon
                long afterShop = shop || goods == 0 ? base : base - sellerDiscount * base / goods;
                given = CouponMath.goodsDiscount(c.kind(), c.percentBps(), c.amount(), c.maxDiscount(), afterShop, goods - sellerDiscount - discount, MIN_GOODS_AFTER_DISCOUNT);
                if (given <= 0) throw Failure.invalid("Mã " + code + " không giảm được gì cho đơn này.");
                if (shop) sellerDiscount = given; else discount = given;
            }
            applied.add(new Applied(c.id(), code, c.kind(), given, c.fundedBy()));
        }
        return new CouponEvaluation(discount, sellerDiscount, shippingDiscount, sellerShippingDiscount, List.copyOf(applied));
    }

    /** Takes the use of each applied coupon for the new order. Runs in the checkout transaction, after {@link #evaluate} locked the coupons. */
    @Transactional
    public void redeem(UUID order, UUID buyer, CouponEvaluation evaluation) {
        for (Applied a : evaluation.applied()) {
            if (!coupons.take(a.couponId())) throw Failure.conflict("COUPON_EXHAUSTED", "Mã " + a.code() + " vừa hết lượt dùng.");
            coupons.redeem(a.couponId(), order, buyer, a);
        }
    }

    // ---- what a buyer sees ----

    /** The coupons the buyer may use now: those of the platform and, when they are buying from one shop, those of that shop. A "new buyer" coupon the buyer no longer qualifies for stays listed with the reason. */
    public List<Available> available(UUID seller) {
        UUID buyer = access.require("CART.MANAGE").id();
        var out = new ArrayList<Available>();
        for (CouponRecord c : coupons.availableTo(buyer, seller)) {
            int left = Math.max(0, c.perUserLimit() - coupons.usedBy(c.id(), buyer));
            String reason = c.newBuyerOnly() && coupons.hasEarlierOrder(buyer, c.sellerId())
                ? "Chỉ dành cho khách mới" + (c.sellerId() != null ? " của cửa hàng" : "") + "; tài khoản của bạn đã có đơn hàng." : null;
            out.add(new Available(c.code(), c.title(), c.kind(), c.percentBps(), str(c.amount()), str(c.maxDiscount()), Long.toString(c.minOrder()), c.categoryName(), c.endsAt(), c.userId() != null, left, c.sellerId() != null,
                c.newBuyerOnly(), text(c), reason, c.productTitle()));
        }
        return out;
    }

    /**
     * The codes of the platform, and those of one shop when given, that this buyer may use right now, as plain lines {code, what it promises} for the assistant. The assistant reads them aloud and never applies one:
     * the conditions that matter (the cart, the limits) are checked again when the buyer places the order.
     */
    public List<String[]> offersFor(UUID buyer, UUID seller) {
        var out = new ArrayList<String[]>();
        for (CouponRecord c : coupons.availableTo(buyer, seller)) {
            boolean newBuyerOnlyAndNotNew = c.newBuyerOnly() && coupons.hasEarlierOrder(buyer, c.sellerId());
            if (newBuyerOnlyAndNotNew) continue;
            out.add(new String[] {c.code(), text(c) + (c.sellerId() != null ? " · của cửa hàng" : "")});
        }
        return out;
    }

    // ---- admin ----

    private static String str(Long n) { return n == null ? null : Long.toString(n); }

    private static String phase(CouponRecord c) {
        Instant now = Instant.now();
        if ("DRAFT".equals(c.status())) return "DRAFT";
        if (c.template()) return "TEMPLATE";
        if ("ENDED".equals(c.status())) return "ENDED";
        if ("SCHEDULED".equals(c.status())) return "SOON";
        if (!"ACTIVE".equals(c.status())) return "OFF";
        if (now.isBefore(c.startsAt())) return "SOON";
        if (!now.isBefore(c.endsAt())) return "ENDED";
        if (c.totalLimit() != null && c.usedCount() >= c.totalLimit()) return "USED_UP";
        return "RUNNING";
    }

    private static CouponRow row(CouponRecord c) {
        return new CouponRow(c.id(), c.code(), c.title(), c.kind(), c.percentBps(), str(c.amount()), str(c.maxDiscount()), Long.toString(c.minOrder()), c.categoryId(), c.categoryName(), c.userId(),
            c.grantOn(), c.template(), c.startsAt(), c.endsAt(), c.totalLimit(), c.perUserLimit(), c.usedCount(), c.status(), phase(c), c.newBuyerOnly(), text(c), c.productId(), c.productTitle());
    }

    /** What the buyer reads: written from the terms, never from the name the maker typed. */
    private static String text(CouponRecord c) {
        return CouponMath.publicText(c.kind(), c.percentBps(), c.amount(), c.maxDiscount(), c.minOrder(), c.categoryName(), c.productTitle(), c.newBuyerOnly(), c.sellerId() != null, c.perUserLimit(), c.endsAt());
    }

    public List<CouponRow> list() {
        access.require("COUPON.MANAGE");
        return coupons.all().stream().map(CouponService::row).toList();
    }

    public List<CouponRow> listShop() { return coupons.ofSeller(access.require("COUPON.SHOP").id()).stream().map(CouponService::row).toList(); }

    public List<com.group04.platform.orders.dto.CouponDtos.CouponCost> reportShop() { return coupons.costsOfSeller(access.require("COUPON.SHOP").id()); }

    private static Long money(String text, String what) {
        if (text == null || text.isBlank()) return null;
        String t = text.strip();
        if (!t.matches("[0-9]{1,12}")) throw Failure.invalid(what + " là số nguyên không âm, không có ký tự khác.");
        long n = Long.parseLong(t);
        if (n < Vnd.MIN || n > MAX_AMOUNT) throw Failure.invalid(what + " từ 1.000 ₫ đến 100.000.000 ₫.");
        return n;
    }

    private static final int SHOP_MAX_PERCENT_BPS = 5000;
    private static final long SHOP_MAX_AMOUNT = 5_000_000;
    private static final int SHOP_MAX_COUPONS = 200;
    private static final long SAMPLE_SHIPPING_FEE = 30_000;
    private static final String CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    @Transactional
    public CouponRow create(CouponInput req) {
        var actor = access.writing("COUPON.MANAGE");
        return store(actor.id(), null, req);
    }

    /** A seller makes a coupon for their own shop and pays for it. */
    @Transactional
    public CouponRow createShop(CouponInput req) {
        var actor = access.writing("COUPON.SHOP");
        if (coupons.ofSeller(actor.id()).size() >= SHOP_MAX_COUPONS) throw Failure.conflict("COUPON_LIMIT", "Cửa hàng đã có tối đa " + SHOP_MAX_COUPONS + " mã; hãy tắt bớt mã cũ.");
        return store(actor.id(), actor.id(), req);
    }

    private CouponRow store(UUID by, UUID seller, CouponInput req) {
        CouponTerms terms = terms(seller, req, null, true);
        boolean draft = Boolean.TRUE.equals(req.draft());
        UUID id = coupons.insert(terms, by, seller, draft ? "DRAFT" : terms.startsAt().isAfter(Instant.now()) ? "SCHEDULED" : "ACTIVE");
        audit.record("coupon-create:" + id, by, "COUPON.CREATED", terms.code() + " " + terms.kind() + (seller != null ? " cửa hàng" : "") + (terms.grantOn() != null ? " tặng khi " + terms.grantOn() : "") + (draft ? " (nháp)" : "") + (terms.newBuyerOnly() ? " khách mới" : ""));
        return row(coupons.find(id));
    }

    /**
     * Checks everything a maker can get wrong and returns the terms. With `reserve` the code is made when left empty and must be free; without it (the preview) no code is needed. A shop's coupon is capped
     * (50 % or 5.000.000 ₫ a use) and free shipping from a shop needs a ceiling.
     */
    private CouponTerms terms(UUID seller, CouponInput req, UUID self, boolean reserve) {
        validator.check(req);
        if (seller != null && req.grantOn() != null && !req.grantOn().isBlank()) throw Failure.invalid("Mã tặng tự động chỉ do sàn tạo.");
        if (seller != null && req.percentBps() != null && req.percentBps() > SHOP_MAX_PERCENT_BPS) throw Failure.invalid("Mã của cửa hàng giảm tối đa 50%.");
        Long amount = money(req.amount(), "Số tiền giảm"), maxDiscount = money(req.maxDiscount(), "Mức giảm tối đa");
        if (seller != null && amount != null && amount > SHOP_MAX_AMOUNT) throw Failure.invalid("Mã của cửa hàng giảm tối đa 5.000.000 ₫ mỗi đơn.");
        if (req.minOrder() == null || req.minOrder().isBlank()) throw Failure.invalid("Nhập đơn tối thiểu (nhập 0 nếu không yêu cầu giá trị đơn tối thiểu).");
        if (!req.minOrder().strip().matches("[0-9]{1,12}")) throw Failure.invalid("Đơn tối thiểu là số nguyên không âm, không có ký tự khác.");
        long minOrder = Long.parseLong(req.minOrder().strip());
        if (minOrder > MAX_AMOUNT) throw Failure.invalid("Đơn tối thiểu từ 0 ₫ đến 100.000.000 ₫.");
        switch (req.kind()) {
            case "PERCENT" -> {
                if (req.percentBps() == null) throw Failure.invalid("Nhập phần trăm giảm.");
                if (amount != null) throw Failure.invalid("Mã theo phần trăm không có số tiền cố định.");
                if (maxDiscount == null) throw Failure.invalid("Nhập mức giảm tối đa: chiến dịch giảm theo phần trăm phải có trần chi phí.");
            }
            case "AMOUNT" -> { if (amount == null) throw Failure.invalid("Nhập số tiền giảm."); if (req.percentBps() != null) throw Failure.invalid("Mã theo số tiền không có phần trăm."); }
            case "FREESHIP" -> {
                if (req.percentBps() != null || amount != null) throw Failure.invalid("Mã miễn phí vận chuyển dùng trường mức giảm tối đa.");
                if (maxDiscount == null) throw Failure.invalid("Nhập mức giảm phí vận chuyển tối đa.");
            }
        }
        if (!req.endsAt().isAfter(req.startsAt())) throw Failure.invalid("Thời điểm kết thúc phải sau thời điểm bắt đầu.");
        if (!req.endsAt().isAfter(Instant.now())) throw Failure.invalid("Thời điểm kết thúc đã qua.");
        String grantOn = req.grantOn() == null || req.grantOn().isBlank() ? null : req.grantOn();
        UUID user = req.userId() == null || req.userId().isBlank() ? null : UUID.fromString(req.userId());
        boolean newBuyerOnly = Boolean.TRUE.equals(req.newBuyerOnly());
        String code = req.code() == null || req.code().isBlank() ? null : normal(req.code());
        if (grantOn != null && (user != null || (code != null && code.length() > 24))) throw Failure.invalid(user != null ? "Mã tặng tự động không gắn với một người dùng." : "Mã tặng tự động tối đa 24 ký tự.");
        if (grantOn != null && req.totalLimit() != null) throw Failure.invalid("Mã tặng tự động không giới hạn tổng lượt (mỗi người nhận một bản riêng).");
        if (newBuyerOnly && (grantOn != null || user != null)) throw Failure.invalid("Điều kiện khách mới chỉ dùng cho mã công khai, không dùng cho mã tặng tự động hoặc mã riêng một người.");
        if (reserve) {
            if (code == null) code = freeCode(seller == null ? "NEXUS" : prefixOf(seller), grantOn != null ? 24 : 32);
            CouponRecord taken = coupons.byCode(code);
            if (taken != null && !taken.id().equals(self)) throw Failure.conflict("COUPON_CODE_TAKEN", "Mã " + code + " đã tồn tại.");
        } else if (code == null) code = "XEM-TRUOC";
        UUID category = req.categoryId() == null || req.categoryId().isBlank() ? null : UUID.fromString(req.categoryId());
        UUID product = req.productId() == null || req.productId().isBlank() ? null : UUID.fromString(req.productId());
        if (product != null) {
            if (seller == null) throw Failure.invalid("Chỉ chiến dịch của cửa hàng mới giới hạn theo một sản phẩm.");
            if (req.kind().equals("FREESHIP")) throw Failure.invalid("Chiến dịch miễn phí vận chuyển không giới hạn theo sản phẩm.");
            if (category != null) throw Failure.invalid("Chọn danh mục hoặc một sản phẩm, không chọn cả hai.");
            if (!seller.equals(coupons.sellerOfProduct(product))) throw Failure.invalid("Sản phẩm này không thuộc cửa hàng của bạn.");
        }
        return new CouponTerms(code, req.title().strip(), req.kind(), req.percentBps(), amount, maxDiscount, minOrder, category, user, grantOn, req.startsAt(), req.endsAt(), req.totalLimit(), req.perUserLimit(), newBuyerOnly, product);
    }

    /** The first letters of the shop's name (without accents), or SHOP: the start of a code made for it. */
    private String prefixOf(UUID seller) {
        String name = java.text.Normalizer.normalize(coupons.nameOf(seller), java.text.Normalizer.Form.NFD).replaceAll("\\p{M}", "").replace('đ', 'd').replace('Đ', 'D').toUpperCase(Locale.ROOT).replaceAll("[^A-Z0-9]", "");
        return name.isEmpty() ? "SHOP" : name.substring(0, Math.min(6, name.length()));
    }

    private String freeCode(String prefix, int maxLength) {
        var random = new java.security.SecureRandom();
        for (int attempt = 0; attempt < 12; attempt++) {
            var suffix = new StringBuilder();
            for (int i = 0; i < 5; i++) suffix.append(CODE_ALPHABET.charAt(random.nextInt(CODE_ALPHABET.length())));
            String code = prefix + "-" + suffix;
            if (code.length() > maxLength) code = code.substring(code.length() - maxLength);
            if (coupons.byCode(code) == null) return code;
        }
        throw Failure.conflict("COUPON_CODE_TAKEN", "Chưa tạo được mã tự động, hãy thử lại.");
    }

    /** A free code in the style of the shop (or of the platform), shown to the maker before they save. It is only reserved when the coupon is saved. */
    public SuggestedCode suggestShop() { return new SuggestedCode(freeCode(prefixOf(access.require("COUPON.SHOP").id()), 32)); }

    public SuggestedCode suggest() { access.require("COUPON.MANAGE"); return new SuggestedCode(freeCode("NEXUS", 32)); }

    @Transactional
    public CouponRow editDraft(UUID id, CouponInput req, boolean shop) {
        var actor = access.writing(shop ? "COUPON.SHOP" : "COUPON.MANAGE");
        UUID seller = shop ? actor.id() : null;
        coupons.lock(List.of(id));
        CouponRecord c = coupons.find(id);
        if (c == null || !java.util.Objects.equals(c.sellerId(), seller)) throw Failure.missing();
        if (!"DRAFT".equals(c.status())) throw Failure.conflict("COUPON_PUBLISHED", "Mã đã phát hành nên điều khoản không đổi được. Bạn chỉ có thể tạm ngưng, đổi tên, hạn dùng hoặc tổng lượt dùng.");
        CouponTerms terms = terms(seller, req, id, true);
        coupons.updateTerms(id, terms);
        audit.record("coupon-edit:" + id + ":" + UUID.randomUUID(), actor.id(), "COUPON.DRAFT_EDITED", terms.code());
        return row(coupons.find(id));
    }

    @Transactional
    public CouponRow publish(UUID id, boolean shop) {
        var actor = access.writing(shop ? "COUPON.SHOP" : "COUPON.MANAGE");
        coupons.lock(List.of(id));
        CouponRecord c = coupons.find(id);
        if (c == null || !java.util.Objects.equals(c.sellerId(), shop ? actor.id() : null)) throw Failure.missing();
        if (!"DRAFT".equals(c.status())) return row(c);
        if (!c.endsAt().isAfter(Instant.now())) throw Failure.invalid("Mã đã quá hạn từ lúc lưu nháp: hãy đổi thời điểm kết thúc rồi phát hành.");
        coupons.publish(id);
        audit.record("coupon-publish:" + id, actor.id(), "COUPON.PUBLISHED", c.code());
        return row(coupons.find(id));
    }

    @Transactional
    public void deleteDraft(UUID id, boolean shop) {
        var actor = access.writing(shop ? "COUPON.SHOP" : "COUPON.MANAGE");
        coupons.lock(List.of(id));
        CouponRecord c = coupons.find(id);
        if (c == null || !java.util.Objects.equals(c.sellerId(), shop ? actor.id() : null)) throw Failure.missing();
        if (!"DRAFT".equals(c.status())) throw Failure.conflict("COUPON_PUBLISHED", "Chỉ xóa được mã nháp. Mã đã phát hành chỉ có thể tạm ngưng.");
        audit.record("coupon-delete:" + id, actor.id(), "COUPON.DRAFT_DELETED", c.code());
        coupons.deleteDraft(id);
    }

    /**
     * What the maker sees while writing: the text a buyer will read, what the coupon does to carts of a few sizes (the same arithmetic as the checkout), who pays and the most it can cost. Nothing is saved.
     */
    public Preview preview(CouponInput req, boolean shop) {
        var actor = access.require(shop ? "COUPON.SHOP" : "COUPON.MANAGE");
        CouponTerms t = terms(shop ? actor.id() : null, req, null, false);
        String productTitle = t.productId() == null ? null : coupons.titleOfProduct(t.productId());
        var samples = new ArrayList<PreviewSample>();
        for (long cart : CouponMath.sampleCarts()) {
            boolean applies = cart >= t.minOrder();
            long given = 0;
            if (applies) {
                given = t.kind().equals("FREESHIP") ? CouponMath.shippingDiscount(SAMPLE_SHIPPING_FEE, t.maxDiscount())
                    : CouponMath.goodsDiscount(t.kind(), t.percentBps(), t.amount(), t.maxDiscount(), cart, cart, MIN_GOODS_AFTER_DISCOUNT);
            }
            long pays = t.kind().equals("FREESHIP") ? cart + SAMPLE_SHIPPING_FEE - given : cart - given;
            samples.add(new PreviewSample(Long.toString(cart), applies && given > 0, Long.toString(given), Long.toString(pays)));
        }
        Long perUse = CouponMath.maxPerUse(t.kind(), t.amount(), t.maxDiscount());
        Long total = perUse != null && t.totalLimit() != null ? perUse * t.totalLimit() : null;
        var warnings = new ArrayList<String>();
        if (perUse == null && t.totalLimit() == null) warnings.add("Chưa có trần chi phí: đặt mức giảm tối đa hoặc tổng lượt dùng.");
        else if (perUse == null) warnings.add("Mã chưa có mức giảm tối đa nên chi phí mỗi đơn không có trần.");
        else if (t.totalLimit() == null) warnings.add("Chưa giới hạn tổng lượt dùng nên tổng chi phí không có trần.");
        if (t.minOrder() > 0 && t.amount() != null && t.amount() >= t.minOrder()) warnings.add("Số tiền giảm bằng hoặc lớn hơn đơn tối thiểu: đơn tối thiểu gần như miễn phí.");
        if (t.kind().equals("FREESHIP")) warnings.add("Ví dụ lấy phí vận chuyển mẫu " + CouponMath.money(SAMPLE_SHIPPING_FEE) + "; phí thật theo báo giá của đơn.");
        return new Preview(CouponMath.publicText(t.kind(), t.percentBps(), t.amount(), t.maxDiscount(), t.minOrder(), null, productTitle, t.newBuyerOnly(), shop, t.perUserLimit(), t.endsAt()), samples,
            shop ? "Cửa hàng chịu" : "Sàn chịu", perUse == null ? null : Long.toString(perUse), total == null ? null : Long.toString(total), warnings);
    }

    @Transactional
    public CouponRow update(UUID id, CouponUpdate req) {
        var actor = access.writing("COUPON.MANAGE");
        return change(actor.id(), null, id, req);
    }

    @Transactional
    public CouponRow updateShop(UUID id, CouponUpdate req) {
        var actor = access.writing("COUPON.SHOP");
        return change(actor.id(), actor.id(), id, req);
    }

    private CouponRow change(UUID by, UUID seller, UUID id, CouponUpdate req) {
        validator.check(req);
        coupons.lock(List.of(id));
        CouponRecord c = coupons.find(id);
        if (c == null || !java.util.Objects.equals(c.sellerId(), seller)) throw Failure.missing();
        if ("DRAFT".equals(c.status()) && req.status() != null) throw Failure.conflict("COUPON_DRAFT", "Mã nháp phải được phát hành trước khi bật hoặc tạm ngưng.");
        if (req.endsAt() != null && !req.endsAt().isAfter(c.startsAt())) throw Failure.invalid("Thời điểm kết thúc phải sau thời điểm bắt đầu.");
        if (req.totalLimit() != null && req.totalLimit() < c.usedCount()) throw Failure.invalid("Tổng lượt dùng không được thấp hơn số lượt đã dùng (" + c.usedCount() + ").");
        coupons.update(id, req.status(), req.endsAt(), req.totalLimit(), req.title() == null ? null : req.title().strip());
        coupons.realign(id);
        audit.record("coupon-update:" + id + ":" + UUID.randomUUID(), by, "COUPON.UPDATED", c.code() + (req.status() != null ? " -> " + req.status() : ""));
        return row(coupons.find(id));
    }

    public CouponReport report() {
        access.require("COUPON.MANAGE");
        return new CouponReport(coupons.costs(), coupons.months());
    }

    // ---- status by the calendar ----

    private final AtomicReference<Instant> lastRoll = new AtomicReference<>(Instant.EPOCH);

    /** Every half minute at most: a scheduled campaign whose first day has come becomes ACTIVE and one past its end becomes ENDED, so the status stored in the database is always the true one. */
    @Transactional
    public int rollStatuses() {
        Instant now = Instant.now(), last = lastRoll.get();
        if (now.isBefore(last.plusSeconds(rollEverySeconds)) || !lastRoll.compareAndSet(last, now)) return 0;
        int moved = coupons.rollStatuses();
        if (moved > 0) audit.record("coupon-roll:" + now.getEpochSecond(), null, "COUPON.STATUS_ROLLED", moved + " chiến dịch đổi trạng thái theo lịch");
        return moved;
    }

    // ---- automatic coupons ----

    /** Every minute at most: gives each buyer who has just earned an automatic coupon (signed up, or had a first order completed) a personal copy, and tells them. */
    @Transactional
    public int grantDue() {
        Instant now = Instant.now(), last = lastGrant.get();
        if (now.isBefore(last.plusSeconds(grantEverySeconds)) || !lastGrant.compareAndSet(last, now)) return 0;
        int n = 0;
        for (String event : List.of("SIGNUP", "FIRST_ORDER")) {
            for (Object[] g : coupons.grant(event)) {
                notifier.notify((UUID) g[1], "COUPON_GRANTED", "COUPON", (UUID) g[0], "Bạn nhận được một mã giảm giá", g[2] + ". Mã của bạn: " + g[3] + ". Nhập mã ở giỏ hàng khi đặt đơn.", "coupon-grant:" + g[0]);
                n++;
            }
        }
        return n;
    }
}
