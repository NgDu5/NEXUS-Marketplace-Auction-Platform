package com.group04.platform.identity;

import java.util.UUID;

/**
 * Session lifecycle primitive published for authentication, account administration and session management.
 * Consumers (e.g. TV3 login/logout) can revoke all active sessions of a user without broad domain coupling.
 */
public interface UserSessions {

    /**
     * Revokes all active sessions for the given user (e.g. upon role change, password reset, or global logout).
     */
    void revokeAllSessions(UUID userId);

    /**
     * Revokes a specific session by its session id.
     */
    void revokeSession(UUID sessionId);

    /**
     * Checks if a session is currently valid and active (not expired, not revoked, user active).
     */
    boolean isSessionActive(UUID sessionId);
}
