package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class SellerWithdrawalsTest extends NexusScenario {
    private JsonNode funds(String token) { return get("/seller/funds", token).path("funds"); }

    private long money(String token, String field) { return Long.parseLong(funds(token).path(field).asString()); }

    private Account sellerWithFunds(String label, int orders) {
        var seller = newSeller(label);
        var buyer = newBuyer(label + "-b");
        for (int i = 0; i < orders; i++) {
            Placed order = paidOrder(seller.token(), buyer.token(), label + "-" + i, 2);
            var ship = handOver(seller.token(), order.id());
            carrier(ship.path("id").asString(), "DELIVERED");
            post("/orders/" + order.id() + "/confirm-receipt", buyer.token(), null);
        }
        long expected = 114000L * orders;
        eventually(() -> get("/seller/funds", seller.token()), n -> Long.parseLong(n.path("funds").path("available").asString()) == expected, 30);
        return seller;
    }

    private Resp withdraw(String token, long amount, String key) { return raw("POST", "/seller/withdrawals", token, of("amount", Long.toString(amount)), key, null); }

    private void scenario(String outcome) { put("/demo/payout-simulator", support(), of("outcome", outcome)); }

    private String ledger(String seller) { return sql("select string_agg(entry_type, ',' order by seq) from seller_fund_ledger where seller_id='" + seller + "'"); }

    @Test
    void aSellerWithdrawsByThemselvesAndRepeatsNeverOverdraw() {
        var seller = sellerWithFunds("w01", 1);
        var buyer = newBuyer("w01-other");
        String key = key();
        Resp first = withdraw(seller.token(), 50000, key);
        check("W01 the withdrawal is made by the Seller alone and is SUCCEEDED through the DEMO simulator (no administrator step)", first.status() == 200 && first.body().path("status").asString().equals("SUCCEEDED")
            && first.body().path("provider").asString().equals("PAYOUT_SIMULATOR") && first.body().path("demo").asBoolean() && first.body().path("notice").asString().contains("MÔ PHỎNG"));
        check("W01 the balances move: available 64000, withdrawn 50000, nothing withdrawing", money(seller.token(), "available") == 64000 && money(seller.token(), "withdrawn") == 50000 && money(seller.token(), "withdrawing") == 0);
        check("W01 the ledger explains it: ORDER_RELEASE, WITHDRAW_HOLD, WITHDRAW_SETTLE", ledger(seller.id()).equals("ORDER_RELEASE,WITHDRAW_HOLD,WITHDRAW_SETTLE"));
        Resp replay = withdraw(seller.token(), 50000, key);
        check("W01 the same key and amount returns the same withdrawal and moves nothing", replay.body().path("id").asString().equals(first.body().path("id").asString()) && money(seller.token(), "available") == 64000 && ledger(seller.id()).equals("ORDER_RELEASE,WITHDRAW_HOLD,WITHDRAW_SETTLE"));
        check("W01 the same key with another amount is a conflict", withdraw(seller.token(), 60000, key).code().equals("IDEMPOTENCY_CONFLICT"));
        check("W01 more than the available balance is refused and moves nothing", withdraw(seller.token(), 70000, key()).code().equals("INSUFFICIENT_FUNDS") && money(seller.token(), "available") == 64000);
        check("W01 invalid amounts are refused (0, below 1.000, above 100.000.000, not a number)", withdraw(seller.token(), 0, key()).status() == 422 && withdraw(seller.token(), 500, key()).status() == 422
            && withdraw(seller.token(), 100_000_001L, key()).status() == 422 && raw("POST", "/seller/withdrawals", seller.token(), of("amount", "12.5"), key(), null).status() == 422);
        check("W01 a request needs an Idempotency-Key", raw("POST", "/seller/withdrawals", seller.token(), of("amount", "5000"), null, null).status() >= 400);
        check("W01 Buyer, Support, Admin and anonymous callers cannot withdraw", withdraw(buyer.token(), 5000, key()).status() == 403 && withdraw(support(), 5000, key()).status() == 403 && withdraw(admin(), 5000, key()).status() == 403
            && raw("POST", "/seller/withdrawals", null, of("amount", "5000"), key(), null).status() == 401);
        check("W01 an unapproved Seller cannot withdraw", withdraw(newUnapprovedSeller("w01-unapproved").token(), 5000, key()).status() == 403);
        check("W01 another Seller sees none of it", get("/seller/withdrawals", newSeller("w01-peer").token()).size() == 0 && get("/seller/withdrawals", seller.token()).size() == 1);
    }

    @Test
    void parallelRequestsNeverReserveTheSameMoneyTwice() throws Exception {
        var seller = sellerWithFunds("w02", 1);
        ExecutorService pool = Executors.newFixedThreadPool(6);
        List<Future<Resp>> calls = new ArrayList<>();
        for (int i = 0; i < 6; i++) calls.add(pool.submit((Callable<Resp>) () -> withdraw(seller.token(), 40000, key())));
        int ok = 0, refused = 0;
        for (var call : calls) { Resp r = call.get(); if (r.status() == 200) ok++; else if (r.code().equals("INSUFFICIENT_FUNDS")) refused++; }
        check("W02 six parallel withdrawals of 40000 against 114000: exactly 2 are made, 4 are refused", ok == 2 && refused == 4);
        check("W02 the balance never goes negative: available 34000, withdrawn 80000", money(seller.token(), "available") == 34000 && money(seller.token(), "withdrawn") == 80000);
        String sameKey = key();
        List<Future<Resp>> same = new ArrayList<>();
        for (int i = 0; i < 5; i++) same.add(pool.submit((Callable<Resp>) () -> withdraw(seller.token(), 10000, sameKey)));
        for (var call : same) call.get();
        pool.shutdown();
        check("W02 five parallel clicks with one key make exactly one withdrawal of 10000", sql("select count(*) from seller_withdrawals where seller_id='" + seller.id() + "' and request_key='" + sameKey + "'").equals("1") && money(seller.token(), "available") == 24000);
        check("W02 the funds row equals its ledger and withdrawing is zero", sql("select available from seller_funds where seller_id='" + seller.id() + "'").equals(sql("select available_after from seller_fund_ledger where seller_id='" + seller.id() + "' order by seq desc limit 1")) && money(seller.token(), "withdrawing") == 0);
    }

    @Test
    void aFailedPayoutReturnsTheMoneyExactlyOnce() {
        var seller = sellerWithFunds("w03", 1);
        try {
            scenario("FAILED");
            Resp r = withdraw(seller.token(), 30000, key());
            check("W03 a declined payout ends FAILED and the money is back in available", r.body().path("status").asString().equals("FAILED") && money(seller.token(), "available") == 114000 && money(seller.token(), "withdrawing") == 0 && money(seller.token(), "withdrawn") == 0);
            check("W03 the ledger shows HOLD then RELEASE once", ledger(seller.id()).equals("ORDER_RELEASE,WITHDRAW_HOLD,WITHDRAW_RELEASE"));
            Resp again = raw("POST", "/demo/withdrawals/" + r.body().path("id").asString() + "/resolve", support(), of("outcome", "FAILED"), null, null);
            check("W03 resolving a final withdrawal again changes nothing", again.status() == 200 && ledger(seller.id()).equals("ORDER_RELEASE,WITHDRAW_HOLD,WITHDRAW_RELEASE") && money(seller.token(), "available") == 114000);
            check("W03 a final withdrawal is immutable in the database", rejected("update seller_withdrawals set status='SUCCEEDED' where id='" + r.body().path("id").asString() + "'"));
        } finally { scenario("SUCCEEDED"); }
    }

    @Test
    void anUnclearPayoutKeepsTheMoneyReservedIsNeverResentAndSettlesOnceWhenVerified() {
        var seller = sellerWithFunds("w04", 1);
        try {
            scenario("UNKNOWN");
            String key = key();
            Resp r = withdraw(seller.token(), 60000, key);
            String id = r.body().path("id").asString();
            check("W04 no answer from the simulator: UNKNOWN, 60000 reserved (withdrawing), not available, not withdrawn", r.body().path("status").asString().equals("UNKNOWN") && money(seller.token(), "withdrawing") == 60000 && money(seller.token(), "available") == 54000 && money(seller.token(), "withdrawn") == 0);
            check("W04 the same request is not sent again and reserves nothing more", withdraw(seller.token(), 60000, key).body().path("id").asString().equals(id) && ledger(seller.id()).equals("ORDER_RELEASE,WITHDRAW_HOLD") && money(seller.token(), "withdrawing") == 60000);
            check("W04 the reserved money cannot be withdrawn by a second request", withdraw(seller.token(), 60000, key()).code().equals("INSUFFICIENT_FUNDS"));
            check("W04 only staff can give the verified answer, a Seller cannot", raw("POST", "/demo/withdrawals/" + id + "/resolve", seller.token(), of("outcome", "SUCCEEDED"), null, null).status() == 403
                && raw("POST", "/demo/withdrawals/" + id + "/resolve", support(), of("outcome", "UNKNOWN"), null, null).status() == 422);
            Resp done = raw("POST", "/demo/withdrawals/" + id + "/resolve", support(), of("outcome", "SUCCEEDED"), null, null);
            check("W04 the verified SUCCEEDED answer settles once: withdrawing 0, withdrawn 60000", done.body().path("status").asString().equals("SUCCEEDED") && money(seller.token(), "withdrawing") == 0 && money(seller.token(), "withdrawn") == 60000 && ledger(seller.id()).equals("ORDER_RELEASE,WITHDRAW_HOLD,WITHDRAW_SETTLE"));
            raw("POST", "/demo/withdrawals/" + id + "/resolve", support(), of("outcome", "FAILED"), null, null);
            check("W04 a later contradictory answer is ignored: still settled once", money(seller.token(), "withdrawn") == 60000 && money(seller.token(), "available") == 54000 && ledger(seller.id()).equals("ORDER_RELEASE,WITHDRAW_HOLD,WITHDRAW_SETTLE"));
            Resp second = withdraw(seller.token(), 20000, key());
            raw("POST", "/demo/withdrawals/" + second.body().path("id").asString() + "/resolve", support(), of("outcome", "FAILED"), null, null);
            check("W04 an unclear withdrawal verified FAILED gives the 20000 back once", money(seller.token(), "available") == 54000 && money(seller.token(), "withdrawing") == 0 && sql("select count(*) from seller_fund_ledger where withdrawal_id='" + second.body().path("id").asString() + "'").equals("2"));
        } finally { scenario("SUCCEEDED"); }
    }

    @Test
    void aRequestThatWasReservedButNeverAnsweredBecomesUnknownAfterARestart() {
        var seller = sellerWithFunds("w05", 1);
        String id = java.util.UUID.randomUUID().toString();
        exec(tpl("""
            insert into seller_withdrawals(id,seller_id,amount,request_key,request_hash,status,created_at) values('{w}','{s}',30000,'crash-{w}',repeat('c',64),'PROCESSING',clock_timestamp()-interval '2 minutes');
            insert into seller_fund_ledger(seller_id,entry_type,amount,withdrawal_id,reference,available_after,withdrawing_after,withdrawn_after) values('{s}','WITHDRAW_HOLD',30000,'{w}','hold:{w}',84000,30000,0);
            update seller_funds set available=84000,withdrawing=30000 where seller_id='{s}'""", "w", id, "s", seller.id()));
        eventually(() -> get("/seller/withdrawals", seller.token()), n -> n.get(0).path("status").asString().equals("UNKNOWN"), 20);
        check("W05 after a restart the unanswered request becomes UNKNOWN, keeps the money reserved and is not resent", money(seller.token(), "withdrawing") == 30000 && money(seller.token(), "available") == 84000 && sql("select count(*) from seller_fund_ledger where withdrawal_id='" + id + "'").equals("1"));
    }

    @Test
    void theSimulatorControlsAreStaffOnlyAndTheSellerNeverTouchesRealMoney() {
        var seller = newSeller("w06");
        check("W06 a Seller or Buyer cannot switch the simulator scenario, staff can", raw("PUT", "/demo/payout-simulator", seller.token(), of("outcome", "FAILED"), null, null).status() == 403
            && raw("PUT", "/demo/payout-simulator", newBuyer("w06-b").token(), of("outcome", "FAILED"), null, null).status() == 403 && raw("PUT", "/demo/payout-simulator", support(), of("outcome", "bogus"), null, null).status() == 422);
        check("W06 only the simulator provider can exist in the database (no bank, no VNPAY)", rejected("insert into seller_withdrawals(seller_id,amount,request_key,request_hash,status,provider) values('" + seller.id() + "',1000,'bank-" + run + "',repeat('d',64),'PROCESSING','VNPAY')"));
    }
}
