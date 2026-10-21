package com.group04.platform.identity;
import java.util.Map;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.*;

class IdentityLoginTest extends IdentityTestSupport {
    @Test void loginExposesOneRoleAndLogoutInvalidatesTheCurrentSession() throws Exception {
        var buyer=user("BUYER",false);String token=login(buyer);
        var profile=call("GET","/me",null,token);
        assertThat(profile.status()).isEqualTo(200);
        assertThat(profile.object()).containsEntry("role","BUYER").doesNotContainKey("roles");
        assertThat(call("POST","/auth/logout",null,token).status()).isEqualTo(200);
        assertThat(call("GET","/me",null,token).status()).isEqualTo(401);
    }
    @Test void unknownAccountAndWrongPasswordHaveTheSameFailure() throws Exception {
        var buyer=user("BUYER",false);
        var known=call("POST","/auth/login",Map.of("email",buyer.email(),"password","Wrong test password"),null);
        var unknown=call("POST","/auth/login",Map.of("email","missing-"+buyer.email(),"password","Wrong test password"),null);
        assertThat(known.status()).isEqualTo(401);assertThat(unknown.status()).isEqualTo(401);
        assertThat(known.object().get("code")).isEqualTo(unknown.object().get("code"));
        assertThat(known.object().get("detail")).isEqualTo(unknown.object().get("detail"));
    }
    @Test void separateLoginsRemainIndependentAndBulkRevocationIsEffective() throws Exception {
        var buyer=user("BUYER",false);String first=login(buyer),second=login(buyer);
        assertThat(first).isNotEqualTo(second);
        call("POST","/auth/logout",null,first);
        assertThat(call("GET","/me",null,second).status()).isEqualTo(200);
        jdbc.update("update identity.auth_sessions set revoked_at=clock_timestamp() where user_id=?",buyer.id());
        assertThat(call("GET","/me",null,second).status()).isEqualTo(401);
    }
    @Test void unauthenticatedProfileAccessIsDenied() throws Exception {
        assertThat(call("GET","/me",null,null).status()).isEqualTo(401);
    }
}
