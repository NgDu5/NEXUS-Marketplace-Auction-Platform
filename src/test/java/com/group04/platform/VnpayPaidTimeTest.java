package com.group04.platform;

import com.group04.platform.support.VnpayScenario;
import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

@TestPropertySource(properties = "nexus.auction.payment-window-minutes=1")
class VnpayPaidTimeTest extends VnpayScenario {
    private String reference(JsonNode attempt) { return attempt.path("merchant_reference").asString(); }

    private String paymentField(String ref, String column) { return sql("select coalesce(" + column + "::text,'null') from payments where merchant_reference='" + ref + "'"); }

    private Object[] pending(String label) {
        Object[] s = orderAwaitingPayment(label);
        JsonNode attempt = startPayment((String) s[0], (String) s[1], key());
        return new Object[] {s[0], s[1], reference(attempt), attempt};
    }

    @Test
    void aVerifiedSuccessStoresTheProviderTimeSeparatelyFromTheTimeWeReceivedIt() {
        Object[] s = pending("t01");
        String order = (String) s[1], ref = (String) s[2];
        Instant before = Instant.now();
        String payDate = vnTime(before.minusSeconds(5));
        var r = ipn(notice(ref, 150000, "00", "00", T + "101", payDate));
        check("T01 a signed success IPN with a valid vnp_PayDate is confirmed (00) and the order is paid", r.body().path("RspCode").asString().equals("00") && get("/orders/" + order, (String) s[0]).path("status").asString().equals("PAID"));
        check("T01 provider_paid_at is the provider's Vietnam-time clock converted correctly (within a second of what was sent)", Math.abs(Duration.between(before.minusSeconds(5), Instant.parse(paymentField(ref, "to_char(provider_paid_at at time zone 'UTC','YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"')"))).toSeconds()) <= 1);
        check("T01 the raw provider value is kept for reconciliation and ipn_received_at is a separate, later server time", paymentField(ref, "provider_pay_date_raw").equals(payDate)
            && sql("select (ipn_received_at>provider_paid_at)::text from payments where merchant_reference='" + ref + "'").equals("true"));
        check("T01 paid_on_time is decided from provider_paid_at (before the 24 h deadline)", paymentField(ref, "paid_on_time").equals("true"));
        String stored = paymentField(ref, "provider_paid_at");
        var replay = ipn(notice(ref, 150000, "00", "00", T + "101", payDate));
        check("T01 a replay is answered 02 and changes nothing", replay.body().path("RspCode").asString().equals("02") && paymentField(ref, "provider_paid_at").equals(stored));
        var stale = ipn(notice(ref, 150000, "24", "02", "0", vnTime(Instant.now())));
        check("T01 a later FAILED notice for an already successful attempt is ignored (out of order)", paymentField(ref, "status").equals("SUCCEEDED") && stale.status() == 200);
        check("T01 the database refuses to rewrite the stored provider time", rejected("update payments set provider_paid_at=provider_paid_at+interval '1 hour' where merchant_reference='" + ref + "'"));
    }

    @Test
    void aSuccessWithoutAUsableProviderTimeIsNeverCapturedAndGoesToReconciliation() {
        String[][] cases = {{"missing", null}, {"malformed", "2026-10-23 12:00"}, {"future", vnTime(Instant.now().plus(Duration.ofHours(1)))}, {"utc-as-vietnam", utcTime(Instant.now())}, {"impossible-date", "20261345250000"}};
        int i = 0;
        for (String[] c : cases) {
            Object[] s = pending("t02" + (i++));
            String ref = (String) s[2], order = (String) s[1];
            var r = ipn(notice(ref, 150000, "00", "00", T + "20" + i, c[1]));
            check("T02 " + c[0] + " vnp_PayDate: the IPN is acknowledged but nothing is captured", r.body().path("RspCode").asString().equals("00") && get("/orders/" + order, (String) s[0]).path("status").asString().equals("AWAITING_PAYMENT")
                && sql("select count(*) from payments where merchant_reference='" + ref + "' and status='SUCCEEDED'").equals("0"));
            check("T02 " + c[0] + " vnp_PayDate: the attempt is UNKNOWN (reconciliation), the stock stays held and a trace explains why", paymentField(ref, "status").equals("UNKNOWN") && paymentField(ref, "provider_paid_at").equals("null")
                && sql("select count(*) from audit_logs where action='PAYMENT.CALLBACK_REJECTED' and details like '" + ref + "%PAYDATE_INVALID%'").equals("1"));
        }
    }

    @Test
    void aForgedNoticeNeverTouchesTheTimes() {
        Object[] s = pending("t03");
        String ref = (String) s[2];
        var forged = notice(ref, 150000, "00", "00", T + "301", vnTime(Instant.now()));
        forged.put("vnp_SecureHash", "0".repeat(128));
        check("T03 a bad signature is answered 97 and stores nothing", ipn(forged).body().path("RspCode").asString().equals("97") && paymentField(ref, "provider_paid_at").equals("null") && paymentField(ref, "status").equals("PENDING"));
        var tampered = notice(ref, 150000, "00", "00", T + "302", vnTime(Instant.now()));
        tampered.put("vnp_PayDate", vnTime(Instant.now().minusSeconds(3600)));
        check("T03 changing the date after signing breaks the signature", ipn(tampered).body().path("RspCode").asString().equals("97"));
        var wrongAmount = ipn(notice(ref, 1000, "00", "00", T + "303", vnTime(Instant.now())));
        check("T03 a signed notice for another amount is answered 04 and stores nothing", wrongAmount.body().path("RspCode").asString().equals("04") && paymentField(ref, "provider_paid_at").equals("null"));
    }

    @Test
    void anEarlyNoticeDoesNotTurnALatePaymentIntoAnOnTimeOneAndALateNoticeDoesNotMakeAnOnTimePaymentLate() {
        Object[] early = wonAuctionOrder("t04a");
        String buyer = (String) early[0], order = (String) early[1];
        String ref = reference(startPayment(buyer, order, key()));
        Instant due = Instant.parse(sql("select to_char(payment_due_at at time zone 'UTC','YYYY-MM-DD\"T\"HH24:MI:SS.US\"Z\"') from orders where id='" + order + "'"));
        var r = ipn(notice(ref, 130000, "00", "00", T + "401", vnTime(due.plusSeconds(30))));
        check("T04 an IPN heard BEFORE the deadline with a provider time AFTER it is stored as not on time", r.body().path("RspCode").asString().equals("00") && paymentField(ref, "paid_on_time").equals("false")
            && sql("select (ipn_received_at<o.payment_due_at)::text from payments p join orders o on o.id=p.order_id where p.merchant_reference='" + ref + "'").equals("true"));
        Object[] late = wonAuctionOrder("t04b");
        String order2 = (String) late[1];
        JsonNode attempt = startPayment((String) late[0], order2, key());
        String ref2 = reference(attempt);
        Instant paidAt = Instant.now().plusSeconds(2);
        while (Double.parseDouble(sql("select extract(epoch from payment_due_at-clock_timestamp()) from orders where id='" + order2 + "'")) > -3) sleep(1000);
        var r2 = ipn(notice(ref2, 130000, "00", "00", T + "402", vnTime(paidAt)));
        check("T04 an IPN heard AFTER the deadline whose provider time is BEFORE it is accepted as paid on time (no penalty basis)", r2.body().path("RspCode").asString().equals("00") && paymentField(ref2, "paid_on_time").equals("true")
            && sql("select (ipn_received_at>o.payment_due_at)::text from payments p join orders o on o.id=p.order_id where p.merchant_reference='" + ref2 + "'").equals("true")
            && get("/orders/" + order2, (String) late[0]).path("status").asString().equals("PAID"));
    }
}
