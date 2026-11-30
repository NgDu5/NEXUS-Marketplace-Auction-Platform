package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.VnpayScenario;
import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/**
 * Refunds of VNPAY sandbox money go through the official refund API (vnp_Command=refund). The provider is a signed stub of the documented protocol (checked independently: the stub recomputes the request
 * checksum with the official field order); this proves our request, our verification and our state rules, NOT the live VNPAY sandbox. A response 00 only means "request executed": the refund
 * is settled only by an authentic answer with code 00 AND status 00 that echoes this request's type and OrderInfo with a refund transaction number of its own; 05/06 stay PROCESSING, anything unclear
 * stays UNKNOWN. The only manual way to settle a refund is the evidence-based closure of an UNKNOWN one (another administrator, written evidence, immutable record; see RM01/RM02), and nothing is ever sent twice.
 */
class VnpayRefundTest extends VnpayScenario {
    private static int seq;

    private String adminId() { return sql("select id from users where email='admin@nexus-demo.invalid'"); }

    /** An order paid at the sandbox through a signed IPN. Returns {order id, "", payment reference, VNPAY transaction no, buyer token}. */
    private String[] paidOrder(String label) {
        Object[] s = orderAwaitingPayment(label);
        String buyer = (String) s[0], order = (String) s[1];
        String ref = startPayment(buyer, order, key()).path("merchant_reference").asString();
        String tx = T + "9" + (++seq) + "00";
        var answer = ipn(notice(ref, 150000, "00", "00", tx, vnTime(java.time.Instant.now())));
        check(label + " the signed IPN pays the order", answer.body().path("RspCode").asString().equals("00"), answer.body().toString());
        return new String[] {order, "", ref, tx, buyer};
    }

    /** A REQUESTED refund of `amount` of the order's captured payment; returns its id. */
    private String refundOf(String order, long amount, String requestedBy) {
        exec("insert into refunds(order_id,payment_id,amount,reason_code,status,request_key,requested_by) select '" + order + "',id," + amount + ",'COMPLAINT','REQUESTED','vr-" + run + "-" + (++seq) + "'," + (requestedBy == null ? "null" : "'" + requestedBy + "'")
            + " from payments where order_id='" + order + "' and status='SUCCEEDED'");
        return sql("select id from refunds where order_id='" + order + "' order by requested_at desc limit 1");
    }

    /** A paid order and one full REQUESTED refund of it. */
    private String[] paidOrderWithRefund(String label, String requestedBy) {
        String[] r = paidOrder(label);
        r[1] = refundOf(r[0], 150000, requestedBy);
        return r;
    }

    private static String requestId(String refund) { return "NXR" + refund.replace("-", "").substring(0, 29); }

    /** The stubbed refund API answers this request id with the given code/status (and optional field overrides; a null value drops the field). */
    private void vnpayAnswers(String refund, String code, String status, Map<String, String> overrides) {
        REFUND_ANSWERS.put(requestId(refund), (req) -> {
            var m = new HashMap<String, String>();
            m.put("vnp_ResponseId", "resp" + requestId(refund).substring(3, 15)); m.put("vnp_Command", "refund"); m.put("vnp_ResponseCode", code); m.put("vnp_Message", "answer"); m.put("vnp_TmnCode", "NEXUSTST");
            m.put("vnp_TxnRef", req.get("vnp_TxnRef")); m.put("vnp_Amount", req.get("vnp_Amount")); m.put("vnp_BankCode", "NCB"); m.put("vnp_PayDate", vnTime(java.time.Instant.now())); m.put("vnp_TransactionNo", "RF" + req.get("vnp_RequestId").substring(3, 13));
            m.put("vnp_TransactionType", req.get("vnp_TransactionType")); m.put("vnp_TransactionStatus", status); m.put("vnp_OrderInfo", req.get("vnp_OrderInfo"));
            overrides.forEach((k, v) -> { if (v == null) m.remove(k); else m.put(k, v); });
            return m;
        });
    }

    private JsonNode approve(String refund) { return post("/operations/refunds/" + refund + "/approve", admin(), null); }

    private int requestsSent(String refund) { var l = REFUND_REQUESTS.get(requestId(refund)); return l == null ? 0 : l.size(); }

    private String stage(String refund) { return sql("select stage from vnpay_refund_requests where refund_id='" + refund + "'"); }

    private String status(String refund) { return sql("select status from refunds where id='" + refund + "'"); }

