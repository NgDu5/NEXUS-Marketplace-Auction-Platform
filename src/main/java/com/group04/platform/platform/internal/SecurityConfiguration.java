package com.group04.platform.platform.internal;

import org.springframework.context.annotation.*;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import static org.springframework.security.config.Customizer.withDefaults;

@Configuration(proxyBeanMethods = false)
class SecurityConfiguration {
    @Bean
    @Profile("!dev")
    SecurityFilterChain productionSecurity(HttpSecurity http) throws Exception {
        return base(http).authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health", "/actuator/health/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/**").authenticated()
                .requestMatchers("/api/**").hasAuthority("SCOPE_projects.write")
                .anyRequest().denyAll())
                .oauth2ResourceServer(oauth -> oauth.jwt(withDefaults())).build();
    }

    @Bean
    @Profile("dev")
    SecurityFilterChain developmentSecurity(HttpSecurity http, Environment environment) throws Exception {
        if (environment.acceptsProfiles(Profiles.of("prod"))) {
            throw new IllegalStateException("Do not combine dev and prod profiles");
        }
        return base(http).authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/**", "/actuator/health", "/actuator/health/**").permitAll()
                .anyRequest().denyAll()).build();
    }

    private HttpSecurity base(HttpSecurity http) throws Exception {
        // Only bearer tokens are accepted in production; no cookie/session authentication.
        return http.csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS));
    }
}
