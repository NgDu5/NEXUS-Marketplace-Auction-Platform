package com.group04.platform;

import static com.group04.platform.support.TestGoogle.KEY_ID;
import static com.group04.platform.support.TestGoogle.OTHER_KEYS;
import static com.group04.platform.support.TestGoogle.claims;
import static com.group04.platform.support.TestGoogle.token;
import static java.util.Map.of;

import com.group04.platform.support.OtpScenario;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class GoogleSignInTest extends OtpScenario {
    private Resp google(String idToken) { return raw("POST", "/auth/google", null, of("credential", idToken), null, null); }

    private String users(String email) { return sql("select count(*) from users where email='" + email + "'"); }

    @Test
    void aVerifiedGoogleAccountCreatesOrReopensExactlyOneBuyer() {
        String email = email("google-new");
        String sub = "g-" + run;
        Resp first = google(token(claims(sub, email)));
        check("a first Google sign-in creates the account and a session without any code step", first.status() == 200 && !first.body().path("token").asString().isEmpty() && first.body().path("challenge").isMissingNode());
        String session = first.body().path("token").asString();
        JsonNode me = get("/me", session);
        check("it is a BUYER with the Google name and a verified address", me.path("role").asString().equals("BUYER") && me.path("full_name").asString().equals("Nguyễn Văn Test") && me.path("email").asString().equals(email)
            && sql("select (email_verified_at is not null)::text from users where email='" + email + "'").equals("true"));
        check("the Google identity is recorded once", sql("select count(*) from user_identities where provider='GOOGLE' and subject='" + sub + "'").equals("1"));
        Resp second = google(token(claims(sub, email)));
        check("the same Google account signs into the same user again", second.status() == 200 && get("/me", second.body().path("token").asString()).path("id").asString().equals(me.path("id").asString()) && users(email).equals("1"));
        Resp changedAddress = google(token(claims(sub, email("google-renamed"))));
        check("the stable subject, not the e-mail, identifies the account", changedAddress.status() == 200 && get("/me", changedAddress.body().path("token").asString()).path("id").asString().equals(me.path("id").asString()) && users(email("google-renamed")).equals("0"));
        check("the account has no password anyone knows", raw("POST", "/auth/login", null, of("email", email, "password", PASSWORD), null, null).status() == 401);
    }

    @Test
    void anExistingBuyerIsLinkedByVerifiedEmailAndOtherRolesAreNeverTouched() {
        String sub = "g-link-" + run;
        Resp linked = google(token(claims(sub, "buyer-a@nexus-demo.invalid")));
        check("an existing BUYER with the same verified e-mail is linked, not duplicated", linked.status() == 200 && get("/me", linked.body().path("token").asString()).path("email").asString().equals("buyer-a@nexus-demo.invalid")
            && sql("select count(*) from users where email='buyer-a@nexus-demo.invalid'").equals("1"));
        Resp otherGoogle = google(token(claims("g-other-" + run, "buyer-a@nexus-demo.invalid")));
        check("an account already linked to one Google identity is not handed to another", otherGoogle.status() == 403 && otherGoogle.code().equals("GOOGLE_ACCOUNT_MISMATCH"));
        for (String staff : new String[] {"seller-a", "admin", "support"}) {
            Resp refused = google(token(claims("g-" + staff + "-" + run, staff + "@nexus-demo.invalid")));
            check("Google never signs into the " + staff + " account", refused.status() == 403 && refused.code().equals("GOOGLE_BUYER_ONLY") && refused.body().path("token").isMissingNode());
        }
        check("no identity was linked to a non-buyer", sql("select count(*) from user_identities i join users u on u.id=i.user_id join roles r on r.id=u.role_id where r.code<>'BUYER'").equals("0"));
    }

    @Test
    void anythingNotProvenByGoogleCreatesNothing() {
        String email = email("google-bad");
        Map<String, Object> good = claims("g-bad-" + run, email);
        Map<String, Object> wrongAudience = claims("g-bad-" + run, email); wrongAudience.put("aud", "someone-else.apps.googleusercontent.com");
        Map<String, Object> unverified = claims("g-bad-" + run, email); unverified.put("email_verified", false);
        Map<String, Object> expired = claims("g-bad-" + run, email); expired.put("exp", java.time.Instant.now().getEpochSecond() - 7200);
        check("a token signed by somebody else is refused", google(token(good, KEY_ID, "RS256", OTHER_KEYS.getPrivate())).status() == 401);
        check("an unsigned token is refused", google(token(good, KEY_ID, "none", null)).status() == 401);
        check("a token for another client is refused", google(token(wrongAudience)).status() == 401);
        check("an expired token is refused", google(token(expired)).status() == 401);
        Resp noEmail = google(token(unverified));
        check("an address Google has not verified is refused", noEmail.status() == 403 && noEmail.code().equals("GOOGLE_EMAIL_UNVERIFIED"));
        check("garbage is refused", google("not-a-token").status() == 401 && raw("POST", "/auth/google", null, of("credential", ""), null, null).status() == 401);
        check("no account was created by any of them", users(email).equals("0") && sql("select count(*) from user_identities where subject='g-bad-" + run + "'").equals("0"));
    }
}
