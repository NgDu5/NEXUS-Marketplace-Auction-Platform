package com.group04.platform.aftersales.service;

import com.group04.platform.aftersales.dto.CaseRequests.CancelRequest;
import com.group04.platform.aftersales.dto.CaseRequests.Complaint;
import com.group04.platform.aftersales.dto.CaseRequests.Decision;
import com.group04.platform.aftersales.dto.CaseRequests.Statement;
import com.group04.platform.aftersales.dto.CaseResponses.Detail;
import com.group04.platform.aftersales.dto.CaseResponses.Summary;
import com.group04.platform.aftersales.model.CaseRecord;
import com.group04.platform.aftersales.repository.CaseRepository;
import com.group04.platform.media.service.MediaService;
import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.orders.model.LockedOrder;
import com.group04.platform.orders.model.SellerProblem;
import com.group04.platform.orders.service.OrderService;
import com.group04.platform.payments.service.RefundService;
import com.group04.platform.platform.Actor;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.audit.AuditRef;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.validation.RequestValidator;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@org.springframework.modulith.NamedInterface("api")
public class CaseService {
    private static final long STAFF_HOURS = 48;
    private static final Map<String, String> KIND = Map.of("DAMAGED", "Hàng bị hư hỏng", "NOT_AS_DESCRIBED", "Hàng không đúng mô tả", "MISSING_ITEM", "Thiếu hàng", "NOT_RECEIVED", "Chưa nhận được hàng", "OTHER", "Vấn đề khác");

    private final CaseRepository cases;
    private final OrderService orders;
    private final RefundService refunds;
    private final Notifier notifier;
    private final Access access;
    private final AuditLog audit;
    private final RequestValidator validator;
    private final MediaService media;
    private final long reminderHours, reminderEverySeconds;

    CaseService(CaseRepository cases, OrderService orders, RefundService refunds, Notifier notifier, Access access, AuditLog audit, RequestValidator validator, MediaService media,
                @org.springframework.beans.factory.annotation.Value("${nexus.marketplace.case-reminder-hours:24}") long reminderHours, @org.springframework.beans.factory.annotation.Value("${nexus.marketplace.case-reminder-every-seconds:300}") long reminderEverySeconds) {
        this.reminderHours = reminderHours; this.reminderEverySeconds = reminderEverySeconds; this.media = media; this.cases = cases; this.orders = orders; this.refunds = refunds; this.notifier = notifier; this.access = access; this.audit = audit; this.validator = validator;
    }

    /** A photo the buyer attaches to a complaint about their own order; it is stored as the buyer's file and its link goes into the complaint. */
    @Transactional
    public String uploadEvidence(UUID orderId, byte[] bytes) {
        var actor = access.writing("CASE.OPEN");
        LockedOrder order = orders.lock(orderId);
        if (!actor.id().equals(order.buyerId())) throw Failure.missing();
        return media.uploadFor(actor.id(), bytes);
    }

