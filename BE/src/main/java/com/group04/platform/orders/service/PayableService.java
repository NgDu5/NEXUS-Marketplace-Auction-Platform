package com.group04.platform.orders.service;

import com.group04.platform.orders.dto.PayableResponses.Payable;
import com.group04.platform.orders.repository.PayableRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.auth.Access;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class PayableService {
    private final PayableRepository payables;
    private final Access access;

    private final SellerProgramService program;
    private final long holdDaySeconds;

    PayableService(PayableRepository payables, Access access, SellerProgramService program, @Value("${nexus.marketplace.hold-day-seconds:86400}") long holdDaySeconds) {
        this.payables = payables; this.access = access; this.program = program; this.holdDaySeconds = holdDaySeconds;
    }

    /** Called when an order completes: the seller's trust level decides how many extra days the money waits before it can be released. */
    boolean recordFor(UUID order, UUID seller) { return payables.recordFor(order, program.extraHoldDays(seller) * holdDaySeconds); }

    List<UUID> missingPayables() { return payables.missingPayables(); }

    public List<Payable> mine() { return payables.ofSeller(access.require("PAYABLE.VIEW").id()); }

    public List<Payable> all(String status) {
        access.require("PAYOUT.APPROVE");
        if (status != null && !Set.of("PENDING", "PAID_OUT").contains(status)) throw Failure.invalid("Trạng thái khoản phải trả không hợp lệ.");
        return payables.all(status);
    }
}
