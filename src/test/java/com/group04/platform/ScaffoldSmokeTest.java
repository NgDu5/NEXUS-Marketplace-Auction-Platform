package com.group04.platform;

import java.net.URI;
import java.net.http.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class ScaffoldSmokeTest {
    @LocalServerPort int port;
    @Value("${local.management.port}") int managementPort;
    @Autowired JdbcTemplate jdbc;
    private final HttpClient client = HttpClient.newHttpClient();

    @Test void schemaMigrationAndHealthAreReadyButBusinessApiIsClosed() throws Exception {
        for (var schema : new String[]{"identity", "catalog", "commerce", "auction", "fulfillment", "notification", "platform"}) {
            assertThat(jdbc.queryForObject("select count(*) from information_schema.schemata where lower(schema_name)=?", Integer.class, schema)).isEqualTo(1);
        }
        var health = client.send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + managementPort + "/actuator/health/readiness")).GET().build(), HttpResponse.BodyHandlers.ofString());
        assertThat(health.statusCode()).isEqualTo(200);
        var api = client.send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/v1/orders")).GET().build(), HttpResponse.BodyHandlers.ofString());
        assertThat(api.statusCode()).isEqualTo(401);
    }
}
