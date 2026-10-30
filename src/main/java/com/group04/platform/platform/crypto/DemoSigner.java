package com.group04.platform.platform.crypto;

import com.group04.platform.platform.Failure;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class DemoSigner {
    private final byte[] key;

    public DemoSigner(@Value("${NEXUS_DEMO_SIGNING_KEY}") String key) {
        if (key.length() < 40) throw new IllegalStateException("Demo signing key must have >=40 characters; use setup script");
        this.key = key.getBytes(StandardCharsets.UTF_8);
    }

    public String sign(String payload) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(key, "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(payload.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) { throw new IllegalStateException(e); }
    }

    public void verify(String payload, String supplied) {
        if (supplied == null || !MessageDigest.isEqual(sign(payload).getBytes(StandardCharsets.UTF_8), supplied.getBytes(StandardCharsets.UTF_8)))
            throw new Failure(401, "INVALID_SIGNATURE", "Sự kiện/quote không có chữ ký hợp lệ.");
    }
}
