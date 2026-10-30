package com.group04.platform.auctions.model;

import java.util.UUID;

public record AuctionCreationKey(UUID id, String requestHash) {}