    @Test
    void aPendingAnswerNeverSettlesTheRefundAndNothingIsResent() {
        String[] r = paidOrderWithRefund("rf01", null);
        String order = r[0], refund = r[1];
        vnpayAnswers(refund, "00", "05", Map.of());
        JsonNode done = approve(refund);
        var sent = REFUND_REQUESTS.get(requestId(refund)).get(0);
        check("RF01 exactly one request goes to the refund API, signed by the official formula", requestsSent(refund) == 1 && sent.get("_checksum_ok").equals("true"));
        check("RF01 it names the refund command, the full-refund type, the captured amount x100, our reference and VNPAY's transaction number", sent.get("vnp_Command").equals("refund") && sent.get("vnp_TransactionType").equals("02") && sent.get("vnp_Amount").equals("15000000")
            && sent.get("vnp_TxnRef").equals(r[2]) && sent.get("vnp_TransactionNo").equals(r[3]) && sent.get("vnp_TmnCode").equals("NEXUSTST") && sent.get("vnp_CreateBy").startsWith("admin-") && !sent.get("vnp_IpAddr").isBlank()
            && sent.get("vnp_OrderInfo").contains(requestId(refund)));
        check("RF01 the original transaction date is the payment's creation time in Vietnam time", sent.get("vnp_TransactionDate").equals(sql("select to_char(initiated_at at time zone 'Asia/Ho_Chi_Minh','YYYYMMDDHH24MISS') from payments where order_id='" + order + "' and status='SUCCEEDED'")));
        check("RF01 response 00 / status 05 is NOT a success: the refund is PROCESSING at VNPAY, the order is still PAID", done.path("status").asString().equals("PROCESSING") && done.path("provider_mode").asString().equals("SANDBOX")
            && get("/orders/" + order, r[4]).path("status").asString().equals("PAID") && done.path("failure_note").asString().contains("chưa phải kết quả cuối"));
        check("RF01 the request (with its OrderInfo) and VNPAY's answer are stored before anything else happens", stage(refund).equals("ANSWERED") && sql("select response_code||'/'||response_transaction_status from vnpay_refund_requests where refund_id='" + refund + "'").equals("00/05")
            && sql("select merchant_reference from refunds where id='" + refund + "'").equals(requestId(refund)) && sql("select provider_code from refunds where id='" + refund + "'").equals("VNPAY") && sql("select order_info from vnpay_refund_requests where refund_id='" + refund + "'").equals(sent.get("vnp_OrderInfo")));
        check("RF01 approving again sends nothing more", approve(refund).path("status").asString().equals("PROCESSING") && requestsSent(refund) == 1);
        check("RF01 there is no endpoint to choose an outcome by hand", raw("POST", "/operations/refunds/" + refund + "/attest", admin(), of("outcome", "SUCCEEDED", "note", "Đã kiểm tra thủ công"), null, null).status() >= 400 && status(refund).equals("PROCESSING"));
    }

    @Test
    void onlyACorrelatedCodeZeroStatusZeroAnswerSettlesTheRefund() {
        String[] ok = paidOrderWithRefund("rf01b", null);
        vnpayAnswers(ok[1], "00", "00", Map.of());
        JsonNode settled = approve(ok[1]);
        check("RF01b an authentic 00/00 answer that echoes the request and brings its own refund transaction number settles it", settled.path("status").asString().equals("SUCCEEDED")
            && sql("select provider_transaction_id from refunds where id='" + ok[1] + "'").startsWith("RF") && requestsSent(ok[1]) == 1);
        check("RF01b only then is the Buyer told the money is back (VNPAY-confirmed in the sandbox, not a bank statement); the order keeps the state its own rules give it", get("/me/notifications", ok[4]).valueStream().anyMatch((n) -> n.path("kind").asString().equals("REFUND_SUCCEEDED"))
            && sql("select processed_at is not null from refunds where id='" + ok[1] + "'").equals("t"));
        check("RF01b approving again is a replay and sends nothing", approve(ok[1]).path("status").asString().equals("SUCCEEDED") && requestsSent(ok[1]) == 1);

        Map<String, Map<String, String>> notThis = new java.util.LinkedHashMap<>();
        notThis.put("a partial-refund type for a full refund", of("vnp_TransactionType", "03"));
        notThis.put("no refund type", new HashMap<String, String>() {{ put("vnp_TransactionType", null); }});
        notThis.put("another OrderInfo (another refund's marker)", of("vnp_OrderInfo", "Hoan tien NXR0000000000000000000000000 don NX-OTHER"));
        notThis.put("no OrderInfo", new HashMap<String, String>() {{ put("vnp_OrderInfo", null); }});
        notThis.put("no refund transaction number", new HashMap<String, String>() {{ put("vnp_TransactionNo", null); }});
        int n = 0;
        for (var entry : notThis.entrySet()) {
            String[] r = paidOrderWithRefund("rf01c" + (++n), null);
            vnpayAnswers(r[1], "00", "00", entry.getValue());
            check("RF01c " + entry.getKey() + " is not enough: the refund is not settled", !approve(r[1]).path("status").asString().equals("SUCCEEDED") && get("/orders/" + r[0], r[4]).path("status").asString().equals("PAID") && requestsSent(r[1]) == 1);
        }
        String[] sameNumber = paidOrderWithRefund("rf01d", null);
        vnpayAnswers(sameNumber[1], "00", "00", of("vnp_TransactionNo", sameNumber[3]));
        check("RF01d the original payment's own transaction number is not a refund transaction", !approve(sameNumber[1]).path("status").asString().equals("SUCCEEDED"));
    }

