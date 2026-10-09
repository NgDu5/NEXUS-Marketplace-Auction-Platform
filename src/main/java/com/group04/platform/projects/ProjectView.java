package com.group04.platform.projects;

import java.time.Instant;
import java.util.UUID;

/** Stable module API. Never expose JPA entities across module boundaries. */
public record ProjectView(UUID id, String name, String status, long version, Instant createdAt) {}
