package com.group04.platform.platform.auth;

import java.util.Map;
import java.util.Objects;
import org.slf4j.MDC;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AnonymousAuthenticationFilter;
import tools.jackson.databind.json.JsonMapper;

@Configuration(proxyBeanMethods = false)
class SecurityConfiguration {
    private static final JsonMapper JSON = JsonMapper.builder().build();

    @Bean UserDetailsService noDefaultLogin() { return name -> { throw new UsernameNotFoundException("Opaque session authentication only"); }; }

    @Bean PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(12); }

    @Bean FilterRegistrationBean<SessionFilter> registration(SessionFilter filter) {
        var registration = new FilterRegistrationBean<>(filter);
        registration.setEnabled(false);
        return registration;
    }

    @Bean SecurityFilterChain security(HttpSecurity http, SessionFilter filter) throws Exception {
        return http.csrf(c -> c.disable()).sessionManagement(c -> c.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(a -> a.requestMatchers("/actuator/health", "/api/v1/auth/login", "/api/v1/auth/refresh", "/api/v1/auth/login/verify", "/api/v1/auth/register", "/api/v1/auth/register/verify", "/api/v1/auth/forgot-password", "/api/v1/auth/forgot-password/verify",
                "/api/v1/auth/reset-password", "/api/v1/auth/otp/resend", "/api/v1/auth/providers", "/api/v1/auth/google", "/api/v1/integrations/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/v3/api-docs", "/v3/api-docs/**", "/swagger-ui.html", "/swagger-ui/**").permitAll()
                .requestMatchers("/ws/live").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/products/**", "/api/v1/shops/**", "/api/v1/categories", "/api/v1/auctions/**", "/api/v1/auction-events", "/api/v1/announcements", "/api/v1/geo/**", "/api/v1/media/**").permitAll()
                .requestMatchers("/api/v1/**").authenticated().anyRequest().denyAll())
            .exceptionHandling(e -> e.authenticationEntryPoint((req, res, x) -> {
                res.setStatus(401);
                res.setCharacterEncoding("UTF-8");
                res.setContentType("application/problem+json");
                var problem = Map.of("status", 401, "code", "AUTH_REQUIRED", "detail", "Vui lòng đăng nhập.", "requestId", Objects.toString(MDC.get("requestId"), ""));
                res.getWriter().write(JSON.writeValueAsString(problem));
            }))
            .addFilterBefore(filter, AnonymousAuthenticationFilter.class).build();
    }
}