    @Test
    void twoEqualPartialRefundsOfTheSamePaymentAreNeverConfused() {
        String[] r = paidOrder("rf08");
        String a = refundOf(r[0], 50000, null), b = refundOf(r[0], 50000, null);
        // VNPAY answers A's request with B's OrderInfo (the marker of the other refund): A must not be settled by it
        vnpayAnswers(b, "00", "00", Map.of());
        String infoOfB = "Hoan tien " + requestId(b) + " don " + sql("select order_number from orders where id='" + r[0] + "'");
        vnpayAnswers(a, "00", "00", of("vnp_OrderInfo", infoOfB));
        JsonNode first = approve(a), second = approve(b);
        var sentA = REFUND_REQUESTS.get(requestId(a)).get(0);
        check("RF08 each partial refund goes out once with its own request id, type 03 and 50000 x100", requestsSent(a) == 1 && requestsSent(b) == 1 && sentA.get("vnp_TransactionType").equals("03") && sentA.get("vnp_Amount").equals("5000000")
            && sentA.get("vnp_OrderInfo").contains(requestId(a)) && !requestId(a).equals(requestId(b)));
        check("RF08 the answer that carries the OTHER refund's OrderInfo does not settle A", !first.path("status").asString().equals("SUCCEEDED"));
        check("RF08 B's own correlated answer settles B only", second.path("status").asString().equals("SUCCEEDED") && sql("select count(*) from refunds where order_id='" + r[0] + "' and status='SUCCEEDED'").equals("1")
            && get("/orders/" + r[0], r[4]).path("status").asString().equals("PAID"));
    }

    @Test
    void aTimeoutNeverLeadsToASecondRequestAndNeverToSuccess() {
        String[] r = paidOrderWithRefund("rf02", null);
        String refund = r[1];
        JsonNode first = approve(refund); // no answer configured: VNPAY unreachable
        check("RF02 no answer: the refund is UNKNOWN and the request stage is UNREADABLE", first.path("status").asString().equals("UNKNOWN") && stage(refund).equals("UNREADABLE") && requestsSent(refund) == 1);
        check("RF02 approving again after the timeout sends nothing and stays UNKNOWN", approve(refund).path("status").asString().equals("UNKNOWN") && requestsSent(refund) == 1);
        check("RF02 the order is untouched", get("/orders/" + r[0], r[4]).path("status").asString().equals("PAID"));
    }

    @Test
    void anAnswerThatIsNotAuthenticOrNotAboutThisRefundIsNeverBelieved() {
        Map<String, Map<String, String>> bad = new java.util.LinkedHashMap<>();
        bad.put("a tampered signature", of("_tamper", "true"));
        bad.put("another transaction reference", of("vnp_TxnRef", "NXPSOMEBODYELSE0000000000000000"));
        bad.put("another amount", of("vnp_Amount", "100"));
        bad.put("another merchant", of("vnp_TmnCode", "OTHERTMN"));
        int n = 0;
        for (var entry : bad.entrySet()) {
            String[] r = paidOrderWithRefund("rf03" + (++n), null);
            vnpayAnswers(r[1], "00", "00", entry.getValue());
            JsonNode done = approve(r[1]);
            check("RF03 " + entry.getKey() + " leaves the refund UNKNOWN (not settled, not failed)", done.path("status").asString().equals("UNKNOWN") && stage(r[1]).equals("UNREADABLE") && requestsSent(r[1]) == 1);
        }
    }

    @Test
    void onlyExplicitAnswersMoveTheRefundAndEverythingElseStaysOpen() {
        String[][] cases = {{"94", "", "UNKNOWN", "a duplicate-request answer (VNPAY may mean another refund)"}, {"00", "06", "PROCESSING", "sent to the bank"}, {"00", "05", "PROCESSING", "in progress at VNPAY"},
            {"95", "", "FAILED", "the original transaction failed at VNPAY"}, {"02", "", "FAILED", "an invalid merchant code"}, {"00", "09", "FAILED", "a refused refund"}, {"99", "", "UNKNOWN", "another error"},
            {"00", "", "UNKNOWN", "code 00 without any status"}, {"00", "XX", "UNKNOWN", "an unrecognised status"}, {"00", "04", "UNKNOWN", "a reversal status"}, {"00", "00", "SUCCEEDED", "code 00 with status 00 and a correlated answer"}};
        int n = 0;
        for (String[] c : cases) {
            String[] r = paidOrderWithRefund("rf04" + (++n), null);
            vnpayAnswers(r[1], c[0], c[1], Map.of());
            check("RF04 " + c[3] + " (code " + c[0] + ", status '" + c[1] + "') -> " + c[2], approve(r[1]).path("status").asString().equals(c[2]) && requestsSent(r[1]) == 1);
        }
    }

