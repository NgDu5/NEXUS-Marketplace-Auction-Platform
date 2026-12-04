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

class GeminiAgentTest {
    private static final JsonMapper JSON = JsonMapper.builder().build();
    private static final List<GeminiAgent.ToolSpec> TOOLS = List.of(
        new GeminiAgent.ToolSpec("my_wallet", "Xem ví", Map.of("type", "object", "properties", Map.of())),
        new GeminiAgent.ToolSpec("reply", "Trả lời", Map.of("type", "object", "properties", Map.of("text", Map.of("type", "string")), "required", List.of("text"))));
    private final AtomicReference<String> apiKey = new AtomicReference<>();
    private final AtomicReference<String> request = new AtomicReference<>();
    private HttpServer server;

    @AfterEach
    void close() {
        if (server != null) server.stop(0);
    }

    @Test
    void sendsTheToolsAndForcesACallFromTheAllowedOnesThenReadsTheCallsBack() throws IOException {
        var content = Map.of("role", "model", "parts", List.of(Map.of("functionCall", Map.of("name", "my_wallet", "args", Map.of()), "thoughtSignature", "sig-1")));
        var agent = serve(200, Map.of("candidates", List.of(Map.of("finishReason", "STOP", "content", content))));

        var turn = agent.next("Bạn là trợ lý", List.of(GeminiAgent.userText("Ví tôi còn bao nhiêu?")), TOOLS, List.of("my_wallet", "reply"), 512);

        assertThat(turn).isNotNull();
        assertThat(turn.calls()).hasSize(1);
        assertThat(turn.calls().getFirst().name()).isEqualTo("my_wallet");
        assertThat(turn.content().path("parts").path(0).path("thoughtSignature").asString()).as("the model's own turn is kept intact so it can be sent back").isEqualTo("sig-1");
        assertThat(apiKey.get()).isEqualTo("mock-key");
        var payload = JSON.readTree(request.get());
        assertThat(payload.path("systemInstruction").path("parts").path(0).path("text").asString()).isEqualTo("Bạn là trợ lý");
        assertThat(payload.path("tools").path(0).path("functionDeclarations")).hasSize(2);
        assertThat(payload.path("tools").path(0).path("functionDeclarations").path(1).path("parametersJsonSchema").path("required").path(0).asString()).isEqualTo("text");
        assertThat(payload.path("toolConfig").path("functionCallingConfig").path("mode").asString()).isEqualTo("ANY");
        assertThat(payload.path("toolConfig").path("functionCallingConfig").path("allowedFunctionNames")).hasSize(2);
        assertThat(payload.path("contents").path(0).path("role").asString()).isEqualTo("user");
    }

    @Test
    void functionAnswersAreSentBackAsOneUserTurnInTheOrderOfTheCalls() {
        var calls = List.of(new GeminiAgent.Call("my_wallet", JSON.createObjectNode()), new GeminiAgent.Call("my_orders", JSON.createObjectNode()));
        JsonNode answers = GeminiAgent.functionResponses(calls, List.of(Map.of("balance", "1 ₫"), List.of("a")));
        assertThat(answers.path("role").asString()).isEqualTo("user");
        assertThat(answers.path("parts")).hasSize(2);
        assertThat(answers.path("parts").path(0).path("functionResponse").path("name").asString()).isEqualTo("my_wallet");
        assertThat(answers.path("parts").path(1).path("functionResponse").path("response").path("result").path(0).asString()).isEqualTo("a");
    }

    @Test
    void refusesACallToAToolThatWasNotOfferedAndAnyIncompleteOrFailedAnswer() throws IOException {
        var rogue = Map.of("role", "model", "parts", List.of(Map.of("functionCall", Map.of("name", "delete_everything", "args", Map.of()))));
        var agent = serve(200, Map.of("candidates", List.of(Map.of("finishReason", "STOP", "content", rogue))));
        assertThat(agent.next("x", List.of(GeminiAgent.userText("hi")), TOOLS, List.of("reply"), 256)).isNull();
        server.stop(0);

        var cut = serve(200, Map.of("candidates", List.of(Map.of("finishReason", "MAX_TOKENS", "content", Map.of("role", "model", "parts", List.of(Map.of("text", "..")))))));
        assertThat(cut.next("x", List.of(GeminiAgent.userText("hi")), TOOLS, List.of("reply"), 256)).isNull();
        server.stop(0);

        var quota = serve(429, Map.of("error", Map.of("code", 429)));
        assertThat(quota.next("x", List.of(GeminiAgent.userText("hi")), TOOLS, List.of("reply"), 256)).isNull();
    }

