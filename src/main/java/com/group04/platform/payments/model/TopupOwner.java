package com.group04.platform.payments.model;

import java.util.UUID;

public record TopupOwner(UUID walletId, UUID userId) {}