    @Test
    void theRequesterCannotApproveAndAFailedApprovalSendsNothing() {
        String[] r = paidOrderWithRefund("rf05", adminId());
        Resp same = raw("POST", "/operations/refunds/" + r[1] + "/approve", admin(), null, null, null);
        check("RF05 the person who requested the refund cannot approve it (four eyes)", same.status() == 409 && same.code().equals("FOUR_EYES") && requestsSent(r[1]) == 0 && status(r[1]).equals("REQUESTED"));
        check("RF05 staff without the permission cannot approve", raw("POST", "/operations/refunds/" + r[1] + "/approve", support(), null, null, null).status() == 403);
    }

    @Test
    void theSandboxRuntimeHasNoFakePaymentTopupOrRefundEndpoints() {
        String[] r = paidOrderWithRefund("rf07", null);
        String payment = sql("select id from payments where order_id='" + r[0] + "' and status='SUCCEEDED'");
        check("RF07 the fake payment event endpoint is gone", raw("POST", "/demo/payments/" + payment + "/events", support(), of("outcome", "SUCCEEDED"), null, null).code().equals("SIMULATOR_DISABLED"));
        check("RF07 the fake payment reconcile endpoint is gone", raw("POST", "/demo/payments/" + payment + "/reconcile", support(), of("outcome", "SUCCEEDED"), null, null).code().equals("SIMULATOR_DISABLED"));
        Map<String, Object> event = map("reference", r[2], "amount", "150000", "status", "SUCCEEDED", "transactionId", "SIM-" + run, "eventAt", java.time.Instant.now().toString());
        check("RF07 the signed simulator callback is refused", raw("POST", "/integrations/payment/NEXUS_PAYMENT_SIMULATOR/callback", null, event, null, of("X-Demo-Signature", signature(event))).code().equals("SIMULATOR_DISABLED"));
        check("RF07 the fake top-up endpoint is gone", raw("POST", "/demo/wallet-topups/" + java.util.UUID.randomUUID() + "/events", support(), of("outcome", "SUCCEEDED"), null, null).code().equals("SIMULATOR_DISABLED"));
        check("RF07 the fake refund reconcile endpoint is gone", raw("POST", "/operations/refunds/" + r[1] + "/reconcile", admin(), of("outcome", "SUCCEEDED"), null, null).code().equals("SIMULATOR_DISABLED"));
        JsonNode approved = post("/operations/refunds/" + r[1] + "/approve", admin(), of("outcome", "SUCCEEDED")); // an "outcome" in the body is ignored: the request goes to VNPAY, which does not answer
        check("RF07 approving with a SUCCEEDED outcome in the body does not succeed: the request goes to VNPAY and, unanswered, stays UNKNOWN", approved.path("status").asString().equals("UNKNOWN") && requestsSent(r[1]) == 1);
    }

    // ---------------------------------------------------------------------------------------------- closing an UNKNOWN refund by hand, on evidence

    private Account newAdmin(String label) {
        Account account = newBuyer(label);
        put("/users/" + account.id() + "/role", admin(), map("role", "ADMIN"));
        return new Account(account.id(), post("/auth/login", null, map("email", account.email(), "password", PASSWORD)).path("token").asString(), account.email());
    }

    private Resp close(String refund, String token, String outcome, String kind, String ref, String note) {
        return raw("POST", "/operations/refunds/" + refund + "/manual-close", token, map("outcome", outcome, "evidenceKind", kind, "evidenceRef", ref, "note", note), null, null);
    }

    private static final String NOTE = "Đã xem cổng merchant VNPAY và email hỗ trợ ngày hôm nay.";

