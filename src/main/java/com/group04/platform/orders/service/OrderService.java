package com.group04.platform.orders.service;


import com.group04.platform.inventory.service.InventoryService;
import com.group04.platform.catalog.service.DossierService;
import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.orders.dto.OrderResponses.InvoiceDetail;
import com.group04.platform.orders.dto.OrderResponses.OrderDetail;
import com.group04.platform.orders.dto.OrderResponses.OrderRow;
import com.group04.platform.orders.dto.OrderResponses.OrderSummary;
import com.group04.platform.orders.model.LockedOrder;
import com.group04.platform.orders.model.OrderAccess;
import com.group04.platform.orders.model.OrderHeadline;
import com.group04.platform.orders.model.SellerProblem;
import com.group04.platform.orders.model.ShipmentView;
import com.group04.platform.orders.repository.OrderRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.audit.AuditRef;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.integration.payment.PaymentMode;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@org.springframework.modulith.NamedInterface("api")
public class OrderService {
    private final OrderRepository orders;
    private final InventoryService inventory;
    private final Access access;
    private final AuditLog audit;

    private final Notifier notifier;
    private final PayableService payables;
    private final PayoutControlService payoutControl;
    private final PaymentMode mode;
    private final DossierService dossiers;

    OrderService(OrderRepository orders, InventoryService inventory, Access access, AuditLog audit, Notifier notifier, PayableService payables, PaymentMode mode, @org.springframework.context.annotation.Lazy PayoutControlService payoutControl, DossierService dossiers) {
        this.dossiers = dossiers;
        this.payoutControl = payoutControl;
        this.mode = mode; this.orders = orders; this.inventory = inventory; this.access = access; this.audit = audit; this.notifier = notifier; this.payables = payables;
    }

    public List<OrderSummary> list(String view, String q, String status, int page, int size) {
        var actor = access.require("ORDER.LIST");
        if (page < 0 || page > 100000 || size < 1 || size > 100 || (q != null && q.length() > 200)
            || (status != null && !java.util.Set.of("AWAITING_PAYMENT", "PAID", "PREPARING", "IN_DELIVERY", "DELIVERED", "COMPLETED", "CANCELLED", "REFUNDED").contains(status))) throw Failure.invalid("Bộ lọc không hợp lệ.");
        String text = q == null || q.isBlank() ? null : q.strip();
        return switch (view) {
            case "buy" -> orders.summaries("buyer", actor.id(), text, status, page, size);
            case "sell" -> orders.summaries("seller", actor.id(), text, status, page, size);
            case "operations" -> {
                if (!access.permitted(actor.id(), "ORDER.VIEW_ALL")) throw new Failure(403, "PERMISSION_DENIED", "Không có quyền xem toàn bộ đơn hàng.");
                yield orders.summaries("all", actor.id(), text, status, page, size);
            }
            default -> orders.summaries("either", actor.id(), text, status, page, size);
        };
    }

    public OrderDetail detail(UUID id) {
        var actor = access.require("ORDER.VIEW");
        var row = orders.row(id);
        boolean party = actor.id().equals(row.buyerId()) || actor.id().equals(row.sellerId());
        boolean full = party || access.permitted(actor.id(), "ORDER.VIEW_ALL") || orders.hasAssignedCase(id, actor.id());
        if (!full && !isOperations(actor.id())) throw Failure.missing();
        return new OrderDetail(full ? row : row.withoutRecipient(), orders.items(id), orders.payments(id), orders.shipment(id), orders.invoice(id));
    }

    public InvoiceDetail invoice(UUID id) {
        visibleRow(id, "INVOICE.VIEW");
        var invoice = orders.invoice(id);
        if (invoice == null) throw Failure.missing();
        return new InvoiceDetail(invoice, orders.invoiceOrder(id), orders.invoiceLines(id));
    }

    public List<tools.jackson.databind.JsonNode> dossierSnapshots(UUID id) {
        var actor = access.require("ORDER.VIEW");
        var row = orders.row(id);
        boolean seller = actor.id().equals(row.sellerId());
        boolean party = seller || actor.id().equals(row.buyerId());
        if (!party && !access.permitted(actor.id(), "ORDER.VIEW_ALL")
            && !orders.hasAssignedCase(id, actor.id()) && !isOperations(actor.id())) throw Failure.missing();
        boolean evidenceAccess = seller || access.permitted(actor.id(), "PRODUCT.MODERATE");
        boolean fullSerialAccess = evidenceAccess || (actor.id().equals(row.buyerId()) && row.paidAt() != null);
        return dossiers.orderSnapshots(id, evidenceAccess, fullSerialAccess);
    }

    public ShipmentView shipment(UUID id) {
        visibleRow(id, "SHIPPING.VIEW_SHIPMENT");
        var shipment = orders.shipment(id);
        if (shipment == null) throw Failure.missing();
        return shipment;
    }

