package com.group04.platform.orders.service;

import com.group04.platform.orders.model.AuctionSettlement;

import com.group04.platform.catalog.service.CatalogService;
import com.group04.platform.catalog.model.ProductSnapshot;
import com.group04.platform.identity.service.AddressBookService;
import com.group04.platform.identity.model.DeliveryTarget;
import com.group04.platform.identity.service.UserDirectory;
import com.group04.platform.inventory.service.InventoryService;
import com.group04.platform.inventory.model.PickupAddress;
import com.group04.platform.orders.dto.CheckoutRequest;
import com.group04.platform.orders.dto.OrderResponses.OrderDetail;
import com.group04.platform.orders.dto.OrderResponses.Quote;
import com.group04.platform.platform.integration.carrier.CarrierFees;
import com.group04.platform.platform.integration.carrier.GhnApi;
import com.group04.platform.orders.repository.CartRepository;
import com.group04.platform.orders.repository.OrderRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.orders.dto.CouponDtos.AppliedView;
import com.group04.platform.orders.model.CouponEvaluation;
import com.group04.platform.orders.model.CouponLine;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.audit.AuditRef;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.crypto.DemoSigner;
import com.group04.platform.platform.crypto.Hashing;
import com.group04.platform.platform.idempotency.IdempotencyKey;
import com.group04.platform.platform.idempotency.Payload;
import com.group04.platform.platform.validation.RequestValidator;
import com.group04.platform.platform.validation.Text;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@org.springframework.modulith.NamedInterface("api")
public class CheckoutService {
    private static final long QUOTE_SECONDS = 900;
    private static final long PAYMENT_WINDOW_SECONDS = 1_800;

    private record Line(ProductSnapshot product, int quantity) {}
    private record Priced(List<Line> lines, PickupAddress pickup, DeliveryTarget address, long goods, String baseFacts) {
        long total(long fee, CouponEvaluation coupons) { return Math.addExact(goods, fee) - coupons.discount() - coupons.sellerDiscount() - coupons.shippingDiscount(); }
        UUID seller() { return lines.getFirst().product().sellerId(); }
        String facts(long fee, CouponEvaluation coupons) { return baseFacts + ':' + goods + ':' + fee + ':' + coupons.facts(); }
        List<CouponLine> couponLines() { return lines.stream().map(l -> new CouponLine(l.product().categoryId(), l.product().id(), l.product().priceAmount() * l.quantity())).toList(); }
    }

    private final OrderRepository orders;
    private final CartRepository carts;
    private final CatalogService catalog;
    private final InventoryService inventory;
    private final UserDirectory users;
    private final AddressBookService addresses;
    private final OrderService orderService;
    private final Access access;
    private final DemoSigner signer;
    private final AuditLog audit;
    private final RequestValidator validator;
    private final int feeBps;
    private final SellerProgramService program;
    private final CarrierFees fees;
    private final CouponService coupons;

    CheckoutService(OrderRepository orders, CartRepository carts, CatalogService catalog, InventoryService inventory, UserDirectory users, AddressBookService addresses, OrderService orderService, Access access,
                    DemoSigner signer, AuditLog audit, RequestValidator validator, SellerProgramService program, CarrierFees fees, CouponService coupons, @Value("${nexus.platform-fee-bps:500}") int feeBps) {
        this.coupons = coupons; this.program = program; this.fees = fees;
        this.orders = orders; this.carts = carts; this.catalog = catalog; this.inventory = inventory; this.users = users; this.addresses = addresses; this.orderService = orderService;
        this.access = access; this.signer = signer; this.audit = audit; this.validator = validator; this.feeBps = feeBps;
    }

    public Quote quote(CheckoutRequest req) {
        var actor = access.require("CHECKOUT.START");
        validator.check(req);
        Priced priced = price(actor.id(), req, false);
        // the shipping fee is the carrier's price for this pickup point and this address (GHN), or the flat estimate; it is signed into the quote, so checkout charges exactly what was shown
        var items = priced.lines().stream().map((l) -> new GhnApi.Item(l.product().title(), l.product().skuCode(), l.quantity(), l.product().priceAmount())).toList();
        var fee = fees.quote(pickupPoint(priced.pickup()), priced.address().provinceName(), priced.address().wardName(), priced.address().fullText(), priced.goods(), items);
        if (priced.goods() + fee.amount() > 100_000_000) throw Failure.invalid("Tổng demo không vượt 100.000.000 VNĐ.");
        var applied = coupons.evaluate(actor.id(), priced.seller(), req.couponCodes(), priced.couponLines(), priced.goods(), fee.amount(), feeBps, false);
        long expires = Instant.now().plusSeconds(QUOTE_SECONDS).getEpochSecond();
        var views = applied.applied().stream().map(a -> new AppliedView(a.code(), a.kind(), Long.toString(a.amount()), a.fundedBy())).toList();
        return new Quote(expires + "." + fee.amount() + "." + applied.discount() + "." + applied.sellerDiscount() + "." + applied.shippingDiscount() + "." + signer.sign(priced.facts(fee.amount(), applied) + ":" + expires), Instant.ofEpochSecond(expires), Long.toString(priced.total(fee.amount(), applied)),
            Long.toString(fee.amount()), priced.pickup(), fee.mode(), Long.toString(priced.goods()), Long.toString(applied.discount()), Long.toString(applied.shippingDiscount()), views, Long.toString(applied.sellerDiscount()));
    }

