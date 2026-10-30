package com.group04.platform.orders.service;

import com.group04.platform.orders.dto.PayableResponses.Payable;
import com.group04.platform.orders.repository.PayableRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.auth.Access;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class PayableService {
    private final PayableRepository payables;
    private final Access access;

    PayableService(PayableRepository payables, Access access) { this.payables = payables; this.access = access; }

    void recordFor(UUID order) { payables.recordFor(order); }

    public List<Payable> mine() { return payables.ofSeller(access.require("PAYABLE.VIEW").id()); }

    public List<Payable> all(String status) {
        access.require("PAYOUT.APPROVE");
        if (status != null && !Set.of("PENDING", "PAID_OUT").contains(status)) throw Failure.invalid("Trạng thái khoản phải trả không hợp lệ.");
        return payables.all(status);
    }
}
