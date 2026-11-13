package com.group04.platform.identity.controller;

import com.group04.platform.identity.dto.AuthResponses.OtpChallenge;
import com.group04.platform.identity.dto.AuthResponses.OtpStarted;
import com.group04.platform.identity.dto.AuthResponses.Providers;
import com.group04.platform.identity.dto.AuthResponses.ResetGrant;
import com.group04.platform.identity.dto.OtpRequests;
import com.group04.platform.identity.service.AccountService;
import com.group04.platform.identity.service.GoogleSignInService;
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
    private final GoogleSignInService google;

    AuthController(AccountService accounts, PasswordService passwords, GoogleSignInService google) { this.accounts = accounts; this.passwords = passwords; this.google = google; }

    @PostMapping("/auth/change-password") Message changePassword(@RequestBody PasswordRequests.Change body) { return passwords.change(body); }

    @PostMapping("/auth/forgot-password") OtpStarted forgotPassword(@RequestBody PasswordRequests.Forgot body) { return passwords.forgot(body); }

    @PostMapping("/auth/forgot-password/verify") ResetGrant verifyReset(@RequestBody OtpRequests.Verify body) { return passwords.verifyReset(body); }

    @PostMapping("/auth/reset-password") Message resetPassword(@RequestBody PasswordRequests.Reset body) { return passwords.reset(body); }

    @PostMapping("/auth/register") Registered register(@RequestBody Map<String, Object> body) { return accounts.register(new Payload(body)); }

    @PostMapping("/auth/register/verify") LoggedIn verifyRegistration(@RequestBody OtpRequests.Verify body) { return accounts.verifyRegistration(body); }

    @PostMapping("/auth/login") LoggedIn login(@RequestBody LoginRequest body) { return accounts.login(body); }

    @PostMapping("/auth/refresh") LoggedIn refresh(@RequestBody OtpRequests.Refresh body) { return accounts.refresh(body.refreshToken()); }

    @PostMapping("/auth/login/verify") LoggedIn verifyLogin(@RequestBody OtpRequests.Verify body) { return accounts.verifyLogin(body); }

    @PostMapping("/auth/otp/resend") OtpChallenge resendCode(@RequestBody OtpRequests.Resend body) { return accounts.resendCode(body); }

    @GetMapping("/auth/providers") Providers providers() { return google.providers(); }

    @PostMapping("/auth/google") LoggedIn googleSignIn(@RequestBody OtpRequests.GoogleCredential body) { return google.signIn(body.credential()); }

    @PostMapping("/auth/logout") Message logout() { return accounts.logout(); }

    @GetMapping("/auth/sessions") List<Session> sessions() { return accounts.mySessions(); }

    @PostMapping("/auth/sessions/{id}/revoke") IdOnly revoke(@PathVariable UUID id) { return accounts.revokeSession(id); }

    @GetMapping("/me") Profile me() { return accounts.me(); }

    @PatchMapping("/me") Profile profile(@RequestBody ProfileUpdateRequest body) { return accounts.updateProfile(body); }
}