    @Transactional
    public Detail openComplaint(UUID orderId, Complaint req) {
        var actor = access.writing("CASE.OPEN");
        validator.check(req);
        LockedOrder order = orders.lock(orderId);
        if (!actor.id().equals(order.buyerId())) throw Failure.missing();
        if (!order.afterHandoff()) throw Failure.conflict("INVALID_STATE", "Chỉ khiếu nại được khi hàng đã bàn giao cho vận chuyển hoặc đã giao.");
        if (cases.existsOpen(orderId, "COMPLAINT")) throw Failure.conflict("COMPLAINT_OPEN", "Đơn này đã có khiếu nại đang xử lý.");
        UUID id;
        try {
            id = cases.insert(orderId, "COMPLAINT", actor.id(), "Khiếu nại: " + KIND.get(req.kind()), req.kind(), req.description(), Instant.now().plus(STAFF_HOURS, ChronoUnit.HOURS));
        } catch (org.springframework.dao.DuplicateKeyException e) {
            throw Failure.conflict("COMPLAINT_OPEN", "Đơn này đã có khiếu nại đang xử lý.");
        }
        cases.addNote(id, actor.id(), "BUYER", req.description());
        for (String ref : req.evidence()) {
            if (!media.usableBy(ref, actor.id())) throw Failure.invalid("Ảnh bằng chứng phải là ảnh bạn đã tải lên cho đơn này.");
            cases.addEvidence(id, actor.id(), ref);
        }
        var head = orders.headline(orderId);
        audit.record("case-open:" + id, actor.id(), "CASE.OPENED", "COMPLAINT " + req.kind() + " · " + id,
            AuditRef.order(orderId, null, "OPEN").because(KIND.get(req.kind())));
        notifier.notify(order.sellerId(), "CASE_COMPLAINT", "CASE", id, "Khiếu nại mới cho đơn " + head.orderNumber(), KIND.get(req.kind()) + ". Hãy phản hồi để nhân viên xử lý nhanh hơn.", "case-open:" + id + ":seller");
        notifier.notify(order.buyerId(), "CASE_OPENED", "CASE", id, "Đã ghi nhận khiếu nại đơn " + head.orderNumber(), "Nhân viên sẽ xem xét trong " + STAFF_HOURS + " giờ. Đơn sẽ không tự hoàn tất khi khiếu nại còn mở.", "case-open:" + id + ":buyer");
        return detailFor(id, access.actor());
    }

    @Transactional
    public Detail openCancelRequest(UUID orderId, CancelRequest req) {
        var actor = access.writing("CASE.OPEN");
        validator.check(req);
        LockedOrder order = orders.lock(orderId);
        if (!actor.id().equals(order.buyerId())) throw Failure.missing();
        if (!order.paidBeforeHandoff()) throw Failure.conflict("INVALID_STATE", "Chỉ yêu cầu hủy được đơn đã trả tiền khi hàng chưa bàn giao; sau đó hãy dùng khiếu nại/trả hàng.");
        if (cases.existsOpen(orderId, "CANCEL_REQUEST")) throw Failure.conflict("CANCEL_REQUEST_OPEN", "Đơn này đã có yêu cầu hủy đang chờ.");
        UUID id;
        try {
            id = cases.insert(orderId, "CANCEL_REQUEST", actor.id(), "Yêu cầu hủy đơn đã thanh toán", null, req.reason(), Instant.now().plus(STAFF_HOURS, ChronoUnit.HOURS));
        } catch (org.springframework.dao.DuplicateKeyException e) {
            throw Failure.conflict("CANCEL_REQUEST_OPEN", "Đơn này đã có yêu cầu hủy đang chờ.");
        }
        cases.addNote(id, actor.id(), "BUYER", req.reason());
        for (String ref : req.evidence()) {
            if (!media.usableBy(ref, actor.id())) throw Failure.invalid("Ảnh bằng chứng phải là ảnh bạn đã tải lên cho đơn này.");
            cases.addEvidence(id, actor.id(), ref);
        }
        var head = orders.headline(orderId);
        audit.record("case-open:" + id, actor.id(), "CASE.OPENED", "CANCEL_REQUEST · " + id,
            AuditRef.order(orderId, null, "OPEN").because(req.reason()));
        notifier.notify(order.sellerId(), "CASE_CANCEL_REQUEST", "CASE", id, "Người mua yêu cầu hủy đơn " + head.orderNumber(), "Nếu chưa bàn giao cho vận chuyển bạn có thể chấp nhận hủy ngay; nếu không, nhân viên sẽ quyết định.", "case-open:" + id + ":seller");
        return detailFor(id, access.actor());
    }

