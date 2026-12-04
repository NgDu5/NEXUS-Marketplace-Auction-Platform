package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

@TestPropertySource(properties = {"nexus.payment.provider=vnpay", "nexus.payment.vnpay.tmn-code=NEXUSTST", "nexus.payment.vnpay.hash-secret=unit-test-only-vnpay-secret-0123456789abcdef",
    "nexus.payment.vnpay.return-url=http://localhost:5173/#/payment-return", "nexus.wallet.topup-window-minutes=-1"})
class WalletResumeExpiryTest extends NexusScenario {
    @Test
    void anExpiredGatewayWindowIsNeverResumedOrExtended() {
        var buyer = newBuyer("r06-expired");
        JsonNode t = post("/wallet/topups", buyer.token(), of("amount", "80000"), key());
        String id = t.path("id").asString();
        check("R06 a top-up whose window is over is PENDING but not resumable, and it says when the window ended", t.path("status").asString().equals("PENDING") && !t.path("resumable").asBoolean(true) && !t.path("expires_at").isMissingNode(), t.toString());
        JsonNode listed = get("/wallet/topups/" + id, buyer.token());
        check("R06 a reload sees the same state and no URL", !listed.path("resumable").asBoolean(true) && listed.path("payment_url").isMissingNode());
        Resp resume = raw("POST", "/wallet/topups/" + id + "/resume", buyer.token(), null, null, null);
        check("R06 resume after the window is 409 TOPUP_EXPIRED and explains that a payment already made is reconciled", resume.status() == 409 && resume.code().equals("TOPUP_EXPIRED") && resume.body().path("detail").asString().contains("đối soát"), resume.status() + " " + resume.code());
        check("R06 nothing was created or credited by the refused resume", sql("select count(*) from wallet_topups where user_id='" + buyer.id() + "'").equals("1") && get("/wallet", buyer.token()).path("balance").asString().equals("0"));
    }
}
