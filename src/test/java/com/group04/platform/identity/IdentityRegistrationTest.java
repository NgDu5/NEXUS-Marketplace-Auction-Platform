package com.group04.platform.identity;
import java.util.*;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.*;

/** TV4: BUYER / SELLER self-registration, the seller application created in the same transaction, and what a pending seller may do. Fake fixtures only. */
class IdentityRegistrationTest extends IdentityTestSupport {
    private static final String PASSWORD = "Correct test password";

    private Map<String,Object> registration(String email, boolean seller) {
        var body = new HashMap<String,Object>();
        body.put("email", email); body.put("password", PASSWORD); body.put("fullName", "TV4 Test"); body.put("phone", "0900000001");
        if (seller) { body.put("accountType", "SELLER"); body.put("application", application()); }
        return body;
    }

    private Map<String,Object> application() {
        var a = new HashMap<String,Object>();
        a.put("applicantType", "INDIVIDUAL"); a.put("shopName", "Shop TV4 Test"); a.put("identityNumber", "000000000000");
        a.put("contactName", "TV4 Test"); a.put("contactPhone", "0900000001"); a.put("pickupAddress", "1 Duong Thu Nghiem, Quan Test");
        a.put("payoutBank", "Demo Bank"); a.put("payoutAccountName", "FAKE TV4"); a.put("payoutAccountNumber", "000000000001");
        return a;
    }

    private String loginAs(String email) throws Exception {
        var response = call("POST", "/auth/login", Map.of("email", email, "password", PASSWORD), null);
        assertThat(response.status()).isEqualTo(200);
        return String.valueOf(response.object().get("token"));
    }

    @Test void buyerRegistrationCannotSelfAssignAnAdminRole() throws Exception {
        String email = UUID.randomUUID() + "@identity-tests.invalid";
        var body = registration(email, false); body.put("role", "ADMIN");
        assertThat(call("POST", "/auth/register", body, null).status()).isEqualTo(422);
        assertThat(jdbc.queryForObject("select count(*) from identity.users where email=?", Integer.class, email)).isZero();
        body.remove("role");
        assertThat(call("POST", "/auth/register", body, null).status()).isEqualTo(200);
        assertThat(jdbc.queryForObject("select r.code from identity.users u join identity.roles r on r.id=u.role_id where u.email=?", String.class, email)).isEqualTo("BUYER");
    }

    @Test void sellerRegistrationCreatesTheApplicationAtomicallyAndDoesNotGrantBuyer() throws Exception {
        String email = UUID.randomUUID() + "@identity-tests.invalid";
        assertThat(call("POST", "/auth/register", registration(email, true), null).status()).isEqualTo(200);
        UUID id = jdbc.queryForObject("select id from identity.users where email=?", UUID.class, email);
        assertThat(jdbc.queryForObject("select count(*) from identity.seller_applications where user_id=? and status='SUBMITTED'", Integer.class, id)).isEqualTo(1);
        var profile = call("GET", "/me", null, loginAs(email));
        assertThat(profile.object()).containsEntry("role", "SELLER").containsEntry("seller_approved", false);
        assertThat(profile.object().get("permissions")).asList().doesNotContain("CART.MANAGE", "WALLET.VIEW", "PRODUCT.CREATE");
    }

    @Test void invalidSellerApplicationRollsBackTheNewAccount() throws Exception {
        String email = UUID.randomUUID() + "@identity-tests.invalid";
        var body = registration(email, true); body.put("application", Map.of());
        assertThat(call("POST", "/auth/register", body, null).status()).isEqualTo(422);
        assertThat(jdbc.queryForObject("select count(*) from identity.users where email=?", Integer.class, email)).isZero();
    }

    @Test void sellerWithoutApplicationOrBuyerWithOneIsRefused() throws Exception {
        String email = UUID.randomUUID() + "@identity-tests.invalid";
        var noApplication = registration(email, true); noApplication.remove("application");
        assertThat(call("POST", "/auth/register", noApplication, null).status()).isEqualTo(422);
        var buyerWithApplication = registration(email, false); buyerWithApplication.put("application", application());
        assertThat(call("POST", "/auth/register", buyerWithApplication, null).status()).isEqualTo(422);
        assertThat(jdbc.queryForObject("select count(*) from identity.users where email=?", Integer.class, email)).isZero();
    }

    @Test void duplicateEmailIsAConflictAndBuyerCannotSubmitSellerApplications() throws Exception {
        var buyer = user("BUYER", false);
        assertThat(call("POST", "/auth/register", registration(buyer.email(), false), null).status()).isEqualTo(409);
        assertThat(call("POST", "/me/seller-application", application(), login(buyer)).status()).isEqualTo(403);
    }
}
