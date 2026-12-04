package com.group04.platform.platform.live;

import java.util.UUID;

/**
 * Something about an auction changed (a bid, a state change, a new lot). It is only a hint for browsers to read the auction again; it carries no data.
 * {@code auctionId} is null when only the list of auctions changed.
 */
public record AuctionChanged(UUID auctionId) {}