    @Transactional
    public Detail returnShipped(UUID caseId, Statement req) {
        var actor = access.writing("CASE.OPEN");
        validator.check(req);
        LockedOrder order = orders.lock(cases.orderOf(caseId));
        var c = cases.lock(caseId);
        if (!actor.id().equals(c.buyerId())) throw Failure.missing();
        if (!c.status().equals("AWAITING_RETURN")) throw Failure.conflict("INVALID_STATE", "Hồ sơ không ở bước chờ trả hàng.");
        if ("SHIPPED_BACK".equals(c.returnStatus()) || "RECEIVED".equals(c.returnStatus())) return detailFor(caseId, access.actor());
        cases.advanceReturn(caseId, "REQUESTED", "SHIPPED_BACK", req.text());
        cases.addNote(caseId, actor.id(), "BUYER", "Đã gửi trả hàng: " + req.text());
        notifier.notify(order.sellerId(), "RETURN_SHIPPED", "CASE", caseId, "Người mua đã gửi trả hàng đơn " + c.orderNumber(), "Khi nhận được hàng hãy xác nhận trong hồ sơ; nhân viên sẽ kiểm tra và quyết định hoàn tiền.", "return-shipped:" + caseId + ":seller");
        return detailFor(caseId, access.actor());
    }

    public List<Summary> sellerCases() { return cases.ofParty(access.require("CASE.RESPOND").id(), "seller", null); }

    public List<Summary> buyerCases() { return cases.ofParty(access.require("CASE.OPEN").id(), "buyer", null); }

    public List<Summary> ofOrder(UUID orderId) {
        var actor = access.actor();
        UUID[] parties = orders.partiesOf(orderId);
        if (actor.id().equals(parties[0])) return cases.ofParty(actor.id(), "buyer", orderId);
        if (actor.id().equals(parties[1])) return cases.ofParty(actor.id(), "seller", orderId);
        throw Failure.missing();
    }

    @Transactional
    public Detail respond(UUID caseId, Statement req) {
        var actor = access.writing("CASE.RESPOND");
        validator.check(req);
        orders.lock(cases.orderOf(caseId));
        var c = cases.lock(caseId);
        if (!actor.id().equals(c.sellerId())) throw Failure.missing();
        if (c.status().equals("RESOLVED")) throw Failure.conflict("CASE_RESOLVED", "Hồ sơ đã được xử lý xong.");
        attach(caseId, actor.id(), req);
        cases.recordSellerResponse(caseId, req.text());
        cases.addNote(caseId, actor.id(), "SELLER", req.text());
        audit.record("case-seller-response:" + caseId + ":" + UUID.randomUUID(), actor.id(), "CASE.SELLER_RESPONDED", c.caseType() + " · " + caseId,
            AuditRef.order(c.orderId(), null, null).because("Người bán phản hồi"));
        if (c.assignedTo() != null) notifier.notify(c.assignedTo(), "CASE_SELLER_RESPONDED", "CASE", caseId, "Người bán đã phản hồi hồ sơ " + c.orderNumber(), req.text(), "case-seller-response:" + caseId + ":" + c.version());
        return detailFor(caseId, access.actor());
    }

    /** Photos sent with a statement must be the sender's own uploads; a case keeps at most 12. */
    private void attach(UUID caseId, UUID by, Statement req) {
        if (req.evidence().isEmpty()) return;
        if (cases.evidenceCount(caseId) + req.evidence().size() > 12) throw Failure.conflict("EVIDENCE_LIMIT", "Mỗi hồ sơ tối đa 12 ảnh bằng chứng.");
        for (String ref : req.evidence()) {
            if (!media.usableBy(ref, by)) throw Failure.invalid("Ảnh bằng chứng phải là ảnh bạn đã tải lên.");
            cases.addEvidence(caseId, by, ref);
        }
    }

    /** A photo the seller attaches to a case they are a party of. */
    @Transactional
    public String uploadSellerEvidence(UUID caseId, byte[] bytes) {
        var actor = access.writing("CASE.RESPOND");
        var c = cases.find(caseId);
        if (!actor.id().equals(c.sellerId())) throw Failure.missing();
        return media.uploadFor(actor.id(), bytes);
    }

    /** The case as its own buyer or seller sees it: both sides' statements and photos, never the staff notes. */
    public Detail mine(UUID caseId) {
        var actor = access.actor();
        var c = cases.find(caseId);
        if (!actor.id().equals(c.buyerId()) && !actor.id().equals(c.sellerId())) throw Failure.missing();
        return detailFor(caseId, actor);
    }

