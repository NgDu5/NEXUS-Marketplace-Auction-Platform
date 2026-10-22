package com.group04.platform.identity.internal.repository;

import com.group04.platform.identity.internal.dto.AuthResponses.Profile;
import com.group04.platform.identity.internal.dto.AuthResponses.UserRow;
import com.group04.platform.platform.exception.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.sql.Array;
import java.sql.SQLException;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

/** identity.users, their role/permission codes and the account-status SQL. */
@Repository
public class UserRepository {
    public record LoginRow(UUID id, String passwordHash) {}

    private final JdbcTemplate jdbc;

    public UserRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    /** A new ACTIVE account with its ONE role (by code). A SELLER starts unapproved. */
    public UUID insert(String email, String fullName, String phone, String passwordHash, String deliveryAddress, String roleCode) {
        return jdbc.queryForObject("insert into identity.users(email,full_name,phone,password_hash,status,delivery_address,role_id) values(?,?,?,?,'ACTIVE',?,(select id from identity.roles where code=? and is_active)) returning id", UUID.class,
            email, fullName, phone, passwordHash, deliveryAddress, roleCode);
    }

    /** Staff approved this SELLER account (once; a repeat changes nothing). Returns 0 when the account is not a SELLER. */
    public int approveSeller(UUID user) {
        return jdbc.update("update identity.users set seller_approved_at=coalesce(seller_approved_at,clock_timestamp()),version=version+1 where id=? and role_id=(select id from identity.roles where code='SELLER')", user);
    }

    public boolean sellerApproved(UUID user) { return Boolean.TRUE.equals(jdbc.queryForObject("select seller_approved_at is not null from identity.users where id=?", Boolean.class, user)); }

    public boolean isSeller(UUID user) { return "SELLER".equals(roleCode(user)); }

    /** Moves the account to its new single role (the caller revokes its sessions). */
    public void setRole(UUID user, UUID roleId) { jdbc.update("update identity.users set role_id=?,version=version+1,updated_at=clock_timestamp() where id=?", roleId, user); }

    public String passwordHash(UUID user) { return jdbc.queryForObject("select password_hash from identity.users where id=?", String.class, user); }

    public void setPassword(UUID user, String passwordHash) { jdbc.update("update identity.users set password_hash=?,version=version+1,updated_at=clock_timestamp() where id=?", passwordHash, user); }

    /** The id of an ACTIVE account with this e-mail (no lock), or null. */
    public UUID activeIdByEmail(String email) {
        var ids = jdbc.queryForList("select id from identity.users where lower(email)=lower(?) and status='ACTIVE'", UUID.class, email);
        return ids.isEmpty() ? null : ids.getFirst();
    }

    public boolean isActive(UUID user) { return jdbc.queryForObject("select count(*) from identity.users where id=? and status='ACTIVE'", Integer.class, user) > 0; }

    /** Locks the row: concurrent logins of the same account serialise. Null when the account does not exist or is not ACTIVE. */
    public LoginRow lockActiveByEmail(String email) {
        var rows = jdbc.query("select id,password_hash from identity.users where lower(email)=lower(?) and status='ACTIVE' for no key update", (rs, n) -> new LoginRow(Sql.uuid(rs, "id"), rs.getString("password_hash")), email);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public Profile profile(UUID id) {
        var rows = jdbc.query("select u.id,u.email,u.full_name,u.phone,u.delivery_address,u.status,u.version,r.code role_code,(u.seller_approved_at is not null) seller_approved from identity.users u join identity.roles r on r.id=u.role_id where u.id=?",
            (rs, n) -> new Profile(Sql.uuid(rs, "id"), rs.getString("email"), rs.getString("full_name"), rs.getString("phone"), rs.getString("delivery_address"), rs.getString("status"), Sql.integer(rs, "version"),
                rs.getString("role_code"), rs.getBoolean("seller_approved"), null), id);
        if (rows.isEmpty()) throw Failure.missing();
        var p = rows.getFirst();
        return new Profile(p.id(), p.email(), p.fullName(), p.phone(), p.deliveryAddress(), p.status(), p.version(), p.role(), p.sellerApproved(), permissionCodes(id));
    }

    /** The one role of the account. */
    public String roleCode(UUID user) {
        var codes = jdbc.queryForList("select r.code from identity.roles r join identity.users u on u.role_id=r.id where u.id=?", String.class, user);
        if (codes.isEmpty()) throw Failure.missing();
        return codes.getFirst();
    }

    /** identity.permissions the user effectively holds right now. */
    public List<String> permissionCodes(UUID user) {
        return jdbc.queryForList("select distinct p.code from identity.permissions p join identity.role_permissions rp on rp.permission_id=p.id join identity.users u on u.role_id=rp.role_id where u.id=? and identity.user_has_permission(?,p.code) order by p.code", String.class, user, user);
    }

    /** Name and phone only: delivery addresses are kept in the address book, and the old free-text column is no longer written (NX-09). */
    public void updateProfile(UUID id, String fullName, String phone) {
        jdbc.update("update identity.users set full_name=?,phone=?,version=version+1,updated_at=clock_timestamp() where id=?", fullName, phone, id);
    }

    /** Row lock used by administrators before changing identity.roles or status; 404 when the user does not exist. */
    public void lock(UUID id) {
        if (jdbc.queryForList("select id from identity.users where id=? for no key update", UUID.class, id).isEmpty()) throw Failure.missing();
    }

    public void setStatus(UUID id, String status) { jdbc.update("update identity.users set status=?,version=version+1 where id=?", status, id); }

    /** Seed hook: enable the shared fake password for demo accounts that were created without one. */
    public void enableDemoLogins(String passwordHash) {
        jdbc.update("update identity.users set password_hash=? where password_hash='!DEMO_LOGIN_DISABLED!' and email like '%@nexus-demo.invalid'", passwordHash);
    }

    static List<String> texts(Array array) throws SQLException {
        return array == null ? List.of() : Arrays.stream((Object[]) array.getArray()).map(Object::toString).toList();
    }
}
