package com.group04.platform.platform.integration.google;

import static com.group04.platform.support.TestGoogle.CLIENT_ID;
import static com.group04.platform.support.TestGoogle.KEYS;
import static com.group04.platform.support.TestGoogle.KEY_ID;
import static com.group04.platform.support.TestGoogle.OTHER_KEYS;
import static com.group04.platform.support.TestGoogle.claims;
import static com.group04.platform.support.TestGoogle.token;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.group04.platform.platform.Failure;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.security.interfaces.RSAPublicKey;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

/** The ID token is the only thing the server trusts from the browser, so every claim is checked and every failure is the same plain 401 (an unverified e-mail is its own 403). */
class GoogleIdTokenVerifierTest {
    private final GoogleKeys keys = (id) -> KEY_ID.equals(id) ? (RSAPublicKey) KEYS.getPublic() : null;
    private final GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier(keys, CLIENT_ID);

    private void rejected(String token, int status, String code) {
        assertThatThrownBy(() -> verifier.verify(token)).isInstanceOfSatisfying(Failure.class, (f) -> { assertThat(f.status).isEqualTo(status); assertThat(f.code).isEqualTo(code); });
    }

    private void rejected(Map<String, Object> claims) { rejected(token(claims), 401, "GOOGLE_TOKEN_INVALID"); }

    @Test
    void aGenuineTokenGivesTheVerifiedIdentity() {
        var identity = verifier.verify(token(claims("sub-1", "Ten.Moi@Gmail.com")));
        assertThat(identity.subject()).isEqualTo("sub-1");
        assertThat(identity.email()).as("e-mail is normalised").isEqualTo("ten.moi@gmail.com");
        assertThat(identity.name()).isEqualTo("Nguyễn Văn Test");
    }

    @Test
    void theOldIssuerFormAndAStringEmailVerifiedAreAccepted() {
        var c = claims("sub-2", "a@b.vn");
        c.put("iss", "accounts.google.com");
        c.put("email_verified", "true");
        assertThat(verifier.verify(token(c)).subject()).isEqualTo("sub-2");
        var many = claims("sub-3", "a@b.vn");
        many.put("aud", List.of("someone-else", CLIENT_ID));
        assertThat(verifier.verify(token(many)).subject()).isEqualTo("sub-3");
    }

    @Test
    void everyWrongClaimIsRefused() {
        var wrongAudience = claims("s", "a@b.vn"); wrongAudience.put("aud", "another-app.apps.googleusercontent.com"); rejected(wrongAudience);
        var wrongIssuer = claims("s", "a@b.vn"); wrongIssuer.put("iss", "https://evil.example"); rejected(wrongIssuer);
        var expired = claims("s", "a@b.vn"); expired.put("exp", Instant.now().getEpochSecond() - 3600); rejected(expired);
        var future = claims("s", "a@b.vn"); future.put("iat", Instant.now().getEpochSecond() + 3600); rejected(future);
        var noSubject = claims("s", "a@b.vn"); noSubject.remove("sub"); rejected(noSubject);
        var noEmail = claims("s", "a@b.vn"); noEmail.remove("email"); rejected(noEmail);
        var noAudience = claims("s", "a@b.vn"); noAudience.remove("aud"); rejected(noAudience);
        var notExpiring = claims("s", "a@b.vn"); notExpiring.remove("exp"); rejected(notExpiring);
    }

    @Test
    void anUnverifiedEmailIsItsOwnRefusal() {
        var c = claims("s", "a@b.vn");
        c.put("email_verified", false);
        rejected(token(c), 403, "GOOGLE_EMAIL_UNVERIFIED");
        c.remove("email_verified");
        rejected(token(c), 403, "GOOGLE_EMAIL_UNVERIFIED");
    }

    @Test
    void aTokenNotSignedByGoogleIsRefused() {
        var good = claims("s", "a@b.vn");
        rejected(token(good, KEY_ID, "RS256", OTHER_KEYS.getPrivate()), 401, "GOOGLE_TOKEN_INVALID");
        rejected(token(good, "unknown-key", "RS256", KEYS.getPrivate()), 401, "GOOGLE_TOKEN_INVALID");
        rejected(token(good, KEY_ID, "none", null), 401, "GOOGLE_TOKEN_INVALID");
        rejected(token(good, KEY_ID, "HS256", KEYS.getPrivate()), 401, "GOOGLE_TOKEN_INVALID");
        String[] parts = token(good).split("\\.");
        var forged = claims("s", "victim@gmail.com");
        String forgedPayload = Base64.getUrlEncoder().withoutPadding().encodeToString(tools.jackson.databind.json.JsonMapper.builder().build().writeValueAsBytes(forged));
        rejected(parts[0] + "." + forgedPayload + "." + parts[2], 401, "GOOGLE_TOKEN_INVALID");
    }

    @Test
    void garbageIsRefusedWithoutAnyOtherError() {
        for (String bad : new String[] {"", "   ", "abc", "a.b", "a.b.c", "a.b.c.d", "....", "%%%.%%%.%%%", "x".repeat(9000)})
            rejected(bad, 401, "GOOGLE_TOKEN_INVALID");
        rejected(null, 401, "GOOGLE_TOKEN_INVALID");
    }

    @Test
    void withoutAClientIdTheFeatureIsOffAndNothingIsVerified() {
        var off = new GoogleIdTokenVerifier(keys, "  ");
        assertThat(off.enabled()).isFalse();
        assertThatThrownBy(() -> off.verify(token(claims("s", "a@b.vn")))).isInstanceOfSatisfying(Failure.class, (f) -> assertThat(f.code).isEqualTo("GOOGLE_NOT_CONFIGURED"));
    }

    @Test
    void whenGoogleCannotBeReachedTheAnswerIsUnavailableNotAFalseRefusal() {
        var down = new GoogleIdTokenVerifier((id) -> { throw new UncheckedIOException(new IOException("offline")); }, CLIENT_ID);
        assertThatThrownBy(() -> down.verify(token(claims("s", "a@b.vn")))).isInstanceOfSatisfying(Failure.class, (f) -> { assertThat(f.status).isEqualTo(503); assertThat(f.code).isEqualTo("GOOGLE_UNAVAILABLE"); });
    }
}
