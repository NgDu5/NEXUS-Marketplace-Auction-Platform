package com.group04.platform.auctions.service;

import com.group04.platform.auctions.dto.AuctionRequests.Bid;
import com.group04.platform.auctions.dto.AuctionRequests.Create;
import com.group04.platform.auctions.dto.AuctionRequests.Edit;
import com.group04.platform.auctions.dto.AuctionResponses.BidAccepted;
import com.group04.platform.auctions.dto.AuctionResponses.Candidate;
import com.group04.platform.auctions.dto.AuctionResponses.Created;
import com.group04.platform.auctions.dto.AuctionResponses.Detail;
import com.group04.platform.auctions.dto.AuctionResponses.Reason;
import com.group04.platform.auctions.dto.AuctionResponses.RedactedDetail;
import com.group04.platform.auctions.dto.AuctionResponses.Scheduled;
import com.group04.platform.auctions.dto.AuctionResponses.Summary;
import com.group04.platform.auctions.dto.AuctionResponses.WithOrder;
import com.group04.platform.auctions.model.AuctionEventRecord;
import com.group04.platform.auctions.model.AuctionRecord;
import com.group04.platform.auctions.repository.AuctionRepository;
import com.group04.platform.catalog.model.ProductSnapshot;
import com.group04.platform.catalog.service.CatalogService;
import com.group04.platform.identity.service.ConsentService;
import com.group04.platform.identity.service.AddressBookService;
import com.group04.platform.inventory.service.InventoryService;
import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.orders.model.SellerLimits;
import com.group04.platform.orders.model.AuctionSettlement;
import com.group04.platform.orders.service.CheckoutService;
import com.group04.platform.orders.service.OrderService;
import com.group04.platform.orders.service.SellerProgramService;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.live.AuctionChanged;
import com.group04.platform.platform.audit.AuditRef;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.crypto.Hashing;
import com.group04.platform.platform.idempotency.Canonical;
import com.group04.platform.platform.idempotency.IdempotencyKey;
import com.group04.platform.platform.idempotency.Payload;
import com.group04.platform.platform.validation.RequestValidator;
import com.group04.platform.platform.validation.Text;
import com.group04.platform.platform.validation.Vnd;
import com.group04.platform.reputation.service.BuyerReputationService;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@org.springframework.modulith.NamedInterface("api")
public class AuctionService {
    private final AuctionRepository auctions;
    private final CatalogService catalog;
    private final InventoryService inventory;
    private final OrderService orders;
    private final CheckoutService checkout;
    private final AddressBookService addresses;
    private final Notifier notifier;
    private final Access access;
    private final AuditLog audit;
    private final RequestValidator validator;
    private final AuctionEventService events;
    private final BuyerReputationService reputation;
    private final ConsentService consents;
    private final int paymentWindowSeconds;
    private final int dayEventWindowSeconds;
    private final SellerProgramService program;
    private final AuctionRules rules;
    private final ApplicationEventPublisher live;

    AuctionService(AuctionRepository auctions, CatalogService catalog, InventoryService inventory, OrderService orders, CheckoutService checkout, AddressBookService addresses, Notifier notifier, Access access,
                   AuditLog audit, RequestValidator validator, AuctionEventService events, BuyerReputationService reputation, SellerProgramService program, AuctionRules rules, ApplicationEventPublisher live,
                   @Value("${nexus.auction.payment-window-minutes:1440}") int paymentWindowMinutes, @Value("${nexus.auction.payment-window-seconds:0}") int paymentWindowSeconds,
                   @Value("${nexus.auction.day-event-payment-window-minutes:1440}") int dayEventWindowMinutes, ConsentService consents) {
        this.consents = consents; this.auctions = auctions; this.catalog = catalog; this.inventory = inventory; this.orders = orders; this.checkout = checkout; this.addresses = addresses; this.notifier = notifier;
        this.access = access; this.audit = audit; this.validator = validator; this.events = events; this.reputation = reputation; this.program = program; this.rules = rules; this.live = live;
        this.paymentWindowSeconds = paymentWindowSeconds > 0 ? paymentWindowSeconds : paymentWindowMinutes * 60;
        this.dayEventWindowSeconds = dayEventWindowMinutes * 60;
    }

