package com.group04.platform.orders.model;

import java.time.Instant;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

/** What a seller may do right now: the trust level sets the money limits, the package sets capacity and commission, neither can be bought into the other. */
@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public record SellerLimits(int level, String levelName, String verificationStatus, long lotCap, long dayCap, long withdrawDayCap, int extraHoldDays, int levelSlotCap, int slots,
                           int auctionFeeBps, long auctionMinFee, int maxAutoRelist, String packageCode, Instant packageExpiresAt) {}
