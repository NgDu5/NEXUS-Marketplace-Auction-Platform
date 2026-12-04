package com.group04.platform;

import com.group04.platform.support.VnpayScenario;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

@TestPropertySource(properties = {"nexus.payment.provider=vnpay", "nexus.payment.vnpay.tmn-code=NEXUSTST", "nexus.payment.vnpay.hash-secret=unit-test-only-vnpay-secret-0123456789abcdef",
    "nexus.payment.vnpay.return-url=http://localhost:5173/#/payment-return"})
class ProviderQueryClassificationTest extends VnpayScenario {
    private void answer(String ref, String code, String status, Map<String, String> overrides) {
        QUERY_ANSWERS.put(ref, request -> {
            var m = new HashMap<String, String>();
            m.put("vnp_ResponseId", "r" + ref); m.put("vnp_Command", "querydr"); m.put("vnp_ResponseCode", code); m.put("vnp_Message", "answer"); m.put("vnp_TmnCode", "NEXUSTST"); m.put("vnp_TxnRef", ref);
            m.put("vnp_Amount", "15000000"); m.put("vnp_BankCode", "NCB"); m.put("vnp_PayDate", vnTime(java.time.Instant.now())); m.put("vnp_TransactionNo", T + ref.substring(ref.length() - 6)); m.put("vnp_TransactionType", "01");
            m.put("vnp_TransactionStatus", status); m.put("vnp_OrderInfo", "Thanh toan don"); m.put("vnp_PromotionCode", ""); m.put("vnp_PromotionAmount", "");
            overrides.forEach((k, v) -> { if (v == null) m.remove(k); else m.put(k, v); });
            return m;
        });
    }

    private String[] reconcile(String label, String code, String status, Map<String, String> overrides) {
        Object[] s = orderAwaitingPayment(label);
        String buyer = (String) s[0], order = (String) s[1];
        JsonNode attempt = startPayment(buyer, order, key());
        String ref = attempt.path("merchant_reference").asString();
        answer(ref, code, status, overrides);
        exec("update payments set reconciliation_due_at=clock_timestamp()-interval '1 second' where merchant_reference='" + ref + "'");
        eventually(() -> get("/orders/" + order, buyer), x -> !sql("select status from payments where merchant_reference='" + ref + "'").equals("PENDING"), 40);
        return new String[] {sql("select status from payments where merchant_reference='" + ref + "'"), sql("select status from orders where id='" + order + "'"),
            sql("select count(*) from inventory_movements m join inventory_reservations r on r.id=m.reservation_id join order_items i on i.id=r.order_item_id where i.order_id='" + order + "' and m.kind='RELEASE'")};
    }

    private void unknown(String label, String code, String status, Map<String, String> overrides, String why) {
        String[] r = reconcile(label, code, status, overrides);
        check("Q " + why + " stays UNKNOWN: the order is awaiting payment and its stock was not released (no cancel, no release)", r[0].equals("UNKNOWN") && r[1].equals("AWAITING_PAYMENT") && r[2].equals("0"));
    }

    @Test
    void onlyAnExplicitDeclineOrNoSuchTransactionIsAFailure() {
        String[] notFound = reconcile("q01", "91", "", Map.of());
        check("Q 'no such transaction' after the window is a definite FAILURE; the order can be paid again", notFound[0].equals("FAILED") && notFound[1].equals("AWAITING_PAYMENT"));
        String[] declined = reconcile("q02", "00", "02", Map.of());
        check("Q a transaction status 02 (error/declined) is a definite FAILURE", declined[0].equals("FAILED") && declined[1].equals("AWAITING_PAYMENT"));
    }

    @Test
    void anythingNotClearlySuccessOrFailureStaysUnknown() {
        unknown("q10", "00", "", Map.of(), "an EMPTY transaction status");
        unknown("q11", "00", "XX", Map.of(), "an UNRECOGNIZED transaction status");
        unknown("q12", "00", "01", Map.of(), "an INCOMPLETE transaction (01: the Buyer may still pay)");
        unknown("q13", "00", "04", Map.of(), "a REVERSED transaction (04)");
        unknown("q14", "00", "05", Map.of(), "a refund-in-progress status (05)");
        unknown("q15", "00", "07", Map.of(), "a SUSPECTED FRAUD status (07)");
        unknown("q16", "00", "09", Map.of(), "a refund-rejected status (09)");
        unknown("q17", "99", "02", Map.of(), "an unexpected response code with a failure status");
        unknown("q18", "94", "", Map.of(), "a duplicate-request response code");
    }

    @Test
    void anAnswerAboutAnotherMerchantTransactionOrAmountIsNeverBelieved() {
        String[] merchant = reconcile("q20", "00", "00", Map.of("vnp_TmnCode", "OTHERTMN"));
        check("Q a 'captured' answer signed for ANOTHER merchant code is not believed: UNKNOWN, nothing confirmed", merchant[0].equals("UNKNOWN") && merchant[1].equals("AWAITING_PAYMENT"));
        Map<String, String> noRef = new HashMap<>();
        noRef.put("vnp_TxnRef", null);
        String[] missingRef = reconcile("q21", "00", "00", noRef);
        check("Q a 'captured' answer WITHOUT the transaction reference is not believed", missingRef[0].equals("UNKNOWN") && missingRef[1].equals("AWAITING_PAYMENT"));
        String[] otherRef = reconcile("q22", "00", "00", Map.of("vnp_TxnRef", "NXPSOMEBODYELSE0000000000000000"));
        check("Q a 'captured' answer about ANOTHER transaction is not believed", otherRef[0].equals("UNKNOWN") && otherRef[1].equals("AWAITING_PAYMENT"));
        String[] amount = reconcile("q23", "00", "00", Map.of("vnp_Amount", "100000"));
        check("Q a 'captured' answer for a DIFFERENT amount confirms nothing", amount[0].equals("UNKNOWN") && amount[1].equals("AWAITING_PAYMENT"));
        String[] garbage = reconcile("q24", "00", "00", Map.of("vnp_Amount", "abc"));
        check("Q a malformed amount is not believed", garbage[0].equals("UNKNOWN") && garbage[1].equals("AWAITING_PAYMENT"));
        String[] notNegative = reconcile("q25", "00", "00", Map.of("vnp_Amount", "-15000000"));
        check("Q a negative amount is not believed", notNegative[0].equals("UNKNOWN") && notNegative[1].equals("AWAITING_PAYMENT"));
        check("Q the clear success still works: status 00 for this merchant, reference and amount settles the order", List.of(reconcile("q26", "00", "00", Map.of())).get(0).equals("SUCCEEDED"));
    }

    @Test
    void aPaymentQueryNeverAcceptsARefundTypedAnswerOrOneWithoutTransactionIdentity() {
        unknown("q30", "00", "00", Map.of("vnp_TransactionType", "02"), "a full-REFUND typed (02) answer with status 00 (it is not a payment)");
        unknown("q31", "00", "00", Map.of("vnp_TransactionType", "03"), "a partial-REFUND typed (03) answer with status 00 (it is not a payment)");
        Map<String, String> noType = new HashMap<>();
        noType.put("vnp_TransactionType", null);
        unknown("q32", "00", "00", noType, "an answer without a transaction type");
        unknown("q33", "00", "00", Map.of("vnp_TransactionNo", ""), "a captured answer without a VNPAY transaction number (no identity to record)");
        check("Q type 01 with a transaction number is the only capture", reconcile("q34", "00", "00", Map.of("vnp_TransactionType", "01"))[0].equals("SUCCEEDED"));
    }
}
