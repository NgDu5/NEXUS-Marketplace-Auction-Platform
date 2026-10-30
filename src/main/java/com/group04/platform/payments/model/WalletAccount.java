package com.group04.platform.payments.model;

import java.util.UUID;

public record WalletAccount(UUID id, UUID userId, long balance) {}
