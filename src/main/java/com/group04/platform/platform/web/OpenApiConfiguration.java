package com.group04.platform.platform.web;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.Operation;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.media.Content;
import io.swagger.v3.oas.models.media.MediaType;
import io.swagger.v3.oas.models.media.ObjectSchema;
import io.swagger.v3.oas.models.media.Schema;
import io.swagger.v3.oas.models.media.StringSchema;
import io.swagger.v3.oas.models.responses.ApiResponse;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springdoc.core.customizers.GlobalOpenApiCustomizer;
import org.springdoc.core.customizers.GlobalOperationCustomizer;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
@ConditionalOnProperty(name = "nexus.docs.enabled", havingValue = "true")
class OpenApiConfiguration {
    private static final String PROBLEM = "Problem";

    @Bean OpenAPI nexusOpenApi() {
        return new OpenAPI()
            .info(new Info().title("NEXUS Midnight Auction - API").version("0.1.0").description("""
                Demo marketplace API (fixed-price + auctions). **Money is whole VND as text.** Payments, shipping and refunds are SIMULATED or sandbox: no real money moves.
                **One account = one role** (BUYER, SELLER, SUPPORT, ADMIN); the role's permissions are checked on every request. A SELLER can sell only after staff approve the seller application.
                **Wallet**: an internal demo balance for BUYERs, topped up through VNPAY sandbox; an order is paid by ONE method (WALLET or VNPAY).
                **Auth**: `POST /api/v1/auth/login` returns an opaque session token; press *Authorize* and paste it (no `Bearer ` prefix). Demo accounts are listed in the README, never in this file.
                **Idempotency**: endpoints that create or spend take an `Idempotency-Key` header; repeating a request with the same key and body returns the first result, a different body is a 409.
                **Errors**: `application/problem+json` with `code`, `detail`, `requestId`.
                """))
            .servers(List.of(new Server().url("/").description("This server")))
            .components(new Components()
                .addSecuritySchemes("bearer", new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").description("Opaque session token from POST /api/v1/auth/login"))
                .addSchemas(PROBLEM, new ObjectSchema().description("Error body (RFC 9457 problem details with a stable business code)")
                    .addProperty("status", new Schema<Integer>().type("integer").example(409))
                    .addProperty("code", new StringSchema().example("INSUFFICIENT_WALLET_BALANCE"))
                    .addProperty("detail", new StringSchema().example("Số dư ví chưa đủ."))
                    .addProperty("requestId", new StringSchema().example("0b9f4f0e-0000-0000-0000-000000000000"))))
            .addSecurityItem(new SecurityRequirement().addList("bearer"));
    }

    @Bean GlobalOpenApiCustomizer examples() {
        return openApi -> {
            Map<String, Map<String, Object>> examples = new LinkedHashMap<>();
            examples.put("LoginRequest", Map.of("email", "buyer@example.invalid", "password", "a-long-demo-password"));
            examples.put("TopUpRequest", Map.of("amount", "200000"));
            examples.put("StartPaymentRequest", Map.of("method", "WALLET"));
            examples.put("AssignRoleRequest", Map.of("role", "SUPPORT"));
            examples.put("CheckoutRequest", Map.of("addressId", "00000000-0000-0000-0000-000000000000", "items", List.of(Map.of("productId", "00000000-0000-0000-0000-000000000000", "quantity", 1))));
            var schemas = openApi.getComponents() == null ? null : openApi.getComponents().getSchemas();
            if (schemas != null) examples.forEach((name, example) -> { Schema<?> s = schemas.get(name); if (s != null) s.setExample(example); });
        };
    }

    @Bean GlobalOperationCustomizer commonResponses() {
        return (Operation operation, org.springframework.web.method.HandlerMethod handler) -> {
            if (operation.getParameters() != null) operation.getParameters().stream().filter(p -> "Idempotency-Key".equalsIgnoreCase(p.getName())).forEach(p -> p
                .description("Client-chosen unique key (e.g. a UUID) for this intent. Keep it when you retry after a lost response: the same key and body returns the first result; the same key with another body is a 409 IDEMPOTENCY_CONFLICT."));
            var problem = new Content().addMediaType("application/problem+json", new MediaType().schema(new Schema<>().$ref("#/components/schemas/" + PROBLEM)));
            operation.getResponses().addApiResponse("401", new ApiResponse().description("No valid session (AUTH_REQUIRED / SESSION_REVOKED)").content(problem));
            operation.getResponses().addApiResponse("403", new ApiResponse().description("The account's role lacks the permission (PERMISSION_DENIED)").content(problem));
            operation.getResponses().addApiResponse("409", new ApiResponse().description("State or business conflict (INVALID_STATE, IDEMPOTENCY_CONFLICT, INSUFFICIENT_WALLET_BALANCE, ...)").content(problem));
            operation.getResponses().addApiResponse("422", new ApiResponse().description("Validation error (VALIDATION_ERROR)").content(problem));
            return operation;
        };
    }
}
