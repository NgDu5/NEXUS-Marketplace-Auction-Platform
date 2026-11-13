package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/** Access token plus single-use rotating refresh token: expiry, rotation, replay detection and the sessions that predate the access token. */
class AuthRefreshRotationTest extends NexusScenario {
    private JsonNode login(Account a) { return post("/auth/login", null, of("email", a.email(), "password", PASSWORD)); }

    private int meStatus(String token) { return raw("GET", "/me", token, null, null, null).status(); }

    @Test
    void aRefreshTokenWorksOnceAndEveryRefreshReplacesBothTokens() {
        var buyer = newBuyer("rt1-buyer");
        JsonNode first = login(buyer);
        String access1 = first.path("token").asString(), refresh1 = first.path("refreshToken").asString(), session = first.path("sessionId").asString();
        check("RT01 a login returns an access token and a different refresh token in the rotating mode", !access1.isBlank() && !refresh1.isBlank() && !access1.equals(refresh1)
            && first.path("credentialMode").asString().equals("ROTATING_REFRESH_SESSION") && !first.path("accessExpiresAt").asString().isBlank(), first.toString());
        check("RT01 the access token opens the account", meStatus(access1) == 200);
        check("RT01 the refresh token is not accepted as a bearer token", meStatus(refresh1) == 401);
        check("RT01 the database keeps only hashes, never the tokens", sql("select count(*) from auth_sessions where id='" + session + "' and refresh_token_hash<>'" + refresh1 + "' and access_token_hash<>'" + access1 + "'").equals("1"));

        exec("update auth_sessions set access_expires_at=clock_timestamp()-interval '1 minute' where id='" + session + "'");
        check("RT02 an expired access token is refused (401)", meStatus(access1) == 401);

        JsonNode second = post("/auth/refresh", null, of("refreshToken", refresh1));
        String access2 = second.path("token").asString(), refresh2 = second.path("refreshToken").asString();
        check("RT02 refreshing gives a new access token and a new refresh token for the same session", !access2.equals(access1) && !refresh2.equals(refresh1) && second.path("sessionId").asString().equals(session) && meStatus(access2) == 200);
        check("RT02 the refresh was counted and the replaced refresh token is remembered", sql("select refresh_count from auth_sessions where id='" + session + "'").equals("1")
            && sql("select previous_refresh_hash is not null from auth_sessions where id='" + session + "'").equals("t"));

        Resp replay = raw("POST", "/auth/refresh", null, of("refreshToken", refresh1), null, null);
        check("RT03 the old refresh token cannot be used again (401 REFRESH_REUSED)", replay.status() == 401 && replay.code().equals("REFRESH_REUSED"), replay.status() + " " + replay.code());
        check("RT03 the replay revoked the whole session: even the newest access token is refused", meStatus(access2) == 401
            && sql("select revoked_at is not null from auth_sessions where id='" + session + "'").equals("t"));
        check("RT03 the newest refresh token is refused too", raw("POST", "/auth/refresh", null, of("refreshToken", refresh2), null, null).status() == 401);
    }

    @Test
    void garbageRevokedAndEndedSessionsCannotBeRefreshed() {
        var buyer = newBuyer("rt2-buyer");
        check("RT04 an unknown refresh token is refused", raw("POST", "/auth/refresh", null, of("refreshToken", "not-a-token"), null, null).code().equals("REFRESH_INVALID"));
        check("RT04 an empty body is refused without a server error", raw("POST", "/auth/refresh", null, of("refreshToken", ""), null, null).status() == 401);
        JsonNode first = login(buyer);
        String refresh = first.path("refreshToken").asString(), session = first.path("sessionId").asString();
        exec("update auth_sessions set revoked_at=clock_timestamp() where id='" + session + "'");
        check("RT05 a revoked session cannot be refreshed", raw("POST", "/auth/refresh", null, of("refreshToken", refresh), null, null).code().equals("REFRESH_INVALID"));
        JsonNode other = login(buyer);
        exec("update auth_sessions set last_seen_at=clock_timestamp()-interval '31 minutes' where id='" + other.path("sessionId").asString() + "'");
        check("RT05 a session idle for more than 30 minutes cannot be refreshed", raw("POST", "/auth/refresh", null, of("refreshToken", other.path("refreshToken").asString()), null, null).code().equals("REFRESH_INVALID"));
    }

    @Test
    void aSessionOpenedBeforeTheAccessTokenExistedKeepsWorkingWithItsOldToken() {
        var buyer = newBuyer("rt3-buyer");
        JsonNode first = login(buyer);
        String refresh = first.path("refreshToken").asString(), session = first.path("sessionId").asString();
        exec("update auth_sessions set access_token_hash=null, access_expires_at=null where id='" + session + "'");
        check("RT06 a session without an access token still answers to its old single token", meStatus(refresh) == 200);
    }
}