    @Test
    void anUnknownRefundIsClosedByHandOnlyByAnotherAdminOnWrittenEvidence() {
        String[] r = paidOrderWithRefund("rm01", null);
        String refund = r[1];
        approve(refund); // VNPAY never answers: UNKNOWN, request UNREADABLE, one request sent
        check("RM01 the refund is UNKNOWN before anyone closes it", status(refund).equals("UNKNOWN") && requestsSent(refund) == 1);
        Account other = newAdmin("rm01a");

        check("RM01 the administrator who approved it cannot close it (four eyes)", close(refund, admin(), "SUCCEEDED", "VNPAY_SUPPORT", "TICKET-1001", NOTE).code().equals("FOUR_EYES") && status(refund).equals("UNKNOWN"));
        check("RM01 staff without the approval permission cannot close it", close(refund, support(), "SUCCEEDED", "VNPAY_SUPPORT", "TICKET-1001", NOTE).status() == 403 && status(refund).equals("UNKNOWN"));
        check("RM01 a note that says nothing is refused", close(refund, other.token(), "SUCCEEDED", "VNPAY_SUPPORT", "TICKET-1001", "ok").status() >= 400 && status(refund).equals("UNKNOWN"));
        check("RM01 an evidence reference that is not one is refused", close(refund, other.token(), "SUCCEEDED", "VNPAY_SUPPORT", "x", NOTE).status() >= 400 && status(refund).equals("UNKNOWN"));
        check("RM01 an unknown evidence kind is refused", close(refund, other.token(), "SUCCEEDED", "MY_OWN_WORD", "TICKET-1001", NOTE).status() >= 400 && status(refund).equals("UNKNOWN"));
        check("RM01 'no refund' cannot rest on a portal screen that merely lacks a line", close(refund, other.token(), "FAILED", "VNPAY_PORTAL", "portal-2026-11-20", NOTE).code().equals("EVIDENCE_TOO_WEAK") && status(refund).equals("UNKNOWN"));
        check("RM01 only SUCCEEDED or FAILED can be decided", close(refund, other.token(), "UNKNOWN", "VNPAY_SUPPORT", "TICKET-1001", NOTE).status() >= 400 && status(refund).equals("UNKNOWN"));

        Resp done = close(refund, other.token(), "SUCCEEDED", "VNPAY_SUPPORT", "TICKET-1001", NOTE);
        check("RM01 another administrator closes it on written VNPAY evidence", done.status() == 200 && done.body().path("status").asString().equals("SUCCEEDED") && sql("select provider_transaction_id from refunds where id='" + refund + "'").startsWith("MANUAL-"), done.body().toString());
        check("RM01 the closure keeps who, what evidence and why, as returned to the staff", done.body().path("manual_closure").path("evidence_kind").asString().equals("VNPAY_SUPPORT") && done.body().path("manual_closure").path("evidence_ref").asString().equals("TICKET-1001")
            && done.body().path("manual_closure").path("outcome").asString().equals("SUCCEEDED") && !done.body().path("manual_closure").path("closed_by_name").asString().isBlank());
        check("RM01 it is audited with the person and the evidence", sql("select count(*) from audit_logs where action='REFUND.MANUALLY_CLOSED' and actor_id='" + other.id() + "' and details like '%TICKET-1001%'").equals("1"));
        check("RM01 nothing was ever sent to VNPAY again", requestsSent(refund) == 1);
        check("RM01 the Buyer is told, like any other VNPAY-confirmed refund", get("/me/notifications", r[4]).valueStream().anyMatch((n) -> n.path("kind").asString().equals("REFUND_SUCCEEDED")));
        check("RM01 closing again is a replay: nothing changes and no second record exists", close(refund, other.token(), "SUCCEEDED", "VNPAY_SUPPORT", "TICKET-1001", NOTE).status() == 200 && sql("select count(*) from refund_manual_closures where refund_id='" + refund + "'").equals("1"));
        check("RM01 a closed refund cannot be flipped by a later closure with the other outcome", close(refund, other.token(), "FAILED", "BANK_STATEMENT", "STATEMENT-77", NOTE).status() == 200 && status(refund).equals("SUCCEEDED"));
        check("RM01 a later automatic query leaves a closed refund alone", query(refund).path("status").asString().equals("SUCCEEDED") && requestsSent(refund) == 1);
        check("RM01 the closure record is immutable", raw("POST", "/operations/refunds/" + refund + "/manual-close", other.token(), map("outcome", "FAILED"), null, null).status() >= 400
            && sql("select outcome from refund_manual_closures where refund_id='" + refund + "'").equals("SUCCEEDED"));
    }

