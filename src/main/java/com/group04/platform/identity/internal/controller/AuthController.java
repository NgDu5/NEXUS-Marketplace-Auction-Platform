package com.group04.platform.identity.internal.controller;

import com.group04.platform.identity.internal.service.AccountService;
import com.group04.platform.identity.internal.dto.AuthResponses.IdOnly;
import com.group04.platform.identity.internal.dto.AuthResponses.LoggedIn;
import com.group04.platform.identity.internal.dto.AuthResponses.Message;
import com.group04.platform.identity.internal.dto.AuthResponses.Profile;
import com.group04.platform.identity.internal.dto.AuthResponses.Registered;
import com.group04.platform.identity.internal.dto.AuthResponses.Session;
import com.group04.platform.identity.internal.dto.LoginRequest;
import com.group04.platform.identity.internal.dto.ProfileUpdateRequest;
import java.util.List;
import com.group04.platform.platform.web.Payload;
import java.util.Map;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** HTTP routing for accounts: auth, own sessions, own profile. */
@RestController
@RequestMapping("/api/v1")
class AuthController {
    private final AccountService accounts;

    AuthController(AccountService accounts) { this.accounts = accounts; }

    @PostMapping("/auth/register") Registered register(@RequestBody Map<String, Object> body) { return accounts.register(new Payload(body)); }

    @PostMapping("/auth/login") LoggedIn login(@RequestBody LoginRequest body) { return accounts.login(body); }

    @PostMapping("/auth/logout") Message logout() { return accounts.logout(); }

    @GetMapping("/auth/sessions") List<Session> sessions() { return accounts.mySessions(); }

    @PostMapping("/auth/sessions/{id}/revoke") IdOnly revoke(@PathVariable UUID id) { return accounts.revokeSession(id); }

    @GetMapping("/me") Profile me() { return accounts.me(); }

    @PatchMapping("/me") Profile profile(@RequestBody ProfileUpdateRequest body) { return accounts.updateProfile(body); }
}
