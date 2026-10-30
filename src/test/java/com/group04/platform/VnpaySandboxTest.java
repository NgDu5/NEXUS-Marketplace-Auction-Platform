package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.platform.integration.vnpay.VnpayAdapter;
import com.group04.platform.platform.integration.vnpay.VnpayApi;
import com.group04.platform.support.NexusScenario;
import java.net.URI;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Function;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

@TestPropertySource(properties = {"nexus.payment.provider=vnpay", "nexus.payment.vnpay.tmn-code=NEXUSTST", "nexus.payment.vnpay.hash-secret=unit-test-only-vnpay-secret-0123456789abcdef",
    "nexus.payment.vnpay.return-url=http://localhost:5173/#/payment-return"})
@Import(VnpaySandboxTest.StubApi.class)
class VnpaySandboxTest extends NexusScenario {
    private static final String T = String.valueOf(System.currentTimeMillis() % 1000000);
    private static final String SECRET = "unit-test-only-vnpay-secret-0123456789abcdef";
    private static final Map<String, Function<Map<String, String>, Map<String, String>>> QUERY_ANSWERS = new ConcurrentHashMap<>();

    @TestConfiguration
    static class StubApi {
        @Bean @Primary VnpayApi stubVnpayApi() {
            return (url, request) -> {
                var answer = QUERY_ANSWERS.get(request.get("vnp_TxnRef"));
                if (answer == null) throw new IllegalStateException("VNPAY unreachable (test)");
                var fields = new HashMap<>(answer.apply(request));
                String[] order = {"vnp_ResponseId", "vnp_Command", "vnp_ResponseCode", "vnp_Message", "vnp_TmnCode", "vnp_TxnRef", "vnp_Amount", "vnp_BankCode", "vnp_PayDate", "vnp_TransactionNo", "vnp_TransactionType",
                    "vnp_TransactionStatus", "vnp_OrderInfo", "vnp_PromotionCode", "vnp_PromotionAmount"};
                var parts = new java.util.ArrayList<String>();
                for (String k : order) parts.add(fields.getOrDefault(k, ""));
                fields.put("vnp_SecureHash", hmac(String.join("|", parts)));
                return fields;
            };
        }
    }

    @Autowired VnpayAdapter vnpay;

    private static Map<String, String> fields(String... kv) {
        var m = new HashMap<String, String>();
        for (int i = 0; i < kv.length; i += 2) m.put(kv[i], kv[i + 1]);
        return m;
    }

    private static String payNow() {
        return java.time.format.DateTimeFormatter.ofPattern("yyyyMMddHHmmss").withZone(java.time.ZoneId.of("Asia/Ho_Chi_Minh")).format(java.time.Instant.now());
    }

