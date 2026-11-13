package com.group04.platform.platform.integration.google;

import java.security.interfaces.RSAPublicKey;

/** Source of Google's public signing keys (the JWKS behind https://www.googleapis.com/oauth2/v3/certs). */
public interface GoogleKeys {
    /** The key with this id, or null when Google does not publish one; throws {@link java.io.UncheckedIOException} when the keys cannot be fetched. */
    RSAPublicKey find(String keyId);
}
