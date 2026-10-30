package com.group04.platform.auctions.model;

import java.util.UUID;

public record AuctionWinner(UUID bidderId, long amount) {}
