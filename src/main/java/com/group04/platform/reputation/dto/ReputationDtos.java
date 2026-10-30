package com.group04.platform.reputation.dto;

import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

import static com.group04.platform.platform.validation.Text.strip;

public final class ReputationDtos {
    private ReputationDtos() {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Entry(UUID id, String entryType, UUID orderId, UUID reversesEntryId, int points, int scoreBefore, int scoreAfter, String reason, UUID actorId, Instant createdAt) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Suspension(UUID id, Instant startsAt, Instant blockedUntil, String reason, Instant liftedAt, String liftReason, boolean active) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Overview(UUID userId, int score, int maxScore, int penaltyPoints, List<Entry> entries, Suspension suspension, List<Suspension> suspensions, Instant serverTime) {}

    public record ReverseRequest(@Required @Size(min = 5, max = 500, message = "Lý do đảo phạt cần 5–500 ký tự.") String reason) {
        public ReverseRequest { reason = strip(reason); }
    }
}
