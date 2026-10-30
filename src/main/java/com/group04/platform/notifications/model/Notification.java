package com.group04.platform.notifications.model;

import java.time.Instant;
import java.util.UUID;

public record Notification(UUID id, String kind, String entityType, UUID entityId, String title, String body, Instant createdAt, Instant readAt) {}
