package com.group04.platform.auctions.dto;

import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class AuctionEventDtos {
    private AuctionEventDtos() {}

    /** {@code movedFrom} is the first start the event had when the admin has moved it to another day. */
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Event(UUID id, String slotKey, String kind, Instant startsAt, Instant baseEndsAt, String phase, int lotCount, int runningLots, Instant serverTime, Instant movedFrom) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Quota(UUID eventId, int limit, int used, int remaining) {}

    public record DemoRequest(@Min(value = 1, message = "Phiên kéo dài từ 1 phút đến 7 ngày (10080 phút).") @Max(value = 10080, message = "Phiên kéo dài từ 1 phút đến 7 ngày (10080 phút).") Integer durationMinutes,
                              @Min(value = 0, message = "Thời gian chờ không hợp lệ.") @Max(value = 2592000, message = "Phiên chỉ có thể bắt đầu trong vòng 30 ngày tới.") Integer startsInSeconds) {}

    public record MonthRequest(@NotNull(message = "Chọn năm.") @Min(value = 2026, message = "Năm không hợp lệ.") @Max(value = 2100, message = "Năm không hợp lệ.") Integer year,
                               @NotNull(message = "Chọn tháng.") @Min(value = 1, message = "Tháng từ 1 đến 12.") @Max(value = 12, message = "Tháng từ 1 đến 12.") Integer month) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record MonthResult(String month, int created, int total, List<Event> events) {}

    public record MoveRequest(@Required @Pattern(regexp = "\\d{4}-\\d{2}-\\d{2}", message = "Ngày mới có dạng năm-tháng-ngày, ví dụ 2026-12-04.") String date,
                              @Required @Size(min = 5, max = 300, message = "Lý do từ 5 đến 300 ký tự.") String reason) {}
}
