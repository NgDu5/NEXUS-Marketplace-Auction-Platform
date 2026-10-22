package com.group04.platform.identity;

import com.group04.platform.platform.security.Access;
import com.group04.platform.platform.security.Actor;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.support.TransactionTemplate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
class AccessAndRbacSecurityTest {

    @Autowired JdbcTemplate jdbc;
    @Autowired Access access;
    @Autowired UserSessions userSessions;
    @Autowired TransactionTemplate tx;

    private UUID buyerRoleId;
    private UUID sellerRoleId;
    private UUID adminRoleId;

    @BeforeEach
    void setupRoles() {
        buyerRoleId = jdbc.queryForObject("SELECT id FROM identity.roles WHERE code = 'BUYER'", UUID.class);
        sellerRoleId = jdbc.queryForObject("SELECT id FROM identity.roles WHERE code = 'SELLER'", UUID.class);
        adminRoleId = jdbc.queryForObject("SELECT id FROM identity.roles WHERE code = 'ADMIN'", UUID.class);
    }

    @Test
    @DisplayName("Role FK constraint: mandatory FK, allows multiple users per role (not unique), restricts deletion")
    void roleFkConstraintAndMultiUserPerRole() {
        UUID u1 = UUID.randomUUID();
        UUID u2 = UUID.randomUUID();

        // 1. Many users hold the same role: role_id itself is NOT unique
        jdbc.update(
            "INSERT INTO identity.users (id, email, full_name, phone, password_hash, role_id) VALUES (?, ?, ?, ?, ?, ?)",
            u1, "buyer1-" + u1 + "@nexus.local", "Buyer One", "0901", "hash", buyerRoleId
        );
        jdbc.update(
            "INSERT INTO identity.users (id, email, full_name, phone, password_hash, role_id) VALUES (?, ?, ?, ?, ?, ?)",
            u2, "buyer2-" + u2 + "@nexus.local", "Buyer Two", "0902", "hash", buyerRoleId
        );

        int count = jdbc.queryForObject("SELECT count(*) FROM identity.users WHERE role_id = ?", Integer.class, buyerRoleId);
        assertThat(count).isGreaterThanOrEqualTo(2);

        // 2. Reject non-existent role FK
        UUID invalidRole = UUID.randomUUID();
        assertThatThrownBy(() ->
            jdbc.update(
                "INSERT INTO identity.users (id, email, full_name, phone, password_hash, role_id) VALUES (?, ?, ?, ?, ?, ?)",
                UUID.randomUUID(), "invalid-role@nexus.local", "Invalid", "0900", "hash", invalidRole
            )
        ).isInstanceOf(DataIntegrityViolationException.class);

        // 3. Reject role deletion while referenced (ON DELETE RESTRICT)
        assertThatThrownBy(() ->
            jdbc.update("DELETE FROM identity.roles WHERE id = ?", buyerRoleId)
        ).isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    @DisplayName("Case-insensitive unique account email via lower(email) index")
    void caseInsensitiveUniqueEmail() {
        String baseEmail = "unique-" + UUID.randomUUID();
        jdbc.update(
            "INSERT INTO identity.users (id, email, full_name, phone, password_hash, role_id) VALUES (?, ?, ?, ?, ?, ?)",
            UUID.randomUUID(), baseEmail.toLowerCase() + "@nexus.local", "First User", "0901", "hash", buyerRoleId
        );

        // Attempt insert with UPPERCASE email variant must violate unique constraint
        assertThatThrownBy(() ->
            jdbc.update(
                "INSERT INTO identity.users (id, email, full_name, phone, password_hash, role_id) VALUES (?, ?, ?, ?, ?, ?)",
                UUID.randomUUID(), baseEmail.toUpperCase() + "@NEXUS.LOCAL", "Second User", "0902", "hash", buyerRoleId
            )
        ).isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    @DisplayName("Permission checks and pending-seller gating logic")
    void permissionsAndSellerGating() {
        UUID buyerId = UUID.randomUUID();
        UUID pendingSellerId = UUID.randomUUID();
        UUID approvedSellerId = UUID.randomUUID();

        jdbc.update(
            "INSERT INTO identity.users (id, email, full_name, phone, password_hash, role_id, seller_approved_at) VALUES (?, ?, ?, ?, ?, ?, NULL)",
            buyerId, "buyer-" + buyerId + "@nexus.local", "Buyer", "0901", "hash", buyerRoleId
        );
        jdbc.update(
            "INSERT INTO identity.users (id, email, full_name, phone, password_hash, role_id, seller_approved_at) VALUES (?, ?, ?, ?, ?, ?, NULL)",
            pendingSellerId, "pending-" + pendingSellerId + "@nexus.local", "Pending Seller", "0902", "hash", sellerRoleId
        );
        jdbc.update(
            "INSERT INTO identity.users (id, email, full_name, phone, password_hash, role_id, seller_approved_at) VALUES (?, ?, ?, ?, ?, ?, clock_timestamp())",
            approvedSellerId, "approved-" + approvedSellerId + "@nexus.local", "Approved Seller", "0903", "hash", sellerRoleId
        );

        // Buyer permissions
        assertThat(access.permitted(buyerId, "CART.MANAGE")).isTrue();
        assertThat(access.permitted(buyerId, "AUCTION.BID")).isTrue();
        assertThat(access.permitted(buyerId, "PRODUCT.CREATE")).isFalse();

        // Pending Seller: allowed to submit application, but gated from merchant activities
        assertThat(access.permitted(pendingSellerId, "SELLER_APPLICATION.SUBMIT")).isTrue();
        assertThat(access.permitted(pendingSellerId, "PRODUCT.CREATE")).isFalse();
        assertThat(access.permitted(pendingSellerId, "AUCTION.CREATE")).isFalse();
        assertThat(access.permitted(pendingSellerId, "ORDER.PREPARE")).isFalse();

        // Approved Seller: merchant activities are now unlocked, but buying/bidding is denied
        assertThat(access.permitted(approvedSellerId, "PRODUCT.CREATE")).isTrue();
        assertThat(access.permitted(approvedSellerId, "AUCTION.CREATE")).isTrue();
        assertThat(access.permitted(approvedSellerId, "ORDER.PREPARE")).isTrue();
        assertThat(access.permitted(approvedSellerId, "AUCTION.BID")).isFalse();
        assertThat(access.permitted(approvedSellerId, "CART.MANAGE")).isFalse();
    }

    @Test
    @DisplayName("Revoke-all-sessions primitive invalidates active sessions")
    void revokeAllSessionsPrimitive() {
        UUID userId = UUID.randomUUID();
        UUID s1 = UUID.randomUUID();
        UUID s2 = UUID.randomUUID();

        jdbc.update(
            "INSERT INTO identity.users (id, email, full_name, phone, password_hash, role_id) VALUES (?, ?, ?, ?, ?, ?)",
            userId, "user-sess-" + userId + "@nexus.local", "Session User", "0901", "hash", buyerRoleId
        );

        jdbc.update(
            "INSERT INTO identity.auth_sessions (id, user_id, refresh_token_hash, expires_at) VALUES (?, ?, ?, clock_timestamp() + interval '7 days')",
            s1, userId, "hash-s1-" + s1
        );
        jdbc.update(
            "INSERT INTO identity.auth_sessions (id, user_id, refresh_token_hash, expires_at) VALUES (?, ?, ?, clock_timestamp() + interval '7 days')",
            s2, userId, "hash-s2-" + s2
        );

        assertThat(userSessions.isSessionActive(s1)).isTrue();
        assertThat(userSessions.isSessionActive(s2)).isTrue();

        // Invoke published primitive for TV3/Thai
        userSessions.revokeAllSessions(userId);

        assertThat(userSessions.isSessionActive(s1)).isFalse();
        assertThat(userSessions.isSessionActive(s2)).isFalse();
    }

    @Test
    @DisplayName("Last-active-admin safety primitive: prevents deactivating/demoting the sole active admin")
    void lastActiveAdminSafetyPrimitive() {
        // Ensure there is exactly one active administrator in test context
        UUID adminId = UUID.randomUUID();
        jdbc.update(
            "INSERT INTO identity.users (id, email, full_name, phone, password_hash, role_id, status) VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE')",
            adminId, "sole-admin-" + adminId + "@nexus.local", "Sole Admin", "0999", "hash", adminRoleId
        );

        // Deactivating ALL admins must be prevented by guard_last_admin trigger
        assertThatThrownBy(() ->
            jdbc.update(
                "UPDATE identity.users SET status = 'DISABLED' WHERE role_id = ?", adminRoleId
            )
        ).hasMessageContaining("Must retain an active administrator with RBAC management rights");
    }

    @Test
    @DisplayName("Concurrency test: last-active-admin guard serializes concurrent demotion attempts")
    void lastAdminConcurrencySafety() throws Exception {
        UUID a1 = UUID.randomUUID();
        UUID a2 = UUID.randomUUID();

        jdbc.update(
            "INSERT INTO identity.users (id, email, full_name, phone, password_hash, role_id, status) VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE')",
            a1, "admin1-" + a1 + "@nexus.local", "Admin 1", "0991", "hash", adminRoleId
        );
        jdbc.update(
            "INSERT INTO identity.users (id, email, full_name, phone, password_hash, role_id, status) VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE')",
            a2, "admin2-" + a2 + "@nexus.local", "Admin 2", "0992", "hash", adminRoleId
        );

        // Only these 2 admins active: deactivating any other preexisting admin fixtures to test boundary of 2
        jdbc.update("UPDATE identity.users SET status = 'DISABLED' WHERE role_id = ? AND id NOT IN (?, ?)", adminRoleId, a1, a2);

        CountDownLatch startGate = new CountDownLatch(1);
        CountDownLatch finishGate = new CountDownLatch(2);
        AtomicInteger successCount = new AtomicInteger(0);
        AtomicInteger failureCount = new AtomicInteger(0);

        Runnable task1 = () -> {
            try {
                startGate.await();
                tx.execute(status -> {
                    jdbc.update("UPDATE identity.users SET status = 'DISABLED' WHERE id = ?", a1);
                    return null;
                });
                successCount.incrementAndGet();
            } catch (Exception e) {
                failureCount.incrementAndGet();
            } finally {
                finishGate.countDown();
            }
        };

        Runnable task2 = () -> {
            try {
                startGate.await();
                tx.execute(status -> {
                    jdbc.update("UPDATE identity.users SET status = 'DISABLED' WHERE id = ?", a2);
                    return null;
                });
                successCount.incrementAndGet();
            } catch (Exception e) {
                failureCount.incrementAndGet();
            } finally {
                finishGate.countDown();
            }
        };

        Thread t1 = new Thread(task1);
        Thread t2 = new Thread(task2);
        t1.start();
        t2.start();

        startGate.countDown();
        boolean completed = finishGate.await(10, TimeUnit.SECONDS);

        assertThat(completed).isTrue();
        // At most one thread can succeed in demoting/disabling an admin; the second must fail because only 1 remained!
        assertThat(successCount.get()).isEqualTo(1);
        assertThat(failureCount.get()).isEqualTo(1);

        // Verify that exactly 1 active admin remains
        int activeAdmins = jdbc.queryForObject(
            "SELECT count(*) FROM identity.users WHERE role_id = ? AND status = 'ACTIVE'", Integer.class, adminRoleId
        );
        assertThat(activeAdmins).isGreaterThanOrEqualTo(1);
    }
}
