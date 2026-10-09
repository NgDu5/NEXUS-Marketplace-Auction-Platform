package com.group04.platform;

import java.net.URI;
import java.net.http.*;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;
import static org.assertj.core.api.Assertions.*;

@ActiveProfiles("dev")
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
    properties = {"management.server.port=0"})
class ProjectApiTest {
    @LocalServerPort int port;
    private final HttpClient client = HttpClient.newHttpClient();

    @Test void createsPersistsValidatesAndReportsProjects() throws Exception {
        var request = HttpRequest.newBuilder(uri("/api/v1/projects"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString("""
                    {"name":"Integration project"}
                    """)).build();
        var created = client.send(request, HttpResponse.BodyHandlers.ofString());
        assertThat(created.statusCode()).isEqualTo(201);
        assertThat(created.headers().firstValue("X-Request-ID")).isPresent();
        var location = created.headers().firstValue("location").orElseThrow();
        var loaded = client.send(HttpRequest.newBuilder(uri(location)).GET().build(), HttpResponse.BodyHandlers.ofString());
        assertThat(loaded.statusCode()).isEqualTo(200);
        assertThat(loaded.body()).contains("Integration project");
        var report = client.send(HttpRequest.newBuilder(uri("/api/v1/reports/summary")).GET().build(), HttpResponse.BodyHandlers.ofString());
        assertThat(report.statusCode()).isEqualTo(200);
        assertThat(report.body()).contains("totalProjects");
        var bad = client.send(HttpRequest.newBuilder(uri("/api/v1/projects?size=101")).GET().build(), HttpResponse.BodyHandlers.ofString());
        assertThat(bad.statusCode()).isEqualTo(400);
        var missing = client.send(HttpRequest.newBuilder(uri("/api/v1/not-a-route")).GET().build(), HttpResponse.BodyHandlers.ofString());
        assertThat(missing.statusCode()).isEqualTo(404);
        var updated = client.send(HttpRequest.newBuilder(uri(location)).header("Content-Type", "application/json")
                .PUT(HttpRequest.BodyPublishers.ofString("""
                    {"name":"Updated","status":"COMPLETED","version":0}
                    """)).build(), HttpResponse.BodyHandlers.ofString());
        assertThat(updated.statusCode()).isEqualTo(200);
        assertThat(updated.body()).contains("COMPLETED");
        var stale = client.send(HttpRequest.newBuilder(uri(location)).header("Content-Type", "application/json")
                .PUT(HttpRequest.BodyPublishers.ofString("""
                    {"name":"Changed","status":"COMPLETED","version":0}
                    """)).build(), HttpResponse.BodyHandlers.ofString());
        assertThat(stale.statusCode()).isEqualTo(409);
    }
    private URI uri(String path) { return URI.create("http://localhost:" + port + path); }
}
