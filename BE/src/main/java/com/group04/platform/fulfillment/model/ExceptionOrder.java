package com.group04.platform.fulfillment.model;

import java.util.UUID;

public record ExceptionOrder(UUID id, String orderNumber, String status, String paymentReviewStatus, String deliveryStatus, String requestStatus, String paymentStatus, UUID paymentId, UUID shipmentId) {}
