package com.group04.platform.orders.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

/** Staff holds on a payout, high-value order review, and evidence photos of an order. */
public final class PayoutControlDtos {
    private PayoutControlDtos() {}

    public record HoldRequest(@Required @Size(min = 5, max = 500, message = "Lý do giữ tiền từ 5 đến 500 ký tự.") String reason) {
        public HoldRequest { reason = strip(reason); }
    }

    public record ReleaseRequest(@Size(max = 500, message = "Ghi chú tối đa 500 ký tự.") String note) {
        public ReleaseRequest { note = note == null || note.isBlank() ? null : strip(note); }
    }

    /** The order a member of staff is about to hold, looked up by the code everyone sees. Only what is needed to be sure it is the right one. */
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record HoldTarget(UUID id, String orderNumber, String sellerName, String totalAmount, String status, boolean released, boolean held) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record HoldRow(UUID id, UUID orderId, String orderNumber, UUID sellerId, String sellerName, String kind, String reason, String goodsAmount, Instant placedAt, Instant releasedAt,
                          String releaseNote, int packingPhotos, int unboxingPhotos, boolean openCase) {}

    public record EvidenceRequest(@Required @Pattern(regexp = "PACKING|UNBOXING", message = "Loại bằng chứng chỉ là PACKING hoặc UNBOXING.") String kind,
                                  @Required @Pattern(regexp = "(?s)(/api/v1/media/|/assets/|https://).*", message = "Dùng ảnh đã tải lên, đường dẫn /assets/ hoặc HTTPS.") String mediaRef,
                                  @Size(max = 300, message = "Ghi chú tối đa 300 ký tự.") String note) {
        public EvidenceRequest { kind = strip(kind); mediaRef = strip(mediaRef); note = note == null || note.isBlank() ? null : strip(note); }
    }

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record EvidenceRow(UUID id, UUID orderId, String kind, UUID uploaderId, String mediaRef, String note, Instant createdAt) {}

    /** Convenience for tests and clients that only need the id. */
    public record Created(UUID id) {}
}
