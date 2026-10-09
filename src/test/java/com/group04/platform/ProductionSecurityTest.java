package com.group04.platform;

import java.net.URI;
import java.net.http.*;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@ActiveProfiles("prod")
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
    "management.server.port=0",
    "spring.security.oauth2.resourceserver.jwt.issuer-uri=https://identity.example.test",
    "spring.security.oauth2.resourceserver.jwt.audiences=group04-api"
})
class ProductionSecurityTest {
    @LocalServerPort int port;
    @MockitoBean JwtDecoder decoder;
    private final HttpClient client = HttpClient.newHttpClient();

    @Test void requiresLoginForReadsAndWriteScopeForMutations() throws Exception {
        var url = URI.create("http://localhost:" + port + "/api/v1/projects");
        var anonymous = client.send(HttpRequest.newBuilder(url).GET().build(), HttpResponse.BodyHandlers.ofString());
        assertThat(anonymous.statusCode()).isEqualTo(401);

        when(decoder.decode("read-token")).thenReturn(token("read-token", "openid"));
        var read = client.send(HttpRequest.newBuilder(url).header("Authorization", "Bearer read-token").GET().build(), HttpResponse.BodyHandlers.ofString());
        assertThat(read.statusCode()).isEqualTo(200);
        var denied = client.send(create(url, "read-token"), HttpResponse.BodyHandlers.ofString());
        assertThat(denied.statusCode()).isEqualTo(403);

        when(decoder.decode("write-token")).thenReturn(token("write-token", "openid projects.write"));
        var allowed = client.send(create(url, "write-token"), HttpResponse.BodyHandlers.ofString());
        assertThat(allowed.statusCode()).isEqualTo(201);
    }

    private HttpRequest create(URI uri, String token) {
        return HttpRequest.newBuilder(uri).header("Authorization", "Bearer " + token)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString("{\"name\":\"Protected project\"}")).build();
    }

    private Jwt token(String value, String scope) {
        return Jwt.withTokenValue(value).header("alg", "RS256").subject("test-user")
                .issuedAt(Instant.now()).expiresAt(Instant.now().plusSeconds(60))
                .claim("scope", scope).build();
    }
}
