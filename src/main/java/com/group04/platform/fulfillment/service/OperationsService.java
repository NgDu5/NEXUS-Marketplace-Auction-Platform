package com.group04.platform.fulfillment.service;

import com.group04.platform.fulfillment.dto.FulfillmentResponses.AuditEntry;
import com.group04.platform.fulfillment.dto.FulfillmentResponses.ExceptionRow;
import com.group04.platform.fulfillment.dto.FulfillmentResponses.OrderEvent;
import com.group04.platform.fulfillment.dto.FulfillmentResponses.ReconciliationPage;
import com.group04.platform.fulfillment.model.AuditRecord;
import com.group04.platform.fulfillment.model.AuditFilter;
import com.group04.platform.fulfillment.model.ExceptionOrder;
import com.group04.platform.fulfillment.model.OrderTimelineEntry;
import com.group04.platform.fulfillment.repository.OperationsRepository;
import com.group04.platform.orders.service.OrderService;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.auth.Access;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class OperationsService {
    private final OperationsRepository operations;
    private final OrderService orders;
    private final Access access;

    OperationsService(OperationsRepository operations, OrderService orders, Access access) { this.operations = operations; this.orders = orders; this.access = access; }

    public List<ExceptionRow> exceptions(int page, int size) {
        access.require("EVENT_LOG.VIEW");
        requirePage(page, size);
        return operations.exceptions(page, size).stream().map(OperationsService::toResponse).toList();
    }

    public ReconciliationPage reconciliation(String kind, String query, int page, int size) {
        var viewer = access.require("EVENT_LOG.VIEW");
        requirePage(page, size);
        String number = query == null ? "" : query.strip();
        if (!Set.of("all", "payment", "shipping", "case").contains(kind) || number.length() > 80) {
            throw Failure.invalid("Bộ lọc đối soát không hợp lệ.");
        }
        boolean manageAll = access.permitted(viewer.id(), "CASE.MANAGE_ALL");
        boolean canHandle = manageAll || access.permitted(viewer.id(), "CASE.HANDLE");
        var rows = operations.reconciliation(viewer.id(), canHandle, manageAll, kind, number, page * size, size + 1);
        boolean hasMore = rows.size() > size;
        return new ReconciliationPage(hasMore ? rows.subList(0, size) : rows, hasMore);
    }

    public List<OrderEvent> orderEvents(UUID orderId) {
        var order = orders.access(orderId, "EVENT_LOG.VIEW");
        return operations.orderEvents(orderId, order.buyerId(), order.sellerId(), order.auctionId()).stream().map(OperationsService::toResponse).toList();
    }

    public List<AuditEntry> audit(AuditFilter filter, int page, int size) {
        access.require("AUDIT_LOG.VIEW");
        requirePage(page, size);
        if ((filter.action() != null && filter.action().length() > 100)
            || (filter.q() != null && filter.q().length() > 200)
            || (filter.actor() != null && !Set.of("USER", "SYSTEM").contains(filter.actor()))
            || (filter.scopes() != null && filter.scopes().length() > 400)
            || (filter.labelActions() != null && filter.labelActions().length() > 4000)
            || (filter.since() != null && filter.until() != null && filter.since().isAfter(filter.until()))) {
            throw Failure.invalid("Bộ lọc nhật ký không hợp lệ.");
        }
        return operations.audit(filter, page, size).stream().map(OperationsService::toResponse).toList();
    }

    private static ExceptionRow toResponse(ExceptionOrder o) { return new ExceptionRow(o.id(), o.orderNumber(), o.status(), o.paymentReviewStatus(), o.deliveryStatus(), o.requestStatus(), o.paymentStatus(), o.paymentId(), o.shipmentId()); }

    private static OrderEvent toResponse(OrderTimelineEntry e) { return new OrderEvent(e.id(), e.action(), e.oldState(), e.newState(), e.reason(), e.occurredAt(), e.actorKind(), e.actorRole(), e.paymentEvent(), e.shipmentEvent(), e.auctionEvent()); }

    private static AuditEntry toResponse(AuditRecord a) {
        return new AuditEntry(a.id(), a.action(), a.actorId(), a.actorKind(), a.oldState(), a.newState(), a.occurredAt(), a.details(),
            a.reason(), a.productId(), a.orderId(), a.paymentId(), a.auctionId(), a.shipmentId(), a.actorName(), a.orderNumber());
    }

    private static void requirePage(int page, int size) {
        if (page < 0 || page > 100000 || size < 1 || size > 200) throw Failure.invalid("Phân trang không hợp lệ.");
    }
}
