package com.group04.platform.platform.integration.ai;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

/** Outbound request contract accepts controlled policy signals and public excerpts only. */
@Component
public class GeminiPolicySelector {
    private static final Logger LOG = LoggerFactory.getLogger(GeminiPolicySelector.class);
    private static final URI BASE = URI.create("https://generativelanguage.googleapis.com/");
    private static final Pattern MODEL_ID = Pattern.compile("gemini-[a-z0-9.-]{1,60}");
    private static final Pattern HEADER_TOKEN = Pattern.compile("[!-~]+");
    private static final int MAX_CITATIONS = 4;
    private static final String INSTRUCTIONS = """
        Chọn đoạn hướng dẫn công khai của Nexus phù hợp nhất với các tín hiệu nghiệp vụ được cung cấp.
        Trả về mã đoạn trích, sắp xếp theo mức độ trả lời trực tiếp. Chọn tối đa bốn đoạn.
        Chỉ chọn mã trong danh sách. Nếu các đoạn không đủ để trả lời, trả về danh sách rỗng.
        Không sinh nội dung tư vấn mới.
        """;
    private static final JsonMapper JSON = JsonMapper.builder().build();

    private final String apiKey;
    private final URI endpoint;
    private final HttpClient http;

    @Autowired
    GeminiPolicySelector(@Value("${nexus.assistant.gemini-enabled:false}") boolean enabled,
                         @Value("${nexus.assistant.gemini-api-key:}") String apiKey,
                         @Value("${nexus.assistant.gemini-model:gemini-3.5-flash-lite}") String model) {
        this(enabled, apiKey, model, BASE, enabled && !apiKey.isBlank()
            ? HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build() : null);
    }

    GeminiPolicySelector(boolean enabled, String apiKey, String model, URI base, HttpClient http) {
        this.apiKey = apiKey.strip();
        this.http = http;
        this.endpoint = enabled && MODEL_ID.matcher(model).matches() && HEADER_TOKEN.matcher(this.apiKey).matches()
            ? base.resolve("/v1beta/models/" + model + ":generateContent") : null;
        if (enabled && endpoint == null) {
            LOG.warn("Gemini policy selection is disabled because its API key or model configuration is invalid. Using Nexus FAQ.");
        }
    }

    public boolean available() { return endpoint != null; }

    public List<String> select(List<String> signals, Map<String, String> passages) {
        if (!available() || signals.isEmpty() || passages.isEmpty()) return List.of();

        var schema = Map.of("type", "object", "required", List.of("citations"), "properties", Map.of(
            "citations", Map.of("type", "array", "maxItems", MAX_CITATIONS,
                "items", Map.of("type", "string", "enum", passages.keySet()))));
        var input = JSON.writeValueAsString(Map.of("signals", signals, "passages", passages));
        var payload = Map.of("systemInstruction", Map.of("parts", List.of(Map.of("text", INSTRUCTIONS))),
            "contents", List.of(Map.of("role", "user", "parts", List.of(Map.of("text", input)))),
            "generationConfig", Map.of("responseMimeType", "application/json", "responseJsonSchema", schema,
                "maxOutputTokens", 256));

        try {
            var request = HttpRequest.newBuilder(endpoint)
                .timeout(Duration.ofSeconds(7))
                .header("x-goog-api-key", apiKey)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(JSON.writeValueAsString(payload)))
                .build();
            var response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                LOG.warn("Gemini policy selection returned HTTP {}. Using Nexus FAQ.", response.statusCode());
                return List.of();
            }
            if (response.body().length() > 16000) return List.of();

            var candidate = JSON.readTree(response.body()).path("candidates").path(0);
            if (!candidate.path("finishReason").asString().equals("STOP")) return List.of();
            var result = new StringBuilder();
            for (var part : candidate.path("content").path("parts")) {
                if (!part.path("thought").asBoolean(false)) result.append(part.path("text").asString(""));
            }
            var selected = JSON.readTree(result.toString());
            if (!selected.isObject() || selected.size() != 1) return List.of();
            var citations = selected.path("citations");
            if (!citations.isArray() || citations.size() > MAX_CITATIONS) return List.of();

            var ids = new ArrayList<String>();
            for (var citation : citations) {
                var id = citation.asString();
                if (!citation.isString() || !passages.containsKey(id) || ids.contains(id)) return List.of();
                ids.add(id);
            }
            return List.copyOf(ids);
        } catch (InterruptedException interrupted) {
            Thread.currentThread().interrupt();
            return List.of();
        } catch (IOException | JacksonException unavailable) {
            LOG.warn("Gemini policy selection could not complete ({}). Using Nexus FAQ.", unavailable.getClass().getSimpleName());
            return List.of();
        }
    }
}
