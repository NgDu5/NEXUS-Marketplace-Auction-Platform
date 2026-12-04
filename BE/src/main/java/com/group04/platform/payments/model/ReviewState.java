package com.group04.platform.payments.model;

import java.time.Instant;
import java.util.UUID;

public record ReviewState(String status, String reason, Instant openedAt, Instant resolvedAt, UUID resolvedBy, String resolution, String note) {}
