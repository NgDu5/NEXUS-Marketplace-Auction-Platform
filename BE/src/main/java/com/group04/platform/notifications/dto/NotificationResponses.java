package com.group04.platform.notifications.dto;

import java.time.Instant;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class NotificationResponses {
    private NotificationResponses() {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Item(UUID id, String kind, String entityType, UUID entityId, String title, String body, Instant createdAt, Instant readAt) {}

    /** A line of the running banner at the top of the site. */
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Announcement(UUID id, String kind, String message, Instant createdAt, Instant expiresAt) {}

    public record Count(int unread) {}

    public record Marked(int updated) {}
}
