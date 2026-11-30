package com.group04.platform.catalog.dto;

import java.time.Instant;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

/** The public face of a seller: the shop name they gave when approved, since when they sell here and how much is for sale now. */
@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public record ShopResponse(UUID id, String name, String sellerName, Instant memberSince, int productCount, int inStockCount) {}
