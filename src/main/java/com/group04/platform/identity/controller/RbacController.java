package com.group04.platform.identity.controller;

import com.group04.platform.identity.service.RbacService;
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
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Quản trị người dùng và phân quyền (một tài khoản một vai trò)")
@RestController
@RequestMapping("/api/v1")
class RbacController {
    private final RbacService rbac;

    RbacController(RbacService rbac) { this.rbac = rbac; }

    @GetMapping("/roles") List<RoleWithPermissions> roles() { return rbac.roles(); }

    @GetMapping("/permissions") List<Permission> permissions() { return rbac.permissions(); }

    @GetMapping("/operations/users")
    List<UserRow> users(@RequestParam(required = false) String q, @RequestParam(required = false) String status, @RequestParam(required = false) String role, @RequestParam(defaultValue = "0") int page,
                        @RequestParam(defaultValue = "100") int size) { return rbac.users(q, status, role, page, size); }

    @PutMapping("/users/{id}/role") RoleAssigned assign(@PathVariable UUID id, @RequestBody AssignRoleRequest body) { return rbac.assignRole(id, body); }

    @PatchMapping("/users/{id}/status") StatusChanged status(@PathVariable UUID id, @RequestBody UserStatusRequest body) { return rbac.changeStatus(id, body); }

    @PostMapping("/roles") Role createRole(@RequestBody CreateRoleRequest body) { return rbac.createRole(body); }

    @PutMapping("/roles/{id}/permissions") IdOnly grants(@PathVariable UUID id, @RequestBody GrantPermissionsRequest body) { return rbac.grantPermissions(id, body); }
}
