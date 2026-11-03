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

    public record DemoRequest(@Min(value = 1, message = "Phiên kéo dài từ 1 phút đến 7 ngày (10080 phút).") @Max(value = 10080, message = "Phiên kéo dài từ 1 phút đến 7 ngày (10080 phút).") Integer durationMinutes,
                              @Min(value = 0, message = "Thời gian chờ không hợp lệ.") @Max(value = 2592000, message = "Phiên chỉ có thể bắt đầu trong vòng 30 ngày tới.") Integer startsInSeconds) {}
}