    @Test
    void aRefundThatVnpayConfirmsWasNeverMadeCanBeClosedAsFailedAndAskedAgain() {
        String[] r = paidOrderWithRefund("rm02", null);
        String refund = r[1];
        Account other = newAdmin("rm02a");
        check("RM02 a refund that is still only REQUESTED cannot be closed", close(refund, other.token(), "FAILED", "VNPAY_SUPPORT", "TICKET-2002", NOTE).code().equals("REFUND_NOT_UNKNOWN"));
        vnpayAnswers(refund, "00", "05", Map.of());
        approve(refund);
        check("RM02 a refund VNPAY is still processing cannot be closed either", status(refund).equals("PROCESSING") && close(refund, other.token(), "FAILED", "VNPAY_SUPPORT", "TICKET-2002", NOTE).code().equals("REFUND_NOT_UNKNOWN"));

        String[] u = paidOrderWithRefund("rm02b", null);
        approve(u[1]);
        check("RM02 VNPAY's written word that no refund exists closes it as FAILED", close(u[1], other.token(), "FAILED", "VNPAY_SUPPORT", "TICKET-2003", NOTE).body().path("status").asString().equals("FAILED"));
        check("RM02 the payment is free to be refunded again, and nothing was sent a second time", requestsSent(u[1]) == 1 && sql("select count(*) from refunds where payment_id=(select payment_id from refunds where id='" + u[1] + "') and status<>'FAILED'").equals("0"));
        check("RM02 the failure note says it was closed by hand on which evidence", sql("select failure_note from refunds where id='" + u[1] + "'").contains("TICKET-2003"));

        String[] b = paidOrderWithRefund("rm02c", null);
        approve(b[1]);
        check("RM02 a bank statement also proves 'no refund'", close(b[1], other.token(), "FAILED", "BANK_STATEMENT", "STATEMENT-2026-11", NOTE).body().path("status").asString().equals("FAILED"));
    }

    // ---------------------------------------------------------------------------------------------- querydr of a refund that is not final

    private static String refundNo(String refund) { return "RF" + requestId(refund).substring(3, 13); }

    /** The stubbed querydr answer for the payment reference: type, transaction number, amount (x100) and status. */
    private void querydrSays(String reference, String code, String status, String type, String transactionNo, String wireAmount) {
        QUERY_ANSWERS.put(reference, (request) -> fields("vnp_ResponseId", "q" + seq, "vnp_Command", "querydr", "vnp_ResponseCode", code, "vnp_Message", "ok", "vnp_TmnCode", "NEXUSTST", "vnp_TxnRef", reference, "vnp_Amount", wireAmount,
            "vnp_TransactionType", type, "vnp_TransactionNo", transactionNo, "vnp_TransactionStatus", status, "vnp_OrderInfo", request.get("vnp_OrderInfo")));
    }

    private JsonNode query(String refund) { return post("/operations/refunds/" + refund + "/query", admin(), null); }

    @Test
    void aQuerySettlesOnlyTheRefundItIsAbout() {
        String[] r = paidOrderWithRefund("rq01", null);
        String refund = r[1];
        vnpayAnswers(refund, "00", "05", Map.of());
        approve(refund);
        querydrSays(r[2], "00", "00", "01", r[3], "15000000");
        JsonNode payment = query(refund);
        check("RQ01 the original payment (type 01, status 00, its own transaction number) is no evidence of a refund: still PROCESSING, with a note", payment.path("status").asString().equals("PROCESSING") && payment.path("failure_note").asString().contains("không phải giao dịch hoàn này"));
        querydrSays(r[2], "00", "00", "02", "RFOTHER0001", "15000000");
        check("RQ01 a refund-typed answer with ANOTHER transaction number does not settle it either", query(refund).path("status").asString().equals("PROCESSING"));
        querydrSays(r[2], "00", "00", "03", refundNo(refund), "15000000");
        check("RQ01 the right number with the wrong type does not settle it", query(refund).path("status").asString().equals("PROCESSING"));
        querydrSays(r[2], "00", "00", "02", refundNo(refund), "5000000");
        check("RQ01 the right number and type with another amount does not settle it", query(refund).path("status").asString().equals("PROCESSING"));
        querydrSays(r[2], "00", "06", "02", refundNo(refund), "15000000");
        check("RQ01 the right refund still 'sent to the bank' (06) stays open and says so", query(refund).path("failure_note").asString().contains("đang xử lý") && status(refund).equals("PROCESSING"));
        querydrSays(r[2], "00", "00", "02", refundNo(refund), "15000000");
        JsonNode settled = query(refund);
        check("RQ01 only the answer about THIS refund (type 02, its refund transaction number, its amount, status 00) settles it", settled.path("status").asString().equals("SUCCEEDED") && sql("select provider_transaction_id from refunds where id='" + refund + "'").equals(refundNo(refund)));
        check("RQ01 the Buyer is told in VNPAY terms, not as a simulation", get("/me/notifications", r[4]).valueStream().anyMatch((n) -> n.path("kind").asString().equals("REFUND_SUCCEEDED") && n.path("body").asString().contains("VNPAY sandbox") && !n.path("body").asString().contains("mô phỏng")));
        check("RQ01 asking again changes nothing and no second refund request was ever sent", query(refund).path("status").asString().equals("SUCCEEDED") && requestsSent(refund) == 1);
    }

