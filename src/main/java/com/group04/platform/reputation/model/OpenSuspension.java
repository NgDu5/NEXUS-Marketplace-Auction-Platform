package com.group04.platform.reputation.model;

import java.time.Instant;
import java.util.UUID;

public record OpenSuspension(UUID id, Instant triggerAt) {}
