package com.group04.platform.identity.internal.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

/** Response shapes of the authentication, session, profile and RBAC endpoints. */
public final class AuthResponses {
    private AuthResponses() {}

    public record Registered(UUID id, String message) {}

    /** The bearer token is shown exactly once, at login. */
    public record LoggedIn(String token, UUID sessionId, Instant expiresAt, String credentialMode) {}

    public record Message(String message) {}

    public record IdOnly(UUID id) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Session(UUID id, Instant issuedAt, Instant lastSeenAt, Instant expiresAt, Instant revokedAt) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Profile(UUID id, String email, String fullName, String phone, String deliveryAddress, String status, Integer version,
                          String role, Boolean sellerApproved, List<String> permissions) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record RoleWithPermissions(UUID id, String code, String name, String description, @JsonProperty("is_active") Boolean isActive, List<String> permissions) {}

    /** A role row as created (no permission list). */
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Role(UUID id, String code, String name, String description, @JsonProperty("is_active") Boolean isActive) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Permission(String code, String description, @JsonProperty("is_active") Boolean isActive) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record UserRow(UUID id, String email, String fullName, String status, String role, Boolean sellerApproved) {}

    public record RoleAssigned(UUID id, String role) {}

    public record AssignableRole(String code, String name) {}

    public record StatusChanged(UUID id, String status) {}
}