    /** The winner of a Wednesday or Friday lot pays within the long day-event window (24 hours by default); a lot of an event the Admin opened by hand uses the short one (5 minutes by default). */
    private int windowFor(UUID auction) {
        UUID eventId = auctions.eventOf(auction);
        var event = eventId == null ? null : events.find(eventId);
        return event != null && (event.kind().equals("WEDNESDAY") || event.kind().equals("FRIDAY")) ? dayEventWindowSeconds : paymentWindowSeconds;
    }

    public List<Summary> list(String status, int page, int size) {
        if (page < 0 || page > 100000 || size < 1 || size > 100 || (status != null && !Set.of("SCHEDULED", "ACTIVE", "WON", "NO_BIDS", "RESERVE_NOT_MET", "CANCELLED", "PAYMENT_EXPIRED").contains(status))) throw Failure.invalid("Bộ lọc không hợp lệ.");
        var viewer = access.actorOrNull();
        return auctions.openList(status, page, size).stream().map((a) -> viewer != null && viewer.id().equals(a.sellerId()) ? a : a.withoutReserve()).toList();
    }

    public List<WithOrder> own() { return auctions.ofSeller(access.require("AUCTION.CREATE").id()); }

    public List<Candidate> candidates() {
        var actor = access.require("AUCTION.CREATE");
        var out = new java.util.ArrayList<Candidate>();
        for (var listing : catalog.ownListings()) {
            var p = listing.snapshot();
            var reasons = eligibility(p, listing.everStocked(), auctions.hasOpenAuction(p.id()));
            out.add(new Candidate(p.id(), p.skuCode(), p.title(), p.mainImageRef(), p.availableQuantity(), listing.everStocked(), reasons.isEmpty(), reasons, p.estimatedValue() == null ? null : p.estimatedValue().toString()));
        }
        return out;
    }

    static List<Reason> eligibility(ProductSnapshot p, Boolean everStocked, boolean openAuction) {
        var reasons = new java.util.ArrayList<Reason>();
        if (!p.sellerActive()) reasons.add(new Reason("SELLER_INACTIVE", "Tài khoản người bán không còn hoạt động.", "Liên hệ quản trị viên."));
        if (!p.moderationApproved()) reasons.add(new Reason("PRODUCT_NOT_APPROVED", "Sản phẩm chưa được kiểm duyệt.", "Gửi duyệt sản phẩm và chờ nhân viên duyệt."));
        if (!"ACTIVE".equals(p.status())) reasons.add(new Reason("PRODUCT_NOT_ACTIVE", "Sản phẩm đang tạm ngừng bán hoặc là bản nháp.", "Chuyển trạng thái bán sang Đang bán trong trang sửa sản phẩm."));
        if (!p.categoryActive()) reasons.add(new Reason("CATEGORY_INACTIVE", "Danh mục của sản phẩm đã ngừng hoạt động.", "Đổi sang danh mục đang hoạt động."));
        if (!p.auctionEnabled()) reasons.add(new Reason("AUCTION_NOT_ENABLED", "Sản phẩm chưa bật hình thức đấu giá.", "Đổi hình thức bán sang đấu giá trong trang sửa sản phẩm."));
        if (p.availableQuantity() < 1) reasons.add(Boolean.TRUE.equals(everStocked)
            ? new Reason("OUT_OF_STOCK", "Hết hàng khả dụng: số còn lại đã bán hoặc đang được giữ.", "Nhập thêm tồn trong trang Tồn kho.")
            : new Reason("NOT_STOCKED", "Chưa nhập tồn cho sản phẩm này.", "Nhập số lượng ban đầu trong trang Tồn kho."));
        if (openAuction) reasons.add(new Reason("AUCTION_OPEN", "Sản phẩm đã có một phiên đang chờ hoặc đang chạy.", "Chờ phiên đó kết thúc hoặc hủy nó trước khi tạo phiên mới."));
        return reasons;
    }

