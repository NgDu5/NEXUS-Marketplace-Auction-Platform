package com.group04.platform.support;

import static java.util.Map.of;

import org.springframework.context.annotation.Import;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

/** Context with the e-mail code step switched on and Google sign-in configured against the test key (see {@link TestGoogle}); every subclass shares it. */
@TestPropertySource(properties = {"nexus.auth.otp.enabled=true", "nexus.google.client-id=" + TestGoogle.CLIENT_ID})
@Import(TestGoogle.class)
public abstract class OtpScenario extends NexusScenario {
    protected String email(String label) { return run + "-" + label + "@test.invalid"; }

    protected JsonNode startRegistration(String email) {
        return post("/auth/register", null, map("email", email, "password", PASSWORD, "fullName", "Nguyễn Hoàng An", "phone", "0900000031"));
    }

    protected String challengeId(JsonNode started) { return started.path("challenge").path("challengeId").asString(); }

    protected Resp verify(String path, JsonNode started, String code) { return raw("POST", path, null, of("challengeId", challengeId(started), "code", code), null, null); }

    protected String wrongCodeFor(String code) { return code.equals("000000") ? "000001" : "000000"; }

    /** Makes the next resend allowed without waiting a minute. */
    protected void skipCooldown(JsonNode started) { exec("update auth_otp_challenges set last_sent_at=clock_timestamp()-interval '2 minutes' where id='" + challengeId(started) + "'"); }
}