    /** The seller's pickup point as a carrier wants it; null when the point is an old free-text address (the carrier then uses the platform warehouse). */
    private static GhnApi.Pickup pickupPoint(PickupAddress a) {
        if (a.streetLine() == null || a.wardName() == null || a.provinceName() == null) return null;
        return new GhnApi.Pickup(a.contactName(), a.contactPhone(), a.streetLine(), a.wardName(), a.provinceName());
    }

    @Transactional
    public OrderDetail checkout(String idempotencyKey, Payload body) {
        var actor = access.writing("CHECKOUT.START");
        String key = IdempotencyKey.require(idempotencyKey);
        String hash = body.hash();
        var previous = orders.findByCheckoutKey(actor.id(), key);
        if (previous != null) {
            if (!hash.equals(previous.requestHash())) throw Failure.conflict("IDEMPOTENCY_CONFLICT", "Khóa checkout đã dùng với payload khác.");
            return orderService.detail(previous.id());
        }
        UUID cart = carts.lockCart(actor.id());
        CheckoutRequest req = body.as(CheckoutRequest.class);
        validator.check(req);
        Priced priced = price(actor.id(), req, true);
        String reference = req.quoteReference();
        if (reference == null || reference.isBlank() || reference.length() > 4000) throw Failure.invalid("Thiếu hoặc sai trường quoteReference");
        String[] parts = reference.split("\\.");
        long expires, fee, quotedDiscount, quotedSeller, quotedShipping;
        try {
            if (parts.length != 6) throw new IllegalArgumentException();
            expires = Long.parseLong(parts[0]);
            fee = Long.parseLong(parts[1]);
            quotedDiscount = Long.parseLong(parts[2]);
            quotedSeller = Long.parseLong(parts[3]);
            quotedShipping = Long.parseLong(parts[4]);
            if (fee < 0 || fee > 5_000_000) throw new IllegalArgumentException();
        } catch (Exception e) { throw Failure.invalid("Quote không hợp lệ."); }
        if (Instant.now().getEpochSecond() >= expires) throw Failure.conflict("QUOTE_EXPIRED", "Quote đã hết hạn; hãy lấy báo giá mới.");
        // the coupons are evaluated again now, under row locks; what they give must be what the buyer was quoted
        var applied = coupons.evaluate(actor.id(), priced.seller(), req.couponCodes(), priced.couponLines(), priced.goods(), fee, feeBps, true);
        if (applied.discount() != quotedDiscount || applied.sellerDiscount() != quotedSeller || applied.shippingDiscount() != quotedShipping) throw Failure.conflict("COUPON_CHANGED", "Mã giảm giá đã thay đổi so với báo giá; hãy lấy báo giá mới.");
        if (!signer.sign(priced.facts(fee, applied) + ":" + expires).equals(parts[5])) throw Failure.conflict("PICKUP_QUOTE_CHANGED", "Giá/sản phẩm/địa chỉ lấy hàng đã đổi; hãy lấy quote mới.");

        UUID seller = priced.lines().getFirst().product().sellerId();
        UUID order = UUID.randomUUID();
        var pickup = priced.pickup();
        orders.insertHeader(order, actor.id(), seller, users.contact(seller).fullName(), null, key, hash, priced.total(fee, applied), fee, reference, Instant.now().plusSeconds(PAYMENT_WINDOW_SECONDS),
            priced.address(), pickup.id(), pickup.contactName(), pickup.contactPhone(), pickup.addressLine(), feeBps, 0, applied.discount(), applied.shippingDiscount(), applied.sellerDiscount(), applied.sellerShippingDiscount());
        int n = 0;
        for (Line line : priced.lines()) {
            var p = line.product();
            UUID item = orders.insertLine(order, p.id(), ++n, line.quantity(), p.skuCode(), p.title(), p.description(), p.condition(), p.mainImageRef(), p.priceAmount(), p.version());
            inventory.reserve(p.id(), line.quantity(), item, null, "checkout:" + order + ":" + n, hash, actor.id());
            carts.consume(cart, p.id(), line.quantity());
        }
        coupons.redeem(order, actor.id(), applied);
        audit.record("checkout:" + order, actor.id(), "ORDER.CREATED", "Checkout atomic snapshots/reservations" + (applied.applied().isEmpty() ? "" : "; coupons " + applied.facts()), AuditRef.order(order, null, "AWAITING_PAYMENT").because("Checkout atomic: snapshot + giữ hàng 30 phút"));
        return orderService.detail(order);
    }

