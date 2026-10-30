package com.group04.platform.payments.model;

import java.util.UUID;

public record SimulatedAttempt(UUID id, String merchantReference, String requestedAmount) {}
