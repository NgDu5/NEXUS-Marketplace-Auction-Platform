package com.group04.platform;

import com.group04.platform.support.VnpayScenario;
import java.util.Map;
import org.junit.jupiter.api.Test;

/**
 * What a signed VNPAY notice may do to an ORDER payment. Only a notice for our merchant that says 00/00 with a VNPAY transaction number confirms; only an explicit decline fails; everything else
 * leaves the payment UNKNOWN (the order stays awaiting payment, its stock stays reserved) until a conclusive notice or query. No transaction number is ever made up.
 */
class VnpayNoticeSafetyTest extends VnpayScenario {
    private String paymentStatus(String ref) { return sql("select status from payments where merchant_reference='" + ref + "'"); }

    private String orderStatus(String order) { return sql("select status from orders where id='" + order + "'"); }

    private String releases(String order) {
        return sql("select count(*) from inventory_movements m join inventory_reservations r on r.id=m.reservation_id join order_items i on i.id=r.order_item_id where i.order_id='" + order + "' and m.kind='RELEASE'");
    }

    private Map<String, String> notice(String ref, String code, String status, String transactionNo) { return notice(ref, 150000, code, status, transactionNo, vnTime(java.time.Instant.now())); }

    @Test
    void anInconclusiveSignedNoticeHoldsThePaymentAndNeverFailsIt() {
        String[][] cases = {{"00", "", T + "n01"}, {"00", "XX", T + "n02"}, {"00", "01", T + "n03"}, {"07", "00", T + "n04"}, {"99", "02", T + "n05"}, {"00", "00", ""}};
        int n = 0;
        for (String[] c : cases) {
            Object[] s = orderAwaitingPayment("nn" + (++n));
            String buyer = (String) s[0], order = (String) s[1];
            String ref = startPayment(buyer, order, key()).path("merchant_reference").asString();
            var held = ipn(notice(ref, c[0], c[1], c[2]));
            check("N code " + c[0] + " / status '" + c[1] + "' / transaction '" + c[2] + "' is acknowledged as held, not confirmed", held.status() == 200 && held.body().path("RspCode").asString().equals("00") && held.body().path("Message").asString().contains("held"));
            check("N it leaves the payment UNKNOWN with no transaction number, the order awaiting payment and its stock reserved", paymentStatus(ref).equals("UNKNOWN") && orderStatus(order).equals("AWAITING_PAYMENT") && releases(order).equals("0")
                && sql("select coalesce(provider_transaction_id,'') from payments where merchant_reference='" + ref + "'").isEmpty());
            check("N the return page shows it as awaiting confirmation, never as a failure", call("/integrations/payment/VNPAY/return", notice(ref, c[0], c[1], c[2])).body().path("outcome").asString().equals("AWAITING_CONFIRMATION"));
            if (n == 3) {
                var paid = ipn(notice(ref, "00", "00", T + "n3ok"));
                check("N a later conclusive success still pays the order exactly once", paid.body().path("RspCode").asString().equals("00") && paymentStatus(ref).equals("SUCCEEDED") && orderStatus(order).equals("PAID"));
            }
        }
    }

    @Test
    void onlyAnExplicitDeclineFailsThePayment() {
        Object[] s = orderAwaitingPayment("nd1");
        String buyer = (String) s[0], order = (String) s[1];
        String ref = startPayment(buyer, order, key()).path("merchant_reference").asString();
        check("N a customer cancellation (24 / 02) is answered and fails only this attempt", ipn(notice(ref, "24", "02", "0")).body().path("RspCode").asString().equals("00") && paymentStatus(ref).equals("FAILED") && orderStatus(order).equals("AWAITING_PAYMENT"));
        check("N the return page reports the cancellation", call("/integrations/payment/VNPAY/return", notice(ref, "24", "02", "0")).body().path("outcome").asString().equals("CANCELLED"));
    }

    @Test
    void aSignedNoticeForAnotherMerchantIsRejected() {
        Object[] s = orderAwaitingPayment("nm1");
        String buyer = (String) s[0], order = (String) s[1];
        String ref = startPayment(buyer, order, key()).path("merchant_reference").asString();
        var other = notice(ref, "00", "00", T + "m01");
        other.put("vnp_TmnCode", "OTHERTMN");
        other.put("vnp_SecureHash", vnpay.signParameters(other));
        var none = notice(ref, "00", "00", T + "m02");
        none.remove("vnp_TmnCode");
        none.put("vnp_SecureHash", vnpay.signParameters(none));
        check("N a correctly signed notice naming another merchant (or none) is answered 97 and changes nothing", ipn(other).body().path("RspCode").asString().equals("97") && ipn(none).body().path("RspCode").asString().equals("97")
            && paymentStatus(ref).equals("PENDING") && orderStatus(order).equals("AWAITING_PAYMENT"));
        check("N the return page does not trust it", !call("/integrations/payment/VNPAY/return", other).body().path("valid").asBoolean());
    }
}
