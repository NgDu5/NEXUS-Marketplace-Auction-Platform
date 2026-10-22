package com.group04.platform.platform.security;

import java.util.UUID;

/**
 * Authenticated principal representing the acting user and session.
 */
public record Actor(UUID id, UUID sessionId) {}
