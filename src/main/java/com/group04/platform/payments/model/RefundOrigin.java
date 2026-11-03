package com.group04.platform.payments.model;

import java.time.Instant;

/** The captured money a refund gives back: the VNPAY reference and transaction number, when the payment was created, how much was captured and in which mode. */
public record RefundOrigin(String reference, Instant initiatedAt, String providerMode, String transactionNo, long capturedAmount, String orderNumber) {}
