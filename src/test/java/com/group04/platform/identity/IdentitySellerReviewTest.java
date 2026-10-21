package com.group04.platform.identity;
import java.util.*;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.*;

class IdentitySellerReviewTest extends IdentityTestSupport {
    private Map<String,Object> application() {
        return Map.of("applicantType", "INDIVIDUAL", "shopName", "TV5 Test Shop", "identityNumber", "000000000000",
            "contactName", "TV5 Test", "contactPhone", "0900000001", "pickupAddress", "1 Duong Thu Nghiem, Quan Test",
            "payoutBank", "Demo Bank", "payoutAccountName", "FAKE TV5", "payoutAccountNumber", "000000000001");
    }
    User seller() throws Exception {
        String email=UUID.randomUUID()+"@identity-tests.invalid";
        var body = Map.of("email",email,"password","Correct test password","fullName","TV5 Test",
            "phone","0900000001","accountType","SELLER","application",application());
        assertThat(call("POST","/auth/register",body,null).status()).isEqualTo(200);
        return new User(email,jdbc.queryForObject("select id from identity.users where email=?",UUID.class,email));
    }
    UUID applicationOf(User seller) { return jdbc.queryForObject("select id from identity.seller_applications where user_id=? and status='SUBMITTED'",UUID.class,seller.id()); }
    @Test void supportApprovalIsReplaySafeAndSellerStillCannotBuy() throws Exception {
        var seller=seller();UUID app=applicationOf(seller);String sellerToken=login(seller),support=login(user("SUPPORT",false));
        assertThat(call("POST","/operations/seller-applications/"+app+"/approve",null,support).status()).isEqualTo(200);
        assertThat(call("POST","/operations/seller-applications/"+app+"/approve",null,support).status()).isEqualTo(200);
        var profile=call("GET","/me",null,sellerToken);
        assertThat(profile.object()).containsEntry("role","SELLER").containsEntry("seller_approved",true);
        assertThat(profile.object().get("permissions")).asList().contains("PRODUCT.CREATE").doesNotContain("CART.MANAGE","AUCTION.BID","WALLET.TOPUP");
        assertThat(jdbc.queryForObject("select count(*) from identity.account_audit_logs where user_id=? and action='SELLER_APPLICATION.APPROVED'",Integer.class,seller.id())).isEqualTo(1);
    }
    @Test void buyerCannotReviewAndSupportNeedsARejectionReason() throws Exception {
        var seller=seller();UUID app=applicationOf(seller);
        assertThat(call("POST","/operations/seller-applications/"+app+"/approve",null,login(user("BUYER",false))).status()).isEqualTo(403);
        String support=login(user("SUPPORT",false));
        assertThat(call("POST","/operations/seller-applications/"+app+"/reject",Map.of("reason","no"),support).status()).isEqualTo(422);
        assertThat(call("POST","/operations/seller-applications/"+app+"/reject",Map.of("reason","Fake test rejection"),support).status()).isEqualTo(200);
        assertThat(jdbc.queryForObject("select status from identity.seller_applications where id=?",String.class,app)).isEqualTo("REJECTED");
        assertThat(call("POST","/operations/seller-applications/"+app+"/approve",null,support).status()).isEqualTo(409);
        assertThat(call("POST","/me/seller-application",application(),login(seller)).status()).isEqualTo(200);
    }
    @Test void selfReviewIsForbiddenEvenIfAnApplicantsRoleChangesToSupport() throws Exception {
        var seller=seller();UUID app=applicationOf(seller);
        jdbc.update("update identity.users set role_id=(select id from identity.roles where code='SUPPORT') where id=?",seller.id());
        assertThat(call("POST","/operations/seller-applications/"+app+"/approve",null,login(seller)).status()).isEqualTo(409);
        assertThat(jdbc.queryForObject("select status from identity.seller_applications where id=?",String.class,app)).isEqualTo("SUBMITTED");
    }
}
