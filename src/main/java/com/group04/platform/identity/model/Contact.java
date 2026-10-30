package com.group04.platform.identity.model;

import java.util.UUID;

public record Contact(UUID id, String fullName, String phone, String deliveryAddress) {
    public boolean hasDeliveryAddress() { return deliveryAddress != null && !deliveryAddress.isBlank(); }
}
