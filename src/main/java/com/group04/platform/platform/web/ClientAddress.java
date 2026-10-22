package com.group04.platform.platform.web;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/** The caller's network address as the servlet container sees it. Forwarded-for headers are NOT trusted (anyone can send them). */
public final class ClientAddress {
    private ClientAddress() {}

    public static String current() {
        if (RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attributes) {
            HttpServletRequest request = attributes.getRequest();
            return request.getRemoteAddr() == null ? "127.0.0.1" : request.getRemoteAddr();
        }
        return "127.0.0.1";
    }
}
