package com.group04.platform.orders.service;

import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.orders.dto.SellerFundsResponses.Overview;
import com.group04.platform.orders.repository.OrderRepository;
import com.group04.platform.orders.repository.SellerFundsRepository;
import com.group04.platform.orders.repository.SellerFundsRepository.Balances;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.auth.Access;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@org.springframework.modulith.NamedInterface("api")
public class SellerFundsService {
    private final SellerFundsRepository funds;
    private final OrderRepository orders;
    private final Access access;
    private final AuditLog audit;
    private final Notifier notifier;

    SellerFundsService(SellerFundsRepository funds, OrderRepository orders, Access access, AuditLog audit, Notifier notifier) {
        this.funds = funds; this.orders = orders; this.access = access; this.audit = audit; this.notifier = notifier;
    }

    public List<UUID> dueForRelease() { return funds.unreleasedPayables(); }

    @Transactional
    public void release(UUID payable) {
        UUID orderId = funds.orderOfUnreleased(payable);
        if (orderId == null) return;
        orders.lock(orderId);
        var due = funds.lockUnreleased(payable);
        if (due == null || funds.holdReason(orderId) != null) return;
        long refund = funds.refundedAmount(orderId);
        long released = Math.max(due.net() - refund, 0);
        if (released > 0) {
            Balances before = funds.lockFunds(due.sellerId());
            Balances after = new Balances(before.available() + released, before.withdrawing(), before.withdrawn());
            funds.markReleased(payable, refund, released);
            if (funds.addLedger(due.sellerId(), "ORDER_RELEASE", released, orderId, null, "release:" + orderId, after)) {
                funds.setFunds(due.sellerId(), after);
                audit.record("seller-release:" + orderId, null, "SELLER_FUNDS.RELEASED", "Net " + released + " VND released to the available balance (gross " + due.goods() + ", fee " + due.fee() + ", refund " + refund + ")");
                notifier.notify(due.sellerId(), "SELLER_FUNDS_RELEASED", "ORDER", orderId, "Tiền đơn hàng đã khả dụng", "Số tiền " + released + " ₫ (sau phí nền tảng) đã vào số dư khả dụng và có thể rút (mô phỏng).", "seller-release:" + orderId);
            }
        } else funds.markReleased(payable, refund, 0);
    }

    public Overview mine() {
        var seller = access.require("PAYABLE.VIEW").id();
        return new Overview(funds.funds(seller), funds.ledger(seller, 50));
    }
}
