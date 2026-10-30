package com.group04.platform.orders.model;

import java.util.UUID;

public record OrderAccess(UUID id, UUID buyerId, UUID sellerId, UUID auctionId) {}
