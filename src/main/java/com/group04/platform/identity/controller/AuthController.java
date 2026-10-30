package com.group04.platform.identity.controller;

import com.group04.platform.identity.service.AccountService;
import com.group04.platform.identity.service.PasswordService;
import com.group04.platform.identity.dto.PasswordRequests;
import com.group04.platform.identity.dto.AuthResponses.IdOnly;
import com.group04.platform.identity.dto.AuthResponses.LoggedIn;
import com.group04.platform.identity.dto.AuthResponses.Message;
import com.group04.platform.identity.dto.AuthResponses.Profile;
import com.group04.platform.identity.dto.AuthResponses.Registered;
import com.group04.platform.identity.dto.AuthResponses.Session;
import com.group04.platform.identity.dto.LoginRequest;
import com.group04.platform.identity.dto.ProfileUpdateRequest;
import com.group04.platform.platform.idempotency.Payload;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Tài khoản, phiên và hồ sơ")
@RestController
@RequestMapping("/api/v1")
class AuthController {
    private final AccountService accounts;
    private final PasswordService passwords;

    AuthController(AccountService accounts, PasswordService passwords) { this.accounts = accounts; this.passwords = passwords; }

    @PostMapping("/auth/change-password") Message changePassword(@RequestBody PasswordRequests.Change body) { return passwords.change(body); }

    @PostMapping("/auth/forgot-password") Message forgotPassword(@RequestBody PasswordRequests.Forgot body) { return passwords.forgot(body); }

    @PostMapping("/auth/reset-password") Message resetPassword(@RequestBody PasswordRequests.Reset body) { return passwords.reset(body); }

    @PostMapping("/auth/register") Registered register(@RequestBody Map<String, Object> body) { return accounts.register(new Payload(body)); }

    @PostMapping("/auth/login") LoggedIn login(@RequestBody LoginRequest body) { return accounts.login(body); }

    @PostMapping("/auth/logout") Message logout() { return accounts.logout(); }

    @GetMapping("/auth/sessions") List<Session> sessions() { return accounts.mySessions(); }

    @PostMapping("/auth/sessions/{id}/revoke") IdOnly revoke(@PathVariable UUID id) { return accounts.revokeSession(id); }

    @GetMapping("/me") Profile me() { return accounts.me(); }

    @PatchMapping("/me") Profile profile(@RequestBody ProfileUpdateRequest body) { return accounts.updateProfile(body); }
}