    @Test
    void twoPartialRefundsOfOnePaymentAreSettledOnlyByTheirOwnTransactionNumber() {
        String[] r = paidOrder("rq02");
        String a = refundOf(r[0], 50000, null), b = refundOf(r[0], 50000, null);
        vnpayAnswers(a, "00", "05", Map.of());
        vnpayAnswers(b, "00", "05", Map.of());
        approve(a);
        approve(b);
        querydrSays(r[2], "00", "00", "03", refundNo(b), "5000000"); // VNPAY reports B's refund transaction
        check("RQ02 an answer carrying B's refund number does NOT settle A (same payment, same type, same amount)", query(a).path("status").asString().equals("PROCESSING"));
        check("RQ02 it settles B", query(b).path("status").asString().equals("SUCCEEDED") && status(a).equals("PROCESSING"));
        querydrSays(r[2], "00", "00", "03", refundNo(a), "5000000");
        check("RQ02 A is settled by its own refund number, and B stays settled", query(a).path("status").asString().equals("SUCCEEDED") && status(b).equals("SUCCEEDED") && requestsSent(a) == 1 && requestsSent(b) == 1);
    }

    @Test
    void anExplicitRefusalOfThisRefundFailsItAndNothingElseDoes() {
        String[] r = paidOrderWithRefund("rq03", null);
        vnpayAnswers(r[1], "00", "05", Map.of());
        approve(r[1]);
        querydrSays(r[2], "00", "09", "02", "RFOTHER0002", "15000000");
        check("RQ03 a refusal that belongs to another transaction fails nothing", query(r[1]).path("status").asString().equals("PROCESSING"));
        querydrSays(r[2], "91", "09", "02", refundNo(r[1]), "15000000");
        check("RQ03 a non-00 response code never settles or fails it", query(r[1]).path("status").asString().equals("PROCESSING"));
        querydrSays(r[2], "00", "09", "02", refundNo(r[1]), "15000000");
        check("RQ03 a refusal of THIS refund (09 with its own number) fails it", query(r[1]).path("status").asString().equals("FAILED"));
    }

    @Test
    void aRefundVnpayNeverAnsweredCannotBeResolvedByAnyQuery() {
        String[] r = paidOrderWithRefund("rq04", null);
        approve(r[1]); // no answer: UNKNOWN, no refund transaction number
        querydrSays(r[2], "00", "00", "02", "RFANYTHING01", "15000000");
        JsonNode still = query(r[1]);
        check("RQ04 with no refund transaction number from VNPAY there is nothing to correlate: UNKNOWN stays, whatever the query says", still.path("status").asString().equals("UNKNOWN") && still.path("failure_note").asString().contains("không có gì để đối chiếu"));
        check("RQ04 and nothing was sent a second time", requestsSent(r[1]) == 1 && raw("POST", "/operations/refunds/" + r[1] + "/query", support(), null, null, null).status() == 403);
    }

    // ---------------------------------------------------------------------------------------------- the refund identity comes only from a correlated answer

    @Test
    void aForeignAnswerNeverLendsItsRefundNumberAsTheIdentityOfThisRefund() {
        String[] r = paidOrder("rq05");
        String a = refundOf(r[0], 50000, null), b = refundOf(r[0], 50000, null);
        String infoOfB = "Hoan tien " + requestId(b) + " don " + sql("select order_number from orders where id='" + r[0] + "'");
        // VNPAY's authentic answer to A's request carries B's OrderInfo and B's refund transaction number: it is not about A
        vnpayAnswers(a, "00", "05", of("vnp_OrderInfo", infoOfB, "vnp_TransactionNo", refundNo(b), "vnp_TransactionType", "03"));
        JsonNode first = approve(a);
        check("RQ05 an answer that names another refund (wrong OrderInfo) leaves A UNKNOWN", first.path("status").asString().equals("UNKNOWN") && requestsSent(a) == 1);
        check("RQ05 and the foreign refund number is NOT kept as A's identity", sql("select coalesce(response_transaction_no,'') from vnpay_refund_requests where refund_id='" + a + "'").isEmpty());
        querydrSays(r[2], "00", "00", "03", refundNo(b), "5000000"); // querydr now describes B's refund, authentic, same amount, status 00
        JsonNode asked = query(a);
        check("RQ05 a querydr answer that matches the foreign number still cannot settle A: it has no identity of its own", asked.path("status").asString().equals("UNKNOWN") && asked.path("failure_note").asString().contains("không có gì để đối chiếu"));
        vnpayAnswers(b, "00", "05", Map.of());
        approve(b);
        check("RQ05 B, answered correctly, keeps its own identity and is settled by its own querydr answer", query(b).path("status").asString().equals("SUCCEEDED") && status(a).equals("UNKNOWN"));
        check("RQ05 A is still open and nothing was sent twice", query(a).path("status").asString().equals("UNKNOWN") && requestsSent(a) == 1 && requestsSent(b) == 1);
    }

