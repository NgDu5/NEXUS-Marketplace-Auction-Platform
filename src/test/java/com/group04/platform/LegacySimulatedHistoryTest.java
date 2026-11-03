package com.group04.platform;

import com.group04.platform.support.VnpayScenario;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/**
 * A database that ran with the old payment simulator still holds simulated attempts and top-ups. In the VNPAY sandbox runtime they are history: they are never turned into money (no fake callback
 * exists any more), they say so, and an open simulated attempt no longer blocks a new payment at the sandbox gateway.
 */
class LegacySimulatedHistoryTest extends VnpayScenario {
    @Test
    void anOpenSimulatedAttemptIsHistoryAndDoesNotBlockTheSandboxGateway() {
        Object[] s = orderAwaitingPayment("lh01");
        String buyer = (String) s[0], order = (String) s[1];
        exec("insert into payments(id,order_id,attempt_number,request_key,request_hash,provider_code,provider_mode,merchant_reference,requested_amount,status,dispatched_at,reconciliation_due_at) values(gen_random_uuid(),'" + order
            + "',1,'legacy-" + run + "',repeat('f',64),'NEXUS_PAYMENT_SIMULATOR','SIMULATED','LEGACY-" + run + "',150000,'PENDING',clock_timestamp(),clock_timestamp()+interval '5 minutes')");
        JsonNode started = post("/orders/" + order + "/payments", buyer, null, key());
        check("LH01 a new payment at the VNPAY sandbox is started although the old simulated attempt is still PENDING", started.path("provider_mode").asString().equals("SANDBOX") && started.path("payment_url").asString().startsWith("https://sandbox.vnpayment.vn/"));
        check("LH01 the old simulated attempt is kept as history, retired locally (FAILED / SIMULATION_RETIRED, still SIMULATED, no money)", sql("select status||'/'||failure_code||'/'||provider_mode from payments where merchant_reference='LEGACY-" + run + "'").equals("FAILED/SIMULATION_RETIRED/SIMULATED")
            && sql("select coalesce(confirmed_amount,0) from payments where merchant_reference='LEGACY-" + run + "'").equals("0"));
        String legacy = sql("select id from payments where merchant_reference='LEGACY-" + run + "'");
        check("LH01 nobody can turn it into a success any more", raw("POST", "/demo/payments/" + legacy + "/events", support(), java.util.Map.of("outcome", "SUCCEEDED"), null, null).code().equals("SIMULATOR_DISABLED")
            && sql("select status from payments where id='" + legacy + "'").equals("FAILED"));
    }

    @Test
    void anOldSimulatedTopupCannotBeResumedAndSaysItIsHistory() {
        var buyer = newBuyer("lh02");
        exec("insert into wallets(user_id) values('" + buyer.id() + "') on conflict do nothing");
        String wallet = sql("select id from wallets where user_id='" + buyer.id() + "'");
        exec("insert into wallet_topups(id,wallet_id,user_id,request_key,request_hash,amount,provider_code,provider_mode,merchant_reference,status,dispatched_at,reconciliation_due_at) values(gen_random_uuid(),'" + wallet + "','" + buyer.id()
            + "','legacy-topup-" + run + "',repeat('f',64),50000,'NEXUS_PAYMENT_SIMULATOR','SIMULATED','NXW-LEGACY-" + run + "','PENDING',clock_timestamp(),clock_timestamp()+interval '5 minutes')");
        String id = sql("select id from wallet_topups where merchant_reference='NXW-LEGACY-" + run + "'");
        Resp resume = raw("POST", "/wallet/topups/" + id + "/resume", buyer.token(), null, null, null);
        check("LH02 resuming it is refused and the message calls it history from the old simulator", resume.status() == 409 && resume.code().equals("TOPUP_NOT_RESUMABLE") && resume.body().path("detail").asString().contains("lịch sử"));
        check("LH02 it is still PENDING: nothing was credited", sql("select status from wallet_topups where id='" + id + "'").equals("PENDING") && get("/wallet", buyer.token()).path("balance").asString().equals("0"));
    }
}
