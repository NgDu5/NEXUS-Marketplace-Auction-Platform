package com.group04.platform.platform.integration.carrier;

import com.group04.platform.platform.Failure;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * GHN public API v2 over plain HTTPS. Authentication is the {@code Token} and {@code ShopId} headers. The base URL decides sandbox or production:
 * https://dev-online-gateway.ghn.vn (staging) or https://online-gateway.ghn.vn (production). Nothing here runs unless nexus.carrier.provider=ghn.
 */
@Component
class HttpGhnApi implements GhnApi {
    private static final JsonMapper JSON = JsonMapper.builder().build();

    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(8)).build();
    private final String baseUrl, token;
    private final long shopId;
    private final int serviceTypeId;
    private final String fromName, fromPhone, fromAddress, fromWard, fromProvince;
    private final Map<String, Names> resolved = new ConcurrentHashMap<>();

    HttpGhnApi(@Value("${nexus.carrier.ghn.base-url:https://dev-online-gateway.ghn.vn}") String baseUrl, @Value("${nexus.carrier.ghn.token:}") String token,
               @Value("${nexus.carrier.ghn.shop-id:0}") long shopId, @Value("${nexus.carrier.ghn.service-type-id:2}") int serviceTypeId,
               @Value("${nexus.carrier.ghn.from-name:}") String fromName, @Value("${nexus.carrier.ghn.from-phone:}") String fromPhone, @Value("${nexus.carrier.ghn.from-address:}") String fromAddress,
               @Value("${nexus.carrier.ghn.from-ward:}") String fromWard, @Value("${nexus.carrier.ghn.from-province:}") String fromProvince) {
        this.fromName = fromName; this.fromPhone = fromPhone; this.fromAddress = fromAddress; this.fromWard = fromWard; this.fromProvince = fromProvince;
        this.baseUrl = baseUrl.endsWith("/") ? baseUrl.substring(0, baseUrl.length() - 1) : baseUrl;
        this.token = token; this.shopId = shopId; this.serviceTypeId = serviceTypeId;
    }

    private void configured() {
        if (token == null || token.isBlank() || shopId <= 0) throw new Failure(503, "CARRIER_NOT_CONFIGURED", "Chưa cấu hình tài khoản GHN (token và mã cửa hàng).");
    }

    @Override
    public Created create(Parcel p) { return create(p, null); }

    @Override
    public Created create(Parcel p, Pickup pickup) {
        configured();
        JsonNode data = call("POST", "/shiip/public-api/v2/shipping-order/create", body(p, pickup)).path("data");
        String code = data.path("order_code").asString("");
        if (code.isBlank()) throw new Rejected(502, "GHN không trả mã vận đơn.");
        return new Created(code, data.path("total_fee").asLong(0), data.path("expected_delivery_time").asString(""));
    }

    /** GHN's preview answers with the fee of the order it would create, and creates nothing. */
    @Override
    public long quote(Parcel p, Pickup pickup) {
        configured();
        return call("POST", "/shiip/public-api/v2/shipping-order/preview", body(p, pickup)).path("data").path("total_fee").asLong(-1);
    }

    private Map<String, Object> body(Parcel p, Pickup pickup) {
        var body = new LinkedHashMap<String, Object>();
        body.put("payment_type_id", 1); // the platform's GHN shop pays the carrier; the buyer already paid the shipping fee inside the order
        body.put("required_note", "CHOXEMHANGKHONGTHU");
        if (p.clientOrderCode() != null && !p.clientOrderCode().isBlank()) body.put("client_order_code", p.clientOrderCode());
        body.put("to_name", p.toName());
        body.put("to_phone", p.toPhone());
        body.put("to_address", p.toAddress());
        body.put("to_ward_name", p.toWard());
        body.put("to_province_name", p.toProvince());
        body.put("is_new_to_address", true); // Viet Nam's two-level addresses (province and ward) since the 2025 reform, as stored in the address book
        // the pickup point: the seller's own pickup point when it has a structured address, else the platform warehouse from the settings, else the address registered on the GHN shop (a new shop has none and GHN refuses the order)
        if (pickup != null && pickup.address() != null && !pickup.address().isBlank() && pickup.ward() != null && pickup.province() != null) {
            Names from = resolve(pickup.province(), pickup.ward());
            body.put("from_name", pickup.name());
            body.put("from_phone", pickup.phone());
            body.put("from_address", pickup.address());
            body.put("from_ward_name", from.ward());
            body.put("from_province_name", from.province());
            body.put("is_new_from_address", true);
        } else if (!fromAddress.isBlank()) {
            Names from = resolve(fromProvince, fromWard);
            body.put("from_name", fromName);
            body.put("from_phone", fromPhone);
            body.put("from_address", fromAddress);
            body.put("from_ward_name", from.ward());
            body.put("from_province_name", from.province());
            body.put("is_new_from_address", true);
        }
        body.put("weight", p.weightGrams());
        body.put("length", p.lengthCm());
        body.put("width", p.widthCm());
        body.put("height", p.heightCm());
        body.put("service_type_id", serviceTypeId);
        body.put("insurance_value", p.insuranceValue());
        body.put("order_value", p.orderValue());
        body.put("cod_amount", 0);
        body.put("note", p.note());
        body.put("content", p.items().isEmpty() ? "Hang hoa" : p.items().getFirst().name());
        body.put("items", p.items().stream().map((i) -> Map.of("name", i.name(), "code", i.code() == null ? "" : i.code(), "quantity", i.quantity(), "price", i.price())).toList());
        return body;
    }

    @Override
    public Info info(String orderCode) {
        configured();
        JsonNode data = call("GET", "/shiip/public-api/v2/shipping-order/detail?order_code=" + java.net.URLEncoder.encode(orderCode, StandardCharsets.UTF_8), null).path("data");
        return new Info(data.path("status").asString(""), data.path("updated_date").asString(""));
    }

    @Override
    public boolean cancel(String orderCode, String reasonCode, String reason) {
        configured();
        var body = new LinkedHashMap<String, Object>();
        body.put("order_codes", List.of(orderCode));
        body.put("reason_code", reasonCode);
        body.put("reason", reason);
        JsonNode data = call("POST", "/shiip/public-api/v2/switch-status/cancel", body).path("data");
        return data.isArray() && data.size() > 0 && data.get(0).path("result").asBoolean(false);
    }

    /**
     * GHN's two-level address system wants its own spelling ("Hồ Chí Minh", not "Thành phố Hồ Chí Minh"). The 34 provinces and the wards of a province are read once from the master data
     * and matched by normalized name; a lookup that fails is not an error (the names go through unchanged) and is not remembered, so the next order asks again.
     */
    @Override
    public Names resolve(String province, String ward) {
        String key = GhnNames.normalize(province) + "|" + GhnNames.normalize(ward);
        Names known = resolved.get(key);
        if (known != null) return known;
        try {
            configured();
            JsonNode provinces = call("GET", "/shiip/public-api/v3/master-data/province/all", null).path("data");
            for (JsonNode p : provinces) {
                if (!GhnNames.matches(province, p.path("name").asString(""), names(p))) continue;
                String provinceName = p.path("name").asString(province);
                String wardName = ward;
                for (int offset = 0; ; offset += 200) {
                    JsonNode wards = call("GET", "/shiip/public-api/v3/master-data/ward/all-by-province-id?province_id=" + p.path("_id").asInt() + "&offset=" + offset + "&limit=200", null).path("data");
                    if (!wards.isArray() || wards.isEmpty()) break;
                    boolean found = false;
                    for (JsonNode w : wards) if (GhnNames.matches(ward, w.path("name").asString(""), names(w))) { wardName = w.path("name").asString(ward); found = true; break; }
                    if (found || wards.size() < 200) break;
                }
                Names out = new Names(provinceName, wardName);
                resolved.put(key, out);
                return out;
            }
        } catch (RuntimeException unavailable) {
            return new Names(province, ward);
        }
        return new Names(province, ward);
    }

    private static List<String> names(JsonNode node) {
        var out = new ArrayList<String>();
        for (JsonNode n : node.path("extension_names")) out.add(n.asString(""));
        return out;
    }

    /** One HTTP exchange. A non-200 answer is a {@link Rejected}; a network failure or timeout is a plain runtime exception so the caller records the outcome as unknown. */
    private JsonNode call(String method, String path, Object body) {
        try {
            var builder = HttpRequest.newBuilder(URI.create(baseUrl + path)).timeout(Duration.ofSeconds(15)).header("Token", token).header("ShopId", Long.toString(shopId)).header("Accept", "application/json");
            if (body != null) builder.header("Content-Type", "application/json");
            var publisher = body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(JSON.writeValueAsString(body), StandardCharsets.UTF_8);
            HttpResponse<String> response = http.send(builder.method(method, publisher).build(), HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            JsonNode json = response.body() == null || response.body().isBlank() ? JSON.createObjectNode() : JSON.readTree(response.body());
            if (response.statusCode() >= 500) throw new IllegalStateException("GHN answered " + response.statusCode());
            if (response.statusCode() != 200 || json.path("code").asInt(200) != 200)
                throw new Rejected(response.statusCode(), json.path("code_message_value").asString(json.path("message").asString("GHN từ chối yêu cầu.")));
            return json;
        } catch (IOException e) {
            throw new IllegalStateException("GHN unreachable: " + e.getMessage(), e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("GHN call interrupted", e);
        }
    }
}
