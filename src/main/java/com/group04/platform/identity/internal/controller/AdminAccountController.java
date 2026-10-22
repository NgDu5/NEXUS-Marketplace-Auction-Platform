package com.group04.platform.identity.internal.controller;

import com.group04.platform.identity.internal.service.AdminAccountService;
import com.group04.platform.identity.internal.dto.AssignRoleRequest;
import com.group04.platform.identity.internal.dto.AuthResponses.RoleAssigned;
import com.group04.platform.identity.internal.dto.AuthResponses.UserRow;
import com.group04.platform.identity.internal.dto.AuthResponses.AssignableRole;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
class AdminAccountController {
    private final AdminAccountService accounts;
    AdminAccountController(AdminAccountService accounts) { this.accounts = accounts; }

    @GetMapping("/users")
    List<UserRow> users(@RequestParam(defaultValue = "") String q,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "25") int size) {
        return accounts.list(q, page, size);
    }

    @GetMapping("/roles/assignable")
    List<AssignableRole> roles() { return accounts.assignableRoles(); }

    @PutMapping("/users/{id}/role")
    RoleAssigned assign(@PathVariable UUID id, @RequestBody AssignRoleRequest body) { return accounts.assign(id, body); }
}
