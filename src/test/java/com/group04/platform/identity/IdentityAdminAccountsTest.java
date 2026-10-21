package com.group04.platform.identity;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.Test;

/** Real HTTP -> permission checks -> transaction -> PostgreSQL, with synthetic accounts only. */
class IdentityAdminAccountsTest extends IdentityTestSupport {
    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> list(String path, String token) throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/v1" + path))
            .header("Authorization", "Bearer " + token).GET().build();
        var response = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());
        assertThat(response.statusCode()).isEqualTo(200);
        return mapper.readValue(response.body(), List.class);
    }

    @Test void listShowsOneRoleWithoutCredentialsAndSupportsSearchAndPagination() throws Exception {
        var admin = user("ADMIN", false);
        var buyer = user("BUYER", false);
        String token = login(admin);
        var rows = list("/users?q=" + buyer.email() + "&size=1", token);
        assertThat(rows).hasSize(1);
        assertThat(rows.getFirst()).containsEntry("role", "BUYER").containsEntry("id", buyer.id().toString())
            .doesNotContainKeys("roles", "password_hash", "passwordHash", "phone");
        assertThat(list("/users?q=" + buyer.email() + "&size=1&page=1", token)).isEmpty();
        assertThat(call("GET", "/users?size=101", null, token).status()).isEqualTo(422);
        assertThat(call("GET", "/users?page=-1", null, token).status()).isEqualTo(422);
        assertThat(list("/roles/assignable", token)).extracting(row -> row.get("code"))
            .containsExactly("ADMIN", "BUYER", "SUPPORT");
    }

    @Test void roleChangeRevokesAllTargetSessionsAndReplayDoesNotLogOutNewSession() throws Exception {
        var admin = user("ADMIN", false);
        var target = user("BUYER", false);
        String adminToken = login(admin), first = login(target), second = login(target);
        var change = call("PUT", "/users/" + target.id() + "/role", Map.of("role", "SUPPORT"), adminToken);
        assertThat(change.status()).isEqualTo(200);
        assertThat(change.object()).containsEntry("role", "SUPPORT");
        assertThat(call("GET", "/me", null, first).status()).isEqualTo(401);
        assertThat(call("GET", "/me", null, second).status()).isEqualTo(401);
        String newToken = login(target);
        assertThat(call("GET", "/me", null, newToken).object()).containsEntry("role", "SUPPORT").doesNotContainKey("roles");
        assertThat(call("PUT", "/users/" + target.id() + "/role", Map.of("role", "SUPPORT"), adminToken).status()).isEqualTo(200);
        assertThat(call("GET", "/me", null, newToken).status()).isEqualTo(200);
        assertThat(jdbc.queryForObject("select count(*) from identity.account_audit_logs where user_id=? and action='USER.ASSIGN_ROLE'",
            Integer.class, target.id())).isEqualTo(1);
        assertThat(jdbc.queryForObject("select actor_id from identity.account_audit_logs where user_id=? and action='USER.ASSIGN_ROLE'",
            UUID.class, target.id())).isEqualTo(admin.id());
    }

    @Test void ownRoleSellerGrantInvalidRoleAndMissingTargetAreRejectedWithoutSideEffects() throws Exception {
        var admin = user("ADMIN", false);
        var buyer = user("BUYER", false);
        String token = login(admin), buyerToken = login(buyer);
        var self = call("PUT", "/users/" + admin.id() + "/role", Map.of("role", "BUYER"), token);
        assertThat(self.status()).isEqualTo(409);
        assertThat(self.object()).containsEntry("code", "SELF_ROLE_CHANGE_FORBIDDEN");
        for (var body : List.of(Map.of("role", "SELLER"), Map.of("role", "UNKNOWN"), Map.of("roles", List.of("ADMIN")))) {
            assertThat(call("PUT", "/users/" + buyer.id() + "/role", body, token).status()).isEqualTo(422);
        }
        assertThat(call("PUT", "/users/" + UUID.randomUUID() + "/role", Map.of("role", "BUYER"), token).status()).isEqualTo(404);
        assertThat(call("GET", "/me", null, buyerToken).object()).containsEntry("role", "BUYER");
        assertThat(call("GET", "/me", null, token).status()).isEqualTo(200);
        assertThat(jdbc.queryForObject("select count(*) from identity.account_audit_logs where user_id=? and action='USER.ASSIGN_ROLE'",
            Integer.class, buyer.id())).isZero();
    }

    @Test void buyerSellerAndSupportCannotAssignRolesAndSupportCanOnlyRead() throws Exception {
        var target = user("BUYER", false);
        for (String role : List.of("BUYER", "SELLER", "SUPPORT")) {
            String token = login(user(role, true));
            assertThat(call("PUT", "/users/" + target.id() + "/role", Map.of("role", "ADMIN"), token).status()).isEqualTo(403);
            assertThat(call("GET", "/roles/assignable", null, token).status()).isEqualTo(403);
            if (role.equals("SUPPORT")) assertThat(list("/users?q=" + target.email(), token)).hasSize(1);
            else assertThat(call("GET", "/users", null, token).status()).isEqualTo(403);
        }
        assertThat(call("PUT", "/users/" + target.id() + "/role", Map.of("role", "ADMIN"), null).status()).isEqualTo(401);
    }

    @Test void crossedAdminChangesDoNotDeadlockOrAllowBothOldSessionsToWrite() throws Exception {
        var first = user("ADMIN", false);
        var second = user("ADMIN", false);
        String firstToken = login(first), secondToken = login(second);
        var start = new CountDownLatch(1);
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            var one = executor.submit(() -> { start.await(); return call("PUT", "/users/" + second.id() + "/role", Map.of("role", "SUPPORT"), firstToken).status(); });
            var two = executor.submit(() -> { start.await(); return call("PUT", "/users/" + first.id() + "/role", Map.of("role", "SUPPORT"), secondToken).status(); });
            start.countDown();
            var statuses = List.of(one.get(20, TimeUnit.SECONDS), two.get(20, TimeUnit.SECONDS));
            assertThat(statuses).contains(200).allMatch(status -> status == 200 || status == 401 || status == 403);
            assertThat(statuses.stream().filter(status -> status == 200).count()).isEqualTo(1);
        }
        assertThat(jdbc.queryForObject("select count(*) from identity.users u join identity.roles r on r.id=u.role_id where u.id in (?,?) and r.code='ADMIN'",
            Integer.class, first.id(), second.id())).isEqualTo(1);
    }
}
