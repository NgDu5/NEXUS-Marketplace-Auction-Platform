package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.platform.integration.vnpay.VnpayAdapter;
import com.group04.platform.platform.integration.vnpay.VnpayApi;
import com.group04.platform.support.NexusScenario;
import java.net.URI;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.Callable;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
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
@Import(WalletSandboxTest.StubApi.class)
class WalletSandboxTest extends NexusScenario {
    private static final String T = String.valueOf(System.currentTimeMillis() % 1000000);
    private static final String SECRET = "unit-test-only-vnpay-secret-0123456789abcdef";
    private static final Map<String, Function<Map<String, String>, Map<String, String>>> QUERY_ANSWERS = new ConcurrentHashMap<>();

    @TestConfiguration
    static class StubApi {
        @Bean @Primary VnpayApi walletStubVnpayApi() {
            return (url, request) -> {
                var answer = QUERY_ANSWERS.get(request.get("vnp_TxnRef"));
                if (answer == null) throw new IllegalStateException("VNPAY unreachable (test)");
                var fields = new HashMap<>(answer.apply(request));
                String[] order = {"vnp_ResponseId", "vnp_Command", "vnp_ResponseCode", "vnp_Message", "vnp_TmnCode", "vnp_TxnRef", "vnp_Amount", "vnp_BankCode", "vnp_PayDate", "vnp_TransactionNo", "vnp_TransactionType",
                    "vnp_TransactionStatus", "vnp_OrderInfo", "vnp_PromotionCode", "vnp_PromotionAmount"};
                var parts = new ArrayList<String>();
                for (String k : order) parts.add(fields.getOrDefault(k, ""));
                fields.put("vnp_SecureHash", hmac(String.join("|", parts)));
                return fields;
            };
        }
    }

    @Autowired VnpayAdapter vnpay;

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

    private static Map<String, String> fields(String... kv) {
        var m = new HashMap<String, String>();
        for (int i = 0; i < kv.length; i += 2) m.put(kv[i], kv[i + 1]);
        return m;
    }

