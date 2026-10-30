package com.group04.platform.auctions.model;

import java.time.Instant;

public record EventSlot(String key, String kind, Instant start) {}
