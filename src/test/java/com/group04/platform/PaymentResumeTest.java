package com.group04.platform;

import com.group04.platform.support.VnpayScenario;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/** Reopening the VNPAY gateway of a pending order attempt is done by the attempt's immutable id: it works whatever Idempotency-Key created the attempt. */
class PaymentResumeTest extends VnpayScenario {
    private Resp resume(String token, String payment) { return raw("POST", "/payments/" + payment + "/resume", token, null, null, null); }

    @Test
    void aPendingAttemptCreatedWithAnyKeyIsResumedAsTheSameAttemptWithTheOriginalWindow() {
        Object[] s = orderAwaitingPayment("rs1");
        String buyer = (String) s[0], order = (String) s[1];
        JsonNode created = startPayment(buyer, order, "api-client-" + run + "-not-the-front-end-convention");
        Map<String, String> first = urlParams(created.path("payment_url").asString());
        Resp again = resume(buyer, created.path("id").asString());
        check("RS1 the buyer resumes by the attempt id, whatever key created it", again.status() == 200, again.status() + " " + again.body());
        Map<String, String> second = urlParams(again.body().path("payment_url").asString());
        check("RS1 it is the same attempt and the same reference", again.body().path("id").asString().equals(created.path("id").asString()) && again.body().path("merchant_reference").asString().equals(created.path("merchant_reference").asString())
            && second.get("vnp_TxnRef").equals(first.get("vnp_TxnRef")) && second.get("vnp_Amount").equals(first.get("vnp_Amount")));
        check("RS1 the creation time and the deadline are the original ones: the window is never extended", second.get("vnp_CreateDate").equals(first.get("vnp_CreateDate")) && second.get("vnp_ExpireDate").equals(first.get("vnp_ExpireDate")));
        check("RS1 the link is freshly signed with the merchant key", second.get("vnp_SecureHash").equals(vnpay.signParameters(second)) && second.get("vnp_TmnCode").equals("NEXUSTST"));
        check("RS1 no second attempt was created", sql("select count(*) from payments where order_id='" + order + "'").equals("1"));
        check("RS1 the same request key still replays the attempt too", startPayment(buyer, order, "api-client-" + run + "-not-the-front-end-convention").path("id").asString().equals(created.path("id").asString()));
    }

    @Test
    void onlyTheBuyerOfThatOrderMayResume() {
        Object[] s = orderAwaitingPayment("rs2");
        String buyer = (String) s[0], order = (String) s[1], seller = (String) s[2];
        String payment = startPayment(buyer, order, key()).path("id").asString();
        String foreign = newBuyer("rs2-foreign").token();
        check("RS2 another Buyer cannot see or reopen it (404)", resume(foreign, payment).status() == 404);
        check("RS2 the Seller is refused (no PAYMENT.START)", resume(seller, payment).status() == 403);
        check("RS2 staff are refused", resume(support(), payment).status() == 403 && resume(admin(), payment).status() == 403);
        check("RS2 no token is refused", raw("POST", "/payments/" + payment + "/resume", null, null, null, null).status() == 401);
        check("RS2 an unknown id is 404", resume(buyer, java.util.UUID.randomUUID().toString()).status() == 404);
        check("RS2 the owner still can", resume(buyer, payment).status() == 200);
    }

    @Test
    void aFinalOrUnderReconciliationAttemptIsNotReopened() {
        Object[] s = orderAwaitingPayment("rs3");
        String buyer = (String) s[0], order = (String) s[1];
        JsonNode created = startPayment(buyer, order, key());
        String id = created.path("id").asString(), ref = created.path("merchant_reference").asString();
        exec("update payments set status='UNKNOWN' where id='" + id + "'");
        Resp unknown = resume(buyer, id);
        check("RS3 an attempt under reconciliation is never reopened (the Buyer may already have paid)", unknown.status() == 409 && unknown.code().equals("PAYMENT_UNDER_RECONCILIATION"), unknown.status() + " " + unknown.code());
        exec("update payments set status='PENDING' where id='" + id + "'");
        check("RS3 the signed IPN pays the order", ipn(notice(ref, 150000, "00", "00", T + "rs3", vnTime(java.time.Instant.now()))).body().path("RspCode").asString().equals("00"));
        Resp paid = resume(buyer, id);
        check("RS3 a paid attempt has nothing left to resume (409 PAYMENT_FINAL)", paid.status() == 409 && paid.code().equals("PAYMENT_FINAL"), paid.status() + " " + paid.code());
    }

    @Test
    void aLegacySimulatedAttemptHasNoGatewayToReopen() {
        Object[] s = orderAwaitingPayment("rs4");
        String buyer = (String) s[0], order = (String) s[1];
        exec("insert into payments(id,order_id,attempt_number,request_key,request_hash,provider_code,provider_mode,merchant_reference,requested_amount,status,dispatched_at,reconciliation_due_at) values(gen_random_uuid(),'" + order
            + "',1,'legacy-" + run + "',repeat('f',64),'NEXUS_PAYMENT_SIMULATOR','SIMULATED','LEGACY-" + run + "',150000,'PENDING',clock_timestamp(),clock_timestamp()+interval '5 minutes')");
        String legacy = sql("select id from payments where order_id='" + order + "'");
        check("RS4 a legacy simulated attempt has no gateway to reopen (404)", resume(buyer, legacy).status() == 404);
    }
}
