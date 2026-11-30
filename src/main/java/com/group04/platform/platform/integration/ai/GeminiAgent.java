package com.group04.platform.platform.integration.ai;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * One step of a tool-using conversation with Gemini (function calling). It knows nothing about Nexus: the caller hands it the instructions, the conversation so far and the tools it may call, and gets back
 * either the calls the model wants made or its text. The model never touches Nexus data by itself; every call it asks for is run, checked and answered by the caller.
 */
@Component
public class GeminiAgent {
    private static final Logger LOG = LoggerFactory.getLogger(GeminiAgent.class);
    private static final URI BASE = URI.create("https://generativelanguage.googleapis.com/");
    private static final Pattern MODEL_ID = Pattern.compile("gemini-[a-z0-9.-]{1,60}");
    private static final Pattern HEADER_TOKEN = Pattern.compile("[!-~]+");
    private static final int MAX_RESPONSE_CHARS = 60000;
    private static final int RETRIES = 2;
    private static final long RETRY_WINDOW_MILLIS = 12_000;
    private static final JsonMapper JSON = JsonMapper.builder().build();

    /** A tool the model may call. {@code parameters} is a JSON Schema object. */
    public record ToolSpec(String name, String description, Map<String, Object> parameters) {}

    /** One call the model asked for. */
    public record Call(String name, JsonNode args) {}

    /** What the model said: the calls it wants (maybe none), its plain text, and its raw turn, which must be sent back unchanged with the next request (it carries the model's reasoning signatures). */
    public record Turn(List<Call> calls, String text, JsonNode content) {}

    private final String apiKey;
    private final URI endpoint;
    private final HttpClient http;
    private final Duration timeout;
    private final String thinkingLevel;
    private volatile boolean thinkingRejected;

    @Autowired
    GeminiAgent(@Value("${nexus.assistant.gemini-enabled:false}") boolean enabled,
                @Value("${nexus.assistant.gemini-api-key:}") String apiKey,
                @Value("${nexus.assistant.gemini-model:gemini-3.5-flash-lite}") String model,
                @Value("${nexus.assistant.agent-timeout-seconds:25}") int timeoutSeconds,
                @Value("${nexus.assistant.thinking-level:low}") String thinkingLevel) {
        this(enabled, apiKey, model, BASE, enabled && !apiKey.isBlank()
            ? HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build() : null, timeoutSeconds, thinkingLevel);
    }

    GeminiAgent(boolean enabled, String apiKey, String model, URI base, HttpClient http, int timeoutSeconds) { this(enabled, apiKey, model, base, http, timeoutSeconds, ""); }

    /**
     * {@code thinkingLevel} (for example "low") asks the model to reason briefly before answering, which is much faster for look-up questions; blank leaves the model's default. If the model refuses the setting the
     * agent stops sending it and carries on, so a model that does not know it still works.
     */
    GeminiAgent(boolean enabled, String apiKey, String model, URI base, HttpClient http, int timeoutSeconds, String thinkingLevel) {
        this.thinkingLevel = thinkingLevel == null ? "" : thinkingLevel.strip().toLowerCase(java.util.Locale.ROOT);
        this.apiKey = apiKey.strip();
        this.http = http;
        this.timeout = Duration.ofSeconds(Math.max(3, Math.min(timeoutSeconds, 60)));
        this.endpoint = enabled && MODEL_ID.matcher(model).matches() && HEADER_TOKEN.matcher(this.apiKey).matches()
            ? base.resolve("/v1beta/models/" + model + ":generateContent") : null;
        if (enabled && endpoint == null) LOG.warn("The Gemini assistant is disabled because its API key or model configuration is invalid.");
    }

    public boolean available() { return endpoint != null; }

    public static JsonNode userText(String text) {
        return JSON.valueToTree(Map.of("role", "user", "parts", List.of(Map.of("text", text))));
    }

    public static JsonNode modelText(String text) {
        return JSON.valueToTree(Map.of("role", "model", "parts", List.of(Map.of("text", text))));
    }

    /** The answers to the calls of one model turn, in the same order, as one user turn. */
    public static JsonNode functionResponses(List<Call> calls, List<?> results) {
        var parts = new ArrayList<Map<String, Object>>();
        for (int i = 0; i < calls.size(); i++) parts.add(Map.of("functionResponse", Map.of("name", calls.get(i).name(), "response", Map.of("result", results.get(i)))));
        return JSON.valueToTree(Map.of("role", "user", "parts", parts));
    }