    @Test
    void twoRefundsCannotClaimTheSameProviderRefundNumber() {
        String[] r = paidOrder("rq06");
        String a = refundOf(r[0], 50000, null), b = refundOf(r[0], 50000, null);
        vnpayAnswers(a, "00", "05", of("vnp_TransactionNo", "RFSHARED0001"));
        vnpayAnswers(b, "00", "05", of("vnp_TransactionNo", "RFSHARED0001"));
        check("RQ06 the first correlated answer is accepted as pending", approve(a).path("status").asString().equals("PROCESSING"));
        JsonNode second = approve(b);
        check("RQ06 a second refund answered with the SAME refund number is not accepted: UNKNOWN, fail closed", second.path("status").asString().equals("UNKNOWN") && second.path("failure_note").asString().contains("đã thuộc một khoản hoàn khác"));
        querydrSays(r[2], "00", "00", "03", "RFSHARED0001", "5000000");
        check("RQ06 a querydr answer for that number settles neither of them", query(a).path("status").asString().equals("PROCESSING") && query(b).path("status").asString().equals("UNKNOWN"));
        check("RQ06 nothing was dispatched twice", requestsSent(a) == 1 && requestsSent(b) == 1);
    }

    @Test
    void anExtraCaptureRefundDuringDeliveryNeverClosesTheMainSale() {
        Object[] s = orderAwaitingPayment("rq07");
        String buyer = (String) s[0], order = (String) s[1], seller = (String) s[2];
        String ref = startPayment(buyer, order, key()).path("merchant_reference").asString();
        String tx1 = T + "7" + (++seq) + "00", tx2 = T + "7" + (++seq) + "00";
        check("RQ07 the signed IPN pays the order", ipn(notice(ref, 150000, "00", "00", tx1, vnTime(java.time.Instant.now()))).body().path("RspCode").asString().equals("00"));
        post("/seller/orders/" + order + "/prepare", seller, null);
        var ship = handOver(seller, order);
        check("RQ07 the order is in delivery", get("/orders/" + order, buyer).path("status").asString().equals("IN_DELIVERY"));
        // a partial refund of the sale first (COMPLAINT 50000), settled by VNPAY
        String partial = refundOf(order, 50000, null);
        vnpayAnswers(partial, "00", "00", Map.of());
        check("RQ07 the partial sale refund is confirmed by VNPAY", approve(partial).path("status").asString().equals("SUCCEEDED") && get("/orders/" + order, buyer).path("status").asString().equals("IN_DELIVERY"));
        // the Buyer pays a second time (a different VNPAY transaction for the same reference): an extra capture of the full order size
        check("RQ07 the second capture is recorded as an extra capture (answered 02, already confirmed) and opens the review", ipn(notice(ref, 150000, "00", "00", tx2, vnTime(java.time.Instant.now()))).body().path("RspCode").asString().equals("02")
            && get("/orders/" + order, buyer).path("payment_review_status").asString().equals("REQUIRED"));
        JsonNode done = post("/operations/orders/" + order + "/payment-review/resolve", support(), of("decision", "REFUND_EXTRA_CAPTURES", "note", "Refund the duplicate payment"));
        String extra = done.path("refunds").valueStream().filter((x) -> x.path("reason_code").asString().equals("EXTRA_CAPTURE")).findFirst().orElseThrow().path("id").asString();
        vnpayAnswers(extra, "00", "00", Map.of());
        JsonNode refunded = approve(extra);
        check("RQ07 VNPAY confirms the refund of the extra capture (150000, the size of the whole order)", refunded.path("status").asString().equals("SUCCEEDED") && refunded.path("amount").asString().equals("150000"));
        check("RQ07 the main sale stays IN_DELIVERY: an extra refund (even with the partial one, 200000 in all) is not a refund of the sale", get("/orders/" + order, buyer).path("status").asString().equals("IN_DELIVERY"));
        check("RQ07 the Seller was not told the order was refunded", get("/me/notifications", seller).valueStream().noneMatch((n) -> n.path("kind").asString().equals("ORDER_REFUNDED")));
        carrier(ship.path("id").asString(), "DELIVERED");
        post("/orders/" + order + "/confirm-receipt", buyer, null);
        JsonNode funds = eventually(() -> get("/seller/funds", seller), n -> n.path("ledger").size() >= 1, 20);
        check("RQ07 the sale completes and the Seller is released exactly once", funds.path("ledger").size() == 1 && sql("select count(*) from seller_fund_ledger where order_id='" + order + "'").equals("1") && get("/orders/" + order, buyer).path("status").asString().equals("COMPLETED"));
    }
}