    @Transactional
    public Detail acceptCancel(UUID caseId, Statement req) {
        var actor = access.writing("CASE.RESPOND");
        validator.check(req);
        LockedOrder order = orders.lock(cases.orderOf(caseId));
        var c = cases.lock(caseId);
        if (!actor.id().equals(c.sellerId())) throw Failure.missing();
        if (!c.caseType().equals("CANCEL_REQUEST")) throw Failure.conflict("INVALID_STATE", "Chỉ chấp nhận được yêu cầu hủy đơn.");
        if (c.status().equals("RESOLVED")) throw Failure.conflict("CASE_RESOLVED", "Hồ sơ đã được xử lý xong.");
        execute(c, order, "APPROVE_CANCEL", "Người bán chấp nhận hủy: " + req.text(), actor.id());
        cases.addNote(caseId, actor.id(), "SELLER", "Chấp nhận hủy đơn: " + req.text());
        return detailFor(caseId, access.actor());
    }

    @Transactional
    public Detail returnReceived(UUID caseId, Statement req) {
        var actor = access.writing("CASE.RESPOND");
        validator.check(req);
        orders.lock(cases.orderOf(caseId));
        var c = cases.lock(caseId);
        if (!actor.id().equals(c.sellerId())) throw Failure.missing();
        if (!c.status().equals("AWAITING_RETURN")) throw Failure.conflict("INVALID_STATE", "Hồ sơ không ở bước chờ trả hàng.");
        if ("RECEIVED".equals(c.returnStatus())) return detailFor(caseId, access.actor());
        if (!"SHIPPED_BACK".equals(c.returnStatus())) throw Failure.conflict("RETURN_NOT_SHIPPED", "Người mua chưa xác nhận đã gửi trả hàng.");
        cases.advanceReturn(caseId, "SHIPPED_BACK", "RECEIVED", req.text());
        cases.addNote(caseId, actor.id(), "SELLER", "Đã nhận hàng trả về: " + req.text());
        if (c.assignedTo() != null) notifier.notify(c.assignedTo(), "RETURN_RECEIVED", "CASE", caseId, "Người bán đã nhận hàng trả — cần kiểm tra", "Hồ sơ " + c.orderNumber() + ": hãy quyết định chấp nhận hay từ chối việc trả hàng.", "return-received:" + caseId);
        return detailFor(caseId, access.actor());
    }

    public List<Summary> queue(String state, String type, String owner, int page, int size, UUID caseId) {
        var actor = requireStaff();
        if (!Set.of("active", "all", "OPEN", "IN_REVIEW", "AWAITING_RETURN", "RESOLVED").contains(state) || !Set.of("any", "mine", "unassigned").contains(owner) || page < 0 || page > 10000 || size < 1 || size > 100
            || (type != null && !Set.of("COMPLAINT", "CANCEL_REQUEST", "DELIVERY_FAILURE", "SELLER_OVERDUE", "SELLER_UNAVAILABLE").contains(type))) throw Failure.invalid("Bộ lọc không hợp lệ.");
        return cases.queue(actor.id(), state, type, owner, page, size, caseId);
    }

    public Detail detail(UUID caseId) {
        var actor = requireStaff();
        var c = cases.find(caseId);
        if (!canHandle(actor, c)) throw Failure.missing();
        return detailFor(caseId, actor);
    }

    @Transactional
    public Detail claim(UUID caseId) {
        var actor = access.writing("CASE.HANDLE");
        orders.lock(cases.orderOf(caseId));
        var c = cases.lock(caseId);
        if (actor.id().equals(c.buyerId()) || actor.id().equals(c.sellerId())) throw Failure.conflict("CONFLICT_OF_INTEREST", "Bạn là một bên của đơn này nên không được xử lý hồ sơ.");
        if (c.status().equals("RESOLVED")) throw Failure.conflict("CASE_RESOLVED", "Hồ sơ đã được xử lý xong.");
        if (actor.id().equals(c.assignedTo())) return detailFor(caseId, access.actor());
        if (cases.claim(caseId, actor.id()) == 0) throw Failure.conflict("CASE_TAKEN", "Hồ sơ đã có người nhận xử lý.");
        String claimedStatus = c.status().equals("OPEN") ? "IN_REVIEW" : c.status();
        audit.record("case-claim:" + caseId, actor.id(), "CASE.CLAIMED", c.caseType() + " · " + caseId,
            AuditRef.order(c.orderId(), c.status(), claimedStatus).because("Nhân viên nhận xử lý hồ sơ"));
        notifier.notify(c.buyerId(), "CASE_IN_REVIEW", "CASE", caseId, "Nhân viên đã tiếp nhận hồ sơ đơn " + c.orderNumber(), "Hồ sơ của bạn đang được xem xét.", "case-claim:" + caseId + ":buyer");
        return detailFor(caseId, access.actor());
    }

