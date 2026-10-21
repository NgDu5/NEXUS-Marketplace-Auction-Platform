package com.group04.platform.identity;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Map;
import java.util.UUID;
import tools.jackson.databind.json.JsonMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
abstract class IdentityTestSupport {
    record User(String email, UUID id) {}
    record Response(int status, Map<String,Object> object) {}

    @LocalServerPort int port;
    @Autowired JdbcTemplate jdbc;
    @Autowired JsonMapper mapper;
    private final HttpClient client = HttpClient.newHttpClient();

    User user(String role, boolean approved) {
        String email = "tv3-" + UUID.randomUUID() + "@example.test";
        UUID id = jdbc.queryForObject("insert into identity.users(email,full_name,phone,password_hash,role_id,seller_approved_at) " +
                "values(?, 'TV3 Test', '0900000000', ?, (select id from identity.roles where code=?), " +
                "case when ? then clock_timestamp() else null end) returning id", UUID.class,
            email, "", role, approved);
        String hash = new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder(12).encode("Correct test password");
        jdbc.update("update identity.users set password_hash=? where id=?", hash, id);
        return new User(email, id);
    }

    String login(User user) throws Exception {
        var response = call("POST", "/auth/login", Map.of("email", user.email(), "password", "Correct test password"), null);
        if (response.status() != 200) throw new AssertionError("Login failed with HTTP " + response.status());
        return String.valueOf(response.object().get("token"));
    }

    Response call(String method, String path, Object body, String token) throws Exception {
        var builder = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/v1" + path));
        if (token != null) builder.header("Authorization", "Bearer " + token);
        if (body == null) builder.method(method, HttpRequest.BodyPublishers.noBody());
        else builder.header("Content-Type", "application/json").method(method,
            HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(body)));
        var response = client.send(builder.build(), HttpResponse.BodyHandlers.ofString());
        Map<String,Object> parsed = response.body().isBlank() ? Map.of() : mapper.readValue(response.body(), Map.class);
        return new Response(response.statusCode(), parsed);
    }
}
