package com.group04.platform.orders.controller;

import com.group04.platform.orders.dto.SellerFundsResponses.Overview;
import com.group04.platform.orders.service.SellerFundsService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Số dư người bán")
@RestController
@RequestMapping("/api/v1")
class SellerFundsController {
    private final SellerFundsService funds;

    SellerFundsController(SellerFundsService funds) { this.funds = funds; }

    @GetMapping("/seller/funds") Overview mine() { return funds.mine(); }
}