    @Transactional
    public Detail addNote(UUID caseId, Statement req) {
        var actor = access.writing("CASE.HANDLE");
        validator.check(req);
        orders.lock(cases.orderOf(caseId));
        var c = cases.lock(caseId);
        if (!canHandle(actor, c)) throw Failure.missing();
        if (c.status().equals("RESOLVED")) throw Failure.conflict("CASE_RESOLVED", "Hồ sơ đã được xử lý xong.");
        cases.addNote(caseId, actor.id(), "STAFF", req.text());
        return detailFor(caseId, access.actor());
    }

    @Transactional
    public Detail decide(UUID caseId, Decision req) {
        var actor = access.writing("CASE.HANDLE");
        validator.check(req);
        LockedOrder order = orders.lock(cases.orderOf(caseId));
        var c = cases.lock(caseId);
        if (!canHandle(actor, c)) throw Failure.missing();
        if (actor.id().equals(c.buyerId()) || actor.id().equals(c.sellerId())) throw Failure.conflict("CONFLICT_OF_INTEREST", "Bạn là một bên của đơn này nên không được quyết định hồ sơ.");
        if (c.status().equals("RESOLVED")) {
            if (req.decision().equals(c.decision())) return detailFor(caseId, access.actor());
            throw Failure.conflict("CASE_RESOLVED", "Hồ sơ đã được xử lý xong.");
        }
        if (!allowedDecisions(c).contains(req.decision())) throw Failure.conflict("DECISION_NOT_ALLOWED", "Quyết định này không phù hợp với loại hồ sơ hoặc giai đoạn hiện tại.");
        cases.addNote(caseId, actor.id(), "STAFF", "Quyết định " + req.decision() + ": " + req.note());
        execute(c, order, req.decision(), req.note(), actor.id());
        return detailFor(caseId, access.actor());
    }

    public void openSystemCase(UUID orderId, String type, String summary) {
        UUID id = cases.insertOnce(orderId, type, summary, Instant.now().plus(STAFF_HOURS, ChronoUnit.HOURS));
        if (id == null) return;
        audit.record("case-open:" + id, null, "CASE.OPENED", type + " · " + id,
            AuditRef.order(orderId, null, "OPEN").because(summary));
        UUID[] parties = orders.partiesOf(orderId);
        notifier.notify(parties[0], "CASE_OPENED", "CASE", id, "Đơn của bạn đang được nhân viên xem xét", summary, "case-open:" + id + ":buyer");
        notifier.notify(parties[1], "CASE_OPENED", "CASE", id, "Có hồ sơ cần xử lý trên đơn của bạn", summary, "case-open:" + id + ":seller");
    }

    private final java.util.concurrent.atomic.AtomicReference<Instant> lastReminders = new java.util.concurrent.atomic.AtomicReference<>(Instant.EPOCH);

