package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.platform.integration.vnpay.VnpayAdapter;
import com.group04.platform.support.NexusScenario;
import java.net.URI;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.TreeMap;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

/** A VIP/Pro package paid straight through VNPAY: it starts only on a signed success with the right amount, and only once. */
@TestPropertySource(properties = {"nexus.payment.provider=vnpay", "nexus.payment.vnpay.tmn-code=NEXUSTST", "nexus.payment.vnpay.hash-secret=unit-test-only-vnpay-secret-0123456789abcdef",
    "nexus.payment.vnpay.return-url=http://localhost:5173/#/payment-return"})
class PackageVnpayTest extends NexusScenario {
    @Autowired VnpayAdapter vnpay;

    private Map<String, String> notice(String reference, long amountVnd, String responseCode, String status, String transactionNo) {
        var p = new TreeMap<String, String>();
        p.put("vnp_TmnCode", "NEXUSTST"); p.put("vnp_Amount", Long.toString(amountVnd * 100)); p.put("vnp_BankCode", "NCB"); p.put("vnp_OrderInfo", "Mua goi nguoi ban NEXUS");
        p.put("vnp_PayDate", java.time.format.DateTimeFormatter.ofPattern("yyyyMMddHHmmss").withZone(java.time.ZoneId.of("Asia/Ho_Chi_Minh")).format(java.time.Instant.now()));
        p.put("vnp_ResponseCode", responseCode); p.put("vnp_TxnRef", reference); p.put("vnp_TransactionNo", transactionNo); p.put("vnp_TransactionStatus", status); p.put("vnp_CardType", "ATM");
        p.put("vnp_SecureHashType", "HmacSHA512");
        p.put("vnp_SecureHash", vnpay.signParameters(p));
        return p;
    }

    private Resp ipn(Map<String, String> params) {
        var q = new StringBuilder();
        params.forEach((k, v) -> q.append(q.isEmpty() ? "" : "&").append(URLEncoder.encode(k, StandardCharsets.UTF_8)).append('=').append(URLEncoder.encode(v, StandardCharsets.UTF_8)));
        return raw("GET", "/integrations/payment/VNPAY/ipn?" + q, null, null, null, null);
    }

    @Test
    void thePackageStartsOnlyOnASignedSuccessWithTheRightAmount() {
        var seller = newSeller("pkgvnpay");
        String key = key();
        JsonNode checkout = post("/seller/program/packages/vnpay", seller.token(), of("code", "VIP"), key);
        var query = new TreeMap<String, String>();
        for (String pair : URI.create(checkout.path("payment_url").asString()).getRawQuery().split("&")) {
            String[] kv = pair.split("=", 2);
            query.put(kv[0], URLDecoder.decode(kv[1], StandardCharsets.UTF_8));
        }
        String reference = query.get("vnp_TxnRef");
        check("PKG the redirect carries the VIP price and a package reference", query.get("vnp_Amount").equals("19900000") && reference.startsWith("NXG") && reference.length() <= 34);
        check("PKG the same key returns the same attempt", post("/seller/program/packages/vnpay", seller.token(), of("code", "VIP"), key).path("id").asString().equals(checkout.path("id").asString()));
        check("PKG starting it gives no package", get("/seller/program", seller.token()).path("limits").path("package_code").asString().equals("NONE"));

        check("PKG a wrong amount is refused", ipn(notice(reference, 1_000, "00", "00", "PKG-1" + reference.substring(20))).body().path("RspCode").asString().equals("04"));
        var forged = new TreeMap<>(notice(reference, 199_000, "00", "00", "PKG-2" + reference.substring(20)));
        forged.put("vnp_Amount", "100");
        check("PKG a forged signature is refused", ipn(forged).body().path("RspCode").asString().equals("97"));
        check("PKG still no package", get("/seller/program", seller.token()).path("limits").path("package_code").asString().equals("NONE"));

        var paid = notice(reference, 199_000, "00", "00", "PKG-OK-" + reference.substring(20));
        check("PKG the signed success is accepted", ipn(paid).body().path("RspCode").asString().equals("00"));
        check("PKG the package is active", get("/seller/program", seller.token()).path("limits").path("package_code").asString().equals("VIP"));
        check("PKG a repeated notice changes nothing", ipn(paid).body().path("RspCode").asString().equals("02")
            && sql("select count(*) from seller_packages where purchase_reference='vnpay-package:" + checkout.path("id").asString() + "'").equals("1"));
        check("PKG the seller's own funds are untouched", sql("select count(*) from seller_fund_ledger where reference='vnpay-package:" + checkout.path("id").asString() + "'").equals("0"));
    }

    @Test
    void onlyASellerAndOnlyARealPackage() {
        var seller = newSeller("pkgbad");
        check("PKG an unknown package is refused", raw("POST", "/seller/program/packages/vnpay", seller.token(), of("code", "GOLD"), key(), null).status() == 422);
        check("PKG a buyer cannot buy a seller package", raw("POST", "/seller/program/packages/vnpay", newBuyer("pkgbuyer").token(), of("code", "VIP"), key(), null).status() == 403);
    }
}