    public Object detail(UUID id) {
        var seen = auctions.visible(id);
        var viewer = access.actorOrNull();
        UUID viewerId = viewer == null ? null : viewer.id();
        var auction = viewerId != null && viewerId.equals(seen.auction().sellerId()) ? seen : new WithOrder(seen.auction().withoutReserve(), seen.orderId());
        var bids = auctions.bids(id, viewerId);
        Instant now = Instant.now();
        if (auction.orderId() != null && !orders.canSee(auction.orderId(), viewerId)) return new RedactedDetail(auction.auction(), bids, auctions.extensions(id), now);
        return new Detail(auction.auction(), auction.orderId(), bids, auctions.extensions(id), now);
    }

    @Transactional
    public Created create(String idempotencyKey, Payload body) {
        live.publishEvent(new AuctionChanged(null));
        var actor = access.writing("AUCTION.CREATE");
        Create req = body.as(Create.class);
        validator.check(req);
        UUID productId = Text.uuid(req.productId());
        ProductSnapshot product = catalog.lockOwned(productId, actor.id());
        String key = IdempotencyKey.require(idempotencyKey);
        String hash = body.hash();
        var old = auctions.findByCreationKey(productId, key);
        if (old != null) {
            if (!old.requestHash().equals(hash)) throw Failure.conflict("IDEMPOTENCY_CONFLICT", "Khóa phiên đã dùng cho dữ liệu khác.");
            return new Created(old.id());
        }
        var blockers = eligibility(product, null, auctions.hasOpenAuction(productId));
        if (!blockers.isEmpty()) {
            String why = String.join(" ", blockers.stream().map(Reason::message).toList());
            throw Failure.conflict(blockers.stream().anyMatch(r -> r.code().equals("NOT_STOCKED") || r.code().equals("OUT_OF_STOCK")) && blockers.size() == 1 ? "OUT_OF_STOCK" : "PRODUCT_UNAVAILABLE", "Sản phẩm chưa đủ điều kiện đấu giá. " + why);
        }
        var event = events.requireOpen(Text.uuid(req.eventId()), Instant.now());
        rules.checkExposure(event, Instant.now());
        SellerLimits limits = program.limitsOf(actor.id());
        var prices = rules.prices(req);
        rules.check(prices, limits, product.estimatedValue());
        int relist = req.autoRelist() == null ? 0 : req.autoRelist();
        if (relist > limits.maxAutoRelist()) throw Failure.conflict("RELIST_LIMIT", "Gói hiện tại cho phép tự đăng lại tối đa " + limits.maxAutoRelist() + " lần.");
        Instant start = lotStart(event.startsAt()), end = event.baseEndsAt();
        var pickup = inventory.pickup(actor.id());
        UUID id = auctions.insertDraft(event.id(), productId, key, hash, prices.start(), prices.increment(), start, end, product.skuCode(), product.title(), product.description(),
            product.condition(), product.mainImageRef(), product.version(), pickup.id(), pickup.contactName(), pickup.contactPhone(), pickup.addressLine(), prices.reserve(), prices.buyNow(), product.estimatedValue(), relist, null, 0);
        return new Created(id);
    }

