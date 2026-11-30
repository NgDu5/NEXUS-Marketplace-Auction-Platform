package com.group04.platform.orders.service;

import com.group04.platform.media.service.MediaService;
import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.orders.dto.PayoutControlDtos.Created;
import com.group04.platform.orders.dto.PayoutControlDtos.EvidenceRequest;
import com.group04.platform.orders.dto.PayoutControlDtos.EvidenceRow;
import com.group04.platform.orders.dto.PayoutControlDtos.HoldRequest;
import com.group04.platform.orders.dto.PayoutControlDtos.HoldRow;
import com.group04.platform.orders.dto.PayoutControlDtos.HoldTarget;
import com.group04.platform.orders.dto.PayoutControlDtos.ReleaseRequest;
import com.group04.platform.orders.repository.PayoutControlRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.audit.AuditRef;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.validation.RequestValidator;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Controls on a seller's money that go beyond the standard flow (money only after delivery or after the protection window with no complaint):
 * staff can hold the payout of one order for a violation, big orders and days over the level's limit wait for a staff check, and both sides can attach photos as evidence.
 */
@Service
@org.springframework.modulith.NamedInterface("api")
public class PayoutControlService {
    private static final int MAX_PHOTOS_PER_SIDE = 6;

    private final PayoutControlRepository holds;
    private final SellerProgramService program;
    private final OrderService orders;
    private final MediaService media;
    private final Access access;
    private final AuditLog audit;
    private final Notifier notifier;
    private final RequestValidator validator;
    private final long reviewThreshold;

    PayoutControlService(PayoutControlRepository holds, SellerProgramService program, OrderService orders, MediaService media, Access access, AuditLog audit, Notifier notifier, RequestValidator validator,
                         @Value("${nexus.marketplace.high-value-review-threshold:20000000}") long reviewThreshold) {
        this.holds = holds; this.program = program; this.orders = orders; this.media = media; this.access = access; this.audit = audit; this.notifier = notifier; this.validator = validator; this.reviewThreshold = reviewThreshold;
    }

    // ---- called by the order flow ------------------------------------------------------------------------------------------------------------------------------------

    /** Right after an order completes: a big order, or a day above the level's sales limit, waits for a staff check before the money is released. */
    public void screenCompleted(UUID orderId, UUID seller) {
        long goods = holds.goodsOf(orderId);
        String kind = null, reason = null;
        if (goods >= reviewThreshold) { kind = "HIGH_VALUE_REVIEW"; reason = "Đơn giá trị lớn (từ " + AuctionMoney.vnd(reviewThreshold) + "): nhân viên kiểm tra bằng chứng trước khi giải ngân."; }
        else if (program.overDailyLimit(seller)) { kind = "DAILY_LIMIT_REVIEW"; reason = "Doanh số trong ngày vượt hạn mức của cấp tin cậy: nhân viên kiểm tra trước khi giải ngân."; }
        if (kind == null) return;
        UUID id = holds.insert(orderId, kind, reason, null);
        if (id != null) {
            audit.record("payout-review:" + id, null, "PAYOUT.REVIEW_OPENED", kind,
                AuditRef.order(orderId, null, "HELD").because(reason));
            notifier.notify(seller, "PAYOUT_REVIEW", "ORDER", orderId, "Đơn đang chờ nhân viên kiểm tra trước khi giải ngân", reason, "payout-review:" + id);
        }
    }

    /** Creating a shipment for an order at or above the review threshold needs at least one packing photo. */
    public void requirePackingEvidence(UUID orderId) {
        if (holds.goodsOf(orderId) >= reviewThreshold && holds.countEvidence(orderId, "PACKING") == 0)
            throw Failure.conflict("EVIDENCE_REQUIRED", "Đơn từ " + AuctionMoney.vnd(reviewThreshold) + " cần ít nhất 1 ảnh đóng gói/bàn giao trước khi tạo vận đơn.");
    }

    // ---- staff ---------------------------------------------------------------------------------------------------------------------------------------------------

    /** Staff who may hold money can find one order by its code without being allowed to browse every order. */
    public HoldTarget target(String number) {
        access.require("PAYABLE.HOLD");
        if (number == null || number.isBlank() || number.length() > 80) throw Failure.invalid("Nhập mã đơn hàng.");
        var found = holds.byNumber(number.strip());
        if (found == null) throw Failure.missing();
        return found;
    }

    @Transactional
    public HoldRow hold(UUID orderId, HoldRequest req) {
        var actor = access.writing("PAYABLE.HOLD");
        validator.check(req);
        UUID seller = holds.sellerOf(orderId);
        if (seller == null) throw Failure.missing();
        orders.lock(orderId);
        if (holds.released(orderId)) throw Failure.conflict("ALREADY_RELEASED", "Tiền của đơn này đã được giải ngân, không thể giữ lại.");
        UUID id = holds.insert(orderId, "VIOLATION", req.reason(), actor.id());
        if (id == null) throw Failure.conflict("ALREADY_HELD", "Đơn này đã có một khoản giữ tiền vì vi phạm chưa được gỡ.");
        audit.record("payout-hold:" + id, actor.id(), "PAYOUT.HELD", "VIOLATION",
            AuditRef.order(orderId, null, "HELD").because(req.reason()));
        notifier.notify(seller, "PAYOUT_HELD", "ORDER", orderId, "Tiền đơn hàng bị giữ lại", "Lý do: " + req.reason() + ". Nhân viên sẽ gỡ khi vấn đề được giải quyết.", "payout-hold:" + id);
        return holds.find(id);
    }

