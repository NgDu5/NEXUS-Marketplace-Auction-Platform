package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.VnpayScenario;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;

/** With nexus.payment.vnpay.confirm-on-return a VNPAY-signed SUCCESS return settles the payment at once, through the same checks as the IPN; nothing else does. */
@TestPropertySource(properties = "nexus.payment.vnpay.confirm-on-return=true")
class VnpayConfirmOnReturnTest extends VnpayScenario {
    private String paymentStatus(String ref) { return sql("select status from payments where merchant_reference='" + ref + "'"); }

    private long balance(String token) { return Long.parseLong(get("/wallet", token).path("balance").asString()); }

    @Test
    void aSignedSuccessReturnPaysTheOrderAndTheLaterIpnIsAReplay() {
        Object[] s = orderAwaitingPayment("cr1");
        String buyer = (String) s[0], order = (String) s[1];
        String ref = startPayment(buyer, order, key()).path("merchant_reference").asString();
        var amountMismatch = call("/integrations/payment/VNPAY/return", notice(ref, 1000, "00", "00", T + "cr1a", vnTime(java.time.Instant.now())));
        check("CR a return for another amount settles nothing", paymentStatus(ref).equals("PENDING") && !amountMismatch.body().path("order_status").asString().equals("PAID"));
        call("/integrations/payment/VNPAY/return", notice(ref, 150000, "24", "02", "0", vnTime(java.time.Instant.now())));
        call("/integrations/payment/VNPAY/return", notice(ref, 150000, "00", "01", T + "cr1b", vnTime(java.time.Instant.now())));
        call("/integrations/payment/VNPAY/return", notice(ref, 150000, "00", "00", "", vnTime(java.time.Instant.now())));
        check("CR a cancellation, an incomplete or a transaction-less return does not pay either", !paymentStatus(ref).equals("SUCCEEDED") && sql("select status from orders where id='" + order + "'").equals("AWAITING_PAYMENT"));
        var tampered = notice(ref, 150000, "00", "00", T + "cr1c", vnTime(java.time.Instant.now()));
        tampered.put("vnp_Amount", "100");
        check("CR a return with a broken signature is invalid and settles nothing", !call("/integrations/payment/VNPAY/return", tampered).body().path("valid").asBoolean() && paymentStatus(ref).equals("PENDING"));
        var ok = call("/integrations/payment/VNPAY/return", notice(ref, 150000, "00", "00", T + "cr1d", vnTime(java.time.Instant.now())));
        check("CR the signed success return pays the order at once", ok.body().path("order_status").asString().equals("PAID") && paymentStatus(ref).equals("SUCCEEDED") && sql("select status from orders where id='" + order + "'").equals("PAID"));
        check("CR the IPN that follows is a replay and changes nothing", ipn(notice(ref, 150000, "00", "00", T + "cr1d", vnTime(java.time.Instant.now()))).body().path("RspCode").asString().equals("02")
            && sql("select count(*) from payments where order_id='" + order + "' and status='SUCCEEDED'").equals("1"));
        call("/integrations/payment/VNPAY/return", notice(ref, 150000, "00", "00", T + "cr1d", vnTime(java.time.Instant.now())));
        check("CR the same return again changes nothing and opens no review", sql("select payment_review_status from orders where id='" + order + "'").equals("NONE"));
    }

    @Test
    void aSignedSuccessReturnCreditsTheWalletExactlyOnce() {
        var buyer = newBuyer("cr2");
        String ref = post("/wallet/topups", buyer.token(), of("amount", "50000"), key()).path("merchant_reference").asString();
        var back = call("/integrations/payment/VNPAY/return", notice(ref, 50000, "00", "00", T + "cr2a", vnTime(java.time.Instant.now())));
        check("CR the top-up is credited when the buyer comes back", back.body().path("outcome").asString().equals("CREDITED") && balance(buyer.token()) == 50000);
        call("/integrations/payment/VNPAY/return", notice(ref, 50000, "00", "00", T + "cr2a", vnTime(java.time.Instant.now())));
        check("CR returning again, or the IPN afterwards, never credits twice", ipn(notice(ref, 50000, "00", "00", T + "cr2a", vnTime(java.time.Instant.now()))).body().path("RspCode").asString().equals("02") && balance(buyer.token()) == 50000);
        String other = post("/wallet/topups", buyer.token(), of("amount", "60000"), key()).path("merchant_reference").asString();
        call("/integrations/payment/VNPAY/return", notice(other, 1000, "00", "00", T + "cr2b", vnTime(java.time.Instant.now())));
        check("CR a return for another amount credits nothing", balance(buyer.token()) == 50000);
    }
}