    @Transactional
    public WithOrder edit(UUID id, Edit req) {
        live.publishEvent(new AuctionChanged(id));
        var actor = access.writing("AUCTION.UPDATE");
        var auction = lockOwned(id, actor.id());
        if (!auction.status().equals("DRAFT")) throw Failure.conflict("INVALID_STATE", "Chỉ sửa phiên nháp.");
        validator.check(req);
        var event = events.requireOpen(req.eventId() == null || req.eventId().isBlank() ? auctions.eventOf(id) : Text.uuid(req.eventId()), Instant.now());
        rules.checkExposure(event, Instant.now());
        SellerLimits limits = program.limitsOf(actor.id());
        var prices = rules.prices(req);
        rules.check(prices, limits, catalog.snapshot(auction.productId(), false).estimatedValue());
        int relist = req.autoRelist() == null ? 0 : req.autoRelist();
        if (relist > limits.maxAutoRelist()) throw Failure.conflict("RELIST_LIMIT", "Gói hiện tại cho phép tự đăng lại tối đa " + limits.maxAutoRelist() + " lần.");
        auctions.updateDraft(id, prices.start(), prices.increment(), lotStart(event.startsAt()), event.baseEndsAt(), event.id(), prices.reserve(), prices.buyNow(), relist);
        return auctions.find(id);
    }

    @Transactional
    public Scheduled schedule(UUID id) {
        live.publishEvent(new AuctionChanged(id));
        var actor = access.writing("AUCTION.CREATE");
        var auction = lockOwned(id, actor.id());
        if (!auction.status().equals("DRAFT")) return new Scheduled(id, auction.status());
        var product = catalog.snapshot(auction.productId(), false);
        if (!product.tradable() || !product.auctionEnabled()) throw Failure.conflict("PRODUCT_UNAVAILABLE", "Sản phẩm không còn ở trạng thái Đang bán/cho phép đấu giá; không thể lên lịch phiên.");
        if (product.availableQuantity() < 1) throw Failure.conflict("OUT_OF_STOCK", "Không đủ một đơn vị cho phiên.");
        if (auction.endsAt().isBefore(Instant.now())) throw Failure.conflict("AUCTION_CLOSED", "Phiên đã qua giờ kết thúc.");
        UUID event = auctions.eventOf(id);
        if (event != null) rules.checkExposure(events.find(event), Instant.now());
        int slots = program.limitsOf(actor.id()).slots();
        if (event != null && !auctions.takeSlot(event, actor.id(), slots))
            throw Failure.conflict("EVENT_QUOTA_EXCEEDED", "Mỗi người bán chỉ đăng tối đa " + slots + " sản phẩm trong một phiên chung (theo cấp tin cậy và gói đang dùng).");
        inventory.reserve(auction.productId(), 1, null, id, "auction:" + id, auction.requestHash(), actor.id());
        auctions.publish(id);
        audit.record("auction-schedule:" + id, actor.id(), "AUCTION.SCHEDULED", "One unit held; fixed end, SIMULATED demo", new AuditRef(auction.productId(), null, null, id, null, "DRAFT", "SCHEDULED", "Giữ 1 đơn vị cho phiên"));
        return new Scheduled(id, "SCHEDULED");
    }

    @Transactional
    public WithOrder cancel(UUID id, String reason) {
        live.publishEvent(new AuctionChanged(id));
        var actor = access.writing("AUCTION.UPDATE");
        var auction = lockOwned(id, actor.id());
        if (auction.status().equals("CANCELLED")) return auctions.find(id);
        requireReason(reason);
        if (auctions.bidCount(id) > 0) throw Failure.conflict("HAS_BIDS", "Phiên đã có người đặt giá; chỉ quản trị viên mới được dừng phiên.");
        stop(auction, actor.id(), reason, false);
        return auctions.find(id);
    }

    @Transactional
    public WithOrder suspend(UUID id, String reason) {
        live.publishEvent(new AuctionChanged(id));
        var actor = access.writing("AUCTION.SUSPEND");
        var auction = lock(id);
        if (auction.status().equals("CANCELLED")) return auctions.find(id);
        requireReason(reason);
        stop(auction, actor.id(), reason, true);
        return auctions.find(id);
    }

