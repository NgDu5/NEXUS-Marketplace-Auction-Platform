package com.group04.platform.platform.live;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

/** The browser connects to /ws/live (same origin as the page; the front-end server and the dev proxy forward the upgrade). */
@Configuration
@EnableWebSocket
class LiveWebSocketConfiguration implements WebSocketConfigurer {
    private final LiveHub hub;
    private final String[] origins;

    LiveWebSocketConfiguration(LiveHub hub, @Value("${nexus.live.allowed-origins:}") String origins) {
        this.hub = hub;
        this.origins = origins.isBlank() ? new String[0] : origins.split("\\s*,\\s*");
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        var registration = registry.addHandler(hub, "/ws/live");
        if (origins.length > 0) registration.setAllowedOriginPatterns(origins); // otherwise only the page's own origin may connect
    }
}
