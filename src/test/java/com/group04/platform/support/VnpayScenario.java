package com.group04.platform.support;

import com.group04.platform.platform.integration.vnpay.VnpayAdapter;
import com.group04.platform.platform.integration.vnpay.VnpayApi;
import java.net.URI;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Function;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

@TestPropertySource(properties = {"nexus.payment.provider=vnpay", "nexus.payment.vnpay.tmn-code=NEXUSTST", "nexus.payment.vnpay.hash-secret=unit-test-only-vnpay-secret-0123456789abcdef",
    "nexus.payment.vnpay.return-url=http://localhost:5173/#/payment-return", "nexus.refund.destination=ORIGINAL"})
@Import(VnpayScenario.StubApi.class)
public abstract class VnpayScenario extends NexusScenario {
    public static final String SECRET = "unit-test-only-vnpay-secret-0123456789abcdef";
    protected static final String T = String.valueOf(System.currentTimeMillis() % 1000000);
    public static final Map<String, Function<Map<String, String>, Map<String, String>>> QUERY_ANSWERS = new ConcurrentHashMap<>();
    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    /** Answers of the stubbed VNPAY refund API by vnp_RequestId (a missing entry = VNPAY unreachable) and the requests it received, each with whether its checksum was correct under the official formula. */
    public static final Map<String, Function<Map<String, String>, Map<String, String>>> REFUND_ANSWERS = new ConcurrentHashMap<>();
    public static final Map<String, java.util.List<Map<String, String>>> REFUND_REQUESTS = new ConcurrentHashMap<>();