    private void stop(AuctionRecord auction, UUID by, String reason, boolean tellBidders) {
        String before = auction.status();
        if (!Set.of("DRAFT", "SCHEDULED", "ACTIVE").contains(before)) throw Failure.conflict("INVALID_STATE", "Phiên đã kết thúc nên không thể dừng.");
        if (!before.equals("DRAFT")) inventory.releaseCancelledAuctionHold(auction.id(), auction.requestHash());
        if (auctions.cancel(auction.id(), by, reason.strip()) == 0) throw Failure.conflict("INVALID_STATE", "Phiên không còn ở trạng thái có thể dừng.");
        audit.record("auction-cancel:" + auction.id(), by, "AUCTION.CANCELLED", reason.strip(), new AuditRef(auction.productId(), null, null, auction.id(), null, before, "CANCELLED", reason.strip()));
        UUID seller = auctions.sellerOfAuction(auction.id());
        if (!seller.equals(by)) notifier.notify(seller, "AUCTION_CANCELLED", "AUCTION", auction.id(), "Phiên đấu giá của bạn đã bị dừng", "Lý do: " + reason.strip(), "auction-cancel:" + auction.id() + ":seller");
        if (tellBidders) for (UUID bidder : auctions.bidderIds(auction.id())) notifier.notify(bidder, "AUCTION_CANCELLED", "AUCTION", auction.id(), "Phiên đấu giá bạn tham gia đã bị dừng", "Phiên bị dừng nên không phát sinh nghĩa vụ mua. Lý do: " + reason.strip(), "auction-cancel:" + auction.id() + ":" + bidder);
    }

    private static void requireReason(String reason) {
        if (reason == null || reason.strip().length() < 5) throw Failure.invalid("Cần nêu lý do dừng phiên (tối thiểu 5 ký tự).");
    }

    @Transactional
    public BidAccepted bid(UUID id, String idempotencyKey, Payload body) {
        live.publishEvent(new AuctionChanged(id));
        var actor = access.writing("AUCTION.BID");
        consents.requireAuctionConsent(actor.id());
        reputation.requireCanBid(actor.id());
        addresses.requireDeliverableDefault(actor.id(), "Cần một địa chỉ nhận hàng mặc định trong sổ địa chỉ trước khi đặt giá.");
        Bid req = body.as(Bid.class);
        validator.check(req);
        long amount = Vnd.parse(req.amount());
        if (amount > 99_970_000) throw Failure.invalid("Giá bid cộng cước vượt mức demo.");
        UUID lotSeller = auctions.sellerOfAuction(id);
        if (lotSeller.equals(actor.id())) throw Failure.conflict("SELF_TRANSACTION_FORBIDDEN", "Seller không được bid hàng của mình.");
        long cap = program.limitsOf(lotSeller).lotCap();
        if (amount > cap) throw Failure.conflict("LOT_CAP_EXCEEDED", "Giá đặt vượt hạn mức giá trị của phiên này (" + AuctionRules.vnd(cap) + ").");
        UUID bid = auctions.placeBid(id, actor.id(), amount, IdempotencyKey.require(idempotencyKey), Hashing.sha256(id + ":" + Canonical.json(body.raw())));
        return auctions.bid(bid);
    }

    public List<UUID> dueForAdvance() { return auctions.dueForAdvance(); }

    public List<UUID> dueForPaymentExpiry() { return auctions.dueForPaymentExpiry(); }

    @Transactional
    public void advance(UUID id) {
        live.publishEvent(new AuctionChanged(id));
        var auction = lock(id);
        String state = auction.status();
        Instant now = Instant.now();
        if (!Set.of("SCHEDULED", "ACTIVE").contains(state)) return;
        if (now.isBefore(auction.startsAt())) return;
        if (now.isBefore(auction.endsAt())) {
            if (state.equals("SCHEDULED")) auctions.setStatus(id, "ACTIVE");
            return;
        }
        if (auction.highestBidId() == null) {
            inventory.releaseUnsoldAuctionHold(id, auction.requestHash());
            auctions.setStatus(id, "NO_BIDS");
            audit.record("auction-no-bids:" + id, null, "AUCTION.NO_BIDS", "Fixed end without bids; hold released", new AuditRef(auction.productId(), null, null, id, null, state, "NO_BIDS", "Hết giờ không có lượt đặt; nhả 1 đơn vị"));
            return;
        }
        Long reserve = auction.reservePrice();
        Long top = reserve == null ? null : auctions.highestAmount(id);
        if (reserve != null && top != null && top < reserve) {
            reserveNotMet(auction, state);
            return;
        }
        settleAndOrder(id, state);
    }

