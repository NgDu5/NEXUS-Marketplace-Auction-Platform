package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.CapturedMail;
import com.group04.platform.support.OtpScenario;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class AuthOtpTest extends OtpScenario {

    @Test
    void signUpOnlyCreatesTheAccountOnceTheEmailCodeIsProven() {
        String email = email("signup");
        JsonNode started = startRegistration(email);
        String code = CapturedMail.lastCode(email);
        check("the sign-up answers with a challenge and no account id", started.path("id").isMissingNode() && !challengeId(started).isEmpty() && started.path("challenge").path("codeLength").asInt() == 6 && started.path("challenge").path("resendInSeconds").asInt() > 50 && started.path("challenge").path("expiresInSeconds").asInt() > 280
            && started.path("challenge").path("maskedEmail").asString().startsWith(email.substring(0, 1) + "***@"));
        check("a six-digit code was mailed to that address only", code != null && CapturedMail.countTo(email) == 1);
        check("no account exists yet and the password cannot log in", sql("select count(*) from users where email='" + email + "'").equals("0") && raw("POST", "/auth/login", null, of("email", email, "password", PASSWORD), null, null).status() == 401);
        check("only a keyed hash of the code is stored", sql("select count(*) from auth_otp_challenges where code_hash='" + code + "'").equals("0") && sql("select length(code_hash) from auth_otp_challenges where id='" + challengeId(started) + "'").equals("64"));

        Resp wrong = verify("/auth/register/verify", started, wrongCodeFor(code));
        check("a wrong code is refused and says how many tries are left", wrong.status() == 422 && wrong.code().equals("OTP_INVALID") && wrong.body().path("detail").asString().contains("4"));
        check("a code that is not six digits is refused without costing a try", verify("/auth/register/verify", started, "12ab").status() == 422 && sql("select attempts from auth_otp_challenges where id='" + challengeId(started) + "'").equals("1"));
        for (int i = 0; i < 3; i++) verify("/auth/register/verify", started, wrongCodeFor(code));
        Resp last = verify("/auth/register/verify", started, wrongCodeFor(code));
        check("the fifth wrong guess uses the last try", last.status() == 422 && last.code().equals("OTP_INVALID"));
        Resp locked = verify("/auth/register/verify", started, code);
        check("after five wrong guesses even the right code is refused until a new one is sent", locked.status() == 429 && locked.code().equals("OTP_LOCKED"));

        Resp early = raw("POST", "/auth/otp/resend", null, of("challengeId", challengeId(started)), null, null);
        check("resending straight away has to wait", early.status() == 429 && early.code().equals("OTP_RESEND_WAIT"));
        skipCooldown(started);
        JsonNode again = post("/auth/otp/resend", null, of("challengeId", challengeId(started)));
        String fresh = CapturedMail.lastCode(email);
        check("a resend mails a new code, restores the tries and counts down the resends", CapturedMail.countTo(email) == 2 && !fresh.equals(code) && again.path("resendsLeft").asInt() == 4 && again.path("challengeId").asString().equals(challengeId(started)));
        check("the earlier code no longer works", verify("/auth/register/verify", started, code).status() == 422);

        JsonNode session = post("/auth/register/verify", null, of("challengeId", challengeId(started), "code", fresh));
        check("the right code creates the BUYER account and signs it in", !session.path("token").asString().isEmpty() && get("/me", session.path("token").asString()).path("role").asString().equals("BUYER"));
        check("the address is recorded as verified and the pending sign-up data is gone", sql("select (email_verified_at is not null)::text from users where email='" + email + "'").equals("true")
            && sql("select (payload is null and consumed_at is not null)::text from auth_otp_challenges where id='" + challengeId(started) + "'").equals("true"));
        check("a code works once only", verify("/auth/register/verify", started, fresh).code().equals("OTP_EXPIRED") && sql("select count(*) from users where email='" + email + "'").equals("1"));
    }

    @Test
    void registeringAnExistingAddressLooksTheSameAndNeverRevealsOrOverwritesTheAccount() {
        String email = email("exists");
        post("/auth/register/verify", null, of("challengeId", challengeId(startRegistration(email)), "code", CapturedMail.lastCode(email)));
        int mails = (int) CapturedMail.countTo(email);
        JsonNode first = startRegistration(email("fresh"));
        JsonNode again = startRegistration(email);
        check("an existing address gets the same kind of answer as a new one", again.path("message").asString().length() > 0 && again.path("challenge").size() == first.path("challenge").size() && again.path("id").isMissingNode());
        check("the owner gets a notice instead of a code", CapturedMail.countTo(email) == mails + 1 && !CapturedMail.SENT.getLast().body().matches("(?s).*(?<![0-9])[0-9]{6}(?![0-9]).*"));
        check("no code can be guessed from the decoy and no second account appears", verify("/auth/register/verify", again, "123456").status() == 422 && sql("select count(*) from users where email='" + email + "'").equals("1"));
        int before = (int) CapturedMail.countTo(email);
        skipCooldown(again);
        post("/auth/otp/resend", null, of("challengeId", challengeId(again)));
        check("a resend of the decoy sends nothing", CapturedMail.countTo(email) == before);
    }

    @Test
    void anExpiredCodeIsRefusedAndCanBeReplaced() {
        String email = email("expiry");
        JsonNode started = startRegistration(email);
        String code = CapturedMail.lastCode(email);
        exec("update auth_otp_challenges set expires_at=clock_timestamp()-interval '1 second',created_at=clock_timestamp()-interval '6 minutes' where id='" + challengeId(started) + "'");
        Resp late = verify("/auth/register/verify", started, code);
        check("the right code is refused once it has expired", late.status() == 422 && late.code().equals("OTP_EXPIRED"));
        skipCooldown(started);
        post("/auth/otp/resend", null, of("challengeId", challengeId(started)));
        check("a new code revives the sign-up", verify("/auth/register/verify", started, CapturedMail.lastCode(email)).status() == 200);
        JsonNode other = startRegistration(email("too-old"));
        exec("update auth_otp_challenges set created_at=clock_timestamp()-interval '2 hours',expires_at=clock_timestamp()-interval '119 minutes',last_sent_at=clock_timestamp()-interval '2 hours' where id='" + challengeId(other) + "'");
        check("a challenge older than an hour cannot be resent", raw("POST", "/auth/otp/resend", null, of("challengeId", challengeId(other)), null, null).code().equals("OTP_EXPIRED"));
        check("resends are capped per challenge", capped());
    }

    private boolean capped() {
        JsonNode started = startRegistration(email("cap"));
        for (int i = 0; i < 5; i++) { skipCooldown(started); post("/auth/otp/resend", null, of("challengeId", challengeId(started))); }
        skipCooldown(started);
        Resp sixth = raw("POST", "/auth/otp/resend", null, of("challengeId", challengeId(started)), null, null);
        return sixth.status() == 429 && sixth.code().equals("OTP_RESEND_LIMIT");
    }

    @Test
    void aSellerSignUpKeepsItsApplicationUntilTheCodeIsProven() {
        String email = email("seller");
        JsonNode started = post("/auth/register", null, map("email", email, "password", PASSWORD, "fullName", "Trần Thị Bán", "phone", "0900000032", "accountType", "SELLER", "application", applicationBody("otp")));
        check("the application is validated up front", raw("POST", "/auth/register", null, map("email", email("seller-bad"), "password", PASSWORD, "fullName", "X", "phone", "0900000033", "accountType", "SELLER", "application", map("applicantType", "INDIVIDUAL")), null, null).status() == 422);
        check("nothing is created before the code", sql("select count(*) from users where email='" + email + "'").equals("0"));
        String token = post("/auth/register/verify", null, of("challengeId", challengeId(started), "code", CapturedMail.lastCode(email))).path("token").asString();
        check("proving the address creates a SELLER account with its pending application", get("/me", token).path("role").asString().equals("SELLER") && get("/me/seller-application", token).size() == 1);
    }

    @Test
    void signInNeedsTheCodeExceptForTheShippedDemoAccounts() {
        String email = email("login");
        String token = post("/auth/register/verify", null, of("challengeId", challengeId(startRegistration(email)), "code", CapturedMail.lastCode(email))).path("token").asString();
        int mails = (int) CapturedMail.countTo(email);
        check("a wrong password is the same plain 401 as before and sends nothing", raw("POST", "/auth/login", null, of("email", email, "password", "not-the-password-1"), null, null).status() == 401 && CapturedMail.countTo(email) == mails);
        JsonNode step = post("/auth/login", null, of("email", email, "password", PASSWORD));
        check("the right password only opens a code step", step.path("token").isMissingNode() && !challengeId(step).isEmpty() && step.path("challenge").path("purpose").asString().equals("LOGIN") && CapturedMail.countTo(email) == mails + 1);
        check("a wrong code does not sign in", verify("/auth/login/verify", step, wrongCodeFor(CapturedMail.lastCode(email))).status() == 422);
        check("a code for another purpose is refused here", verify("/auth/register/verify", step, CapturedMail.lastCode(email)).status() == 422 && verify("/auth/forgot-password/verify", step, CapturedMail.lastCode(email)).status() == 422);
        JsonNode done = post("/auth/login/verify", null, of("challengeId", challengeId(step), "code", CapturedMail.lastCode(email)));
        check("the right code signs in", get("/me", done.path("token").asString()).path("email").asString().equals(email) && get("/me", token).path("email").asString().equals(email));
        JsonNode demo = loginFull("buyer-a");
        check("the shipped demo accounts, which cannot receive mail, still sign in with the password alone", !demo.path("token").asString().isEmpty() && demo.path("challenge").isMissingNode());
        check("nobody can register an address that cannot receive a code", sql("select count(*) from users where email like '%@nexus-demo.invalid' and otp_exempt").equals("6")
            && raw("POST", "/auth/register", null, map("email", run + "-x@nexus-demo.invalid", "password", PASSWORD, "fullName", "Giả mạo", "phone", "0900000034"), null, null).status() == 200
            && sql("select count(*) from users where email='" + run + "-x@nexus-demo.invalid'").equals("0"));
    }

    @Test
    void passwordRecoveryAlwaysUsesTheCodeAndDoesNotRevealWhoIsRegistered() {
        String email = email("recover");
        post("/auth/register/verify", null, of("challengeId", challengeId(startRegistration(email)), "code", CapturedMail.lastCode(email)));
        JsonNode known = post("/auth/forgot-password", null, of("email", email));
        JsonNode ghost = post("/auth/forgot-password", null, of("email", email("ghost")));
        check("known and unknown addresses answer alike", known.path("message").equals(ghost.path("message")) && known.path("challenge").size() == ghost.path("challenge").size());
        check("a decoy can never be answered", verify("/auth/forgot-password/verify", ghost, "000000").status() == 422 && CapturedMail.countTo(email("ghost")) == 0);
        JsonNode grant = post("/auth/forgot-password/verify", null, of("challengeId", challengeId(known), "code", CapturedMail.lastCode(email)));
        String next = "Brand-New-Passw0rd-2026";
        post("/auth/reset-password", null, of("token", grant.path("token").asString(), "newPassword", next));
        JsonNode step = post("/auth/login", null, of("email", email, "password", next));
        check("the new password still has to pass the code step", step.path("token").isMissingNode());
    }

    @Test
    void sendingIsThrottledPerRecipientWithoutRevealingAnything() {
        String email = email("throttle");
        exec("insert into auth_throttle(scope,key_hash,attempts,blocked_until) values('otp-mail','" + com.group04.platform.platform.crypto.Hashing.sha256(email) + "',10,clock_timestamp()+interval '10 minutes')");
        Resp blocked = raw("POST", "/auth/register", null, map("email", email, "password", PASSWORD, "fullName", "Nguyễn An", "phone", "0900000035"), null, null);
        check("too many code mails to one address are refused", blocked.status() == 429 && blocked.code().equals("TOO_MANY_ATTEMPTS") && CapturedMail.countTo(email) == 0);
    }

    @Test
    void theProvidersEndpointTellsTheBrowserWhatIsAvailable() {
        JsonNode providers = get("/auth/providers", null);
        check("it reports the code step and the Google client id", providers.path("otp").path("enabled").asBoolean() && providers.path("otp").path("codeLength").asInt() == 6
            && providers.path("google").path("enabled").asBoolean() && providers.path("google").path("clientId").asString().endsWith(".apps.googleusercontent.com"));
    }
}
