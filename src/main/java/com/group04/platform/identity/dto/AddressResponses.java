package com.group04.platform.identity.dto;

import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class AddressResponses {
    private AddressResponses() {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Address(UUID id, String label, String recipientName, String recipientPhone, String provinceCode, String provinceName, String wardCode, String wardName, String streetLine,
                          String fullAddress, boolean isDefault, boolean isActive) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Province(String code, String name, boolean supported) {}

    public record Ward(String code, String name) {}
}