    /** The highest bid stayed below the seller's hidden reserve: no sale, the unit goes back to stock, bidders owe nothing. */
    private void reserveNotMet(AuctionRecord auction, String state) {
        UUID id = auction.id();
        inventory.releaseUnsoldAuctionHold(id, auction.requestHash());
        auctions.setStatus(id, "RESERVE_NOT_MET");
        audit.record("auction-reserve-not-met:" + id, null, "AUCTION.RESERVE_NOT_MET", "Fixed end below the reserve; hold released",
            new AuditRef(auction.productId(), null, null, id, null, state, "RESERVE_NOT_MET", "Hết giờ nhưng giá cao nhất chưa đạt giá sàn; nhả 1 đơn vị"));
        for (UUID bidder : auctions.bidderIds(id))
            notifier.notify(bidder, "AUCTION_RESERVE_NOT_MET", "AUCTION", id, "Phiên kết thúc: chưa đạt giá sàn", "Giá cao nhất chưa đạt giá sàn của người bán nên không phát sinh nghĩa vụ mua.", "auction-reserve:" + id + ":" + bidder);
        notifier.notify(auctions.sellerOfAuction(id), "AUCTION_RESERVE_NOT_MET", "AUCTION", id, "Phiên kết thúc chưa đạt giá sàn", "Giá cao nhất chưa đạt giá sàn bạn đặt nên không bán được lần này.", "auction-reserve:" + id + ":seller");
    }

    /** Settles the lot to its highest bid and creates the winner's order (also used by buy-it-now). Returns the order id. */
    private UUID settleAndOrder(UUID id, String state) {
        auctions.settleWon(id, windowFor(id));
        var settled = auctions.get(id);
        var winner = auctions.bidderOf(settled.winningBidId());
        UUID order = checkout.createAuctionOrder(new AuctionSettlement(id, settled.productId(), winner.bidderId(), winner.amount(), settled.shippingFee(), settled.shippingQuoteReference(), settled.winnerPaymentDueAt(),
            settled.pickupAddressId(), settled.pickupContactName(), settled.pickupContactPhone(), settled.pickupAddress(), settled.sku(), settled.title(), settled.description(), settled.condition(), settled.imageRef(), settled.productVersion()));
        audit.record("settlement:" + id, null, "AUCTION.SETTLED", "Winner order " + order + "; original reservation transferred", new AuditRef(settled.productId(), order, null, id, null, state, "WON", "Chốt người thắng; chuyển phần giữ hàng sang đơn"));
        audit.record("auction-order:" + order, null, "ORDER.CREATED", "Auction winner order", new AuditRef(null, order, null, id, null, null, "AWAITING_PAYMENT", "Đơn kết quả đấu giá; hạn thanh toán tính từ lúc kết quả sẵn sàng"));
        var headline = orders.headline(order);
        notifier.notify(winner.bidderId(), "AUCTION_WON", "ORDER", order, "Bạn đã thắng phiên đấu giá", "Đơn " + headline.orderNumber() + " đang chờ thanh toán trước " + settled.winnerPaymentDueAt() + " (UTC), " + (paymentWindowSeconds / 60) + " phút kể từ khi có kết quả. Quá hạn đơn sẽ bị hủy.", "auction-won:" + id + ":winner");
        notifier.notify(auctions.sellerOfAuction(id), "AUCTION_SOLD", "ORDER", order, "Phiên đấu giá đã có người thắng", "Đơn " + headline.orderNumber() + " tạo từ phiên đấu giá; chờ người mua thanh toán.", "auction-won:" + id + ":seller");
        return order;
    }

