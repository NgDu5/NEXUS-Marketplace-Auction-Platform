package com.group04.platform.auctions.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.time.Instant;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class AuctionEventDtos {
    private AuctionEventDtos() {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Event(UUID id, String slotKey, String kind, Instant startsAt, Instant baseEndsAt, String phase, int lotCount, int runningLots, Instant serverTime) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Quota(UUID eventId, int limit, int used, int remaining) {}

    public record DemoRequest(@Min(value = 5, message = "Phiên demo kéo dài 5 hoặc 10 phút.") @Max(value = 10, message = "Phiên demo kéo dài 5 hoặc 10 phút.") Integer durationMinutes,
                              @Min(value = 0, message = "Thời gian chờ không hợp lệ.") @Max(value = 3600, message = "Thời gian chờ không hợp lệ.") Integer startsInSeconds) {}
}
