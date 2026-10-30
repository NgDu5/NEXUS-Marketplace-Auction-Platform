package com.group04.platform.catalog.dto;

import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class CategoryResponses {
    private CategoryResponses() {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record AdminCategory(UUID id, String code, String name, String status, Integer version, Integer productCount) {}
}