    public UUID createAuctionOrder(AuctionSettlement s) {
        UUID existing = orders.findIdByAuction(s.auctionId());
        if (existing != null) return existing;
        var product = catalog.snapshot(s.productId(), false);
        var target = addresses.settlementTarget(s.winnerId());
        UUID order = UUID.randomUUID();
        // an auction order takes the auction rate (8 %, the same for every package) and its floor; both are copied onto the order now and never change
        int[] auctionFee = program.auctionFee(product.sellerId());
        orders.insertHeader(order, s.winnerId(), product.sellerId(), users.contact(product.sellerId()).fullName(), s.auctionId(), null, null, s.winningAmount() + s.shippingFee(), s.shippingFee(), s.shippingQuoteReference(),
            s.paymentDueAt(), target, s.pickupAddressId(), s.pickupContactName(), s.pickupContactPhone(), s.pickupAddress(), auctionFee[0], auctionFee[1], 0, 0, 0, 0);
        UUID item = orders.insertLine(order, product.id(), 1, 1, s.sku(), s.title(), s.description(), s.condition(), s.imageRef(), s.winningAmount(), s.productVersion());
        inventory.transferAuctionHold(s.auctionId(), item, Hashing.sha256("settlement:" + s.auctionId()));
        return order;
    }

    private Priced price(UUID buyer, CheckoutRequest req, boolean lock) {
        var quantities = new TreeMap<UUID, Integer>();
        for (var line : req.items()) {
            UUID id = Text.uuid(line.productId());
            int q = line.quantity();
            if (q < 1 || q > 1_000_000 || quantities.put(id, q) != null) throw Failure.invalid("Dòng hàng trùng hoặc số lượng không hợp lệ.");
        }
        List<Line> lines = new ArrayList<>();
        UUID seller = null;
        long sum = 0;
        DeliveryTarget address = addresses.target(buyer, Text.uuid(req.addressId()));
        if (fees.ghn()) addresses.requireCurrentCarrierWard(address);
        StringBuilder facts = new StringBuilder(buyer + ":" + address.addressId() + ":" + address.recipientName() + ":" + address.recipientPhone() + ":" + address.provinceCode() + ":" + address.wardCode() + ":" + address.streetLine());
        for (Map.Entry<UUID, Integer> e : quantities.entrySet()) {
            var p = catalog.snapshot(e.getKey(), lock);
            if (p.sellerId().equals(buyer)) throw Failure.conflict("SELF_TRANSACTION_FORBIDDEN", "Không được mua hàng của chính mình.");
            if (seller != null && !seller.equals(p.sellerId())) throw Failure.conflict("CART_SELLER_MISMATCH", "Một checkout chỉ gồm hàng một Seller.");
            seller = p.sellerId();
            if (!p.tradable() || !p.fixedSaleEnabled() || !access.permitted(p.sellerId(), "PRODUCT.CREATE")) throw Failure.conflict("PRODUCT_UNAVAILABLE", "Sản phẩm không còn bán.");
            if (p.availableQuantity() < e.getValue()) throw Failure.conflict("OUT_OF_STOCK", "Không đủ tồn khả dụng cho " + p.title());
            sum = Math.addExact(sum, Math.multiplyExact(p.priceAmount(), (long) e.getValue()));
            lines.add(new Line(p, e.getValue()));
            facts.append('|').append(e.getKey()).append(':').append(e.getValue()).append(':').append(p.priceAmount()).append(':').append(p.title()).append(':').append(p.description()).append(':').append(p.condition()).append(':').append(p.mainImageRef());
        }
        if (sum + fees.flat() > 100_000_000) throw Failure.invalid("Tổng demo không vượt 100.000.000 VNĐ.");
        var pickup = inventory.pickup(seller);
        facts.append('|').append(pickup.id()).append(':').append(pickup.contactName()).append(':').append(pickup.contactPhone()).append(':').append(pickup.addressLine());
        return new Priced(lines, pickup, address, sum, facts.toString());
    }
}