    private static String hmac(String data) {
        try {
            var mac = javax.crypto.Mac.getInstance("HmacSHA512");
            mac.init(new javax.crypto.spec.SecretKeySpec(SECRET.getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
            return java.util.HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) { throw new IllegalStateException(e); }
    }

    private Map<String, String> notice(String reference, long amountVnd, String responseCode, String transactionStatus, String transactionNo) {
        var p = new TreeMap<String, String>();
        p.put("vnp_TmnCode", "NEXUSTST"); p.put("vnp_Amount", Long.toString(amountVnd * 100)); p.put("vnp_BankCode", "NCB"); p.put("vnp_OrderInfo", "Thanh toan don"); p.put("vnp_PayDate", payNow());
        p.put("vnp_ResponseCode", responseCode); p.put("vnp_TxnRef", reference); p.put("vnp_TransactionNo", transactionNo); p.put("vnp_TransactionStatus", transactionStatus); p.put("vnp_CardType", "ATM");
        p.put("vnp_SecureHashType", "HmacSHA512");
        p.put("vnp_SecureHash", vnpay.signParameters(p));
        return p;
    }

    private Resp call(String path, Map<String, String> params) {
        var q = new StringBuilder();
        params.forEach((k, v) -> q.append(q.isEmpty() ? "" : "&").append(URLEncoder.encode(k, StandardCharsets.UTF_8)).append('=').append(URLEncoder.encode(v, StandardCharsets.UTF_8)));
        return raw("GET", path + "?" + q, null, null, null, null);
    }

    private Resp ipn(Map<String, String> params) { return call("/integrations/payment/VNPAY/ipn", params); }

    private Object[] startedOrder(String label) {
        var seller = newSeller(label + "-seller");
        var buyer = newBuyer(label + "-buyer");
        var p = product(seller.token(), category(), label, 3);
        Placed order = checkout(buyer.token(), p.id());
        String payKey = key();
        JsonNode attempt = post("/orders/" + order.id() + "/payments", buyer.token(), null, payKey);
        return new Object[] {buyer.token(), order.id(), attempt, seller.token(), p, payKey};
    }

    @Test
    void p01StartingAPaymentGivesASignedRedirectAndNothingIsPaidYet() {
        Object[] s = startedOrder("p01");
        String buyer = (String) s[0], orderId = (String) s[1];
        JsonNode attempt = (JsonNode) s[2];
        check("P01 the attempt is a PENDING sandbox payment with a VNPAY reference", attempt.path("status").asString().equals("PENDING") && attempt.path("provider_mode").asString().equals("SANDBOX") && attempt.path("merchant_reference").asString().startsWith("NXP")
            && attempt.path("merchant_reference").asString().length() <= 34);
        URI url = URI.create(attempt.path("payment_url").asString());
        var query = new TreeMap<String, String>();
        for (String pair : url.getRawQuery().split("&")) { String[] kv = pair.split("=", 2); query.put(kv[0], URLDecoder.decode(kv[1], StandardCharsets.UTF_8)); }
        check("P01 the redirect goes to the sandbox with the order amount x100 and the right merchant", url.getHost().equals("sandbox.vnpayment.vn") && query.get("vnp_Amount").equals("15000000") && query.get("vnp_TmnCode").equals("NEXUSTST") && query.get("vnp_TxnRef").equals(attempt.path("merchant_reference").asString()));
        check("P01 the URL carries a valid HMAC-SHA512 signature", query.get("vnp_SecureHash").equals(vnpay.signParameters(query)));
        check("P01 the order description is plain ASCII", query.get("vnp_OrderInfo").chars().allMatch((c) -> c >= 32 && c < 127));
        JsonNode again = post("/orders/" + orderId + "/payments", buyer, null, (String) s[5]);
        check("P01 starting again with the same key returns the same attempt, still with a payment URL", again.path("id").asString().equals(attempt.path("id").asString()) && again.path("payment_url").asString().startsWith("https://sandbox.vnpayment.vn/"));
        check("P01 a second start with another key is refused while an attempt is open", raw("POST", "/orders/" + orderId + "/payments", buyer, null, key(), null).status() == 409);
        check("P01 the order is still AWAITING_PAYMENT (a redirect is not a payment)", get("/orders/" + orderId, buyer).path("status").asString().equals("AWAITING_PAYMENT"));
        check("P01 the simulator cannot confirm a sandbox payment", raw("POST", "/demo/payments/" + attempt.path("id").asString() + "/events", support(), of("outcome", "SUCCEEDED"), null, null).status() == 404);
    }

    @Test
    void p02P03ReturnPageAndForgedNotificationsNeverMarkAnOrderPaid() {
        Object[] s = startedOrder("p02");
        String buyer = (String) s[0], orderId = (String) s[1];
        String ref = ((JsonNode) s[2]).path("merchant_reference").asString();
        Resp back = call("/integrations/payment/VNPAY/return", notice(ref, 150000, "00", "00", T + "001"));
        check("P02 the return page verifies the signature and shows the result is awaiting confirmation", back.status() == 200 && back.body().path("valid").asBoolean() && back.body().path("outcome").asString().equals("AWAITING_CONFIRMATION")
            && back.body().path("order_status").asString().equals("AWAITING_PAYMENT"));
        check("P02 a success on the return page does NOT make the order PAID", get("/orders/" + orderId, buyer).path("status").asString().equals("AWAITING_PAYMENT") && sql("select count(*) from payments where order_id='" + orderId + "' and status='SUCCEEDED'").equals("0"));
        var tampered = notice(ref, 150000, "00", "00", T + "001"); tampered.put("vnp_Amount", "100");
        check("P02 a return whose amount was altered fails the signature check", !call("/integrations/payment/VNPAY/return", tampered).body().path("valid").asBoolean());
        var badSignature = notice(ref, 150000, "00", "00", T + "002"); badSignature.put("vnp_SecureHash", "0".repeat(128));
        check("P03 an IPN with a wrong signature is answered 97 and ignored", ipn(badSignature).body().path("RspCode").asString().equals("97"));
        var unsigned = notice(ref, 150000, "00", "00", T + "002"); unsigned.remove("vnp_SecureHash");
        check("P03 an IPN without a signature is answered 97 and ignored", ipn(unsigned).body().path("RspCode").asString().equals("97"));
        check("P03 a signed IPN for an unknown reference is answered 01", ipn(notice("NXPdoesnotexist000000000000000000", 150000, "00", "00", T + "003")).body().path("RspCode").asString().equals("01"));
        check("P03 a signed IPN with the wrong amount is answered 04 and leaves a trace", ipn(notice(ref, 1000, "00", "00", T + "004")).body().path("RspCode").asString().equals("04")
            && sql("select count(*) from audit_logs where action='PAYMENT.CALLBACK_REJECTED' and details like '" + ref + "%'").equals("1"));
        check("P03 none of the forged or wrong notices changed anything", get("/orders/" + orderId, buyer).path("status").asString().equals("AWAITING_PAYMENT") && sql("select status from payments where merchant_reference='" + ref + "'").equals("PENDING"));
    }

    @Test
    void p04VerifiedIpnCapturesOnceAndAFailedAttemptCanBeRetried() {
        Object[] s = startedOrder("p04");
        String buyer = (String) s[0], orderId = (String) s[1];
        JsonNode attempt = (JsonNode) s[2];
        String ref = attempt.path("merchant_reference").asString();
        Resp cancelled = ipn(notice(ref, 150000, "24", "02", "0"));
        check("P01 the user-cancelled payment is answered 00 (notification accepted); got " + cancelled.status() + " " + cancelled.body(), cancelled.body().path("RspCode").asString().equals("00"));
        check("P01 and recorded as a verified FAILURE; status is " + sql("select status from payments where merchant_reference='" + ref + "'"), sql("select status from payments where merchant_reference='" + ref + "'").equals("FAILED"));
        check("P01 the order stays AWAITING_PAYMENT after a cancelled payment", get("/orders/" + orderId, buyer).path("status").asString().equals("AWAITING_PAYMENT"));
        JsonNode retry = post("/orders/" + orderId + "/payments", buyer, null, key());
        check("P01 after a failure the buyer can pay again with a new attempt", retry.path("status").asString().equals("PENDING") && !retry.path("id").asString().equals(attempt.path("id").asString()));
        String ref2 = retry.path("merchant_reference").asString();
        check("P04 the verified success IPN is accepted (00) and the order becomes PAID", ipn(notice(ref2, 150000, "00", "00", T + "100")).body().path("RspCode").asString().equals("00")
            && get("/orders/" + orderId, buyer).path("status").asString().equals("PAID"));
        check("P04 the provider's transaction number is stored with the confirmed amount", sql("select provider_transaction_id||':'||confirmed_amount from payments where merchant_reference='" + ref2 + "'").equals(T + "100:150000"));
        check("P04 the same notice again is answered 02 and changes nothing", ipn(notice(ref2, 150000, "00", "00", T + "100")).body().path("RspCode").asString().equals("02")
            && sql("select count(*) from payments where order_id='" + orderId + "' and status='SUCCEEDED'").equals("1") && sql("select count(*) from payment_events where order_id='" + orderId + "'").equals("0"));
        check("P04 a second DIFFERENT transaction on the paid attempt is kept as evidence and opens a review (never a second capture)", ipn(notice(ref2, 150000, "00", "00", T + "999")).body().path("RspCode").asString().equals("02")
            && sql("select count(*) from payment_events where order_id='" + orderId + "'").equals("1") && get("/orders/" + orderId, buyer).path("payment_review_status").asString().equals("REQUIRED"));
        check("P04 the stock hold is confirmed exactly once", sql("select r.status from inventory_reservations r join order_items i on i.id=r.order_item_id where i.order_id='" + orderId + "'").equals("CONFIRMED"));
    }

    @Test
    void p05AnUnansweredAttemptIsReconciledByQueryAndNeverGuessed() {
        Object[] unreachable = startedOrder("p05a");
        String buyerA = (String) unreachable[0], orderA = (String) unreachable[1];
        String refA = ((JsonNode) unreachable[2]).path("merchant_reference").asString();
        QUERY_ANSWERS.remove(refA);
        exec("update payments set reconciliation_due_at=clock_timestamp()-interval '1 second' where merchant_reference='" + refA + "'");
        eventually(() -> get("/orders/" + orderA, buyerA), x -> sql("select status from payments where merchant_reference='" + refA + "'").equals("UNKNOWN"));
        check("P05 no authentic answer: the attempt becomes UNKNOWN, the order is not cancelled and the stock stays held", get("/orders/" + orderA, buyerA).path("status").asString().equals("AWAITING_PAYMENT")
            && raw("POST", "/orders/" + orderA + "/cancel", buyerA, null, null, null).status() == 409 && raw("POST", "/orders/" + orderA + "/payments", buyerA, null, key(), null).status() == 409);
        QUERY_ANSWERS.put(refA, (request) -> fields("vnp_ResponseId", "r1", "vnp_Command", "querydr", "vnp_ResponseCode", "00", "vnp_Message", "QueryDR Success", "vnp_TmnCode", "NEXUSTST", "vnp_TxnRef", refA,
            "vnp_Amount", "15000000", "vnp_BankCode", "NCB", "vnp_PayDate", payNow(), "vnp_TransactionNo", T + "555", "vnp_TransactionType", "01", "vnp_TransactionStatus", "00", "vnp_OrderInfo", request.get("vnp_OrderInfo")));
        exec("update payments set reconciliation_due_at=clock_timestamp()-interval '1 second' where merchant_reference='" + refA + "'");
        JsonNode paid = eventually(() -> get("/orders/" + orderA, buyerA), x -> x.path("status").asString().equals("PAID"));
        check("P05 a later authentic 'captured' answer settles it once: PAID with VNPAY's transaction number", paid.path("payment_review_status").asString().equals("NONE")
            && sql("select provider_transaction_id from payments where merchant_reference='" + refA + "'").equals(T + "555"));

        Object[] abandoned = startedOrder("p05b");
        String buyerB = (String) abandoned[0], orderB = (String) abandoned[1];
        String refB = ((JsonNode) abandoned[2]).path("merchant_reference").asString();
        QUERY_ANSWERS.put(refB, (request) -> fields("vnp_ResponseId", "r2", "vnp_Command", "querydr", "vnp_ResponseCode", "91", "vnp_Message", "Unable to find the transaction", "vnp_TmnCode", "NEXUSTST", "vnp_TxnRef", refB, "vnp_OrderInfo", request.get("vnp_OrderInfo")));
        exec("update payments set reconciliation_due_at=clock_timestamp()-interval '1 second' where merchant_reference='" + refB + "'");
        eventually(() -> get("/orders/" + orderB, buyerB), x -> sql("select status from payments where merchant_reference='" + refB + "'").equals("FAILED"));
        check("P05 an abandoned payment (VNPAY has no such transaction after the window) becomes a definite FAILURE and may be retried", get("/orders/" + orderB, buyerB).path("status").asString().equals("AWAITING_PAYMENT")
            && post("/orders/" + orderB + "/payments", buyerB, null, key()).path("status").asString().equals("PENDING"));
        check("P05 sandbox attempts are recorded in the audit trail as VNPAY sandbox", Integer.parseInt(sql("select count(*) from audit_logs where action='PAYMENT.START' and details like 'VNPAY sandbox%'")) >= 1);
    }
}
