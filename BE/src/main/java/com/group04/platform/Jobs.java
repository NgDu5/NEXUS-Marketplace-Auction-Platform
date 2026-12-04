package com.group04.platform;

import com.group04.platform.aftersales.service.CaseService;
import com.group04.platform.orders.service.CouponService;
import com.group04.platform.auctions.service.AuctionEventService;
import com.group04.platform.auctions.service.AuctionService;
import com.group04.platform.orders.service.OrderService;
import com.group04.platform.orders.service.SellerFundsService;
import com.group04.platform.orders.service.SellerWithdrawalService;
import com.group04.platform.payments.service.PaymentService;
import com.group04.platform.payments.service.RefundService;
import com.group04.platform.payments.service.WalletService;
import com.group04.platform.payments.service.WalletWithdrawalService;
import java.util.List;
import java.util.UUID;
import java.util.function.Consumer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;

/** Polls durable business work and leaves failed items for a later scheduled tick. */
@Configuration
@EnableScheduling
public class Jobs {
    private static final Logger LOG = LoggerFactory.getLogger(Jobs.class);

    private final AuctionService auctions;
    private final AuctionEventService auctionEvents;
    private final OrderService orders;
    private final PaymentService payments;
    private final WalletService wallets;
    private final com.group04.platform.payments.service.PackagePaymentService packagePayments;
    private final WalletWithdrawalService walletWithdrawals;
    private final CaseService cases;
    private final CouponService coupons;
    private final com.group04.platform.notifications.service.Announcements announcements;
    private final SellerFundsService sellerFunds;
    private final SellerWithdrawalService withdrawals;
    private final RefundService refunds;
    private final com.group04.platform.fulfillment.service.ShipmentService shipments;
    private final boolean enabled;

    Jobs(AuctionService auctions, AuctionEventService auctionEvents, OrderService orders, PaymentService payments, WalletService wallets, WalletWithdrawalService walletWithdrawals, CaseService cases, CouponService coupons, com.group04.platform.notifications.service.Announcements announcements, SellerFundsService sellerFunds, SellerWithdrawalService withdrawals, RefundService refunds, com.group04.platform.fulfillment.service.ShipmentService shipments, com.group04.platform.payments.service.PackagePaymentService packagePayments, @Value("${nexus.jobs-enabled:true}") boolean enabled) {
        this.shipments = shipments; this.walletWithdrawals = walletWithdrawals; this.packagePayments = packagePayments;
        this.auctions = auctions; this.auctionEvents = auctionEvents; this.orders = orders; this.payments = payments; this.wallets = wallets; this.cases = cases; this.coupons = coupons; this.announcements = announcements; this.sellerFunds = sellerFunds; this.withdrawals = withdrawals; this.refunds = refunds; this.enabled = enabled;
    }

    @Scheduled(fixedDelay = 1000, initialDelay = 5000)
    public void run() {
        if (!enabled) return;
        try { auctionEvents.ensureUpcoming(); }
        catch (Exception e) { LOG.warn("Durable job retry next tick: {} {}", e.getClass().getSimpleName(), detail(e)); }
        each(auctions.dueForAdvance(), auctions::advance);
        each(auctions.dueForRelist(), auctions::relist);
        each(orders.expiredUnpaid(), orders::expire);
        each(auctions.dueForPaymentExpiry(), auctions::markPaymentExpired);
        each(payments.dueForQuery(), payments::queryDue);
        each(wallets.dueTopups(), wallets::queryTopup);
        each(packagePayments.due(), packagePayments::query);
        each(walletWithdrawals.dueWithdrawals(), walletWithdrawals::advance);
        each(refunds.dueForAutoApproval(), refunds::autoApprove);
        each(refunds.dueForQuery(), refunds::queryDue);
        each(orders.dueForAutoComplete(), orders::autoComplete);
        each(orders.dueForPayableRecovery(), orders::recoverPayable);
        each(sellerFunds.dueForRelease(), sellerFunds::release);
        each(withdrawals.dueStuck(), withdrawals::markUnknown);
        each(shipments.dueForCarrierSync(), shipments::syncCarrier);
        each(shipments.dueForDemo(), shipments::demoAdvance);
        try { cases.openSellerProblemCases(); cases.sendReminders(); coupons.grantDue(); coupons.rollStatuses(); announcements.sendDueMail(); }
        catch (Exception e) { LOG.warn("Durable job retry next tick: {} {}", e.getClass().getSimpleName(), detail(e)); }
    }

    private static String detail(Exception e) {
        Throwable t = e;
        while (t.getCause() != null && t.getCause() != t) t = t.getCause();
        String m = String.valueOf(t.getMessage()).replace('\n', ' ');
        return m.length() > 200 ? m.substring(0, 200) : m;
    }

    private void each(List<UUID> ids, Consumer<UUID> step) {
        for (UUID id : ids) {
            try { step.accept(id); }
            catch (Exception e) { LOG.warn("Durable job retry next tick: {} {}", e.getClass().getSimpleName(), detail(e)); }
        }
    }
}
