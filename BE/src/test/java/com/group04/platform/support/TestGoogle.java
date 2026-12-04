package com.group04.platform.support;

import com.group04.platform.platform.integration.google.GoogleKeys;
import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.PrivateKey;
import java.security.Signature;
import java.security.interfaces.RSAPublicKey;
import java.time.Instant;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import tools.jackson.databind.json.JsonMapper;

/** Plays Google in the tests: ID tokens signed with a throw-away RSA key that only these tests know. No request ever reaches Google. */
@TestConfiguration
public class TestGoogle {
    public static final String CLIENT_ID = "nexus-test-client.apps.googleusercontent.com";
    public static final String KEY_ID = "test-key-1";
    public static final KeyPair KEYS = generate();
    public static final KeyPair OTHER_KEYS = generate();
    private static final JsonMapper JSON = JsonMapper.builder().build();

    private static KeyPair generate() {
        try {
            var generator = KeyPairGenerator.getInstance("RSA");
            generator.initialize(2048);
            return generator.generateKeyPair();
        } catch (Exception e) { throw new IllegalStateException(e); }
    }

    @Bean
    @Primary
    GoogleKeys testGoogleKeys() { return keyId -> KEY_ID.equals(keyId) ? (RSAPublicKey) KEYS.getPublic() : null; }

    public static Map<String, Object> claims(String subject, String email) {
        long now = Instant.now().getEpochSecond();
        var claims = new LinkedHashMap<String, Object>();
        claims.put("iss", "https://accounts.google.com");
        claims.put("aud", CLIENT_ID);
        claims.put("sub", subject);
        claims.put("email", email);
        claims.put("email_verified", true);
        claims.put("name", "Nguyễn Văn Test");
        claims.put("iat", now);
        claims.put("exp", now + 3600);
        return claims;
    }

    public static String token(Map<String, Object> claims) { return token(claims, KEY_ID, "RS256", KEYS.getPrivate()); }

    public static String token(Map<String, Object> claims, String keyId, String alg, PrivateKey signingKey) {
        try {
            var header = new LinkedHashMap<String, Object>();
            header.put("alg", alg);
            header.put("kid", keyId);
            header.put("typ", "JWT");
            var encoder = Base64.getUrlEncoder().withoutPadding();
            String signingInput = encoder.encodeToString(JSON.writeValueAsBytes(header)) + "." + encoder.encodeToString(JSON.writeValueAsBytes(claims));
            if (signingKey == null) return signingInput + ".";
            Signature signature = Signature.getInstance("SHA256withRSA");
            signature.initSign(signingKey);
            signature.update(signingInput.getBytes(StandardCharsets.US_ASCII));
            return signingInput + "." + encoder.encodeToString(signature.sign());
        } catch (Exception e) { throw new IllegalStateException(e); }
    }
}
