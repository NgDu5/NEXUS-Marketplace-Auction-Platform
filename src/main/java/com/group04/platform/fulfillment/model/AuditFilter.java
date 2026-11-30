package com.group04.platform.fulfillment.model;

import java.time.Instant;

public record AuditFilter(String action, String q, String actor, Instant since, Instant until, String scopes, boolean excludeScopes, String labelActions) {}
