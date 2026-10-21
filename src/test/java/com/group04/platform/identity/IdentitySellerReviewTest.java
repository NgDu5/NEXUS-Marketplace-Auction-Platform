package com.group04.platform.identity;
import java.util.*;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.*;

class IdentitySellerReviewTest extends IdentityTestSupport {
    Fixture seller() throws Exception {
        String email=UUID.randomUUID()+"@identity-tests.invalid";
        assertThat(call("POST","/auth/register",registration(email,true),null).status()).isEqualTo(200);
        return new Fixture(jdbc.queryForObject("select id from users where email=?",UUID.class,email),email);
    }
    UUID applicationOf(Fixture seller) { return jdbc.queryForObject("select id from seller_applications where user_id=? and status='SUBMITTED'",UUID.class,seller.id()); }
    @Test void supportApprovalIsReplaySafeAndSellerStillCannotBuy() throws Exception {
        var seller=seller();UUID app=applicationOf(seller);String sellerToken=login(seller),support=login(user("SUPPORT",false));
        assertThat(call("POST","/operations/seller-applications/"+app+"/approve",null,support).status()).isEqualTo(200);
        assertThat(call("POST","/operations/seller-applications/"+app+"/approve",null,support).status()).isEqualTo(200);
        var profile=call("GET","/me",null,sellerToken);
        assertThat(profile.object()).containsEntry("role","SELLER").containsEntry("seller_approved",true);
        assertThat(profile.object().get("permissions")).asList().contains("PRODUCT.CREATE").doesNotContain("CART.MANAGE","AUCTION.BID","WALLET.TOPUP");
        assertThat(jdbc.queryForObject("select count(*) from audit_logs where event_key=?",Integer.class,"seller-application-decision:"+app)).isEqualTo(1);
    }
    @Test void buyerCannotReviewAndSupportNeedsARejectionReason() throws Exception {
        var seller=seller();UUID app=applicationOf(seller);
        assertThat(call("POST","/operations/seller-applications/"+app+"/approve",null,login(user("BUYER",false))).status()).isEqualTo(403);
        String support=login(user("SUPPORT",false));
        assertThat(call("POST","/operations/seller-applications/"+app+"/reject",Map.of("reason","no"),support).status()).isEqualTo(422);
        assertThat(call("POST","/operations/seller-applications/"+app+"/reject",Map.of("reason","Fake test rejection"),support).status()).isEqualTo(200);
        assertThat(jdbc.queryForObject("select status from seller_applications where id=?",String.class,app)).isEqualTo("REJECTED");
        assertThat(call("POST","/operations/seller-applications/"+app+"/approve",null,support).status()).isEqualTo(409);
        assertThat(call("POST","/me/seller-application",application(),login(seller)).status()).isEqualTo(200);
    }
    @Test void selfReviewIsForbiddenEvenIfAnApplicantsRoleChangesToSupport() throws Exception {
        var seller=seller();UUID app=applicationOf(seller);
        jdbc.update("update users set role_id=md5('role:SUPPORT')::uuid where id=?",seller.id());
        assertThat(call("POST","/operations/seller-applications/"+app+"/approve",null,login(seller)).status()).isEqualTo(409);
        assertThat(jdbc.queryForObject("select status from seller_applications where id=?",String.class,app)).isEqualTo("SUBMITTED");
    }
}