    @Transactional
    public OrderDetail cancel(UUID id) {
        var actor = access.writing("ORDER.CANCEL");
        var order = lock(id);
        boolean buyer = actor.id().equals(order.buyerId());
        if (!buyer && !isOperations(actor.id())) throw Failure.missing();
        if (buyer && order.auctionId() != null) throw Failure.conflict("AUCTION_ORDER_NOT_CANCELLABLE", "Đơn thắng đấu giá không thể tự hủy; hãy thanh toán trước hạn.");
        cancelLocked(order, buyer ? "Buyer cancellation" : "Operations cancellation", actor.id());
        if (buyer) return detail(id);
        var row = orders.row(id);
        return new OrderDetail(row.withoutRecipient(), orders.items(id), orders.payments(id), orders.shipment(id), orders.invoice(id));
    }

    @Transactional
    public void expire(UUID id) {
        var order = lock(id);
        if (order.awaitingPayment() && order.paymentDueAt().isBefore(Instant.now()) && !orders.hasUnresolvedPayment(id, mode.sandbox())) {
            retireLegacySimulations(id);
            cancelLocked(order, "Verified unpaid deadline expired", null);
        }
    }

    /** Sandbox runtime only; the order must be locked by the caller. Closes the old simulator's open attempts (see OrderRepository.retireSimulated) with an audit entry each. */
    public void retireLegacySimulations(UUID orderId) {
        if (!mode.sandbox()) return;
        for (UUID payment : orders.retireSimulated(orderId))
            audit.record("simulation-retired:" + payment, null, "PAYMENT.SIMULATION_RETIRED", "Open attempt of the old simulator closed in the VNPAY sandbox runtime; history kept, no money involved",
                AuditRef.order(orderId, "OPEN", "FAILED").payment(payment).because("SIMULATION_RETIRED: lần thử mô phỏng cũ không còn hiệu lực"));
    }

    public List<UUID> expiredUnpaid() { return orders.expiredUnpaidIds(mode.sandbox()); }

    @Transactional
    public OrderDetail confirmReceipt(UUID id) {
        var actor = access.writing("ORDER.VIEW");
        var order = lock(id);
        if (!actor.id().equals(order.buyerId())) throw Failure.missing();
        if ("COMPLETED".equals(order.status())) return detail(id);
        if (!order.delivered()) throw Failure.conflict("NOT_DELIVERED", "Đơn chưa được giao nên chưa thể xác nhận đã nhận hàng.");
        if (orders.hasOpenComplaint(id)) throw Failure.conflict("COMPLAINT_OPEN", "Đang có khiếu nại cho đơn này; hoàn tất sau khi khiếu nại được xử lý.");
        completeLocked(order, actor.id(), "Buyer confirmed receipt");
        return detail(id);
    }

    @Transactional
    public void autoComplete(UUID id) {
        var order = lock(id);
        if (order.delivered() && order.receiptDueAt() != null && order.receiptDueAt().isBefore(Instant.now()) && !orders.hasOpenComplaint(id)) completeLocked(order, null, "Receipt window elapsed without a complaint");
    }

    public List<UUID> dueForAutoComplete() { return orders.autoCompleteIds(); }

    public List<UUID> dueForPayableRecovery() { return payables.missingPayables(); }

    @Transactional
    public void recoverPayable(UUID id) {
        var order = lock(id);
        if (!"COMPLETED".equals(order.status()) || !payables.recordFor(id, order.sellerId())) return;
        payoutControl.screenCompleted(id, order.sellerId());
        audit.record("payable-recovered:" + id, null, "SELLER_FUNDS.PAYABLE_RECOVERED", "Khôi phục khoản phải trả còn thiếu cho đơn đã hoàn tất",
            AuditRef.order(id, null, "PENDING").because("Đã đối chiếu khoản thanh toán của đơn"));
    }

    private void completeLocked(LockedOrder order, UUID actor, String why) {
        if (orders.markCompleted(order.id()) == 0) return;
        audit.record("complete:" + order.id(), actor, "ORDER.COMPLETED", why, AuditRef.order(order.id(), "DELIVERED", "COMPLETED").because(why));
        payables.recordFor(order.id(), order.sellerId());
        payoutControl.screenCompleted(order.id(), order.sellerId());
        var row = orders.row(order.id());
        notifier.notify(order.sellerId(), "ORDER_COMPLETED", "ORDER", order.id(), "Đơn " + row.orderNumber() + " đã hoàn tất", "Người mua đã nhận hàng (hoặc hết thời hạn khiếu nại). Giao dịch đã hoàn tất.", "order-completed:" + order.id() + ":seller");
        notifier.notify(order.buyerId(), "ORDER_COMPLETED", "ORDER", order.id(), "Đơn " + row.orderNumber() + " đã hoàn tất", "Cảm ơn bạn đã mua hàng. Chứng từ giao dịch đã được lập.", "order-completed:" + order.id() + ":buyer");
    }

