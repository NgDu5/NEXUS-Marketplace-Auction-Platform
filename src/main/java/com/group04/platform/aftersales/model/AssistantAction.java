package com.group04.platform.aftersales.model;

import java.time.Instant;
import java.util.UUID;

/** Something the assistant offered to do for a user. {@code params} is the JSON the action runs with; the user confirms or dismisses it, once, before {@code expiresAt}. */
public record AssistantAction(UUID id, UUID userId, String kind, String params, String summary, String state, String result, String resultLink, Instant createdAt, Instant expiresAt) {
    public boolean pending() { return "PROPOSED".equals(state); }
}