    private Map<String, String> notice(String reference, long amountVnd, String responseCode, String transactionStatus, String transactionNo) {
        var p = new TreeMap<String, String>();
        p.put("vnp_TmnCode", "NEXUSTST"); p.put("vnp_Amount", Long.toString(amountVnd * 100)); p.put("vnp_BankCode", "NCB"); p.put("vnp_OrderInfo", "Nap vi NEXUS"); p.put("vnp_PayDate", payNow());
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

    private long balance(String token) { return Long.parseLong(get("/wallet", token).path("balance").asString()); }

    private static Map<String, String> captured(String ref, long amountVnd, String transactionNo) {
        return fields("vnp_ResponseId", "r-" + transactionNo, "vnp_Command", "querydr", "vnp_ResponseCode", "00", "vnp_Message", "QueryDR Success", "vnp_TmnCode", "NEXUSTST", "vnp_TxnRef", ref,
            "vnp_Amount", Long.toString(amountVnd * 100), "vnp_BankCode", "NCB", "vnp_PayDate", payNow(), "vnp_TransactionNo", transactionNo, "vnp_TransactionType", "01", "vnp_TransactionStatus", "00", "vnp_OrderInfo", "Nap vi NEXUS");
    }

    @Test
    void s01AStartedTopUpIsASignedRedirectAndCreditsNothing() {
        var buyer = newBuyer("ws01");
        String key = key();
        JsonNode t = post("/wallet/topups", buyer.token(), of("amount", "250000"), key);
        check("S01 the top-up is a PENDING sandbox attempt with a wallet reference (NXW...), not an order payment", t.path("status").asString().equals("PENDING") && t.path("provider_mode").asString().equals("SANDBOX") && t.path("merchant_reference").asString().startsWith("NXW")
            && t.path("merchant_reference").asString().length() <= 34 && sql("select count(*) from payments where merchant_reference='" + t.path("merchant_reference").asString() + "'").equals("0"));
        URI url = URI.create(t.path("payment_url").asString());
        var query = new TreeMap<String, String>();
        for (String pair : url.getRawQuery().split("&")) { String[] kv = pair.split("=", 2); query.put(kv[0], URLDecoder.decode(kv[1], StandardCharsets.UTF_8)); }
        check("S01 the redirect goes to the sandbox with the amount x100, the merchant and a valid HMAC-SHA512 signature", url.getHost().equals("sandbox.vnpayment.vn") && query.get("vnp_Amount").equals("25000000") && query.get("vnp_TmnCode").equals("NEXUSTST")
            && query.get("vnp_SecureHash").equals(vnpay.signParameters(query)) && query.get("vnp_TxnRef").equals(t.path("merchant_reference").asString()));
        check("S01 the same key returns the same attempt with a payment URL; nothing is credited", post("/wallet/topups", buyer.token(), of("amount", "250000"), key).path("id").asString().equals(t.path("id").asString()) && balance(buyer.token()) == 0);
        check("S01 the simulator cannot confirm a sandbox top-up", raw("POST", "/demo/wallet-topups/" + t.path("id").asString() + "/events", support(), of("outcome", "SUCCEEDED"), null, null).status() == 404);
    }

    @Test
    void s02TheReturnPageAndForgedNoticesNeverCredit() {
        var buyer = newBuyer("ws02");
        JsonNode t = post("/wallet/topups", buyer.token(), of("amount", "100000"), key());
        String ref = t.path("merchant_reference").asString();
        Resp back = call("/integrations/payment/VNPAY/return", notice(ref, 100000, "00", "00", T + "001"));
        check("S02 the browser return page verifies the signature and shows the flow, but credits nothing", back.status() == 200 && back.body().path("valid").asBoolean() && back.body().path("flow").asString().equals("WALLET_TOPUP") && back.body().path("topup_id").asString().equals(t.path("id").asString())
            && back.body().path("outcome").asString().equals("AWAITING_CONFIRMATION") && balance(buyer.token()) == 0);
        var tampered = notice(ref, 100000, "00", "00", T + "001"); tampered.put("vnp_Amount", "100");
        check("S02 a return with an altered amount fails the signature check", !call("/integrations/payment/VNPAY/return", tampered).body().path("valid").asBoolean());
        var wrongSignature = notice(ref, 100000, "00", "00", T + "002"); wrongSignature.put("vnp_SecureHash", "0".repeat(128));
        var unsigned = notice(ref, 100000, "00", "00", T + "002"); unsigned.remove("vnp_SecureHash");
        check("S02 an IPN with a wrong or missing signature is answered 97 and ignored", ipn(wrongSignature).body().path("RspCode").asString().equals("97") && ipn(unsigned).body().path("RspCode").asString().equals("97"));
        check("S02 a signed IPN for an unknown wallet reference is answered 01", ipn(notice("NXWdoesnotexist00000000000000000", 100000, "00", "00", T + "003")).body().path("RspCode").asString().equals("01"));
        check("S02 a signed IPN with the wrong amount is answered 04 and credits nothing", ipn(notice(ref, 1000, "00", "00", T + "004")).body().path("RspCode").asString().equals("04") && balance(buyer.token()) == 0);
        check("S02 none of it changed the top-up", get("/wallet/topups/" + t.path("id").asString(), buyer.token()).path("status").asString().equals("PENDING") && sql("select count(*) from wallet_ledger l join wallets w on w.id=l.wallet_id where w.user_id='" + buyer.id() + "'").equals("0"));
    }

    @Test
    void s03AVerifiedIpnCreditsExactlyOnceEvenWhenCopiesRace() throws Exception {
        var buyer = newBuyer("ws03");
        JsonNode t = post("/wallet/topups", buyer.token(), of("amount", "300000"), key());
        String ref = t.path("merchant_reference").asString();
        var good = notice(ref, 300000, "00", "00", T + "100");
        ExecutorService pool = Executors.newFixedThreadPool(5);
        List<String> codes = new ArrayList<>();
        try {
            List<Callable<String>> calls = new ArrayList<>();
            for (int i = 0; i < 5; i++) calls.add(() -> ipn(good).body().path("RspCode").asString());
            for (Future<String> f : pool.invokeAll(calls)) codes.add(f.get());
        } finally { pool.shutdownNow(); }
        check("S03 five copies of the same verified IPN: one confirms (00), the others are 'already confirmed' (02); got " + codes, codes.stream().filter(c -> c.equals("00")).count() == 1 && codes.stream().filter(c -> c.equals("02")).count() == 4);
        check("S03 the wallet was credited once, with a ledger line tied to the top-up", balance(buyer.token()) == 300000 && sql("select count(*) from wallet_ledger where topup_id='" + t.path("id").asString() + "'").equals("1"));
        check("S03 the provider's transaction number is stored with the confirmed amount", sql("select provider_transaction_id||':'||confirmed_amount from wallet_topups where id='" + t.path("id").asString() + "'").equals(T + "100:300000"));
        check("S03 the return page now reports CREDITED from the server's own status", call("/integrations/payment/VNPAY/return", notice(ref, 300000, "00", "00", T + "100")).body().path("outcome").asString().equals("CREDITED"));
        var other = post("/wallet/topups", buyer.token(), of("amount", "300000"), key());
        check("S03 the SAME provider transaction number cannot credit a second top-up", ipn(notice(other.path("merchant_reference").asString(), 300000, "00", "00", T + "100")).status() == 409 && balance(buyer.token()) == 300000);
        check("S03 nor can it pay an order (one provider transaction, one purpose)", sql("select count(*) from provider_transactions where transaction_id='" + T + "100'").equals("1"));
        check("S03 the ledger and the balance agree", sql("select count(*) from wallets w where w.balance<>coalesce((select sum(case entry_type when 'CREDIT' then amount else -amount end) from wallet_ledger l where l.wallet_id=w.id),0)").equals("0"));
    }

    @Test
    void s04ACancelledOrFailedTopUpCreditsNothingAndTheBuyerCanTryAgain() {
        var buyer = newBuyer("ws04");
        JsonNode t = post("/wallet/topups", buyer.token(), of("amount", "50000"), key());
        String ref = t.path("merchant_reference").asString();
        check("S04 the buyer cancels at the bank (code 24): accepted, recorded FAILED, nothing credited", ipn(notice(ref, 50000, "24", "02", "0")).body().path("RspCode").asString().equals("00")
            && get("/wallet/topups/" + t.path("id").asString(), buyer.token()).path("status").asString().equals("FAILED") && balance(buyer.token()) == 0);
        check("S04 a success reported after a final failure is not credited (flagged for staff)", ipn(notice(ref, 50000, "00", "00", T + "200")).body().path("RspCode").asString().equals("02") && balance(buyer.token()) == 0);
        JsonNode retry = post("/wallet/topups", buyer.token(), of("amount", "50000"), key());
        check("S04 a new top-up is a new attempt and can succeed", ipn(notice(retry.path("merchant_reference").asString(), 50000, "00", "00", T + "201")).body().path("RspCode").asString().equals("00") && balance(buyer.token()) == 50000);
        check("S04 the buyer was told", get("/me/notifications", buyer.token()).toString().contains("WALLET_TOPUP_FAILED") && get("/me/notifications", buyer.token()).toString().contains("WALLET_TOPUP_SUCCEEDED"));
    }

    @Test
    void s05ALateSuccessAfterTheBrowserWasClosedIsFoundByQueryAndNeverGuessed() {
        var buyer = newBuyer("ws05");
        JsonNode silent = post("/wallet/topups", buyer.token(), of("amount", "120000"), key());
        String ref = silent.path("merchant_reference").asString();
        QUERY_ANSWERS.remove(ref);
        exec("update wallet_topups set reconciliation_due_at=clock_timestamp()-interval '1 second' where merchant_reference='" + ref + "'");
        eventually(() -> get("/wallet/topups/" + silent.path("id").asString(), buyer.token()), x -> x.path("status").asString().equals("UNKNOWN"));
        check("S05 no authentic answer: the top-up becomes UNKNOWN (not FAILED) and nothing is credited", balance(buyer.token()) == 0);
        QUERY_ANSWERS.put(ref, request -> captured(ref, 120000, T + "300"));
        exec("update wallet_topups set reconciliation_due_at=clock_timestamp()-interval '1 second' where merchant_reference='" + ref + "'");
        JsonNode credited = eventually(() -> get("/wallet/topups/" + silent.path("id").asString(), buyer.token()), x -> x.path("status").asString().equals("SUCCEEDED"));
        check("S05 a later authentic 'captured' answer credits once, even though the browser never came back", credited.path("status").asString().equals("SUCCEEDED") && balance(buyer.token()) == 120000);
        check("S05 the IPN arriving afterwards changes nothing", ipn(notice(ref, 120000, "00", "00", T + "300")).body().path("RspCode").asString().equals("02") && balance(buyer.token()) == 120000
            && sql("select count(*) from wallet_ledger where topup_id='" + silent.path("id").asString() + "'").equals("1"));
        JsonNode abandoned = post("/wallet/topups", buyer.token(), of("amount", "70000"), key());
        String ref2 = abandoned.path("merchant_reference").asString();
        QUERY_ANSWERS.put(ref2, request -> fields("vnp_ResponseId", "rx", "vnp_Command", "querydr", "vnp_ResponseCode", "91", "vnp_Message", "Unable to find the transaction", "vnp_TmnCode", "NEXUSTST", "vnp_TxnRef", ref2, "vnp_OrderInfo", "Nap vi NEXUS"));
        exec("update wallet_topups set reconciliation_due_at=clock_timestamp()-interval '1 second' where merchant_reference='" + ref2 + "'");
        eventually(() -> get("/wallet/topups/" + abandoned.path("id").asString(), buyer.token()), x -> x.path("status").asString().equals("FAILED"));
        check("S05 an abandoned top-up (VNPAY has no such transaction) becomes a definite FAILURE and credits nothing", balance(buyer.token()) == 120000);
    }

    @Test
    void s05bAnUnclearQueryAnswerLeavesTheTopupUnknownAndOnlyAClearOneFailsIt() {
        var buyer = newBuyer("ws05b");
        String[][] cases = {{"00", ""}, {"00", "XX"}, {"00", "01"}, {"00", "04"}, {"00", "07"}, {"99", "02"}};
        for (String[] c : cases) {
            JsonNode topup = post("/wallet/topups", buyer.token(), of("amount", "50000"), key());
            String ref = topup.path("merchant_reference").asString(), id = topup.path("id").asString();
            QUERY_ANSWERS.put(ref, request -> fields("vnp_ResponseId", "rq", "vnp_Command", "querydr", "vnp_ResponseCode", c[0], "vnp_Message", "answer", "vnp_TmnCode", "NEXUSTST", "vnp_TxnRef", ref,
                "vnp_Amount", "5000000", "vnp_TransactionStatus", c[1], "vnp_OrderInfo", "Nap vi NEXUS"));
            exec("update wallet_topups set reconciliation_due_at=clock_timestamp()-interval '1 second' where merchant_reference='" + ref + "'");
            eventually(() -> get("/wallet/topups/" + id, buyer.token()), x -> !x.path("status").asString().equals("PENDING"));
            check("S05b response " + c[0] + " / status '" + c[1] + "' leaves the top-up UNKNOWN and credits nothing", get("/wallet/topups/" + id, buyer.token()).path("status").asString().equals("UNKNOWN") && balance(buyer.token()) == 0);
        }
        JsonNode declined = post("/wallet/topups", buyer.token(), of("amount", "50000"), key());
        String ref = declined.path("merchant_reference").asString(), id = declined.path("id").asString();
        QUERY_ANSWERS.put(ref, request -> fields("vnp_ResponseId", "rd", "vnp_Command", "querydr", "vnp_ResponseCode", "00", "vnp_Message", "answer", "vnp_TmnCode", "NEXUSTST", "vnp_TxnRef", ref,
            "vnp_Amount", "5000000", "vnp_TransactionStatus", "02", "vnp_OrderInfo", "Nap vi NEXUS"));
        exec("update wallet_topups set reconciliation_due_at=clock_timestamp()-interval '1 second' where merchant_reference='" + ref + "'");
        eventually(() -> get("/wallet/topups/" + id, buyer.token()), x -> x.path("status").asString().equals("FAILED"));
        check("S05b a status 02 (declined) is a definite FAILURE", get("/wallet/topups/" + id, buyer.token()).path("status").asString().equals("FAILED") && balance(buyer.token()) == 0);
    }

    @Test
    void s06WalletPaymentDoesNotNeedTheProviderAndAnOrderPaymentNeverCreditsTheWallet() {
        var seller = newSeller("ws06-seller");
        var buyer = newBuyer("ws06");
        var product = product(seller.token(), category(), "ws06", 3);
        JsonNode t = post("/wallet/topups", buyer.token(), of("amount", "400000"), key());
        ipn(notice(t.path("merchant_reference").asString(), 400000, "00", "00", T + "400"));
        Placed order = checkout(buyer.token(), product.id());
        long total = Long.parseLong(order.order().path("total_amount").asString());
        JsonNode paid = post("/orders/" + order.id() + "/payments", buyer.token(), of("method", "WALLET"), key());
        check("S06 a wallet payment is settled without calling VNPAY (no sandbox URL, no pending attempt)", paid.path("status").asString().equals("SUCCEEDED") && paid.path("provider_mode").asString().equals("WALLET") && !paid.has("payment_url") && balance(buyer.token()) == 400000 - total);
        Placed direct = checkout(buyer.token(), product.id());
        JsonNode attempt = post("/orders/" + direct.id() + "/payments", buyer.token(), of("method", "VNPAY"), key());
        check("S06 the direct method is a sandbox redirect for THAT order", attempt.path("provider_mode").asString().equals("SANDBOX") && attempt.path("payment_url").asString().startsWith("https://sandbox.vnpayment.vn"));
        long before = balance(buyer.token());
        ipn(notice(attempt.path("merchant_reference").asString(), total, "00", "00", T + "401"));
        check("S06 the direct payment pays the order and does NOT touch the wallet", get("/orders/" + direct.id(), buyer.token()).path("status").asString().equals("PAID") && balance(buyer.token()) == before);
        check("S06 a top-up transaction number cannot also pay an order", sql("select count(*) from provider_transactions where transaction_id in('" + T + "400','" + T + "401')").equals("2"));
    }

    private static TreeMap<String, String> queryOf(String paymentUrl) {
        var query = new TreeMap<String, String>();
        for (String pair : URI.create(paymentUrl).getRawQuery().split("&")) { String[] kv = pair.split("=", 2); query.put(kv[0], URLDecoder.decode(kv[1], StandardCharsets.UTF_8)); }
        return query;
    }

    @Test
    void s07ResumeTakesAPendingTopupBackToTheGatewayWithoutMovingTheDeadlineOrMakingASecondIntent() {
        var buyer = newBuyer("ws07");
        var other = newBuyer("ws07-other");
        check("S07 the wallet announces the SANDBOX provider mode (same vocabulary as a top-up)", get("/wallet", buyer.token()).path("provider_mode").asString().equals("SANDBOX"));
        String key = key();
        JsonNode t = post("/wallet/topups", buyer.token(), of("amount", "120000"), key);
        String id = t.path("id").asString();
        var original = queryOf(t.path("payment_url").asString());
        check("S07 a pending sandbox top-up says it is resumable and when its gateway window ends", t.path("resumable").asBoolean() && !t.path("expires_at").isMissingNode());
        JsonNode listed = get("/wallet/topups", buyer.token()).get(0);
        check("S07 after a reload the list still shows it as resumable, but never carries a URL (the URL is only issued by resume)", listed.path("id").asString().equals(id) && listed.path("resumable").asBoolean() && listed.path("payment_url").isMissingNode());
        JsonNode resumed = post("/wallet/topups/" + id + "/resume", buyer.token(), null);
        var again = queryOf(resumed.path("payment_url").asString());
        check("S07 resume returns the SAME reference, amount, creation time and expiry as the original URL (nothing extended) with a valid signature", again.get("vnp_TxnRef").equals(original.get("vnp_TxnRef")) && again.get("vnp_Amount").equals(original.get("vnp_Amount"))
            && again.get("vnp_CreateDate").equals(original.get("vnp_CreateDate")) && again.get("vnp_ExpireDate").equals(original.get("vnp_ExpireDate")) && again.get("vnp_SecureHash").equals(vnpay.signParameters(again)), original + " / " + again);
        check("S07 replaying the start request with the same key also keeps the original window", queryOf(post("/wallet/topups", buyer.token(), of("amount", "120000"), key).path("payment_url").asString()).get("vnp_ExpireDate").equals(original.get("vnp_ExpireDate")));
        check("S07 no second top-up and nothing credited by resuming", sql("select count(*) from wallet_topups where user_id='" + buyer.id() + "'").equals("1") && balance(buyer.token()) == 0);
        check("S07 another buyer cannot resume it", raw("POST", "/wallet/topups/" + id + "/resume", other.token(), null, null, null).status() == 404);
        check("S07 anonymous and non-buyer callers are refused", raw("POST", "/wallet/topups/" + id + "/resume", null, null, null, null).status() == 401 && raw("POST", "/wallet/topups/" + id + "/resume", support(), null, null, null).status() == 403);
        QUERY_ANSWERS.put(t.path("merchant_reference").asString(), (request) -> captured(request.get("vnp_TxnRef"), 120000, "7" + T + "07"));
        var ref = t.path("merchant_reference").asString();
        check("S07 a verified IPN still credits once", ipn(notice(ref, 120000, "00", "00", "7" + T + "07")).body().path("RspCode").asString().equals("00") && balance(buyer.token()) == 120000);
        Resp done = raw("POST", "/wallet/topups/" + id + "/resume", buyer.token(), null, null, null);
        check("S07 a SUCCEEDED top-up has nothing to resume (TOPUP_FINAL)", done.status() == 409 && done.code().equals("TOPUP_FINAL"));
        JsonNode u = post("/wallet/topups", buyer.token(), of("amount", "50000"), key());
        jdbc.update("update wallet_topups set status='UNKNOWN' where id=?::uuid and status='PENDING'", u.path("id").asString());
        Resp unknown = raw("POST", "/wallet/topups/" + u.path("id").asString() + "/resume", buyer.token(), null, null, null);
        check("S07 an UNKNOWN top-up is never reopened at the gateway (the buyer may already have paid)", unknown.status() == 409 && unknown.code().equals("TOPUP_UNDER_RECONCILIATION"), unknown.status() + " " + unknown.code());
    }

    @Test
    void s08ASignedNoticeThatIsNotConclusiveNeverCreditsNorFailsATopup() {
        var buyer = newBuyer("ws08");
        // (response code, transaction status, VNPAY transaction number): signed and for our merchant, but not a definite success or decline
        String[][] cases = {{"00", "", T + "801"}, {"00", "XX", T + "802"}, {"00", "01", T + "803"}, {"07", "00", T + "804"}, {"99", "02", T + "805"}, {"00", "00", ""}};
        for (String[] c : cases) {
            JsonNode topup = post("/wallet/topups", buyer.token(), of("amount", "50000"), key());
            String ref = topup.path("merchant_reference").asString(), id = topup.path("id").asString();
            Resp held = ipn(notice(ref, 50000, c[0], c[1], c[2]));
            check("S08 code " + c[0] + " / status '" + c[1] + "' / transaction '" + c[2] + "' is held for reconciliation, answered without confirming", held.status() == 200 && held.body().path("RspCode").asString().equals("00") && held.body().path("Message").asString().contains("held"));
            check("S08 the top-up is UNKNOWN (not FAILED, not credited) and no transaction number was invented for it", get("/wallet/topups/" + id, buyer.token()).path("status").asString().equals("UNKNOWN") && balance(buyer.token()) == 0
                && sql("select count(*) from provider_transactions where subject_id='" + id + "'").equals("0") && sql("select coalesce(provider_transaction_id,'') from wallet_topups where id='" + id + "'").isEmpty());
            Resp back = call("/integrations/payment/VNPAY/return", notice(ref, 50000, c[0], c[1], c[2]));
            check("S08 the return page does not call it a failure either", back.body().path("outcome").asString().equals("AWAITING_CONFIRMATION"));
        }
        JsonNode topup = post("/wallet/topups", buyer.token(), of("amount", "50000"), key());
        String ref = topup.path("merchant_reference").asString(), id = topup.path("id").asString();
        ipn(notice(ref, 50000, "00", "01", T + "810"));
        check("S08 a later conclusive success still credits an UNKNOWN top-up, once", ipn(notice(ref, 50000, "00", "00", T + "811")).body().path("RspCode").asString().equals("00") && balance(buyer.token()) == 50000
            && get("/wallet/topups/" + id, buyer.token()).path("status").asString().equals("SUCCEEDED"));
        JsonNode declined = post("/wallet/topups", buyer.token(), of("amount", "50000"), key());
        String dRef = declined.path("merchant_reference").asString();
        ipn(notice(dRef, 50000, "24", "02", T + "812"));
        check("S08 an explicit decline (24 / 02) is a definite failure", get("/wallet/topups/" + declined.path("id").asString(), buyer.token()).path("status").asString().equals("FAILED") && balance(buyer.token()) == 50000);
    }

    @Test
    void s09ASignedNoticeForAnotherMerchantIsRejectedBeforeAnythingIsRead() {
        var buyer = newBuyer("ws09");
        JsonNode topup = post("/wallet/topups", buyer.token(), of("amount", "50000"), key());
        String ref = topup.path("merchant_reference").asString(), id = topup.path("id").asString();
        var other = notice(ref, 50000, "00", "00", T + "900");
        other.put("vnp_TmnCode", "OTHERTMN");
        other.put("vnp_SecureHash", vnpay.signParameters(other));
        var missing = notice(ref, 50000, "00", "00", T + "901");
        missing.remove("vnp_TmnCode");
        missing.put("vnp_SecureHash", vnpay.signParameters(missing));
        check("S09 a correctly signed notice naming another merchant (or none) is answered 97 and ignored", ipn(other).body().path("RspCode").asString().equals("97") && ipn(missing).body().path("RspCode").asString().equals("97")
            && get("/wallet/topups/" + id, buyer.token()).path("status").asString().equals("PENDING") && balance(buyer.token()) == 0);
        check("S09 the return page does not trust it either", !call("/integrations/payment/VNPAY/return", other).body().path("valid").asBoolean());
    }

    @Test
    void s10AQueryAnswerThatIsNotAPaymentNeverCreditsATopup() {
        var buyer = newBuyer("ws10");
        String[][] cases = {{"02", T + "1001"}, {"03", T + "1002"}, {"", T + "1003"}, {"01", ""}};
        for (String[] c : cases) {
            JsonNode topup = post("/wallet/topups", buyer.token(), of("amount", "60000"), key());
            String ref = topup.path("merchant_reference").asString(), id = topup.path("id").asString();
            QUERY_ANSWERS.put(ref, request -> {
                var m = captured(ref, 60000, c[1]);
                m.put("vnp_TransactionType", c[0]);
                return m;
            });
            exec("update wallet_topups set reconciliation_due_at=clock_timestamp()-interval '1 second' where merchant_reference='" + ref + "'");
            eventually(() -> get("/wallet/topups/" + id, buyer.token()), x -> !x.path("status").asString().equals("PENDING"));
            check("S10 an answer of type '" + c[0] + "' with transaction '" + c[1] + "' credits nothing and leaves the top-up UNKNOWN", get("/wallet/topups/" + id, buyer.token()).path("status").asString().equals("UNKNOWN") && balance(buyer.token()) == 0
                && sql("select count(*) from provider_transactions where subject_id='" + id + "'").equals("0"));
        }
    }
}
