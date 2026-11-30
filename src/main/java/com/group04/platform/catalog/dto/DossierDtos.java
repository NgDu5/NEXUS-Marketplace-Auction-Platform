package com.group04.platform.catalog.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public final class DossierDtos {
    private DossierDtos() {}

    public record Save(
        @Min(0) int revision,
        @Size(max = 100) String maker,
        @Size(max = 80) String period,
        @NotBlank @Size(max = 100) String material,
        @NotBlank @Size(max = 100) String dimensions,
        @Size(max = 300) String marks,
        @NotBlank @Size(max = 1200) String conditionDescription,
        @Size(max = 1200) String provenance,
        @NotNull @Size(max = 6) Map<String, @NotBlank @Size(max = 96) String> photos,
        @NotNull @Size(max = 5) List<@NotNull UUID> evidenceIds,
        @Size(max = 100) String cameraModel,
        @Size(max = 100) String serialNumber,
        @Size(max = 1200) String bodyCondition,
        @Size(max = 1200) String lensCondition
    ) {}

    public record Check(@Min(1) int revision) {}

    public record AppraisalRequest(@Min(1) int revision) {}

    public record AppraisalCompletion(@NotBlank String outcome, @NotBlank @Size(max = 1200) String note) {}

    public record Evidence(UUID id) {}
}
