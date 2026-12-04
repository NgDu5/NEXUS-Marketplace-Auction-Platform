package com.group04.platform.auctions.model;

import java.time.Instant;
import java.util.UUID;

public record AuctionEventRecord(UUID id, String slotKey, String kind, Instant startsAt, Instant baseEndsAt) {}
