package com.group04.platform.platform.auth;

import com.group04.platform.platform.Actor;
import com.group04.platform.platform.crypto.Hashing;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
class SessionFilter extends OncePerRequestFilter {
    private final SessionRepository sessions;

    SessionFilter(SessionRepository sessions) { this.sessions = sessions; }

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
