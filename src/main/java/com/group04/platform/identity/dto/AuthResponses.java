package com.group04.platform.identity.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class AuthResponses {
    private AuthResponses() {}

    /** id is null while the address is still unverified; challenge is null when the account exists already. */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record Registered(UUID id, String message, OtpChallenge challenge) {
        public static Registered created(UUID id, String message) { return new Registered(id, message, null); }
    }

    /** Either a session (token...) or, when a second step is required, only the challenge to answer. */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    /** {@code token} is the access token (sent as the Bearer); {@code refreshToken} is single-use and is replaced by POST /auth/refresh. */
    public record LoggedIn(String token, String refreshToken, UUID sessionId, Instant expiresAt, Instant accessExpiresAt, String credentialMode, OtpChallenge challenge) {
        public static LoggedIn session(String token, String refreshToken, UUID sessionId, Instant expiresAt, Instant accessExpiresAt) { return new LoggedIn(token, refreshToken, sessionId, expiresAt, accessExpiresAt, "ROTATING_REFRESH_SESSION", null); }

        public static LoggedIn otpRequired(OtpChallenge challenge) { return new LoggedIn(null, null, null, null, null, null, challenge); }
    }

    /** The two *InSeconds values let the browser count down without trusting its own clock to match the server's. */
    public record OtpChallenge(UUID challengeId, String purpose, String maskedEmail, Instant expiresAt, Instant resendAvailableAt, long expiresInSeconds, long resendInSeconds, int resendsLeft, int codeLength) {}

    public record OtpStarted(String message, OtpChallenge challenge) {}

    public record ResetGrant(String token, Instant expiresAt) {}

    public record Providers(Google google, Otp otp) {
        public record Google(boolean enabled, String clientId) {}

        public record Otp(boolean enabled, int codeLength) {}
    }

    public record Message(String message) {}

    public record IdOnly(UUID id) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Session(UUID id, Instant issuedAt, Instant lastSeenAt, Instant expiresAt, Instant revokedAt) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Profile(UUID id, String email, String fullName, String phone, String deliveryAddress, String status, Integer version,
                          String role, Boolean sellerApproved, List<String> permissions) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record RoleWithPermissions(UUID id, String code, String name, String description, @JsonProperty("is_active") Boolean isActive, List<String> permissions) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Role(UUID id, String code, String name, String description, @JsonProperty("is_active") Boolean isActive) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Permission(String code, String description, @JsonProperty("is_active") Boolean isActive) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record UserRow(UUID id, String email, String fullName, String status, String role, Boolean sellerApproved) {}

    public record RoleAssigned(UUID id, String role) {}

    public record StatusChanged(UUID id, String status) {}
}