    /** Every few minutes: tells a seller who has not answered a complaint or cancel request after 24 hours, and the staff member whose case passed its 48 hour deadline. Each reminder is sent once. */
    @Transactional
    public int sendReminders() {
        Instant now = Instant.now(), last = lastReminders.get();
        if (now.isBefore(last.plusSeconds(reminderEverySeconds)) || !lastReminders.compareAndSet(last, now)) return 0;
        int sent = 0;
        for (CaseRecord c : cases.unansweredBySeller(reminderHours)) {
            notifier.notify(c.sellerId(), "CASE_SELLER_REMINDER", "CASE", c.id(), "Bạn chưa phản hồi hồ sơ đơn " + c.orderNumber(), "Hồ sơ đã mở hơn " + reminderHours + " giờ. Hãy phản hồi (kèm ảnh nếu có) để nhân viên có đủ thông tin quyết định đúng hạn.", "case-remind-seller:" + c.id());
            sent++;
        }
        for (CaseRecord c : cases.overdueAssigned()) {
            notifier.notify(c.assignedTo(), "CASE_OVERDUE", "CASE", c.id(), "Hồ sơ đơn " + c.orderNumber() + " đã quá hạn xử lý", "Hồ sơ vượt hạn 48 giờ kể từ khi mở. Hãy quyết định hoặc ghi chú lý do cần thêm thời gian.", "case-overdue:" + c.id());
            sent++;
        }
        return sent;
    }

    @Transactional
    public void openSellerProblemCases() {
        for (SellerProblem problem : orders.sellerProblems()) openSystemCase(problem.orderId(), problem.caseType(), problem.summary());
    }

    private Actor requireStaff() {
        var actor = access.actor();
        if (!access.permitted(actor.id(), "CASE.HANDLE") && !access.permitted(actor.id(), "CASE.MANAGE_ALL")) throw new Failure(403, "PERMISSION_DENIED", "Bạn không có quyền thực hiện thao tác này.");
        return actor;
    }

    private boolean canHandle(Actor actor, CaseRecord c) { return actor.id().equals(c.assignedTo()) || access.permitted(actor.id(), "CASE.MANAGE_ALL"); }

    static List<String> allowedDecisions(CaseRecord c) {
        if (c.status().equals("RESOLVED")) return List.of();
        return switch (c.caseType()) {
            case "COMPLAINT" -> c.status().equals("AWAITING_RETURN") ? ("RECEIVED".equals(c.returnStatus()) ? List.of("ACCEPT_RETURN", "REJECT_RETURN") : List.of("REJECT_RETURN")) : List.of("REJECT", "REFUND_NO_RETURN", "REQUIRE_RETURN");
            case "CANCEL_REQUEST" -> List.of("APPROVE_CANCEL", "REJECT_CANCEL");
            case "DELIVERY_FAILURE" -> List.of("CONFIRM_RETURNED_REFUND", "REFUND_NOT_RETURNED");
            case "SELLER_OVERDUE" -> List.of("CANCEL_AND_REFUND", "EXTEND_HANDOFF");
            case "SELLER_UNAVAILABLE" -> List.of("CANCEL_AND_REFUND");
            default -> List.of();
        };
    }

