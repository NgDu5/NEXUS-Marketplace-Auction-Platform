package com.group04.platform.identity.service;

import com.group04.platform.identity.dto.AssignRoleRequest;
import com.group04.platform.identity.dto.AuthResponses.IdOnly;
import com.group04.platform.identity.dto.AuthResponses.Permission;
import com.group04.platform.identity.dto.AuthResponses.Role;
import com.group04.platform.identity.dto.AuthResponses.RoleWithPermissions;
import com.group04.platform.identity.dto.AuthResponses.RoleAssigned;
import com.group04.platform.identity.dto.AuthResponses.StatusChanged;
import com.group04.platform.identity.dto.AuthResponses.UserRow;
import com.group04.platform.identity.dto.CreateRoleRequest;
import com.group04.platform.identity.dto.GrantPermissionsRequest;
import com.group04.platform.identity.dto.UserStatusRequest;
import com.group04.platform.identity.repository.AuthSessionRepository;
import com.group04.platform.identity.repository.RbacRepository;
import com.group04.platform.identity.repository.UserRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.validation.RequestValidator;
import java.util.ArrayList;
import java.util.List;
import java.util.TreeSet;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RbacService {
    private final UserRepository users;
    private final AuthSessionRepository sessions;
    private final RbacRepository rbac;
    private final Access access;
    private final AuditLog audit;
    private final RequestValidator validator;
    RbacService(UserRepository users, AuthSessionRepository sessions, RbacRepository rbac, Access access, AuditLog audit, RequestValidator validator) {
        this.users = users; this.sessions = sessions; this.rbac = rbac; this.access = access; this.audit = audit; this.validator = validator;
    }

    public List<RoleWithPermissions> roles() { access.require("ROLE.LIST"); return rbac.rolesWithPermissions(); }

    public List<Permission> permissions() { access.require("ROLE.LIST"); return rbac.permissions(); }

    public List<UserRow> users(String q, String status, String role, int page, int size) {
        access.require("USER.LIST");
        if (page < 0 || page > 100000 || size < 1 || size > 100 || (q != null && q.length() > 200) || (status != null && !java.util.Set.of("ACTIVE", "DISABLED", "DELETED").contains(status))) throw Failure.invalid("Bộ lọc không hợp lệ.");
        return users.listWithRoles(q == null || q.isBlank() ? null : q.strip(), status, role == null || role.isBlank() ? null : role.strip(), page, size);
    }

    @Transactional
    public RoleAssigned assignRole(UUID user, AssignRoleRequest req) {
        var actor = access.writing("USER.ASSIGN_ROLE");
        users.lock(user);
        validator.check(req);
        if (actor.id().equals(user)) throw Failure.conflict("SELF_ROLE_CHANGE_FORBIDDEN", "Không tự đổi vai trò của chính mình.");
        String current = users.roleCode(user);
        if (!req.role().equals(current)) {
            if (req.role().equals("SELLER")) throw Failure.conflict("SELLER_NEEDS_APPLICATION", "Vai trò Người bán chỉ có được qua đăng ký bán hàng (tài khoản Người bán riêng) và được nhân viên duyệt.");
            rbac.assignRole(user, rbac.activeRoleId(req.role()));
            sessions.revokeAllOf(user);
            audit.record("assign:" + UUID.randomUUID(), actor.id(), "USER.ASSIGN_ROLE", "Target " + user + " role " + current + " -> " + req.role());
        }
        return new RoleAssigned(user, req.role());
    }

    @Transactional
    public StatusChanged changeStatus(UUID user, UserStatusRequest req) {
        var actor = access.writing("USER.ASSIGN_ROLE");
        users.lock(user);
        validator.check(req);
        users.setStatus(user, req.status());
        if (req.status().equals("DISABLED")) sessions.revokeAllOf(user);
        audit.record("status:" + UUID.randomUUID(), actor.id(), "USER.STATUS", user + " " + req.status());
        return new StatusChanged(user, req.status());
    }

    @Transactional
    public Role createRole(CreateRoleRequest req) {
        var actor = access.writing("ROLE.CREATE");
        validator.check(req);
        var role = rbac.insertRole(req.code(), req.name(), req.description());
        audit.record("role:" + UUID.randomUUID(), actor.id(), "ROLE.CREATE", role.code());
        return role;
    }

    @Transactional
    public IdOnly grantPermissions(UUID role, GrantPermissionsRequest req) {
        var actor = access.writing("ROLE.UPDATE");
        rbac.lockRole(role);
        var codes = req.permissions();
        if (codes == null) throw Failure.invalid("Thiếu permissions.");
        var ids = new ArrayList<UUID>();
        for (String code : new TreeSet<>(codes)) ids.add(rbac.activePermissionId(code));
        rbac.replaceGrants(role, ids);
        audit.record("grants:" + UUID.randomUUID(), actor.id(), "ROLE.GRANTS", "Role " + role + " count " + codes.size());
        return new IdOnly(role);
    }
}
