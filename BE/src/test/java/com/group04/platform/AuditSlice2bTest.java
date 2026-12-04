package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class AuditSlice2bTest extends NexusScenario {

    @Test
    void u01AndU04SellerSignUpIsUnapprovedAndNeverSelfElevates() {
        var seller = newUnapprovedSeller("u01");
        JsonNode me = get("/me", seller.token());
        check("U01 the sign-up created a SELLER account with ONE role, not approved yet", me.path("role").asString().equals("SELLER") && !me.path("seller_approved").asBoolean() && !me.has("roles"));
        JsonNode applications = get("/me/seller-application", seller.token());
        JsonNode first = applications.get(0);
        check("U01 its application is SUBMITTED, sensitive numbers are masked", applications.size() == 1 && first.path("status").asString().equals("SUBMITTED") && first.path("applicant_type").asString().equals("INDIVIDUAL")
            && first.path("payout_account_masked").asString().endsWith("9012") && !first.toString().contains("9704123456789012") && !first.toString().contains("012345678901"));
        JsonNode again = post("/me/seller-application", seller.token(), applicationBody("u01"));
        check("U01 submitting the same thing again returns the same single pending application", again.path("id").asString().equals(first.path("id").asString()) && get("/me/seller-application", seller.token()).size() == 1);
        var changed = applicationBody("u01"); changed.put("shopName", "Another shop name");
        Resp conflict = raw("POST", "/me/seller-application", seller.token(), changed, null, null);
        check("U01 a different application while one is pending is refused", conflict.status() == 409 && conflict.code().equals("APPLICATION_PENDING"));
        check("U01 an unapproved seller cannot list products, see seller orders, upload, or touch the address book", raw("POST", "/seller/products", seller.token(), of("title", "x"), key(), null).status() == 403
            && raw("GET", "/orders", seller.token(), null, null, null).status() == 403 && raw("GET", "/seller/inventory", seller.token(), null, null, null).status() == 403 && raw("GET", "/me/pickup-addresses", seller.token(), null, null, null).status() == 403);
        check("U01 it keeps only what a pending seller needs", me.path("permissions").toString().contains("SELLER_APPLICATION.SUBMIT") && me.path("permissions").toString().contains("PROFILE.UPDATE")
            && !me.path("permissions").toString().contains("PRODUCT.CREATE") && !me.path("permissions").toString().contains("CHECKOUT.START"));
        Resp self = raw("PUT", "/users/" + seller.id() + "/role", seller.token(), of("role", "ADMIN"), null, null);
        check("U04 a seller cannot assign roles to anyone, themselves included", self.status() == 403);
        check("U04 sellers cannot read the review queue", raw("GET", "/operations/seller-applications", seller.token(), null, null, null).status() == 403);
    }

    @Test
    void signUpAcceptsOnlyBuyerOrSellerAndTheSellerApplicationRulesDependOnTheApplicantType() {
        String email = run + "-types@test.invalid";
        Map<String, Object> base = Map.of("email", email, "password", PASSWORD, "fullName", "Fake types", "phone", "0900000021");
        check("a caller can never name a role or a status", raw("POST", "/auth/register", null, with(base, "role", "ADMIN"), null, null).status() == 422 && raw("POST", "/auth/register", null, with(base, "roles", List.of("ADMIN")), null, null).status() == 422
            && raw("POST", "/auth/register", null, with(base, "status", "ACTIVE"), null, null).status() == 422);
        check("the account type is only BUYER or SELLER", raw("POST", "/auth/register", null, with(base, "accountType", "ADMIN"), null, null).status() == 422 && raw("POST", "/auth/register", null, with(base, "accountType", "SUPPORT"), null, null).status() == 422);
        check("a SELLER sign-up needs its application and a BUYER sign-up has none", raw("POST", "/auth/register", null, with(base, "accountType", "SELLER"), null, null).status() == 422
            && raw("POST", "/auth/register", null, with(with(base, "accountType", "BUYER"), "application", applicationBody("types")), null, null).status() == 422);
        var noIdentity = applicationBody("types"); noIdentity.remove("identityNumber");
        check("an individual needs an identity number", raw("POST", "/auth/register", null, with(with(base, "accountType", "SELLER"), "application", noIdentity), null, null).status() == 422);
        var business = applicationBody("types"); business.put("applicantType", "BUSINESS"); business.remove("identityNumber");
        check("a business needs a legal name and tax code", raw("POST", "/auth/register", null, with(with(base, "accountType", "SELLER"), "application", business), null, null).status() == 422);
        var bad = applicationBody("types"); bad.put("contactPhone", "12345");
        check("bad phone/account formats are validation errors", raw("POST", "/auth/register", null, with(with(base, "accountType", "SELLER"), "application", bad), null, null).status() == 422);
        check("a refused sign-up created no account", sql("select count(*) from users where email='" + email + "'").equals("0"));
        business.put("legalName", "Công ty TNHH Thử Nghiệm"); business.put("taxCode", "0312345678");
        check("a complete business sign-up is accepted", raw("POST", "/auth/register", null, with(with(base, "accountType", "SELLER"), "application", business), null, null).status() == 200
            && sql("select r.code from users u join roles r on r.id=u.role_id where u.email='" + email + "'").equals("SELLER"));
    }

    @Test
    void u02RejectionNeedsAReasonAndAllowsResubmission() {
        var seller = newUnapprovedSeller("u02");
        String support = login("support");
        JsonNode first = get("/me/seller-application", seller.token()).get(0);
        String id = first.path("id").asString();
        check("U02 the application appears in the staff queue with the applicant", queueRow(support, id).path("applicant_email").asString().equals(seller.email()));
        check("U02 rejecting requires a reason", raw("POST", "/operations/seller-applications/" + id + "/reject", support, of("reason", ""), null, null).status() == 422);
        JsonNode rejected = post("/operations/seller-applications/" + id + "/reject", support, of("reason", "Số định danh không khớp với tên người đăng ký"));
        check("U02 REJECTED", rejected.path("status").asString().equals("REJECTED"));
        check("U02 rejecting again is a replay", post("/operations/seller-applications/" + id + "/reject", support, of("reason", "Số định danh không khớp với tên người đăng ký")).path("status").asString().equals("REJECTED"));
        post("/operations/seller-applications/" + id + "/approve", support, null, null, 409);
        check("U02 a rejected application cannot be approved afterwards", true);
        JsonNode mine = get("/me/seller-application", seller.token());
        check("U02 the applicant sees the reason and is still not approved", mine.get(0).path("status").asString().equals("REJECTED") && mine.get(0).path("decision_reason").asString().contains("không khớp") && !get("/me", seller.token()).path("seller_approved").asBoolean());
        var corrected = applicationBody("u02"); corrected.put("identityNumber", "098765432109");
        JsonNode second = post("/me/seller-application", seller.token(), corrected);
        mine = get("/me/seller-application", seller.token());
        check("U02 resubmission creates a new SUBMITTED application and keeps the history", second.path("status").asString().equals("SUBMITTED") && mine.size() == 2
            && mine.get(0).path("id").asString().equals(second.path("id").asString()) && mine.get(1).path("status").asString().equals("REJECTED"));
    }

    @Test
    void u03ApprovalMakesAnApprovedSellerOnlyAndProvisionsPickup() {
        var seller = newUnapprovedSeller("u03");
        String support = login("support");
        String id = get("/me/seller-application", seller.token()).get(0).path("id").asString();
        JsonNode approved = post("/operations/seller-applications/" + id + "/approve", support, null);
        check("U03 approved", approved.path("status").asString().equals("APPROVED"));
        check("U03 approving again does not duplicate anything", post("/operations/seller-applications/" + id + "/approve", support, null).path("status").asString().equals("APPROVED"));
        JsonNode me = get("/me", seller.token());
        check("U03 the account is an approved SELLER and nothing else (no BUYER added)", me.path("role").asString().equals("SELLER") && me.path("seller_approved").asBoolean() && me.path("permissions").toString().contains("PRODUCT.CREATE")
            && !me.path("permissions").toString().contains("CHECKOUT.START") && !me.path("permissions").toString().contains("AUCTION.BID") && !me.path("permissions").toString().contains("WALLET."));
        JsonNode pickups = get("/me/pickup-addresses", seller.token());
        check("U03 the shop's pickup address was provisioned as the default", pickups.size() == 1 && pickups.get(0).path("is_default").asBoolean() && pickups.get(0).path("address_line").asString().contains("Fake pickup of u03"));
        Resp again = raw("POST", "/me/seller-application", seller.token(), applicationBody("u03"), null, null);
        check("U03 an approved seller cannot apply again", again.status() == 409 && again.code().equals("ALREADY_SELLER"));
        var other = newSeller("u03-other");
        var p = product(other.token(), category(), "u03", 2);
        var mine = product(seller.token(), category(), "u03-mine", 1);
        check("U03 the approved seller can list a product (through moderation)", mine.product().path("moderation_status").asString().equals("APPROVED"));
        Resp buy = raw("POST", "/checkout/quote", seller.token(), checkoutBodyTo(p.id(), 1, pickups.get(0).path("id").asString()), null, null);
        check("U03 but a seller never buys, bids or tops up: those belong to the buyer account", buy.status() == 403 && raw("POST", "/auctions/" + java.util.UUID.randomUUID() + "/bids", seller.token(), of("amount", "100000"), key(), null).status() == 403
            && raw("GET", "/me/cart", seller.token(), null, null, null).status() == 403);
        check("U03 the decision is audited with the reviewer", sql("select count(*) from audit_logs where action='SELLER_APPLICATION.APPROVED' and details='User " + seller.id() + "' and actor_id is not null").equals("1"));
    }

    @Test
    void reviewerCannotApproveOwnApplicationAndDisabledApplicantsAreNotPromoted() {
        var self = newUnapprovedSeller("selfreview");
        JsonNode role = post("/roles", admin(), of("code", "SELFREV_" + run.toUpperCase(), "name", "Self review probe"));
        put("/roles/" + role.path("id").asString() + "/permissions", admin(), of("permissions", List.of("SELLER_APPLICATION.SUBMIT", "SELLER_APPLICATION.REVIEW", "PROFILE.VIEW")));
        put("/users/" + self.id() + "/role", admin(), of("role", role.path("code").asString()));
        String token = post("/auth/login", null, of("email", self.email(), "password", PASSWORD)).path("token").asString();
        String id = get("/me/seller-application", token).get(0).path("id").asString();
        Resp mine = raw("POST", "/operations/seller-applications/" + id + "/approve", token, null, null, null);
        check("a reviewer cannot approve their own application", mine.status() == 409 && mine.code().equals("SELF_REVIEW_FORBIDDEN"));
        var gone = newUnapprovedSeller("disabled");
        String goneId = get("/me/seller-application", gone.token()).get(0).path("id").asString();
        patch("/users/" + gone.id() + "/status", admin(), of("status", "DISABLED"));
        Resp inactive = raw("POST", "/operations/seller-applications/" + goneId + "/approve", admin(), null, null, null);
        check("a disabled applicant is not promoted", inactive.status() == 409 && inactive.code().equals("APPLICANT_INACTIVE") && sql("select seller_approved_at is null from users where id='" + gone.id() + "'").equals("t"));
    }

    @Test
    void anAccountHasExactlyOneRoleAndChangingItEndsTheOldSessions() {
        var buyer = newBuyer("one-role");
        check("a registered buyer has one role", get("/me", buyer.token()).path("role").asString().equals("BUYER"));
        check("the multi-role table is gone", sql("select count(*) from information_schema.tables where table_name='user_roles'").equals("0")
            && sql("select count(*) from users where role_id is null").equals("0"));
        check("support cannot change roles", raw("PUT", "/users/" + buyer.id() + "/role", support(), of("role", "SUPPORT"), null, null).status() == 403);
        check("an unknown or malformed role is refused", raw("PUT", "/users/" + buyer.id() + "/role", admin(), of("role", "NOPE"), null, null).status() == 404 && raw("PUT", "/users/" + buyer.id() + "/role", admin(), of("role", "no way"), null, null).status() == 422
            && raw("PUT", "/users/" + buyer.id() + "/role", admin(), java.util.Map.of(), null, null).status() == 422);
        Resp handOut = raw("PUT", "/users/" + buyer.id() + "/role", admin(), of("role", "SELLER"), null, null);
        check("not even an admin can hand out SELLER (it comes from the seller sign-up and its approval)", handOut.status() == 409 && handOut.code().equals("SELLER_NEEDS_APPLICATION"));
        check("the multi-role body of the old API is no longer a thing", raw("PUT", "/users/" + buyer.id() + "/role", admin(), of("roles", List.of("BUYER", "SUPPORT")), null, null).status() == 422);
        JsonNode changed = put("/users/" + buyer.id() + "/role", admin(), of("role", "SUPPORT"));
        check("an Admin sets the one role", changed.path("role").asString().equals("SUPPORT"));
        check("the old sessions are revoked: the old token is useless, the buyer must sign in again", raw("GET", "/me", buyer.token(), null, null, null).status() == 401);
        String fresh = post("/auth/login", null, of("email", buyer.email(), "password", PASSWORD)).path("token").asString();
        JsonNode me = get("/me", fresh);
        check("the new session carries only the new role's permissions (a staff account does not buy)", me.path("role").asString().equals("SUPPORT") && me.path("permissions").toString().contains("CASE.HANDLE") && !me.path("permissions").toString().contains("CHECKOUT.START"));
        check("nobody changes their own role", raw("PUT", "/users/" + sqlAdmin() + "/role", admin(), of("role", "BUYER"), null, null).code().equals("SELF_ROLE_CHANGE_FORBIDDEN"));
        check("the list shows one role per account and the filter works", get("/operations/users?q=" + buyer.email(), admin()).get(0).path("role").asString().equals("SUPPORT") && get("/operations/users?role=SUPPORT&q=" + run, admin()).size() == 1);
        check("the migration kept the evidence of who held what", Integer.parseInt(sql("select count(*) from account_role_migration where assigned_role in('ADMIN','SUPPORT','SELLER','BUYER')")) >= 6
            && sql("select previous_roles::text from account_role_migration where user_id=md5('u:seller-a')::uuid").equals("{BUYER,SELLER}") && sql("select assigned_role from account_role_migration where user_id=md5('u:seller-a')::uuid").equals("SELLER"));
    }

    private String sqlAdmin() { return sql("select id from users where email='admin@nexus-demo.invalid'"); }

    private static Map<String, Object> with(Map<String, Object> base, String key, Object value) {
        var copy = new java.util.LinkedHashMap<>(base);
        copy.put(key, value);
        return copy;
    }

    private JsonNode queueRow(String token, String applicationId) {
        for (JsonNode row : get("/operations/seller-applications?status=SUBMITTED", token)) if (row.path("application").path("id").asString().equals(applicationId)) return row;
        throw new AssertionError("application not in queue");
    }
}