    @Transactional
    public HoldRow release(UUID holdId, ReleaseRequest req) {
        var actor = access.writing("PAYABLE.HOLD");
        validator.check(req);
        var hold = holds.lock(holdId);
        if (hold == null) throw Failure.missing();
        if (!hold.open()) throw Failure.conflict("HOLD_RELEASED", "Khoản giữ này đã được gỡ.");
        if (hold.kind().equals("VIOLATION") && (req.note() == null || req.note().length() < 5)) throw Failure.invalid("Gỡ khoản giữ vì vi phạm cần ghi chú ít nhất 5 ký tự.");
        if (holds.release(holdId, actor.id(), req.note()) == 0) throw Failure.conflict("HOLD_RELEASED", "Khoản giữ này đã được gỡ.");
        audit.record("payout-release:" + holdId, actor.id(), "PAYOUT.HOLD_RELEASED", hold.kind(),
            AuditRef.order(hold.orderId(), "HELD", "RELEASED").because(req.note()));
        notifier.notify(hold.sellerId(), "PAYOUT_RELEASED", "ORDER", hold.orderId(), "Khoản giữ tiền đã được gỡ", "Tiền đơn hàng sẽ được giải ngân nếu không còn khiếu nại hay đối soát nào khác.", "payout-release:" + holdId);
        return holds.find(holdId);
    }

    public List<HoldRow> queue(String state, int page, int size) {
        access.require("PAYABLE.HOLD");
        if (!Set.of("OPEN", "CLOSED").contains(state) || page < 0 || page > 10000 || size < 1 || size > 100) throw Failure.invalid("Bộ lọc không hợp lệ.");
        return holds.queue(state.equals("OPEN"), page, size);
    }

    /** The seller's own holds and reviews, with the reason (so nothing about their money is a secret from them). */
    public List<HoldRow> mine() { return holds.ofSeller(access.require("PAYABLE.VIEW").id()); }

    // ---- evidence ------------------------------------------------------------------------------------------------------------------------------------------------

    @Transactional
    public Created addEvidence(UUID orderId, EvidenceRequest req) {
        var actor = access.writing("ORDER.EVIDENCE");
        validator.check(req);
        orders.lock(orderId);
        requireMayAdd(orderId, actor.id(), req.kind());
        if (!media.usableBy(req.mediaRef(), actor.id())) throw Failure.invalid("Ảnh phải là ảnh bạn đã tải lên.");
        return store(orderId, actor.id(), req.kind(), req.mediaRef(), req.note());
    }

    /** The photo itself in one step: stored as the caller's own image and attached to the order (the buyer has no general upload right). */
    @Transactional
    public Created addEvidencePhoto(UUID orderId, String kind, String note, byte[] bytes) {
        var actor = access.writing("ORDER.EVIDENCE");
        if (!Set.of("PACKING", "UNBOXING").contains(kind)) throw Failure.invalid("Loại bằng chứng chỉ là PACKING hoặc UNBOXING.");
        if (note != null && note.length() > 300) throw Failure.invalid("Ghi chú tối đa 300 ký tự.");
        orders.lock(orderId);
        requireMayAdd(orderId, actor.id(), kind);
        String ref = media.uploadFor(actor.id(), bytes);
        return store(orderId, actor.id(), kind, ref, note == null || note.isBlank() ? null : note.strip());
    }

    private void requireMayAdd(UUID orderId, UUID user, String kind) {
        var parties = orders.partiesOf(orderId);
        boolean buyer = user.equals(parties[0]), seller = user.equals(parties[1]);
        if (!buyer && !seller) throw Failure.missing();
        String status = holds.statusOf(orderId);
        if (kind.equals("PACKING")) {
            if (!seller) throw Failure.conflict("EVIDENCE_ROLE", "Ảnh đóng gói do người bán thêm.");
            if (!Set.of("PAID", "PREPARING", "IN_DELIVERY").contains(status)) throw Failure.conflict("EVIDENCE_CLOSED", "Chỉ thêm ảnh đóng gói khi đơn đã trả tiền và chưa giao xong.");
        } else {
            if (!buyer) throw Failure.conflict("EVIDENCE_ROLE", "Ảnh mở hộp do người mua thêm.");
            if (!Set.of("IN_DELIVERY", "DELIVERED").contains(status)) throw Failure.conflict("EVIDENCE_CLOSED", "Chỉ thêm ảnh mở hộp khi đơn đang giao hoặc đã giao, trong thời hạn khiếu nại.");
        }
        if (holds.countEvidence(orderId, kind) >= MAX_PHOTOS_PER_SIDE) throw Failure.conflict("EVIDENCE_LIMIT", "Mỗi đơn tối đa " + MAX_PHOTOS_PER_SIDE + " ảnh mỗi loại.");
    }

    private Created store(UUID orderId, UUID user, String kind, String ref, String note) {
        UUID id = holds.insertEvidence(orderId, kind, user, ref, note);
        audit.record("order-evidence:" + id, user, "ORDER.EVIDENCE_ADDED", kind + " photo for order " + orderId);
        return new Created(id);
    }

    public List<EvidenceRow> evidence(UUID orderId) {
        var actor = access.require("ORDER.VIEW");
        if (!orders.canSee(orderId, actor.id())) throw Failure.missing();
        return holds.evidence(orderId);
    }

    /** Small helper so the message format is the same everywhere. */
    static final class AuctionMoney {
        private AuctionMoney() {}
        static String vnd(long v) { return String.format(java.util.Locale.GERMANY, "%,d", v) + " ₫"; }
    }
}
