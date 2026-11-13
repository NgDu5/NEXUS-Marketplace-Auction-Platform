package com.group04.platform.inventory.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.Instant;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

/** A seller's pickup point. {@code addressLine} is the full text (street, ward, province) that orders keep as a snapshot; the structured parts are empty on rows created before V36. */
@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public record PickupAddress(UUID id, UUID userId, String label, String contactName, String contactPhone, String addressLine,
                            @JsonProperty("is_default") boolean isDefault, @JsonProperty("is_active") boolean isActive, Instant createdAt, Instant updatedAt,
                            String provinceCode, String provinceName, String wardCode, String wardName, String streetLine) {}
