package com.group04.platform.reputation.model;

import java.time.Instant;
import java.util.UUID;

public record Violation(UUID id, Instant createdAt) {}