    public void cancelPaidLocked(LockedOrder order, String reason, UUID actor) {
        if (!order.paidBeforeHandoff()) throw Failure.conflict("INVALID_STATE", "Chỉ hủy được đơn đã trả tiền khi hàng chưa bàn giao cho vận chuyển.");
        if (orders.handedOver(order.id())) throw Failure.conflict("ALREADY_HANDED_OVER", "Hàng đã bàn giao cho đơn vị vận chuyển; chỉ xử lý qua khiếu nại/trả hàng.");
        if (orders.hasPaymentInDoubt(order.id())) throw Failure.conflict("PAYMENT_UNKNOWN", "Phải đối soát thanh toán trước khi hủy/nhả tồn.");
        String status = order.status();
        inventory.releaseOrderHolds(order.id(), reason);
        orders.markCancelled(order.id(), reason);
        audit.record("cancel-paid:" + order.id(), actor, "ORDER.CANCELLED", reason, AuditRef.order(order.id(), status, "CANCELLED").because(reason));
    }

    public void restockLocked(LockedOrder order, String why) { inventory.restockOrder(order.id(), why); }

    public boolean markRefundedLocked(LockedOrder order, UUID actor, String why) {
        String status = order.status();
        if (orders.markRefunded(order.id()) == 0) return false;
        audit.record("refunded:" + order.id(), actor, "ORDER.REFUNDED", why, AuditRef.order(order.id(), status, "REFUNDED").because(why));
        return true;
    }

    public boolean extendHandoffLocked(LockedOrder order) { return orders.extendHandoff(order.id()) > 0; }

    public List<SellerProblem> sellerProblems() { return orders.sellerProblems(); }

    public UUID[] partiesOf(UUID id) { return orders.parties(id); }

    public OrderHeadline headline(UUID id) {
        var row = orders.row(id);
        return new OrderHeadline(row.id(), row.orderNumber(), row.status(), row.totalAmount());
    }

    public LockedOrder lock(UUID id) { return orders.lock(id); }

    public OrderAccess access(UUID id, String permission) {
        var actor = access.require(permission);
        var row = orders.row(id);
        if (!actor.id().equals(row.buyerId()) && !actor.id().equals(row.sellerId()) && !isOperations(actor.id())) throw Failure.missing();
        return new OrderAccess(row.id(), row.buyerId(), row.sellerId(), row.auctionId());
    }

    public boolean isOperations(UUID user) { return access.permitted(user, "PAYMENT.REVIEW") || access.permitted(user, "AUDIT_LOG.VIEW"); }

    public void markPaid(UUID id) {
        if (orders.statusOf(id).equals("AWAITING_PAYMENT")) {
            inventory.confirmHolds(id);
            orders.markPaid(id);
            var row = orders.row(id);
            notifier.notify(row.buyerId(), "ORDER_PAID", "ORDER", id, "Đã nhận thanh toán đơn " + row.orderNumber(), "Thanh toán đơn " + row.orderNumber() + " đã được xác minh. Người bán sẽ chuẩn bị và giao hàng.", "order-paid:" + id + ":buyer");
            notifier.notify(row.sellerId(), "ORDER_TO_PREPARE", "ORDER", id, "Đơn " + row.orderNumber() + " đã thanh toán", "Đơn " + row.orderNumber() + " đã được thanh toán đủ. Hãy chuẩn bị hàng và tạo vận đơn.", "order-paid:" + id + ":seller");
        }
    }

    public void markPreparing(UUID id) { orders.markPreparing(id); }

    public UUID overdueCancelledOrder(UUID auction) { return orders.findOverdueCancelledByAuction(auction); }
    public boolean verifiedNonPayment(UUID order) { return orders.isVerifiedNonPayment(order); }

    public UUID buyerOf(UUID order) { return orders.parties(order)[0]; }

    public boolean canSee(UUID order, UUID user) {
        if (user == null) return false;
        UUID[] parties = orders.parties(order);
        return user.equals(parties[0]) || user.equals(parties[1]) || isOperations(user);
    }

    private OrderRow visibleRow(UUID id, String permission) {
        var actor = access.require(permission);
        var row = orders.row(id);
        boolean party = actor.id().equals(row.buyerId()) || actor.id().equals(row.sellerId());
        if (!party && !access.permitted(actor.id(), "ORDER.VIEW_ALL") && !orders.hasAssignedCase(id, actor.id())) throw Failure.missing();
        return row;
    }

    private void cancelLocked(LockedOrder order, String reason, UUID actor) {
        if (order.cancelled()) return;
        if (!order.awaitingPayment()) throw Failure.conflict("INVALID_STATE", "MVP chỉ hủy đơn chưa thanh toán.");
        if (!orders.hasMoneyInFlight(order.id(), mode.sandbox())) retireLegacySimulations(order.id());
        if (orders.hasMoneyInFlight(order.id(), mode.sandbox())) throw Failure.conflict("PAYMENT_UNKNOWN", "Phải đối soát thanh toán trước khi hủy/nhả tồn.");
        inventory.releaseOrderHolds(order.id(), reason);
        orders.markCancelled(order.id(), reason);
        audit.record("cancel:" + order.id(), actor, "ORDER.CANCELLED", reason, AuditRef.order(order.id(), "AWAITING_PAYMENT", "CANCELLED").because(reason));
    }
}