    /** Buy-it-now: allowed while nobody has bid, or while the highest bid is still under the reserve. It places a bid at the BIN price and settles the lot on the spot. */
    @Transactional
    public WithOrder buyNow(UUID id, String idempotencyKey) {
        live.publishEvent(new AuctionChanged(id));
        var actor = access.writing("AUCTION.BID");
        consents.requireAuctionConsent(actor.id());
        reputation.requireCanBid(actor.id());
        addresses.requireDeliverableDefault(actor.id(), "Cần một địa chỉ nhận hàng mặc định trong sổ địa chỉ trước khi mua.");
        String key = IdempotencyKey.require(idempotencyKey);
        var auction = lock(id);
        if (auction.boughtNow() && auction.winningBidId() != null && auctions.bidderOf(auction.winningBidId()).bidderId().equals(actor.id())) return hideReserve(auctions.find(id));
        if (auctions.sellerOfAuction(id).equals(actor.id())) throw Failure.conflict("SELF_TRANSACTION_FORBIDDEN", "Seller không được mua hàng của mình.");
        Instant now = Instant.now();
        Long buyNow = auction.buyNowPrice();
        boolean open = Set.of("SCHEDULED", "ACTIVE").contains(auction.status()) && !now.isBefore(auction.startsAt()) && now.isBefore(auction.endsAt());
        Long top = auctions.highestAmount(id);
        boolean offered = buyNow != null && (top == null || (auction.reservePrice() != null && top < auction.reservePrice() && buyNow >= top + auction.bidIncrement()));
        if (!open || !offered) throw Failure.conflict("BUY_NOW_UNAVAILABLE", "Giá mua ngay không còn khả dụng: phiên đã kết thúc, chưa mở, hoặc đã có người đặt giá.");
        long cap = program.limitsOf(auctions.sellerOfAuction(id)).lotCap();
        if (buyNow > cap) throw Failure.conflict("LOT_CAP_EXCEEDED", "Giá mua ngay vượt hạn mức giá trị của phiên này (" + AuctionRules.vnd(cap) + ").");
        auctions.placeBid(id, actor.id(), buyNow, key, Hashing.sha256(id + ":buy-now:" + buyNow));
        auctions.markBoughtNow(id);
        UUID order = settleAndOrder(id, auction.status());
        audit.record("auction-buy-now:" + id, actor.id(), "AUCTION.BOUGHT_NOW", "Bought at the buy-it-now price " + buyNow + " VND; order " + order);
        return hideReserve(auctions.find(id));
    }

    /** The reserve belongs to the seller: a buyer who just bought never receives it back. */
    private static WithOrder hideReserve(WithOrder w) { return new WithOrder(w.auction().withoutReserve(), w.orderId()); }

    public List<UUID> dueForRelist() { return auctions.dueForRelist(); }

