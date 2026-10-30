package com.group04.platform.identity.model;

import java.util.UUID;

public record DeliveryTarget(UUID addressId, String recipientName, String recipientPhone, String provinceCode, String provinceName, String wardCode, String wardName, String streetLine) {
    public String fullText() {
        var parts = new java.util.ArrayList<String>();
        parts.add(streetLine);
        if (wardName != null) parts.add(wardName);
        if (provinceName != null) parts.add(provinceName);
        return String.join(", ", parts);
    }
}
