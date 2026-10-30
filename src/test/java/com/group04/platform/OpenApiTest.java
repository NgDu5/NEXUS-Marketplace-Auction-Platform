package com.group04.platform;

import com.group04.platform.support.NexusScenario;
import java.util.HashSet;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.servlet.mvc.method.RequestMappingInfo;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;
import tools.jackson.databind.JsonNode;

class OpenApiTest extends NexusScenario {
    @Autowired @org.springframework.beans.factory.annotation.Qualifier("requestMappingHandlerMapping") RequestMappingHandlerMapping mappings;

    @Test
    void theApiDocsDescribeEveryRouteThatRunsAndTheSharedConventions() {
        JsonNode api = fetch("/v3/api-docs");
        Set<String> documented = new HashSet<>();
        api.path("paths").properties().forEach(path -> path.getValue().properties().forEach(op -> documented.add(op.getKey().toUpperCase() + " " + path.getKey())));
        Set<String> running = new HashSet<>();
        for (RequestMappingInfo info : mappings.getHandlerMethods().keySet()) {
            if (info.getPathPatternsCondition() == null) continue;
            for (var pattern : info.getPathPatternsCondition().getPatternValues()) {
                if (!pattern.startsWith("/api/v1")) continue;
                for (var method : info.getMethodsCondition().getMethods()) running.add(method.name() + " " + pattern);
            }
        }
        Set<String> missing = new HashSet<>(running); missing.removeAll(documented);
        check("DOC01 every /api/v1 route that runs is in the OpenAPI document (missing: " + missing + ")", missing.isEmpty() && running.size() > 100);
        check("DOC01 the document covers the new money flow: wallet, top-up, payment method, role assignment, auction picker", documented.contains("GET /api/v1/wallet") && documented.contains("POST /api/v1/wallet/topups") && documented.contains("POST /api/v1/orders/{id}/payments")
            && documented.contains("PUT /api/v1/users/{id}/role") && documented.contains("GET /api/v1/seller/auction-candidates") && documented.contains("GET /api/v1/integrations/payment/VNPAY/ipn"));
        check("DOC02 Bearer authentication is declared and applied", api.path("components").path("securitySchemes").path("bearer").path("scheme").asString().equals("bearer") && api.path("security").toString().contains("bearer"));
        JsonNode pay = api.path("paths").path("/api/v1/orders/{id}/payments").path("post");
        check("DOC02 the Idempotency-Key header is a documented parameter with its rule", pay.path("parameters").toString().contains("Idempotency-Key") && pay.path("parameters").toString().contains("IDEMPOTENCY_CONFLICT"));
        check("DOC02 the shared error shape and the common error statuses are documented", api.path("components").path("schemas").has("Problem") && pay.path("responses").has("401") && pay.path("responses").has("403") && pay.path("responses").has("409") && pay.path("responses").has("422"));
        check("DOC03 the request schemas validate like the code: the method is WALLET or VNPAY, the wallet amount is a string", api.path("components").path("schemas").path("StartPaymentRequest").path("properties").path("method").toString().contains("WALLET|VNPAY")
            && api.path("components").path("schemas").path("TopUpRequest").path("properties").path("amount").path("type").asString().equals("string"));
        check("DOC03 examples use invented data", api.path("components").path("schemas").path("LoginRequest").path("example").toString().contains("example.invalid"));
        String text = api.toString().toLowerCase();
        check("DOC04 no secret, password hash or credential appears in the document", !text.contains("hash-secret") && !text.contains("tmn") && !text.contains("nexusdemo!2026") && !text.contains("bcrypt") && !text.contains("jdbc:"));
        check("DOC04 the Swagger UI page is served locally without a token (it describes the API, it holds no data)", status("/swagger-ui.html") < 400 && status("/swagger-ui/index.html") == 200);
    }

    private java.net.http.HttpResponse<String> get(String path) {
        try {
            var request = java.net.http.HttpRequest.newBuilder(java.net.URI.create("http://127.0.0.1:" + port + path)).GET().build();
            return java.net.http.HttpClient.newBuilder().followRedirects(java.net.http.HttpClient.Redirect.NORMAL).build().send(request, java.net.http.HttpResponse.BodyHandlers.ofString());
        } catch (Exception e) { throw new AssertionError(e); }
    }

    private int status(String path) { return get(path).statusCode(); }

    private JsonNode fetch(String path) {
        var response = get(path);
        if (response.statusCode() != 200) throw new AssertionError("GET " + path + " answered " + response.statusCode());
        return tools.jackson.databind.json.JsonMapper.builder().build().readTree(response.body());
    }
}
