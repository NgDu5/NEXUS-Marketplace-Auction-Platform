package com.group04.platform.support;

import com.group04.platform.platform.crypto.DemoSigner;
import com.group04.platform.platform.idempotency.Canonical;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Predicate;
import java.util.function.Supplier;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Shared random-port HTTP harness and per-scenario utilities for full-stack acceptance journeys. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {"spring.datasource.url=${TEST_DB_URL}", "server.port=0", "nexus.jobs-enabled=true",
    "nexus.throttle.register-per-hour=100000", "nexus.throttle.login-per-address=100000", "nexus.throttle.guess-per-hour=100000", "nexus.throttle.otp-per-address-hour=100000", "nexus.throttle.otp-per-email-hour=100000"})
@Import(CapturedMail.class)
public abstract class AcceptanceTestBase {
    public static final String PASSWORD = "NexusDemo!2026";
    private static final JsonMapper JSON = JsonMapper.builder().build();
    private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    public record Resp(int status, JsonNode body) {
        public String code() { return body.path("code").asString(""); }
    }

    @Autowired protected JdbcTemplate jdbc;
    @Autowired protected PlatformTransactionManager transactions;
    @Autowired protected DemoSigner signer;
    @Value("${local.server.port}") protected int port;

    protected final String run = UUID.randomUUID().toString().replace("-", "").substring(0, 10);
    private final List<String> passed = new ArrayList<>();

    protected void check(String name, boolean condition) {
        if (!condition) throw new AssertionError("FAILED: " + name);
        passed.add(name);
        System.out.println("PASS " + name);
    }

    protected void check(String name, boolean condition, String seen) {
        if (!condition) throw new AssertionError("FAILED: " + name + " (seen: " + seen + ")");
        check(name, true);
    }

    protected String base() { return "http://127.0.0.1:" + port + "/api/v1"; }

    protected Resp raw(String method, String path, String token, Object body, String key, Map<String, String> headers) {
        try {
            var builder = HttpRequest.newBuilder(URI.create(base() + path)).timeout(Duration.ofSeconds(40)).header("Accept", "application/json");
            if (token != null) builder.header("Authorization", "Bearer " + token);
            if (key != null) builder.header("Idempotency-Key", key);
            if (headers != null) headers.forEach(builder::header);
            if (body != null) builder.header("Content-Type", "application/json");
            var publisher = body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(JSON.writeValueAsString(body), StandardCharsets.UTF_8);
            var response = HTTP.send(builder.method(method, publisher).build(), HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            String text = response.body();
            return new Resp(response.statusCode(), text == null || text.isBlank() ? JSON.createObjectNode() : JSON.readTree(text));
        } catch (Exception e) {
            throw new IllegalStateException(method + " " + path + " failed: " + e, e);
        }
    }

    protected JsonNode req(String method, String path, String token, Object body, String key, int expect) {
        Resp r = raw(method, path, token, body, key, null);
        if (r.status() != expect)
            throw new AssertionError(method + " " + path + ": expected " + expect + ", got " + r.status() + ": code=" + r.body().path("code").asString("") + " detail=" + r.body().path("detail").asString("")
                + " requestId=" + r.body().path("requestId").asString(""));
        return r.body();
    }

    protected Resp upload(String path, String token, String filename, String contentType, byte[] bytes) {
        try {
            String boundary = "----nexus" + UUID.randomUUID().toString().replace("-", "");
            var out = new java.io.ByteArrayOutputStream();
            out.write(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"file\"; filename=\"" + filename + "\"\r\nContent-Type: " + contentType + "\r\n\r\n").getBytes(StandardCharsets.UTF_8));
            out.write(bytes);
            out.write(("\r\n--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));
            var builder = HttpRequest.newBuilder(URI.create(base() + path)).timeout(Duration.ofSeconds(40)).header("Accept", "application/json").header("Content-Type", "multipart/form-data; boundary=" + boundary);
            if (token != null) builder.header("Authorization", "Bearer " + token);
            var response = HTTP.send(builder.POST(HttpRequest.BodyPublishers.ofByteArray(out.toByteArray())).build(), HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            return new Resp(response.statusCode(), response.body() == null || response.body().isBlank() ? JSON.createObjectNode() : JSON.readTree(response.body()));
        } catch (Exception e) {
            throw new IllegalStateException("upload failed: " + e, e);
        }
    }

    protected HttpResponse<byte[]> download(String path) {
        try {
            return HTTP.send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path)).timeout(Duration.ofSeconds(20)).GET().build(), HttpResponse.BodyHandlers.ofByteArray());
        } catch (Exception e) {
            throw new IllegalStateException("download failed: " + e, e);
        }
    }