    /** Lists the product again in the next open event when its lot ended without a sale and the seller asked for it. Never throws for a business reason: it stops and tells the seller. */
    @Transactional
    public void relist(UUID oldId) {
        live.publishEvent(new AuctionChanged(null));
        var old = lock(oldId);
        if (!Set.of("NO_BIDS", "RESERVE_NOT_MET").contains(old.status()) || old.autoRelistRemaining() <= 0) return;
        UUID seller = auctions.sellerOfAuction(oldId);
        auctions.stopRelist(oldId);
        String why = null;
        AuctionEventRecord next = null;
        var product = catalog.snapshot(old.productId(), false);
        SellerLimits limits = program.limitsOf(seller);
        if (!product.tradable() || !product.auctionEnabled() || product.availableQuantity() < 1) why = "Sản phẩm không còn đủ điều kiện (đang bán, đã duyệt, còn hàng).";
        else if ((next = events.nextOpen(old.eventId())) == null) why = "Chưa có phiên chung kế tiếp còn đủ thời gian.";
        else {
            try { rules.check(new AuctionRules.Prices(old.startingPrice(), old.bidIncrement(), old.reservePrice(), old.buyNowPrice()), limits, product.estimatedValue()); }
            catch (Failure f) { why = f.getMessage(); }
        }
        if (why == null && !auctions.takeSlot(next.id(), seller, limits.slots())) why = "Phiên kế tiếp đã đủ số sản phẩm của bạn.";
        if (why != null) {
            audit.record("auction-relist-stopped:" + oldId, null, "AUCTION.RELIST_STOPPED", why);
            notifier.notify(seller, "AUCTION_RELIST_STOPPED", "AUCTION", oldId, "Không thể tự đăng lại sản phẩm", why, "auction-relist:" + oldId);
            return;
        }
        var pickup = inventory.pickup(seller);
        String hash = Hashing.sha256("relist:" + oldId);
        UUID id = auctions.insertDraft(next.id(), old.productId(), "relist:" + oldId, hash, old.startingPrice(), old.bidIncrement(), lotStart(next.startsAt()), next.baseEndsAt(), product.skuCode(), product.title(), product.description(),
            product.condition(), product.mainImageRef(), product.version(), pickup.id(), pickup.contactName(), pickup.contactPhone(), pickup.addressLine(), old.reservePrice(), old.buyNowPrice(), product.estimatedValue(),
            old.autoRelistRemaining() - 1, oldId, old.relistCount() + 1);
        inventory.reserve(old.productId(), 1, null, id, "auction:" + id, hash, seller);
        auctions.publish(id);
        audit.record("auction-relist:" + oldId, null, "AUCTION.RELISTED", "Relisted as " + id + " in event " + next.slotKey(), new AuditRef(old.productId(), null, null, id, null, old.status(), "SCHEDULED", "Tự đăng lại vào phiên chung kế tiếp"));
        notifier.notify(seller, "AUCTION_RELISTED", "AUCTION", id, "Sản phẩm đã được tự đăng lại", "Sản phẩm chưa bán được nên đã được đăng lại vào phiên chung " + next.slotKey() + ".", "auction-relist:" + oldId);
    }

    @Transactional
    public void markPaymentExpired(UUID id) {
        live.publishEvent(new AuctionChanged(id));
        UUID candidate = orders.overdueCancelledOrder(id);
        if (candidate == null) return;
        reputation.lockBuyer(orders.buyerOf(candidate));
        var auction = lock(id);
        if (!auction.status().equals("WON")) return;
        UUID order = orders.overdueCancelledOrder(id);
        if (order == null) return;
        auctions.setStatus(id, "PAYMENT_EXPIRED");
        audit.record("auction-payment-expired:" + id, null, "AUCTION.PAYMENT_EXPIRED", "Winner payment deadline passed after verified non-payment; no runner-up",
            new AuditRef(null, order, null, id, null, "WON", "PAYMENT_EXPIRED", "Quá hạn thanh toán người thắng; không chuyển người kế tiếp"));
        if (orders.verifiedNonPayment(order)) reputation.recordNoPayment(orders.buyerOf(order), order, "Won auction order " + order + " was not paid before its deadline");
    }

    private AuctionRecord lock(UUID id) {
        catalog.snapshot(auctions.productIdOf(id), true);
        return auctions.lock(id);
    }

    private AuctionRecord lockOwned(UUID id, UUID seller) {
        UUID productId = auctions.productIdOf(id);
        ProductSnapshot product = catalog.snapshot(productId, true);
        var auction = auctions.lock(id);
        if (!product.sellerId().equals(seller)) throw Failure.missing();
        return auction;
    }

    private static Instant lotStart(Instant eventStart) {
        Instant now = Instant.now();
        return eventStart.isAfter(now) ? eventStart : now;
    }
}
