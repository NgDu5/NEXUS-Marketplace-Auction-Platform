package com.group04.platform.orders.model;

import java.util.UUID;

public record SellerProblem(UUID orderId, String caseType, String summary) {}
