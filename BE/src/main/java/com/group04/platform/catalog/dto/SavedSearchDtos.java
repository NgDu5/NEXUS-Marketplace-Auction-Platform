package com.group04.platform.catalog.dto;

import com.group04.platform.catalog.model.SavedSearchCriteria;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.UUID;

public final class SavedSearchDtos {
    private SavedSearchDtos() {}

    public record Save(String name, @NotNull(message = "Cần ít nhất một bộ lọc.") SavedSearchCriteria filters,
                       @NotNull(message = "Cần chọn trạng thái thông báo.") Boolean alerts) {}
    public record AlertSetting(@NotNull(message = "Cần chọn trạng thái thông báo.") Boolean alerts) {}
    public record Item(UUID id, String name, SavedSearchCriteria filters, boolean alerts, Instant createdAt) {}
    public record Removed(boolean removed) {}
}
