package com.group04.platform.payments.controller;

import com.group04.platform.payments.service.PaymentService;
import com.group04.platform.payments.service.RefundService;
import com.group04.platform.payments.dto.PaymentResponses.RefundRow;
import com.group04.platform.payments.dto.ManualClosureRequest;
import com.group04.platform.payments.dto.OutcomeRequest;
import com.group04.platform.payments.dto.PaymentResponses.EventResult;
import com.group04.platform.payments.dto.PaymentResponses.ReturnCheck;
import com.group04.platform.payments.dto.PaymentResponses.ReviewDetail;
import com.group04.platform.payments.dto.PaymentResponses.ReviewResolved;
import com.group04.platform.payments.dto.PaymentResponses.Started;
import com.group04.platform.payments.dto.ReviewResolveRequest;
import com.group04.platform.payments.dto.WalletDtos.StartPaymentRequest;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Thanh toán đơn hàng và hoàn tiền")
@RestController
@RequestMapping("/api/v1")
class PaymentController {
    private final PaymentService payments;

    private final RefundService refunds;

    PaymentController(PaymentService payments, RefundService refunds) { this.payments = payments; this.refunds = refunds; }

    @GetMapping("/operations/refunds") List<RefundRow> refundList(@RequestParam(required = false) String status) { return refunds.list(status); }

    @PostMapping("/operations/refunds/{id}/approve") RefundRow refundApprove(@PathVariable UUID id, @RequestBody(required = false) OutcomeRequest body) { return refunds.approve(id, body); }

    @PostMapping("/operations/refunds/{id}/query") RefundRow refundQuery(@PathVariable UUID id) { return refunds.query(id); }

    @PostMapping("/operations/refunds/{id}/reconcile") RefundRow refundReconcile(@PathVariable UUID id, @RequestBody OutcomeRequest body) { return refunds.reconcile(id, body); }

    @PostMapping("/operations/refunds/{id}/manual-close") RefundRow refundManualClose(@PathVariable UUID id, @RequestBody ManualClosureRequest body) { return refunds.manualClose(id, body); }

    @PostMapping("/orders/{id}/payments")
    Started start(@PathVariable UUID id, @RequestHeader("Idempotency-Key") String key, @RequestBody(required = false) StartPaymentRequest body) { return payments.start(id, key, (body == null ? new StartPaymentRequest(null) : body).method()); }

    @PostMapping("/payments/{id}/resume") Started resume(@PathVariable UUID id) { return payments.resume(id); }

    @PostMapping("/demo/payments/{id}/events") EventResult simulate(@PathVariable UUID id, @RequestBody OutcomeRequest body) { return payments.simulate(id, body); }

    @PostMapping("/demo/payments/{id}/reconcile") EventResult reconcile(@PathVariable UUID id, @RequestBody OutcomeRequest body) { return payments.reconcile(id, body); }

    @GetMapping("/operations/orders/{id}/payment-review") ReviewDetail reviewDetail(@PathVariable UUID id) { return payments.reviewDetail(id); }

    @PostMapping("/operations/orders/{id}/payment-review/resolve") ReviewResolved resolveReview(@PathVariable UUID id, @RequestBody ReviewResolveRequest body) { return payments.resolveReview(id, body); }

    @GetMapping("/integrations/payment/VNPAY/ipn") Map<String, String> vnpayIpn(@RequestParam Map<String, String> params) { return payments.ipn(params); }

    @GetMapping("/integrations/payment/VNPAY/return") ReturnCheck vnpayReturn(@RequestParam Map<String, String> params) { return payments.returnCheck(params); }

    @PostMapping("/integrations/payment/{provider}/callback")
    EventResult callback(@PathVariable String provider, @RequestHeader(value = "X-Demo-Signature", required = false) String signature, @RequestBody Map<String, Object> body) {
        return payments.callback(provider, signature, body);
    }
}
