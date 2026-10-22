package com.group04.platform.identity.internal.service;

import com.group04.platform.identity.internal.dto.AssignRoleRequest;
import com.group04.platform.identity.internal.dto.AuthResponses.RoleAssigned;
import com.group04.platform.identity.internal.dto.AuthResponses.UserRow;
import com.group04.platform.identity.internal.repository.AccountAuditRepository;
import com.group04.platform.identity.internal.repository.AdminAccountRepository;
import com.group04.platform.identity.internal.dto.AuthResponses.AssignableRole;
import com.group04.platform.identity.internal.repository.AuthSessionRepository;
import com.group04.platform.identity.internal.repository.UserRepository;
import com.group04.platform.platform.security.Access;
import com.group04.platform.platform.exception.Failure;
import com.group04.platform.platform.validation.RequestValidator;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Thái's account list and single-role administration; no role/permission editing or commerce features. */
@Service
public class AdminAccountService {
    private final AdminAccountRepository administration;
    private final UserRepository users;
    private final AuthSessionRepository sessions;
    private final AccountAuditRepository audit;
    private final Access access;
    private final RequestValidator validator;

    AdminAccountService(AdminAccountRepository administration, UserRepository users,
            AuthSessionRepository sessions, AccountAuditRepository audit, Access access, RequestValidator validator) {
        this.administration = administration; this.users = users; this.sessions = sessions;
        this.audit = audit; this.access = access; this.validator = validator;
    }

    public List<UserRow> list(String query, int page, int size) {
        access.require("USER.LIST");
        if (query == null) query = "";
        if (query.length() > 200 || page < 0 || page > 100000 || size < 1 || size > 100) {
            throw Failure.invalid("Bộ lọc danh sách không hợp lệ.");
        }
        return administration.list(query.strip(), page, size);
    }

    public List<AssignableRole> assignableRoles() {
        access.require("USER.ASSIGN_ROLE");
        return administration.assignableRoles();
    }

    @Transactional
    public RoleAssigned assign(UUID target, AssignRoleRequest request) {
        var actor = access.require("USER.ASSIGN_ROLE");
        administration.lockChange(actor.id(), target);
        access.writing("USER.ASSIGN_ROLE");
        validator.check(request);
        if (actor.id().equals(target)) {
            throw Failure.conflict("SELF_ROLE_CHANGE_FORBIDDEN", "Không tự đổi vai trò của chính mình.");
        }
        String previous = users.roleCode(target);
        UUID newRole = administration.activeRoleId(request.role());
        if (previous.equals(request.role())) return new RoleAssigned(target, previous);
        if (previous.equals("ADMIN") && administration.lastActiveManager(target)) {
            throw Failure.conflict("LAST_ADMIN_REQUIRED", "Phải giữ ít nhất một quản trị viên hoạt động có quyền quản lý phân quyền.");
        }
        users.setRole(target, newRole);
        sessions.revokeAllOf(target);
        audit.record(target, actor.id(), "USER.ASSIGN_ROLE", previous + " -> " + request.role());
        return new RoleAssigned(target, request.role());
    }
}
