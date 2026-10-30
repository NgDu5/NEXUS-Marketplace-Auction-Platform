package com.group04.platform.orders.model;

import java.util.UUID;

public record OrderHeadline(UUID id, String orderNumber, String status, String totalAmount) {}
