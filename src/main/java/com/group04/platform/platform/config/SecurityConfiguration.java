package com.group04.platform.platform.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AnonymousAuthenticationFilter;
import java.util.Map;
import java.util.Objects;
import org.slf4j.MDC;
import tools.jackson.databind.json.JsonMapper;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import com.group04.platform.platform.security.SessionFilter;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

/** Stateless bearer-session security chain: only login, register and health are public; every other /api/v1 call needs a live session. */
@Configuration(proxyBeanMethods = false)
@EnableMethodSecurity
class SecurityConfiguration {
    private static final JsonMapper JSON = JsonMapper.builder().build();
    @Bean
    PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(12); }

    @Bean
    UserDetailsService noUserDetailsLogin() {
        return username -> { throw new UsernameNotFoundException("Password login is handled by the account API, not by UserDetailsService"); };
    }

    @Bean
    SecurityFilterChain security(HttpSecurity http, SessionFilter sessionFilter) throws Exception {
        return http.csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                    .requestMatchers("/actuator/health", "/actuator/health/**").permitAll()
                    .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/v1/auth/login", "/api/v1/auth/register").permitAll()
                    .requestMatchers("/api/v1/**").authenticated()
                    .anyRequest().denyAll())
                .exceptionHandling(e -> e.authenticationEntryPoint((req, res, ex) -> {
                    res.setStatus(401);
                    res.setCharacterEncoding("UTF-8");
                    res.setContentType("application/problem+json");
                    var problem = Map.of("status", 401, "code", "AUTH_REQUIRED", "detail", "Please sign in.", "requestId", Objects.toString(MDC.get("requestId"), ""));
                    res.getWriter().write(JSON.writeValueAsString(problem));
                }))
                .addFilterBefore(sessionFilter, AnonymousAuthenticationFilter.class).build();
    }
}
