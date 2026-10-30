package com.group04.platform.payments.model;

import java.util.UUID;

public record LocatedPayment(UUID id, UUID orderId) {}
