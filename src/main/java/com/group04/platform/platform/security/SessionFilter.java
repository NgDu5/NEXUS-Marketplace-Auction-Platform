package com.group04.platform.platform.security;

import com.group04.platform.platform.security.Actor;
import com.group04.platform.platform.util.Hashing;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.web.filter.OncePerRequestFilter;

/** Opaque bearer authentication: the token is hashed (SHA-256) and matched to a live session row. */
@Component
public class SessionFilter extends OncePerRequestFilter {
    private final SessionRepository sessions;

    public SessionFilter(SessionRepository sessions) { this.sessions = sessions; }

    @org.springframework.context.annotation.Bean
    public FilterRegistrationBean<SessionFilter> registration(SessionFilter filter) {
        var registration = new FilterRegistrationBean<>(filter);
        registration.setEnabled(false);
        return registration;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain) throws IOException, ServletException {
        String header = req.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ") && header.length() < 300) {
            var session = sessions.findActive(Hashing.sha256(header.substring(7)));
            if (session != null) {
                sessions.touch(session.sessionId());
                SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(new Actor(session.userId(), session.sessionId()), null, List.of()));
            }
        }
        chain.doFilter(req, res);
    }
}
