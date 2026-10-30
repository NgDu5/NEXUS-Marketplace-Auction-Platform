package com.group04.platform.reputation.service;

import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.validation.RequestValidator;
import com.group04.platform.reputation.dto.ReputationDtos.Entry;
import com.group04.platform.reputation.dto.ReputationDtos.Overview;
import com.group04.platform.reputation.dto.ReputationDtos.ReverseRequest;
import com.group04.platform.reputation.dto.ReputationDtos.Suspension;
import com.group04.platform.reputation.model.Violation;
import com.group04.platform.reputation.repository.ReputationRepository;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@org.springframework.modulith.NamedInterface("api")
public class BuyerReputationService {
    public static final int INITIAL_SCORE = 100, PENALTY = 10;

    private final ReputationRepository repository;
    private final Access access;
    private final AuditLog audit;
    private final Notifier notifier;
    private final RequestValidator validator;

    BuyerReputationService(ReputationRepository repository, Access access, AuditLog audit, Notifier notifier, RequestValidator validator) {
        this.repository = repository; this.access = access; this.audit = audit; this.notifier = notifier; this.validator = validator;
    }

    @Transactional
    public Entry recordNoPayment(UUID buyer, UUID order, String reason) {
        var existing = repository.penaltyOfOrder(order);
        if (existing != null) return existing;
        int before = repository.lockScore(buyer);
        existing = repository.penaltyOfOrder(order);
        if (existing != null) return existing;
        int after = Math.max(0, before - PENALTY);
        UUID id = repository.insertPenalty(buyer, order, after - before, before, after, reason);
        repository.setScore(buyer, after);
        suspendIfThreeInThirtyDays(buyer, repository.find(id));
        audit.record("reputation-penalty:" + order, null, "REPUTATION.PENALTY", "-" + PENALTY + " (effective " + (after - before) + "): " + reason);
        notifier.notify(buyer, "REPUTATION_PENALTY", "ORDER", order, "Điểm uy tín bị trừ", "Bạn bị trừ " + (before - after) + " điểm vì không thanh toán đơn thắng đấu giá đúng hạn. Điểm hiện tại: " + after + "/100.", "reputation-penalty:" + order);
        return repository.find(id);
    }

    public void lockBuyer(UUID buyer) { repository.lockUser(buyer); }

    @Transactional
    public Entry reverse(UUID penaltyId, ReverseRequest req) {
        var actor = access.writing("REPUTATION.REVERSE");
        validator.check(req);
        UUID buyer = repository.userOf(penaltyId);
        if (buyer == null) throw Failure.missing();
        int before = repository.lockScore(buyer);
        var penalty = repository.find(penaltyId);
        if (!penalty.entryType().equals("NO_PAYMENT_PENALTY")) throw Failure.conflict("NOT_A_PENALTY", "Chỉ đảo được một lần phạt không thanh toán.");
        var done = repository.reversalOf(penaltyId);
        if (done != null) return done;
        int points = -penalty.points();
        int after = Math.min(100, before + points);
        UUID id = repository.insertReversal(buyer, penalty.orderId(), penaltyId, after - before, before, after, req.reason(), actor.id());
        repository.setScore(buyer, after);
        recomputeSuspensions(buyer, penaltyId, id);
        audit.record("reputation-reversal:" + penaltyId, actor.id(), "REPUTATION.REVERSAL", req.reason());
        notifier.notify(buyer, "REPUTATION_REVERSAL", "ORDER", penalty.orderId(), "Điểm uy tín được hoàn lại", "Một lần trừ điểm đã được đảo: " + req.reason() + ". Điểm hiện tại: " + after + "/100.", "reputation-reversal:" + penaltyId);
        return repository.find(id);
    }

    private void suspendIfThreeInThirtyDays(UUID buyer, Entry newest) {
        if (repository.activeSuspension(buyer) != null) return;
        var valid = repository.validViolations(buyer);
        if (!SuspensionPolicy.reached(valid.stream().map(Violation::createdAt).toList(), newest.createdAt())) return;
        UUID suspension = repository.insertSuspension(buyer, newest.id(), newest.createdAt(), "3 vi phạm không thanh toán trong 30 ngày");
        Instant from = newest.createdAt().minus(SuspensionPolicy.WINDOW);
        valid.stream().filter(v -> v.createdAt().isAfter(from) && !v.createdAt().isAfter(newest.createdAt())).forEach(v -> repository.linkViolation(suspension, v.id()));
        audit.record("bid-suspension:" + newest.id(), null, "REPUTATION.BID_SUSPENDED", "Bid suspension for 7 days after the violation " + newest.id());
        var started = repository.activeSuspension(buyer);
        notifier.notify(buyer, "BID_SUSPENDED", "ORDER", newest.orderId(), "Tạm khóa đặt giá 7 ngày",
            "Bạn có 3 lần không thanh toán đơn thắng trong 30 ngày nên không đặt giá mới được đến " + started.blockedUntil() + " (UTC). Bạn vẫn thanh toán được các đơn đã thắng.", "bid-suspension:" + newest.id());
    }

    private void recomputeSuspensions(UUID buyer, UUID reversedPenalty, UUID reversal) {
        for (var s : repository.openSuspensionsOf(reversedPenalty)) {
            var valid = repository.validViolations(buyer).stream().map(Violation::createdAt).toList();
            if (SuspensionPolicy.reached(valid, s.triggerAt())) continue;
            repository.lift(s.id(), "PENALTY_REVERSED", reversal);
            audit.record("bid-suspension-lifted:" + s.id(), null, "REPUTATION.BID_SUSPENSION_LIFTED", "Lifted because the violation " + reversedPenalty + " was reversed");
            notifier.notify(buyer, "BID_SUSPENSION_LIFTED", null, null, "Đã mở lại đặt giá", "Một lần trừ điểm được đảo nên khóa đặt giá không còn hiệu lực.", "bid-suspension-lifted:" + s.id());
        }
    }

    public void requireCanBid(UUID buyer) {
        Suspension active = repository.activeSuspension(buyer);
        if (active != null) throw new Failure(403, "BID_SUSPENDED", "Bạn đang bị tạm khóa đặt giá mới đến " + active.blockedUntil() + " (UTC) vì 3 lần không thanh toán trong 30 ngày. Bạn vẫn thanh toán được các đơn đã thắng.");
    }

    public Overview mine() { return overview(access.require("REPUTATION.VIEW").id()); }

    public Overview of(UUID buyer) {
        access.require("REPUTATION.STAFF_VIEW");
        return overview(buyer);
    }

    private Overview overview(UUID buyer) {
        List<Suspension> all = repository.suspensions(buyer);
        return new Overview(buyer, repository.score(buyer), 100, PENALTY, repository.entries(buyer), repository.activeSuspension(buyer), all, Instant.now());
    }
}
