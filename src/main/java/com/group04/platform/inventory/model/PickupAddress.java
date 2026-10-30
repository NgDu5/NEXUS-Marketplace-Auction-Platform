package com.group04.platform.inventory.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.Instant;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public record PickupAddress(UUID id, UUID userId, String label, String contactName, String contactPhone, String addressLine,
                            @JsonProperty("is_default") boolean isDefault, @JsonProperty("is_active") boolean isActive, Instant createdAt, Instant updatedAt) {}
