package com.group04.platform.platform.integration.google;

import com.group04.platform.platform.Failure;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.Signature;
import java.security.interfaces.RSAPublicKey;
import java.time.Clock;
import java.util.Base64;
import java.util.Locale;
import java.util.Set;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * Verifies a Google Identity Services ID token (OpenID Connect): RS256 signature by a key Google publishes, issuer, audience = our client id, expiry, a stable subject and a verified e-mail.
 * Nothing in the token is trusted before the signature checks out. Without a configured client id the feature is off ({@link #enabled()} is false).
 */
@Component
public class GoogleIdTokenVerifier {
    private static final Set<String> ISSUERS = Set.of("https://accounts.google.com", "accounts.google.com");
    private static final long SKEW_SECONDS = 60;
    private static final int MAX_TOKEN_CHARS = 8192;
    private static final JsonMapper JSON = JsonMapper.builder().build();

    private final GoogleKeys keys;
    private final String clientId;
    private final Clock clock = Clock.systemUTC();

    GoogleIdTokenVerifier(GoogleKeys keys, @Value("${nexus.google.client-id:}") String clientId) { this.keys = keys; this.clientId = clientId.strip(); }

    public boolean enabled() { return !clientId.isEmpty(); }

    /** The OAuth client id is public by design (every visitor's browser receives it); the client secret is never used or stored. */
    public String clientId() { return clientId; }

    public GoogleIdentity verify(String idToken) {
        if (!enabled()) throw new Failure(503, "GOOGLE_NOT_CONFIGURED", "Đăng nhập bằng Google chưa được bật trên hệ thống này.");
        try {
            if (idToken == null || idToken.length() > MAX_TOKEN_CHARS) throw invalid();
            String[] parts = idToken.split("\\.", -1);
            if (parts.length != 3) throw invalid();
            Base64.Decoder decoder = Base64.getUrlDecoder();
            JsonNode header = JSON.readTree(new String(decoder.decode(parts[0]), StandardCharsets.UTF_8));
            if (!"RS256".equals(header.path("alg").asString(""))) throw invalid();
            String keyId = header.path("kid").asString("");
            if (keyId.isEmpty()) throw invalid();
            RSAPublicKey key;
            try {
                key = keys.find(keyId);
            } catch (UncheckedIOException e) {
                throw new Failure(503, "GOOGLE_UNAVAILABLE", "Chưa kết nối được Google để xác minh. Hãy thử lại sau.");
            }
            if (key == null) throw invalid();
            Signature signature = Signature.getInstance("SHA256withRSA");
            signature.initVerify(key);
            signature.update((parts[0] + "." + parts[1]).getBytes(StandardCharsets.US_ASCII));
            if (!signature.verify(decoder.decode(parts[2]))) throw invalid();

            JsonNode claims = JSON.readTree(new String(decoder.decode(parts[1]), StandardCharsets.UTF_8));
            long now = clock.instant().getEpochSecond();
            if (!ISSUERS.contains(claims.path("iss").asString(""))) throw invalid();
            if (!audienceMatches(claims.path("aud"))) throw invalid();
            if (claims.path("exp").asLong(0) + SKEW_SECONDS < now) throw invalid();
            if (claims.path("iat").asLong(Long.MAX_VALUE) - SKEW_SECONDS > now) throw invalid();
            String subject = claims.path("sub").asString(""), email = claims.path("email").asString("").strip().toLowerCase(Locale.ROOT);
            if (subject.isEmpty() || subject.length() > 255 || email.indexOf('@') < 1) throw invalid();
            JsonNode verified = claims.path("email_verified");
            if (!(verified.asBoolean(false) || "true".equals(verified.asString("")))) throw new Failure(403, "GOOGLE_EMAIL_UNVERIFIED", "Email của tài khoản Google này chưa được Google xác minh.");
            return new GoogleIdentity(subject, email, claims.path("name").asString("").strip());
        } catch (Failure e) {
            throw e;
        } catch (RuntimeException | GeneralSecurityException e) {
            throw invalid();
        }
    }

    private boolean audienceMatches(JsonNode aud) {
        if (aud.isArray()) {
            for (JsonNode one : aud) if (clientId.equals(one.asString(""))) return true;
            return false;
        }
        return clientId.equals(aud.asString(""));
    }

    private static Failure invalid() { return new Failure(401, "GOOGLE_TOKEN_INVALID", "Không xác minh được tài khoản Google. Hãy thử lại hoặc đăng nhập bằng email."); }
}
