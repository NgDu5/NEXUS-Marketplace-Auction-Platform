package com.group04.platform.platform.integration.ai;

import static org.assertj.core.api.Assertions.assertThat;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

class GeminiPolicySelectorTest {
    private static final JsonMapper JSON = JsonMapper.builder().build();
    private static final String PUBLIC_POLICY = "Chờ kết quả xác minh trước khi thanh toán tiếp.";
    private final AtomicReference<String> apiKey = new AtomicReference<>();
    private final AtomicReference<String> request = new AtomicReference<>();
    private HttpServer server;

    @AfterEach
    void close() {
        if (server != null) server.stop(0);
    }

    @Test
    void validatesGeminiEnvelopeAndRestrictsSelectionToTheSentPassages() throws IOException {
        var gemini = serve(200, result("STOP", List.of("payment:1")));
        var selected = gemini.select(List.of("thanh toan"), Map.of("payment:1", PUBLIC_POLICY));

        assertThat(selected).containsExactly("payment:1");
        assertThat(apiKey.get()).isEqualTo("mock-key");
        var payload = JSON.readTree(request.get());
        assertThat(payload.has("tools")).isFalse();
        assertThat(payload.path("generationConfig").path("responseMimeType").asString()).isEqualTo("application/json");
        assertThat(payload.path("generationConfig").path("responseJsonSchema").path("properties").path("citations").path("items").path("enum").path(0).asString()).isEqualTo("payment:1");
        var input = JSON.readTree(payload.path("contents").path(0).path("parts").path(0).path("text").asString());
        assertThat(input.size()).isEqualTo(2);
        assertThat(input.path("signals").path(0).asString()).isEqualTo("thanh toan");
        assertThat(input.path("passages").path("payment:1").asString()).isEqualTo(PUBLIC_POLICY);
    }

    @Test
    void dropsInventedIdsWithoutReturningAnyAnswerText() throws IOException {
        var gemini = serve(200, result("STOP", List.of("payment:1", "external:1")));
        assertThat(gemini.select(List.of("thanh toan"), Map.of("payment:1", PUBLIC_POLICY))).isEmpty();
    }

    @Test
    void fallsBackOnQuotaErrors() throws IOException {
        var gemini = serve(429, Map.of("error", Map.of("code", 429)));
        assertThat(gemini.select(List.of("thanh toan"), Map.of("payment:1", PUBLIC_POLICY))).isEmpty();
    }

    @Test
    void ignoresIncompleteResponsesAndDoesNotCallProviderWhenDisabled() throws IOException {
        var gemini = serve(200, result("MAX_TOKENS", List.of("payment:1")));
        assertThat(gemini.select(List.of("thanh toan"), Map.of("payment:1", PUBLIC_POLICY))).isEmpty();
        request.set(null);
        var disabled = new GeminiPolicySelector(false, "mock-key", "gemini-3.5-flash-lite", address(), HttpClient.newHttpClient());
        assertThat(disabled.select(List.of("thanh toan"), Map.of("payment:1", PUBLIC_POLICY))).isEmpty();
        assertThat(request.get()).isNull();
    }

    @Test
    void missingOrInvalidConfigurationLeavesTheAssistantInFaqMode() {
        URI local = URI.create("http://127.0.0.1:1/");
        HttpClient client = HttpClient.newHttpClient();
        assertThat(new GeminiPolicySelector(true, "", "gemini-3.5-flash-lite", local, client).available()).isFalse();
        assertThat(new GeminiPolicySelector(true, "invalid key", "gemini-3.5-flash-lite", local, client).available()).isFalse();
        assertThat(new GeminiPolicySelector(true, "mock-key", "wrong model id", local, client).available()).isFalse();
        assertThat(new GeminiPolicySelector(false, "mock-key", "wrong model id", local, null).available()).isFalse();
    }

    private GeminiPolicySelector serve(int status, Object body) throws IOException {
        var bytes = JSON.writeValueAsBytes(body);
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/v1beta/models/gemini-3.5-flash-lite:generateContent", exchange -> {
            try (exchange) {
                apiKey.set(exchange.getRequestHeaders().getFirst("x-goog-api-key"));
                request.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
                exchange.sendResponseHeaders(status, bytes.length);
                exchange.getResponseBody().write(bytes);
            }
        });
        server.start();
        return new GeminiPolicySelector(true, "mock-key", "gemini-3.5-flash-lite", address(), HttpClient.newHttpClient());
    }

    private URI address() { return URI.create("http://127.0.0.1:" + server.getAddress().getPort()); }

    private Map<String, List<Map<String, Object>>> result(String reason, List<String> citations) {
        JsonNode content = JSON.valueToTree(Map.of("parts", List.of(Map.of("text", JSON.writeValueAsString(Map.of("citations", citations))))));
        return Map.of("candidates", List.of(Map.of("finishReason", reason, "content", content)));
    }
}
