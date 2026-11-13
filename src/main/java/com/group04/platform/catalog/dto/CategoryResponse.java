package com.group04.platform.catalog.dto;

import java.util.List;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

/** An active category and the fields its products carry (empty for "Khác", which keeps the free-text basis of the estimate). */
@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public record CategoryResponse(UUID id, String code, String name, List<AttributeField> attributeSchema) {}
