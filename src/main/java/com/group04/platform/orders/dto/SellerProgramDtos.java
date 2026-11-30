package com.group04.platform.orders.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.orders.model.SellerLimits;
import com.group04.platform.platform.validation.Required;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/** Seller programme: trust level, limits, VIP/PRO packages and staff verification. */
public final class SellerProgramDtos {
    private SellerProgramDtos() {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Progress(int completedOrders, int complaints, double complaintRate, long daysSinceFirstSale, boolean verified, boolean enhanced, Integer levelOverride,
                           Integer nextLevel, List<String> nextLevelNeeds) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Offer(String code, String name, long price, int days, int slots, int auctionFeeBps, int maxAutoRelist, boolean purchasable, String reason) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Overview(SellerLimits limits, Progress progress, List<Offer> offers) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record PackageBought(String code, Instant startedAt, Instant expiresAt, long price, String availableAfter) {}

    public record BuyPackage(@Required @Pattern(regexp = "VIP|PRO", message = "Gói không hợp lệ (VIP hoặc PRO).") String code) {
        public BuyPackage { code = strip(code); }
    }

    public record DescriptionDraftInput(@NotNull(message = "Chọn danh mục sản phẩm.") UUID categoryId,
                                        @Required @Size(max = 200, message = "Tên sản phẩm tối đa 200 ký tự.") String title,
                                        @Pattern(regexp = "NEW|USED", message = "Tình trạng sản phẩm không hợp lệ.") String condition,
                                        @Size(max = 20, message = "Tối đa 20 thuộc tính sản phẩm.") Map<String, String> attributes) {
        public DescriptionDraftInput { title = strip(title); }
    }

    public record DescriptionDraft(String description) {}

    public record Review(@Required @Pattern(regexp = "APPROVE|REJECT|REVOKE", message = "Quyết định không hợp lệ.") String decision,
                         @Size(max = 500, message = "Ghi chú tối đa 500 ký tự.") String note, Boolean enhanced,
                         @Pattern(regexp = "[0-3]?", message = "Cấp ghi đè phải từ 0 đến 3.") String levelOverride) {
        public Review { decision = strip(decision); note = strip(note); levelOverride = strip(levelOverride); }
    }

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record SellerRow(UUID sellerId, String name, String email, String verificationStatus, Instant requestedAt, int level, int completedOrders) {}
}