    @TestConfiguration
    public static class StubApi {
        @Bean @Primary VnpayApi stubVnpayApi() {
            return (url, request) -> {
                if ("refund".equals(request.get("vnp_Command"))) return refundAnswer(request);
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

    private static Map<String, String> refundAnswer(Map<String, String> request) {
        String expected = hmac(String.join("|", request.get("vnp_RequestId"), request.get("vnp_Version"), request.get("vnp_Command"), request.get("vnp_TmnCode"), request.get("vnp_TransactionType"), request.get("vnp_TxnRef"), request.get("vnp_Amount"),
            request.getOrDefault("vnp_TransactionNo", ""), request.get("vnp_TransactionDate"), request.get("vnp_CreateBy"), request.get("vnp_CreateDate"), request.get("vnp_IpAddr"), request.get("vnp_OrderInfo")));
        var seen = new HashMap<>(request);
        seen.put("_checksum_ok", Boolean.toString(expected.equals(request.get("vnp_SecureHash"))));
        REFUND_REQUESTS.computeIfAbsent(request.get("vnp_RequestId"), (k) -> new java.util.concurrent.CopyOnWriteArrayList<>()).add(seen);
        var handler = REFUND_ANSWERS.get(request.get("vnp_RequestId"));
        if (handler == null) throw new IllegalStateException("VNPAY unreachable (test)");
        var fields = new HashMap<>(handler.apply(request));
        String[] order = {"vnp_ResponseId", "vnp_Command", "vnp_ResponseCode", "vnp_Message", "vnp_TmnCode", "vnp_TxnRef", "vnp_Amount", "vnp_BankCode", "vnp_PayDate", "vnp_TransactionNo", "vnp_TransactionType", "vnp_TransactionStatus", "vnp_OrderInfo"};
        var parts = new java.util.ArrayList<String>();
        for (String k : order) parts.add(fields.getOrDefault(k, ""));
        String hash = hmac(String.join("|", parts));
        fields.put("vnp_SecureHash", "true".equals(fields.remove("_tamper")) ? hash.replace(hash.charAt(0), hash.charAt(0) == 'a' ? 'b' : 'a') : hash);
        return fields;
    }

    @Autowired protected VnpayAdapter vnpay;

    protected static String hmac(String data) {
        try {
            var mac = javax.crypto.Mac.getInstance("HmacSHA512");
            mac.init(new javax.crypto.spec.SecretKeySpec(SECRET.getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
            return java.util.HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) { throw new IllegalStateException(e); }
    }

    protected static Map<String, String> fields(String... kv) {
        var m = new HashMap<String, String>();
        for (int i = 0; i < kv.length; i += 2) m.put(kv[i], kv[i + 1]);
        return m;
    }

    protected Map<String, String> notice(String reference, long amountVnd, String responseCode, String transactionStatus, String transactionNo, String payDate) {
        var p = new TreeMap<String, String>();
        p.put("vnp_TmnCode", "NEXUSTST"); p.put("vnp_Amount", Long.toString(amountVnd * 100)); p.put("vnp_BankCode", "NCB"); p.put("vnp_OrderInfo", "Thanh toan don");
        if (payDate != null) p.put("vnp_PayDate", payDate);
        p.put("vnp_ResponseCode", responseCode); p.put("vnp_TxnRef", reference); p.put("vnp_TransactionNo", transactionNo); p.put("vnp_TransactionStatus", transactionStatus); p.put("vnp_CardType", "ATM");
        p.put("vnp_SecureHashType", "HmacSHA512");
        p.put("vnp_SecureHash", vnpay.signParameters(p));
        return p;
    }

    protected Resp call(String path, Map<String, String> params) {
        var q = new StringBuilder();
        params.forEach((k, v) -> q.append(q.isEmpty() ? "" : "&").append(URLEncoder.encode(k, StandardCharsets.UTF_8)).append('=').append(URLEncoder.encode(v, StandardCharsets.UTF_8)));
        return raw("GET", path + "?" + q, null, null, null, null);
    }

    protected Resp ipn(Map<String, String> params) { return call("/integrations/payment/VNPAY/ipn", params); }

    protected static Map<String, String> urlParams(String url) {
        var query = new TreeMap<String, String>();
        for (String pair : URI.create(url).getRawQuery().split("&")) { String[] kv = pair.split("=", 2); query.put(kv[0], URLDecoder.decode(kv[1], StandardCharsets.UTF_8)); }
        return query;
    }

    protected static String vnTime(java.time.Instant at) {
        return DATE.withZone(java.time.ZoneId.of("Asia/Ho_Chi_Minh")).format(at);
    }

    protected static String utcTime(java.time.Instant at) {
        return DATE.withZone(java.time.ZoneOffset.UTC).format(at);
    }

    protected static long minutesBetween(String vnpFrom, String vnpTo) {
        return java.time.Duration.between(LocalDateTime.parse(vnpFrom, DATE), LocalDateTime.parse(vnpTo, DATE)).toMinutes();
    }

    protected static long secondsBetween(String vnpFrom, String vnpTo) {
        return java.time.Duration.between(LocalDateTime.parse(vnpFrom, DATE), LocalDateTime.parse(vnpTo, DATE)).toSeconds();
    }

    protected Object[] orderAwaitingPayment(String label) {
        var seller = newSeller(label + "-seller");
        var buyer = newBuyer(label + "-buyer");
        var p = product(seller.token(), category(), label, 3);
        Placed order = checkout(buyer.token(), p.id());
        return new Object[] {buyer.token(), order.id(), seller.token(), buyer.id()};
    }

    protected Object[] wonAuctionOrder(String label) { return wonAuctionOrderFor(label, newBuyer(label + "-buyer")); }

    protected Object[] wonAuctionOrderFor(String label, Account buyer) {
        var seller = newSeller(label + "-seller");
        var p = auctionProduct(seller.token(), category(), label, 1);
        String lot = post("/seller/auctions", seller.token(), java.util.Map.of("productId", p.id(), "eventId", event(1, 14), "startingPrice", "100000", "increment", "10000"), key()).path("id").asString();
        post("/seller/auctions/" + lot + "/schedule", seller.token(), null);
        sleep(2000);
        exec(tpl("""
            insert into bids(auction_id,bidder_id,sequence_number,amount,request_key,request_hash,accepted_at) values('{a}','{b}',1,100000,'fx-{a}',repeat('a',64),clock_timestamp());
            update auctions set highest_bid_id=(select id from bids where auction_id='{a}' order by sequence_number desc limit 1) where id='{a}'""", "a", lot, "b", buyer.id()));
        eventually(() -> get("/auctions/" + lot, seller.token()), n -> n.path("status").asString().equals("WON"), 40);
        String order = sql("select id from orders where auction_id='" + lot + "'");
        return new Object[] {buyer.token(), order, seller.token(), buyer.id()};
    }

    protected JsonNode startPayment(String buyerToken, String orderId, String key) { return post("/orders/" + orderId + "/payments", buyerToken, null, key); }
}
