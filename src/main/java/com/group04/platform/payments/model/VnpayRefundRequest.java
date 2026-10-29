package com.group04.platform.payments.model;

/** The request to the VNPAY refund API of one refund, stored before it is sent. `orderInfo` carries the unique request id and must come back unchanged in VNPAY's answer. */
public record VnpayRefundRequest(String requestId, String transactionType, String reference, long amount, String originalTransactionNo, String originalTransactionDate, String createdBy, String createDate, String orderInfo) {}
