package com.group04.platform.identity.internal.repository;

import com.group04.platform.identity.internal.dto.AuthResponses.UserRow;
import com.group04.platform.identity.internal.dto.AuthResponses.AssignableRole;
import com.group04.platform.platform.exception.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

/** Queries for the scoped account-administration use case, using the existing identity schema. */
@Repository
public class AdminAccountRepository {
    private final JdbcTemplate jdbc;

    public AdminAccountRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public List<UserRow> list(String query, int page, int size) {
        String search = query.toLowerCase(java.util.Locale.ROOT);
        return jdbc.query("""
            select u.id,u.email,u.full_name,u.status,r.code role_code,
                   (u.seller_approved_at is not null) seller_approved
            from identity.users u join identity.roles r on r.id=u.role_id
            where position(? in lower(u.email)) > 0 or position(? in lower(u.full_name)) > 0
            order by u.created_at desc,u.id limit ? offset ?
            """, (rs, n) -> new UserRow(Sql.uuid(rs, "id"), rs.getString("email"),
                rs.getString("full_name"), rs.getString("status"), rs.getString("role_code"),
                rs.getBoolean("seller_approved")), search, search, size, page * size);
    }

    public List<AssignableRole> assignableRoles() {
        return jdbc.query("select code,name from identity.roles where is_active and code in ('BUYER','SUPPORT','ADMIN') order by code",
            (rs, n) -> new AssignableRole(rs.getString("code"), rs.getString("name")));
    }

    public UUID activeRoleId(String code) {
        var rows = jdbc.queryForList("select id from identity.roles where code=? and is_active", UUID.class, code);
        if (rows.isEmpty()) throw Failure.invalid("Vai trò không còn hoạt động.");
        return rows.getFirst();
    }

    /** Serialise administration before locking actor/target in stable order, including crossed admin edits. */
    public void lockChange(UUID actor, UUID target) {
        jdbc.queryForList("select pg_advisory_xact_lock(734620261021::bigint)");
        var ids = jdbc.queryForList("select id from identity.users where id in (?,?) order by id for no key update",
            UUID.class, actor, target);
        if (!ids.contains(target)) throw Failure.missing();
    }

    public boolean lastActiveManager(UUID user) {
        return Boolean.TRUE.equals(jdbc.queryForObject("""
            select exists(select 1 from identity.users u join identity.roles r on r.id=u.role_id
                where u.id=? and u.status='ACTIVE' and r.code='ADMIN' and r.is_active
                and identity.user_has_permission(u.id,'ROLE.UPDATE')
                and identity.user_has_permission(u.id,'USER.ASSIGN_ROLE'))
            and not exists(select 1 from identity.users u join identity.roles r on r.id=u.role_id
                where u.id<>? and u.status='ACTIVE' and r.code='ADMIN' and r.is_active
                and identity.user_has_permission(u.id,'ROLE.UPDATE')
                and identity.user_has_permission(u.id,'USER.ASSIGN_ROLE'))
            """, Boolean.class, user, user));
    }
}
