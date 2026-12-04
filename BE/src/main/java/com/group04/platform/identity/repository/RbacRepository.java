package com.group04.platform.identity.repository;

import com.group04.platform.identity.dto.AuthResponses.Permission;
import com.group04.platform.identity.dto.AuthResponses.Role;
import com.group04.platform.identity.dto.AuthResponses.RoleWithPermissions;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class RbacRepository {
    private final JdbcTemplate jdbc;

    public RbacRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public List<RoleWithPermissions> rolesWithPermissions() {
        return jdbc.query("select r.id,r.code,r.name,r.description,r.is_active,coalesce((select array_agg(p.code order by p.code) from role_permissions rp join permissions p on p.id=rp.permission_id where rp.role_id=r.id),'{}') permissions from roles r order by r.code",
            (rs, n) -> new RoleWithPermissions(Sql.uuid(rs, "id"), rs.getString("code"), rs.getString("name"), rs.getString("description"), Sql.bool(rs, "is_active"), UserRepository.texts(rs.getArray("permissions"))));
    }

    public List<Permission> permissions() {
        return jdbc.query("select code,description,is_active from permissions order by code", (rs, n) -> new Permission(rs.getString("code"), rs.getString("description"), Sql.bool(rs, "is_active")));
    }

    public UUID activeRoleId(String code) { return single("select id from roles where code=? and is_active", code); }

    public UUID activePermissionId(String code) { return single("select id from permissions where code=? and is_active", code); }

    public void lockRole(UUID id) {
        if (jdbc.queryForList("select id from roles where id=? for update", UUID.class, id).isEmpty()) throw Failure.missing();
    }


    public void assignRole(UUID user, UUID role) {
        jdbc.update("update users set role_id=?,version=version+1,updated_at=clock_timestamp() where id=?", role, user);
    }

    public void replaceGrants(UUID role, List<UUID> permissions) {
        jdbc.update("delete from role_permissions where role_id=?", role);
        for (UUID p : permissions) jdbc.update("insert into role_permissions values(?,?)", role, p);
    }

    public Role insertRole(String code, String name, String description) {
        return jdbc.queryForObject("insert into roles(code,name,description) values(?,?,?) returning id,code,name,description,is_active",
            (rs, n) -> new Role(Sql.uuid(rs, "id"), rs.getString("code"), rs.getString("name"), rs.getString("description"), Sql.bool(rs, "is_active")), code, name, description);
    }

    private UUID single(String sql, Object arg) {
        var ids = jdbc.queryForList(sql, UUID.class, arg);
        if (ids.isEmpty()) throw Failure.missing();
        return ids.getFirst();
    }
}
