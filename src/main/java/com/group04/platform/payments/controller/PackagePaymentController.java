package com.group04.platform.payments.controller;

import com.group04.platform.payments.service.PackagePaymentService;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.Map;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

@Tag(name = "Chương trình người bán: cấp tin cậy, gói VIP/Pro, xác minh")
@RestController
@RequestMapping("/api/v1")
class PackagePaymentController {
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    record CheckoutView(String id, String status, String paymentUrl) {}

    private final PackagePaymentService packages;

    PackagePaymentController(PackagePaymentService packages) { this.packages = packages; }

    @PostMapping("/seller/program/packages/vnpay")
    CheckoutView pay(@RequestHeader("Idempotency-Key") String key, @RequestBody Map<String, String> body) {
        var checkout = packages.start(key, body.get("code"));
        return new CheckoutView(checkout.id().toString(), checkout.status(), checkout.paymentUrl());
    }
}