    @Test
    void anOverloadedModelIsTriedOnceMoreButARealOutageStillFallsBack() throws IOException {
        var calls = new java.util.concurrent.atomic.AtomicInteger();
        var ok = JSON.writeValueAsBytes(Map.of("candidates", List.of(Map.of("finishReason", "STOP", "content", Map.of("role", "model", "parts", List.of(Map.of("text", "Xin chào.")))))));
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/v1beta/models/gemini-3.5-flash-lite:generateContent", exchange -> {
            try (exchange) {
                exchange.getRequestBody().readAllBytes();
                boolean first = calls.incrementAndGet() == 1;
                byte[] bytes = first ? "{}".getBytes(StandardCharsets.UTF_8) : ok;
                exchange.sendResponseHeaders(first ? 503 : 200, bytes.length);
                exchange.getResponseBody().write(bytes);
            }
        });
        server.start();
        var agent = new GeminiAgent(true, "mock-key", "gemini-3.5-flash-lite", URI.create("http://127.0.0.1:" + server.getAddress().getPort()), HttpClient.newHttpClient(), 10);
        assertThat(agent.next("x", List.of(GeminiAgent.userText("hi")), TOOLS, List.of("reply"), 256).text()).isEqualTo("Xin chào.");
        assertThat(calls.get()).as("one failure, one retry").isEqualTo(2);
        server.stop(0);

        calls.set(0);
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/v1beta/models/gemini-3.5-flash-lite:generateContent", exchange -> {
            try (exchange) {
                exchange.getRequestBody().readAllBytes();
                calls.incrementAndGet();
                exchange.sendResponseHeaders(503, 2);
                exchange.getResponseBody().write("{}".getBytes(StandardCharsets.UTF_8));
            }
        });
        server.start();
        var down = new GeminiAgent(true, "mock-key", "gemini-3.5-flash-lite", URI.create("http://127.0.0.1:" + server.getAddress().getPort()), HttpClient.newHttpClient(), 10);
        assertThat(down.next("x", List.of(GeminiAgent.userText("hi")), TOOLS, List.of("reply"), 256)).isNull();
        assertThat(calls.get()).as("one try and two retries, never more").isEqualTo(3);
    }

    @Test
    void thinkingLevelIsSentAndDroppedForGoodWhenTheModelRefusesIt() throws IOException {
        var calls = new java.util.concurrent.atomic.AtomicInteger();
        var bodies = new java.util.concurrent.CopyOnWriteArrayList<String>();
        var ok = JSON.writeValueAsBytes(Map.of("candidates", List.of(Map.of("finishReason", "STOP", "content", Map.of("role", "model", "parts", List.of(Map.of("text", "Xin chào.")))))));
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/v1beta/models/gemini-3.5-flash-lite:generateContent", exchange -> {
            try (exchange) {
                String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                bodies.add(body);
                calls.incrementAndGet();
                boolean refuse = body.contains("thinkingConfig");
                byte[] bytes = refuse ? "{\"error\":{\"status\":\"INVALID_ARGUMENT\"}}".getBytes(StandardCharsets.UTF_8) : ok;
                exchange.sendResponseHeaders(refuse ? 400 : 200, bytes.length);
                exchange.getResponseBody().write(bytes);
            }
        });
        server.start();
        var agent = new GeminiAgent(true, "mock-key", "gemini-3.5-flash-lite", URI.create("http://127.0.0.1:" + server.getAddress().getPort()), HttpClient.newHttpClient(), 10, "low");
        assertThat(agent.next("x", List.of(GeminiAgent.userText("hi")), TOOLS, List.of("reply"), 256).text()).isEqualTo("Xin chào.");
        assertThat(JSON.readTree(bodies.getFirst()).path("generationConfig").path("thinkingConfig").path("thinkingLevel").asString()).as("first try asks for low thinking").isEqualTo("low");
        assertThat(calls.get()).as("refused once, asked again without it").isEqualTo(2);
        assertThat(bodies.get(1)).doesNotContain("thinkingConfig");
        assertThat(agent.next("x", List.of(GeminiAgent.userText("hi")), TOOLS, List.of("reply"), 256).text()).isEqualTo("Xin chào.");
        assertThat(calls.get()).as("it is not tried again for the next question").isEqualTo(3);
        assertThat(new GeminiAgent(true, "mock-key", "gemini-3.5-flash-lite", URI.create("http://127.0.0.1:1/"), HttpClient.newHttpClient(), 10, "").available()).isTrue();
    }

    @Test
    void plainTextIsReturnedAsTextAndThoughtPartsAreIgnored() throws IOException {
        var content = Map.of("role", "model", "parts", List.of(Map.of("text", "đang nghĩ", "thought", true), Map.of("text", "Xin chào.")));
        var agent = serve(200, Map.of("candidates", List.of(Map.of("finishReason", "STOP", "content", content))));
        var turn = agent.next("x", List.of(GeminiAgent.userText("hi")), TOOLS, List.of("reply"), 256);
        assertThat(turn.calls()).isEmpty();
        assertThat(turn.text()).isEqualTo("Xin chào.");
    }

    @Test
    void missingOrInvalidConfigurationTurnsTheAgentOffAndNothingIsSent() throws IOException {
        URI local = URI.create("http://127.0.0.1:1/");
        HttpClient client = HttpClient.newHttpClient();
        assertThat(new GeminiAgent(true, "", "gemini-3.5-flash-lite", local, client, 10).available()).isFalse();
        assertThat(new GeminiAgent(true, "invalid key", "gemini-3.5-flash-lite", local, client, 10).available()).isFalse();
        assertThat(new GeminiAgent(true, "mock-key", "wrong model id", local, client, 10).available()).isFalse();
        var off = new GeminiAgent(false, "mock-key", "gemini-3.5-flash-lite", local, null, 10);
        assertThat(off.available()).isFalse();
        assertThat(off.next("x", List.of(GeminiAgent.userText("hi")), TOOLS, List.of("reply"), 256)).isNull();
    }

    private GeminiAgent serve(int status, Object body) throws IOException {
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
        return new GeminiAgent(true, "mock-key", "gemini-3.5-flash-lite", URI.create("http://127.0.0.1:" + server.getAddress().getPort()), HttpClient.newHttpClient(), 10);
    }
}
