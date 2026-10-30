package com.group04.platform.media.dto;

import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class MediaResponses {
    private MediaResponses() {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Uploaded(UUID id, String url, String contentType, int sizeBytes) {}
}