    protected JsonNode get(String path, String token) { return req("GET", path, token, null, null, 200); }
    protected JsonNode get(String path, String token, int expect) { return req("GET", path, token, null, null, expect); }
    protected JsonNode post(String path, String token, Object body) { return req("POST", path, token, body, null, 200); }
    protected JsonNode post(String path, String token, Object body, String key) { return req("POST", path, token, body, key, 200); }
    protected JsonNode post(String path, String token, Object body, String key, int expect) { return req("POST", path, token, body, key, expect); }
    protected JsonNode patch(String path, String token, Object body) { return req("PATCH", path, token, body, null, 200); }
    protected JsonNode patch(String path, String token, Object body, int expect) { return req("PATCH", path, token, body, null, expect); }
    protected JsonNode put(String path, String token, Object body) { return req("PUT", path, token, body, null, 200); }
    protected JsonNode put(String path, String token, Object body, int expect) { return req("PUT", path, token, body, null, expect); }

    protected JsonNode loginFull(String account) { return post("/auth/login", null, Map.of("email", account + "@nexus-demo.invalid", "password", PASSWORD)); }
    protected String login(String account) { return loginFull(account).path("token").asString(); }

    protected String key() { return "test-" + run + "-" + UUID.randomUUID().toString().replace("-", ""); }

    protected String signature(Map<String, Object> body) { return signer.sign(Canonical.json(body)); }

    protected JsonNode eventually(Supplier<JsonNode> fn, Predicate<JsonNode> predicate, int seconds) {
        long end = System.nanoTime() + seconds * 1_000_000_000L;
        while (System.nanoTime() < end) {
            JsonNode out = fn.get();
            if (predicate.test(out)) return out;
            sleep(250);
        }
        throw new AssertionError("Durable job did not reach expected state");
    }

    protected JsonNode eventually(Supplier<JsonNode> fn, Predicate<JsonNode> predicate) { return eventually(fn, predicate, 22); }

    protected static void sleep(long millis) {
        try { Thread.sleep(millis); } catch (InterruptedException e) { Thread.currentThread().interrupt(); throw new IllegalStateException(e); }
    }

    protected String sql(String query) {
        var rows = jdbc.queryForList(query, String.class);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    protected void exec(String script) { new TransactionTemplate(transactions).executeWithoutResult(s -> jdbc.execute(script)); }

    protected boolean rejected(String statement) {
        try { exec(statement); return false; } catch (Exception e) { return true; }
    }

    protected static String tpl(String template, Object... kv) {
        String out = template;
        for (int i = 0; i < kv.length; i += 2) out = out.replace("{" + kv[i] + "}", String.valueOf(kv[i + 1]));
        return out;
    }

    protected static Map<String, Object> map(Object... kv) {
        var m = new LinkedHashMap<String, Object>();
        for (int i = 0; i < kv.length; i += 2) m.put((String) kv[i], kv[i + 1]);
        return m;
    }

    protected String event(long startSeconds, long endSeconds) {
        return jdbc.queryForObject("insert into auction_events(slot_key,kind,starts_at,base_ends_at) values(?,'DEMO',clock_timestamp()+make_interval(secs=>?),clock_timestamp()+make_interval(secs=>?)) returning id::text",
            String.class, "DEMO-t" + UUID.randomUUID().toString().substring(0, 12), (double) startSeconds, (double) endSeconds);
    }

    protected static String nowPlus(long seconds) { return Instant.now().plusSeconds(seconds).toString(); }
}