    private void execute(CaseRecord c, LockedOrder order, String decision, String note, UUID by) {
        UUID orderId = c.orderId();
        var head = orders.headline(orderId);
        switch (decision) {
            case "REQUIRE_RETURN" -> {
                cases.requireReturn(c.id());
                notifier.notify(c.buyerId(), "RETURN_REQUIRED", "CASE", c.id(), "Cần gửi trả hàng đơn " + head.orderNumber(), "Hãy gửi hàng về địa chỉ: " + cases.brief(orderId).returnAddress() + ". Sau khi người bán nhận và nhân viên kiểm tra, bạn sẽ được hoàn tiền.", "return-required:" + c.id());
                audit.record("case-decision:" + c.id() + ":" + decision, by, "CASE.DECISION", decision + " · " + c.id(),
                    AuditRef.order(orderId, c.status(), "AWAITING_RETURN").because(note));
                return;
            }
            case "REJECT", "REJECT_CANCEL", "REJECT_RETURN" -> { }
            case "REFUND_NO_RETURN" -> refunds.requestFullRefund(order, "COMPLAINT", c.id(), by, note);
            case "ACCEPT_RETURN" -> {
                orders.restockLocked(order, "Accepted return for case " + c.id());
                refunds.requestFullRefund(order, "COMPLAINT", c.id(), by, note);
            }
            case "APPROVE_CANCEL" -> {
                orders.cancelPaidLocked(order, "Hủy đơn đã trả tiền theo yêu cầu: " + note, by);
                refunds.requestFullRefund(order, "ORDER_CANCELLED", c.id(), by, note);
            }
            case "CONFIRM_RETURNED_REFUND" -> {
                orders.restockLocked(order, "Delivery failed, parcel returned (case " + c.id() + ")");
                refunds.requestFullRefund(order, "DELIVERY_FAILED", c.id(), by, note);
            }
            case "REFUND_NOT_RETURNED" -> refunds.requestFullRefund(order, "DELIVERY_FAILED", c.id(), by, note);
            case "CANCEL_AND_REFUND" -> {
                orders.cancelPaidLocked(order, "Người bán không thể thực hiện đơn: " + note, by);
                refunds.requestFullRefund(order, "SELLER_UNAVAILABLE", c.id(), by, note);
            }
            case "EXTEND_HANDOFF" -> {
                if (!orders.extendHandoffLocked(order)) throw Failure.conflict("INVALID_STATE", "Đơn không còn ở trạng thái chờ bàn giao.");
            }
            default -> throw Failure.invalid("Quyết định không hợp lệ.");
        }
        cases.resolve(c.id(), decision, note, by);
        audit.record("case-decision:" + c.id() + ":" + decision, by, "CASE.DECISION", decision + " · " + c.id(),
            AuditRef.order(orderId, c.status(), "RESOLVED").because(note));
        String outcome = switch (decision) {
            case "REJECT", "REJECT_CANCEL", "REJECT_RETURN" -> "Yêu cầu của bạn không được chấp nhận. Lý do: " + note;
            case "APPROVE_CANCEL", "CANCEL_AND_REFUND" -> "Đơn đã được hủy. Vì hàng chưa giao, tiền được hoàn tự động trong ít phút, không cần chờ ai duyệt.";
            case "EXTEND_HANDOFF" -> "Người bán được gia hạn thêm thời gian bàn giao.";
            default -> "Khoản hoàn tiền đã được ghi nhận và đang chờ quản trị viên duyệt.";
        };
        notifier.notify(c.buyerId(), "CASE_RESOLVED", "CASE", c.id(), "Hồ sơ đơn " + head.orderNumber() + " đã có kết quả", outcome, "case-resolved:" + c.id() + ":buyer");
        notifier.notify(c.sellerId(), "CASE_RESOLVED", "CASE", c.id(), "Hồ sơ đơn " + head.orderNumber() + " đã có kết quả", "Quyết định: " + decision + ". " + note, "case-resolved:" + c.id() + ":seller");
    }

    private Detail detailFor(UUID caseId, Actor viewer) {
        var c = cases.find(caseId);
        boolean staff = viewer.id().equals(c.assignedTo()) || access.permitted(viewer.id(), "CASE.MANAGE_ALL") || access.permitted(viewer.id(), "CASE.HANDLE");
        boolean party = viewer.id().equals(c.buyerId()) || viewer.id().equals(c.sellerId());
        if (!party && !(staff && canHandle(viewer, c))) throw Failure.missing();
        boolean overdue = c.dueAt() != null && c.dueAt().isBefore(Instant.now()) && !c.status().equals("RESOLVED");
        var header = new Summary(c.id(), c.orderId(), c.orderNumber(), c.caseType(), c.status(), c.summary(), c.openedAt(), c.dueAt(), overdue, c.assignedTo() != null, viewer.id().equals(c.assignedTo()), c.decision(), c.returnStatus());
        boolean showStaffNotes = !party && staff;
        List<String> allowed = !party && staff ? allowedDecisions(c) : List.of();
        return new Detail(header, c.complaintKind(), c.detail(), c.sellerResponse(), c.sellerRespondedAt(), c.assigneeName(), c.assignedAt(), c.returnNote(), c.returnUpdatedAt(), c.decisionNote(), c.decidedAt(),
            cases.brief(c.orderId()), cases.notes(caseId, showStaffNotes), cases.evidence(caseId), cases.refunds(caseId), allowed);
    }
}
