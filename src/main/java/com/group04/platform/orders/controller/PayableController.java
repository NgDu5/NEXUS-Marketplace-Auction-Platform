package com.group04.platform.orders.controller;

import com.group04.platform.orders.service.PayableService;
import com.group04.platform.orders.dto.PayableResponses.Payable;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Khoản thanh toán cho người bán")
@RestController
@RequestMapping("/api/v1")
class PayableController {
    private final PayableService payables;

    PayableController(PayableService payables) { this.payables = payables; }

    @GetMapping("/seller/payables") List<Payable> mine() { return payables.mine(); }

    @GetMapping("/admin/payables") List<Payable> all(@RequestParam(required = false) String status) { return payables.all(status); }

}