    private Map<String, Object> generation(int maxOutputTokens, boolean thinking) {
        var config = new LinkedHashMap<String, Object>();
        config.put("temperature", 0.2);
        config.put("maxOutputTokens", maxOutputTokens);
        if (thinking) config.put("thinkingConfig", Map.of("thinkingLevel", thinkingLevel));
        return config;
    }

    private HttpRequest request(Map<String, Object> payload) {
        return HttpRequest.newBuilder(endpoint)
            .timeout(timeout)
            .header("x-goog-api-key", apiKey)
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(JSON.writeValueAsString(payload)))
            .build();
    }

    /**
     * Asks for the next model turn. {@code allowed} limits which tools may be called (the model must call one of them). Returns null when Gemini cannot be reached or answers with something unusable, so that the
     * caller falls back to its fixed answers.
     */
    public Turn next(String instructions, List<JsonNode> contents, List<ToolSpec> tools, List<String> allowed, int maxOutputTokens) {
        if (!available() || contents.isEmpty() || tools.isEmpty()) return null;
        var declarations = new ArrayList<Map<String, Object>>();
        for (var tool : tools) declarations.add(Map.of("name", tool.name(), "description", tool.description(), "parametersJsonSchema", tool.parameters()));
        var payload = new LinkedHashMap<String, Object>();
        payload.put("systemInstruction", Map.of("parts", List.of(Map.of("text", instructions))));
        payload.put("contents", contents);
        payload.put("tools", List.of(Map.of("functionDeclarations", declarations)));
        payload.put("toolConfig", Map.of("functionCallingConfig", Map.of("mode", "ANY", "allowedFunctionNames", allowed)));
        boolean thinking = !thinkingLevel.isEmpty() && !thinkingRejected;
        payload.put("generationConfig", generation(maxOutputTokens, thinking));
        try {
            var request = request(payload);
            var response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() == 400 && thinking) {
                // this model does not take the thinking setting: remember it and ask again without it
                thinkingRejected = true;
                LOG.warn("Gemini assistant: the model refused the thinking level \"{}\"; it is not sent any more.", thinkingLevel);
                payload.put("generationConfig", generation(maxOutputTokens, false));
                request = request(payload);
                response = http.send(request, HttpResponse.BodyHandlers.ofString());
            }
            // an overloaded model (503) usually answers a moment later: up to two more tries with a short pause, and none once this call has already taken long, so a real outage still falls back quickly
            long began = System.nanoTime();
            for (int retry = 0; retry < RETRIES && response.statusCode() >= 500 && (System.nanoTime() - began) / 1_000_000 < RETRY_WINDOW_MILLIS; retry++) {
                Thread.sleep(700L * (retry + 1));
                response = http.send(request, HttpResponse.BodyHandlers.ofString());
            }
            if (response.statusCode() != 200) {
                // the provider's error text (a status and a reason, never what the user asked) tells an operator whether it is overload, quota or a bad request
                String said = response.body().replaceAll("\\s+", " ");
                LOG.warn("Gemini assistant returned HTTP {}: {}. Using the fixed answers.", response.statusCode(), said.substring(0, Math.min(said.length(), 220)));
                return null;
            }
            if (response.body().length() > MAX_RESPONSE_CHARS) return null;
            var candidate = JSON.readTree(response.body()).path("candidates").path(0);
            var content = candidate.path("content");
            if (!content.isObject() || !content.path("parts").isArray()) return null;
            String finish = candidate.path("finishReason").asString("");
            if (!finish.isEmpty() && !finish.equals("STOP")) {
                LOG.warn("Gemini assistant stopped with {}. Using the fixed answers.", finish);
                return null;
            }
            var calls = new ArrayList<Call>();
            var text = new StringBuilder();
            for (var part : content.path("parts")) {
                if (part.path("functionCall").isObject()) {
                    var call = part.path("functionCall");
                    String name = call.path("name").asString("");
                    if (name.isBlank() || !allowed.contains(name)) return null;
                    calls.add(new Call(name, call.path("args").isObject() ? call.path("args") : JSON.createObjectNode()));
                } else if (!part.path("thought").asBoolean(false)) {
                    text.append(part.path("text").asString(""));
                }
            }
            return new Turn(List.copyOf(calls), text.toString().strip(), content);
        } catch (InterruptedException interrupted) {
            Thread.currentThread().interrupt();
            return null;
        } catch (IOException | JacksonException unavailable) {
            LOG.warn("Gemini assistant could not complete ({}). Using the fixed answers.", unavailable.getClass().getSimpleName());
            return null;
        }
    }
}
