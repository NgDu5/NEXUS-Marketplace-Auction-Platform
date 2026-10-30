package com.group04.platform.identity.service;

import com.group04.platform.identity.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@Profile("demo")
class DemoAccounts implements CommandLineRunner {
    private final UserRepository users;
    private final PasswordEncoder encoder;

    DemoAccounts(UserRepository users, PasswordEncoder encoder) { this.users = users; this.encoder = encoder; }

    @Override public void run(String... args) { users.enableDemoLogins(encoder.encode("NexusDemo!2026")); }
}
