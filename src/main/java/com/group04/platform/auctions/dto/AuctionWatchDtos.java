package com.group04.platform.auctions.dto;

import java.time.Instant;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class AuctionWatchDtos {
    private AuctionWatchDtos() {}

    public record Preference(boolean remind) {}
    public record State(boolean following, boolean remind) {}
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Watched(UUID id, String title, String status, Instant startsAt, Instant endsAt, boolean remind) {}
}
