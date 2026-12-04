package com.group04.platform.platform.integration.vnpay;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class VnpayAdapter {
    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("yyyyMMddHHmmss").withZone(ZoneId.of("Asia/Ho_Chi_Minh"));

    /** SUCCESS: 00/00 with a VNPAY transaction number. DECLINED: an explicit refusal. INCONCLUSIVE: anything else (incomplete, unknown or missing status, success without a transaction number): money stays unresolved. */
    public enum Outcome { SUCCESS, DECLINED, INCONCLUSIVE }

    private static final Set<String> DECLINE_CODES = Set.of("00", "09", "10", "11", "12", "13", "24", "51", "65", "75", "79");

    public record Notice(String reference, long amount, String transactionNo, String responseCode, String transactionStatus, Outcome outcome, String payDate) {
        public boolean success() { return outcome == Outcome.SUCCESS; }

        public boolean declined() { return outcome == Outcome.DECLINED; }
    }

    public record QueryAnswer(String responseCode, String transactionStatus, long amount, String transactionNo, String payDate, String transactionType) {
        /** A PAYMENT (type 01) that VNPAY captured, with its own transaction number. A refund-typed answer (02/03) or one without a transaction identity is never a payment. */
        public boolean captured() { return "00".equals(responseCode) && "00".equals(transactionStatus) && "01".equals(transactionType) && transactionNo != null && !transactionNo.isBlank(); }

        public boolean definitelyNotPaid() { return "91".equals(responseCode) || ("00".equals(responseCode) && "02".equals(transactionStatus) && (transactionType == null || transactionType.isBlank() || "01".equals(transactionType))); }
    }

    /** What is sent to the official refund API (vnp_Command=refund). Persisted before it is sent so a timeout or restart can never produce a second request. */
    public record RefundRequest(String requestId, String transactionType, String reference, long amountVnd, String originalTransactionNo, String originalTransactionDate, String createdBy, String createDate, String orderInfo) {}

    /**
     * The authentic answer of the refund API. `correlated` says it names OUR request: the same command, reference, amount, refund type and OrderInfo (which carries the unique request id). A response code 00
     * alone only means "request executed"; the refund is settled only by 00 together with transaction status 00, a correlated answer and a refund transaction number that is not the original payment's.
     */
    public record RefundAnswer(String responseId, String responseCode, String message, String transactionStatus, String transactionType, String transactionNo, String orderInfo, String payDate, boolean correlated, boolean newTransactionNo) {
        public boolean confirmed() { return "00".equals(responseCode) && "00".equals(transactionStatus) && correlated && newTransactionNo; }

        /** VNPAY has the request and is processing it (in progress at VNPAY or sent to the bank): not final. */
        public boolean pending() { return "00".equals(responseCode) && ("05".equals(transactionStatus) || "06".equals(transactionStatus)) && correlated; }

        /** VNPAY refused this request explicitly: nothing will be refunded by it. */
        public boolean rejected() { return ("00".equals(responseCode) && "09".equals(transactionStatus) && correlated) || Set.of("02", "03", "91", "95", "97").contains(responseCode); }
    }

    private final VnpayApi api;
    private final String tmnCode, secret, payUrl, apiUrl, returnUrl;

    VnpayAdapter(VnpayApi api, @Value("${nexus.payment.vnpay.tmn-code:}") String tmnCode, @Value("${nexus.payment.vnpay.hash-secret:}") String secret,
                 @Value("${nexus.payment.vnpay.pay-url:https://sandbox.vnpayment.vn/paymentv2/vpcpay.html}") String payUrl,
                 @Value("${nexus.payment.vnpay.api-url:https://sandbox.vnpayment.vn/merchant_webapi/api/transaction}") String apiUrl,
                 @Value("${nexus.payment.vnpay.return-url:http://127.0.0.1:5173/#/payment-return}") String returnUrl) {
        this.api = api; this.tmnCode = tmnCode; this.secret = secret; this.payUrl = payUrl; this.apiUrl = apiUrl; this.returnUrl = returnUrl;
    }

    public boolean configured() { return !tmnCode.isBlank() && secret.length() >= 16; }

    public static String reference(UUID payment) { return "NXP" + payment.toString().replace("-", "").substring(0, 30); }

    public static long wire(long vnd) { return Math.multiplyExact(vnd, 100L); }

    public String paymentUrl(String reference, long amountVnd, String orderInfo, String clientIp, Instant createdAt, Instant expiresAt) {
        var p = new TreeMap<String, String>();
        p.put("vnp_Version", "2.1.0"); p.put("vnp_Command", "pay"); p.put("vnp_TmnCode", tmnCode);
        p.put("vnp_Amount", Long.toString(wire(amountVnd))); p.put("vnp_CurrCode", "VND"); p.put("vnp_TxnRef", reference);
        p.put("vnp_OrderInfo", asciiOnly(orderInfo)); p.put("vnp_OrderType", "other"); p.put("vnp_Locale", "vn");
        p.put("vnp_ReturnUrl", returnUrl); p.put("vnp_IpAddr", clientIp); p.put("vnp_CreateDate", DATE.format(createdAt)); p.put("vnp_ExpireDate", DATE.format(expiresAt));
        return payUrl + "?" + signedQuery(p);
    }

    public Notice verify(Map<String, String> params) {
        String given = params.get("vnp_SecureHash");
        if (given == null || !configured()) return null;
        var signed = new TreeMap<String, String>();
        params.forEach((k, v) -> { if (k.startsWith("vnp_") && !k.equals("vnp_SecureHash") && !k.equals("vnp_SecureHashType") && v != null && !v.isEmpty()) signed.put(k, v); });
        if (!constantTimeEquals(hmac(hashData(signed)), given.toLowerCase())) return null;
        if (!tmnCode.equals(params.get("vnp_TmnCode"))) return null;
        try {
            long wire = Long.parseLong(params.getOrDefault("vnp_Amount", ""));
            if (wire % 100 != 0 || wire <= 0) return null;
            String code = params.getOrDefault("vnp_ResponseCode", ""), status = params.getOrDefault("vnp_TransactionStatus", "");
            String reference = params.get("vnp_TxnRef");
            if (reference == null || reference.isBlank()) return null;
            String transactionNo = params.getOrDefault("vnp_TransactionNo", "");
            Outcome outcome = "00".equals(code) && "00".equals(status) ? (transactionNo.isBlank() ? Outcome.INCONCLUSIVE : Outcome.SUCCESS)
                : ("02".equals(status) || ("24".equals(code) && status.isBlank())) && DECLINE_CODES.contains(code) ? Outcome.DECLINED : Outcome.INCONCLUSIVE;
            return new Notice(reference, wire / 100, transactionNo, code, status, outcome, params.getOrDefault("vnp_PayDate", ""));
        } catch (NumberFormatException e) {
            return null;
        }
    }

    public static Instant parsePayDate(String raw) {
        if (raw == null || !raw.matches("[0-9]{14}")) return null;
        try {
            return java.time.LocalDateTime.parse(raw, java.time.format.DateTimeFormatter.ofPattern("uuuuMMddHHmmss").withResolverStyle(java.time.format.ResolverStyle.STRICT)).atZone(ZoneId.of("Asia/Ho_Chi_Minh")).toInstant();
        } catch (java.time.format.DateTimeParseException e) {
            return null;
        }
    }

    public QueryAnswer query(String reference, long expectedAmountVnd, String orderInfo, Instant paymentCreatedAt, String clientIp) {
        String requestId = UUID.randomUUID().toString().replace("-", "");
        String created = DATE.format(Instant.now()), txDate = DATE.format(paymentCreatedAt), info = asciiOnly(orderInfo);
        var body = new LinkedHashMap<String, String>();
        body.put("vnp_RequestId", requestId); body.put("vnp_Version", "2.1.0"); body.put("vnp_Command", "querydr"); body.put("vnp_TmnCode", tmnCode); body.put("vnp_TxnRef", reference);
        body.put("vnp_OrderInfo", info); body.put("vnp_TransactionDate", txDate); body.put("vnp_CreateDate", created); body.put("vnp_IpAddr", clientIp);
        body.put("vnp_SecureHash", hmac(String.join("|", requestId, "2.1.0", "querydr", tmnCode, reference, txDate, created, clientIp, info)));
        Map<String, String> answer = api.post(apiUrl, body);
        String[] order = {"vnp_ResponseId", "vnp_Command", "vnp_ResponseCode", "vnp_Message", "vnp_TmnCode", "vnp_TxnRef", "vnp_Amount", "vnp_BankCode", "vnp_PayDate", "vnp_TransactionNo", "vnp_TransactionType",
            "vnp_TransactionStatus", "vnp_OrderInfo", "vnp_PromotionCode", "vnp_PromotionAmount"};
        var fields = new java.util.ArrayList<String>();
        for (String key : order) fields.add(answer.getOrDefault(key, ""));
        String given = answer.get("vnp_SecureHash");
        if (given == null || !constantTimeEquals(hmac(String.join("|", fields)), given.toLowerCase())) throw new IllegalStateException("VNPAY answer is not authentic");
        if (!tmnCode.equals(answer.get("vnp_TmnCode"))) throw new IllegalStateException("VNPAY answered for another merchant");
        if (!reference.equals(answer.get("vnp_TxnRef"))) throw new IllegalStateException("VNPAY answered about another or no transaction");
        long wire = 0;
        String rawAmount = answer.getOrDefault("vnp_Amount", "");
        if (!rawAmount.isBlank()) {
            if (!rawAmount.matches("[0-9]{1,15}")) throw new IllegalStateException("VNPAY answered with a malformed amount");
            wire = Long.parseLong(rawAmount);
            if (wire % 100 != 0) throw new IllegalStateException("VNPAY answered with an amount that is not whole VND");
        }
        return new QueryAnswer(answer.getOrDefault("vnp_ResponseCode", ""), answer.getOrDefault("vnp_TransactionStatus", ""), wire / 100, answer.getOrDefault("vnp_TransactionNo", ""), answer.getOrDefault("vnp_PayDate", ""), answer.getOrDefault("vnp_TransactionType", ""));
    }

    /** yyyyMMddHHmmss in Vietnam time, the way VNPAY writes vnp_CreateDate / vnp_TransactionDate. */
    public static String vnTime(Instant at) { return DATE.format(at); }

    /**
     * Asks the official refund API to refund `request.amountVnd` of one captured transaction. Throws when VNPAY cannot be reached, answers with another HTTP status, or its answer is not authentic
     * (signature, merchant, reference, amount): the caller then keeps the refund UNKNOWN and NEVER sends it again.
     */
    public RefundAnswer refund(RefundRequest request, String clientIp) {
        String wire = Long.toString(wire(request.amountVnd())), info = asciiOnly(request.orderInfo()), transactionNo = request.originalTransactionNo() == null ? "" : request.originalTransactionNo();
        var body = new LinkedHashMap<String, String>();
        body.put("vnp_RequestId", request.requestId()); body.put("vnp_Version", "2.1.0"); body.put("vnp_Command", "refund"); body.put("vnp_TmnCode", tmnCode); body.put("vnp_TransactionType", request.transactionType());
        body.put("vnp_TxnRef", request.reference()); body.put("vnp_Amount", wire); body.put("vnp_OrderInfo", info);
        if (!transactionNo.isBlank()) body.put("vnp_TransactionNo", transactionNo);
        body.put("vnp_TransactionDate", request.originalTransactionDate()); body.put("vnp_CreateBy", request.createdBy()); body.put("vnp_CreateDate", request.createDate()); body.put("vnp_IpAddr", clientIp);
        body.put("vnp_SecureHash", hmac(String.join("|", request.requestId(), "2.1.0", "refund", tmnCode, request.transactionType(), request.reference(), wire, transactionNo, request.originalTransactionDate(), request.createdBy(), request.createDate(), clientIp, info)));
        Map<String, String> answer = api.post(apiUrl, body);
        String[] order = {"vnp_ResponseId", "vnp_Command", "vnp_ResponseCode", "vnp_Message", "vnp_TmnCode", "vnp_TxnRef", "vnp_Amount", "vnp_BankCode", "vnp_PayDate", "vnp_TransactionNo", "vnp_TransactionType", "vnp_TransactionStatus", "vnp_OrderInfo"};
        var fields = new java.util.ArrayList<String>();
        for (String key : order) fields.add(answer.getOrDefault(key, ""));
        String given = answer.get("vnp_SecureHash");
        if (given == null || !constantTimeEquals(hmac(String.join("|", fields)), given.toLowerCase())) throw new IllegalStateException("VNPAY refund answer is not authentic");
        if (!tmnCode.equals(answer.get("vnp_TmnCode"))) throw new IllegalStateException("VNPAY refund answered for another merchant");
        if (!request.reference().equals(answer.get("vnp_TxnRef"))) throw new IllegalStateException("VNPAY refund answered about another or no transaction");
        String rawAmount = answer.getOrDefault("vnp_Amount", "");
        boolean sameAmount = false;
        if (!rawAmount.isBlank()) {
            if (!rawAmount.matches("[0-9]{1,15}")) throw new IllegalStateException("VNPAY refund answered with a malformed amount");
            sameAmount = Long.parseLong(rawAmount) == wire(request.amountVnd());
            if (!sameAmount) throw new IllegalStateException("VNPAY refund answered for another amount");
        }
        String id = answer.getOrDefault("vnp_ResponseId", "");
        if (id.isBlank()) throw new IllegalStateException("VNPAY refund answer has no response id");
        String type = answer.getOrDefault("vnp_TransactionType", ""), returnedInfo = answer.getOrDefault("vnp_OrderInfo", ""), returnedNo = answer.getOrDefault("vnp_TransactionNo", "");
        boolean correlated = "refund".equals(answer.get("vnp_Command")) && sameAmount && request.transactionType().equals(type) && info.equals(returnedInfo);
        return new RefundAnswer(id, answer.getOrDefault("vnp_ResponseCode", ""), answer.getOrDefault("vnp_Message", ""), answer.getOrDefault("vnp_TransactionStatus", ""), type, returnedNo, returnedInfo,
            answer.getOrDefault("vnp_PayDate", ""), correlated, !returnedNo.isBlank() && !returnedNo.equals(transactionNo));
    }

    public String signParameters(Map<String, String> params) {
        var signed = new TreeMap<String, String>();
        params.forEach((k, v) -> { if (k.startsWith("vnp_") && !k.equals("vnp_SecureHash") && !k.equals("vnp_SecureHashType") && v != null && !v.isEmpty()) signed.put(k, v); });
        return hmac(hashData(signed));
    }

    public String signRaw(String data) { return hmac(data); }

    private String signedQuery(TreeMap<String, String> params) {
        String data = hashData(params);
        return data + "&vnp_SecureHash=" + hmac(data);
    }

    private static String hashData(TreeMap<String, String> sorted) {
        var out = new StringBuilder();
        sorted.forEach((k, v) -> { if (!out.isEmpty()) out.append('&'); out.append(k).append('=').append(URLEncoder.encode(v, StandardCharsets.US_ASCII)); });
        return out.toString();
    }

    private String hmac(String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA512");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
            return HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private static boolean constantTimeEquals(String a, String b) { return MessageDigest.isEqual(a.getBytes(StandardCharsets.UTF_8), b.getBytes(StandardCharsets.UTF_8)); }

    private static String asciiOnly(String text) {
        String folded = java.text.Normalizer.normalize(text, java.text.Normalizer.Form.NFD).replaceAll("\\p{M}", "").replace('đ', 'd').replace('Đ', 'D');
        return folded.replaceAll("[^\\x20-\\x7E]", "");
    }
}
