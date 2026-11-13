package com.group04.platform.platform.integration.google;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.math.BigInteger;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.RSAPublicKeySpec;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Component
class GoogleCertificates implements GoogleKeys {
    private static final Pattern MAX_AGE = Pattern.compile("max-age=(\\d+)");
    private static final Duration MIN_REFETCH = Duration.ofMinutes(1), DEFAULT_TTL = Duration.ofHours(1);
    private static final JsonMapper JSON = JsonMapper.builder().build();

    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
    private final String url;
    private Map<String, RSAPublicKey> keys = Map.of();
    private Instant validUntil = Instant.MIN, fetchedAt = Instant.MIN;

    GoogleCertificates(@Value("${nexus.google.certs-url:https://www.googleapis.com/oauth2/v3/certs}") String url) { this.url = url; }

    @Override
    public synchronized RSAPublicKey find(String keyId) {
        Instant now = Instant.now();
        if (now.isAfter(validUntil)) refresh(now);
        RSAPublicKey key = keys.get(keyId);
        if (key == null && now.isAfter(fetchedAt.plus(MIN_REFETCH))) { refresh(now); key = keys.get(keyId); }
        return key;
    }

    private void refresh(Instant now) {
        try {
            var response = http.send(HttpRequest.newBuilder(URI.create(url)).timeout(Duration.ofSeconds(5)).header("Accept", "application/json").GET().build(), HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) throw new IOException("Google certificates answered " + response.statusCode());
            Map<String, RSAPublicKey> fresh = new HashMap<>();
            KeyFactory factory = KeyFactory.getInstance("RSA");
            Base64.Decoder decoder = Base64.getUrlDecoder();
            for (JsonNode jwk : JSON.readTree(response.body()).path("keys")) {
                if (!"RSA".equals(jwk.path("kty").asString(""))) continue;
                var spec = new RSAPublicKeySpec(new BigInteger(1, decoder.decode(jwk.path("n").asString(""))), new BigInteger(1, decoder.decode(jwk.path("e").asString(""))));
                fresh.put(jwk.path("kid").asString(""), (RSAPublicKey) factory.generatePublic(spec));
            }
            keys = fresh;
            fetchedAt = now;
            Matcher age = MAX_AGE.matcher(response.headers().firstValue("Cache-Control").orElse(""));
            validUntil = now.plus(age.find() ? Duration.ofSeconds(Long.parseLong(age.group(1))) : DEFAULT_TTL);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new UncheckedIOException(new IOException("Interrupted while reading Google certificates", e));
        } catch (GeneralSecurityException | RuntimeException e) {
            throw new UncheckedIOException(new IOException("Unusable Google certificates", e));
        }
    }
}
