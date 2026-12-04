package com.group04.platform.identity.repository;

import com.group04.platform.identity.model.Contact;
import com.group04.platform.identity.dto.AuthResponses.Profile;
import com.group04.platform.identity.dto.AuthResponses.UserRow;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.sql.Array;
import java.sql.SQLException;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class UserRepository {
    public record LoginRow(UUID id, String passwordHash, boolean otpExempt) {}

    public record Existing(UUID id, String role, String status) {}

    private final JdbcTemplate jdbc;

    public UserRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public UUID insert(String email, String fullName, String phone, String passwordHash, String deliveryAddress, String roleCode) { return insert(email, fullName, phone, passwordHash, deliveryAddress, roleCode, false); }

    public UUID insert(String email, String fullName, String phone, String passwordHash, String deliveryAddress, String roleCode, boolean emailVerified) {
        return jdbc.queryForObject("insert into users(email,full_name,phone,password_hash,status,delivery_address,role_id,email_verified_at) values(?,?,?,?,'ACTIVE',?,(select id from roles where code=? and is_active),case when ? then clock_timestamp() end) returning id", UUID.class,
            email, fullName, phone, passwordHash, deliveryAddress, roleCode, emailVerified);
    }

    public boolean emailTaken(String email) { return jdbc.queryForObject("select count(*) from users where email=?", Integer.class, email) > 0; }

    public Existing findByEmail(String email) {
        var rows = jdbc.query("select u.id,r.code role_code,u.status from users u join roles r on r.id=u.role_id where u.email=?", (rs, n) -> new Existing(Sql.uuid(rs, "id"), rs.getString("role_code"), rs.getString("status")), email);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public void markEmailVerified(UUID user) { jdbc.update("update users set email_verified_at=clock_timestamp() where id=? and email_verified_at is null", user); }

    public Contact contact(UUID id) {
        var rows = jdbc.query("select id,full_name,phone,delivery_address from users where id=?",
            (rs, n) -> new Contact(Sql.uuid(rs, "id"), rs.getString("full_name"), rs.getString("phone"), rs.getString("delivery_address")), id);
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }
    /** Approving the seller application is the one staff check: the seller's programme profile is verified at the same moment (no second request). */
    public int approveSeller(UUID user) {
        int changed = jdbc.update("update users set seller_approved_at=coalesce(seller_approved_at,clock_timestamp()),version=version+1 where id=? and role_id=(select id from roles where code='SELLER')", user);
        if (changed > 0) {
            jdbc.update("""
                insert into seller_profiles(seller_id,verification_status,verified_at) values(?,'VERIFIED',clock_timestamp())
                on conflict (seller_id) do update set verification_status='VERIFIED',verified_at=coalesce(seller_profiles.verified_at,clock_timestamp()),verification_note=null,
                  version=seller_profiles.version+1,updated_at=clock_timestamp() where seller_profiles.verification_status<>'VERIFIED'""", user);
        }
        return changed;
    }

    public boolean sellerApproved(UUID user) { return Boolean.TRUE.equals(jdbc.queryForObject("select seller_approved_at is not null from users where id=?", Boolean.class, user)); }

    public boolean isSeller(UUID user) { return "SELLER".equals(roleCode(user)); }

    public void setRole(UUID user, UUID roleId) { jdbc.update("update users set role_id=?,version=version+1,updated_at=clock_timestamp() where id=?", roleId, user); }

    public String passwordHash(UUID user) { return jdbc.queryForObject("select password_hash from users where id=?", String.class, user); }

    public void setPassword(UUID user, String passwordHash) { jdbc.update("update users set password_hash=?,version=version+1,updated_at=clock_timestamp() where id=?", passwordHash, user); }

    public UUID activeIdByEmail(String email) {
        var ids = jdbc.queryForList("select id from users where email=? and status='ACTIVE'", UUID.class, email);
        return ids.isEmpty() ? null : ids.getFirst();
    }

    public boolean isActive(UUID user) { return jdbc.queryForObject("select count(*) from users where id=? and status='ACTIVE'", Integer.class, user) > 0; }

    public LoginRow lockActiveByEmail(String email) {
        var rows = jdbc.query("select id,password_hash,otp_exempt from users where email=? and status='ACTIVE' for no key update", (rs, n) -> new LoginRow(Sql.uuid(rs, "id"), rs.getString("password_hash"), rs.getBoolean("otp_exempt")), email);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public Profile profile(UUID id) {
        var rows = jdbc.query("select u.id,u.email,u.full_name,u.phone,u.delivery_address,u.status,u.version,r.code role_code,(u.seller_approved_at is not null) seller_approved from users u join roles r on r.id=u.role_id where u.id=?",
            (rs, n) -> new Profile(Sql.uuid(rs, "id"), rs.getString("email"), rs.getString("full_name"), rs.getString("phone"), rs.getString("delivery_address"), rs.getString("status"), Sql.integer(rs, "version"),
                rs.getString("role_code"), rs.getBoolean("seller_approved"), null), id);
        if (rows.isEmpty()) throw Failure.missing();
        var p = rows.getFirst();
        return new Profile(p.id(), p.email(), p.fullName(), p.phone(), p.deliveryAddress(), p.status(), p.version(), p.role(), p.sellerApproved(), permissionCodes(id));
    }

    public String roleCode(UUID user) {
        var codes = jdbc.queryForList("select r.code from roles r join users u on u.role_id=r.id where u.id=?", String.class, user);
        if (codes.isEmpty()) throw Failure.missing();
        return codes.getFirst();
    }

    public List<String> permissionCodes(UUID user) {
        return jdbc.queryForList("select distinct p.code from permissions p join role_permissions rp on rp.permission_id=p.id join users u on u.role_id=rp.role_id where u.id=? and user_has_permission(?,p.code) order by p.code", String.class, user, user);
    }

    public void updateProfile(UUID id, String fullName, String phone) {
        jdbc.update("update users set full_name=?,phone=?,version=version+1,updated_at=clock_timestamp() where id=?", fullName, phone, id);
    }

    public List<UserRow> listWithRoles(String q, String status, String role, int page, int size) {
        return jdbc.query("select u.id,u.email,u.full_name,u.status,r.code role_code,(u.seller_approved_at is not null) seller_approved from users u join roles r on r.id=u.role_id "
                + "where (?::text is null or u.email ilike ? or u.full_name ilike ?) and (?::text is null or u.status=?) and (?::text is null or r.code=?) "
                + "order by u.created_at desc,u.id limit ? offset ?",
            (rs, n) -> new UserRow(Sql.uuid(rs, "id"), rs.getString("email"), rs.getString("full_name"), rs.getString("status"), rs.getString("role_code"), rs.getBoolean("seller_approved")),
            q, q == null ? null : "%" + q + "%", q == null ? null : "%" + q + "%", status, status, role, role, size, page * size);
    }

    public void lock(UUID id) {
        if (jdbc.queryForList("select id from users where id=? for no key update", UUID.class, id).isEmpty()) throw Failure.missing();
    }

    public void setStatus(UUID id, String status) { jdbc.update("update users set status=?,version=version+1 where id=?", status, id); }

    public void enableDemoLogins(String passwordHash) {
        jdbc.update("update users set password_hash=? where password_hash='!DEMO_LOGIN_DISABLED!' and email like '%@nexus-demo.invalid'", passwordHash);
    }

    static List<String> texts(Array array) throws SQLException {
        return array == null ? List.of() : Arrays.stream((Object[]) array.getArray()).map(Object::toString).toList();
    }
}
