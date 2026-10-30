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

class RoundTwoMoneyTest extends NexusScenario {
    private long balance(String token) { return Long.parseLong(get("/wallet", token).path("balance").asString()); }

    private JsonNode topup(String token, long amount) { return post("/wallet/topups", token, of("amount", Long.toString(amount)), key()); }

    private JsonNode event(String topupId, String outcome) { return post("/demo/wallet-topups/" + topupId + "/events", support(), of("outcome", outcome)); }

    private String dbStatus(String topupId) { return sql("select status from wallet_topups where id='" + topupId + "'"); }

    @Test
    void aLateUnknownNeverRewritesOrMisreportsAFinalTopup() {
        var buyer = newBuyer("r03");
        JsonNode ok = topup(buyer.token(), 200000);
        String okId = ok.path("id").asString();
        event(okId, "SUCCEEDED");
        JsonNode late = event(okId, "UNKNOWN");
        check("R03 UNKNOWN after SUCCEEDED answers with the real status and a terminal effect", late.path("status").asString().equals("SUCCEEDED") && late.path("effect").asString().equals("REPLAY_OR_TERMINAL"), late.toString());
        check("R03 the database is still SUCCEEDED and the balance/ledger moved exactly once", dbStatus(okId).equals("SUCCEEDED") && balance(buyer.token()) == 200000 && sql("select count(*) from wallet_ledger where topup_id='" + okId + "'").equals("1"));
        JsonNode bad = topup(buyer.token(), 50000);
        String badId = bad.path("id").asString();
        event(badId, "FAILED");
        JsonNode lateBad = event(badId, "UNKNOWN");
        check("R03 UNKNOWN after FAILED answers FAILED / terminal and changes nothing", lateBad.path("status").asString().equals("FAILED") && lateBad.path("effect").asString().equals("REPLAY_OR_TERMINAL") && dbStatus(badId).equals("FAILED") && balance(buyer.token()) == 200000);
        JsonNode open = topup(buyer.token(), 70000);
        String openId = open.path("id").asString();
        JsonNode first = event(openId, "UNKNOWN");
        JsonNode again = event(openId, "UNKNOWN");
        check("R03 PENDING -> UNKNOWN is applied once; the repeat is reported as a repeat", first.path("status").asString().equals("UNKNOWN") && first.path("effect").asString().equals("APPLIED") && again.path("status").asString().equals("UNKNOWN") && !again.path("effect").asString().equals("APPLIED") && dbStatus(openId).equals("UNKNOWN"), first + " / " + again);
        JsonNode done = event(openId, "SUCCEEDED");
        check("R03 a verified success after UNKNOWN credits once", done.path("effect").asString().equals("APPLIED") && balance(buyer.token()) == 270000 && event(openId, "UNKNOWN").path("status").asString().equals("SUCCEEDED") && balance(buyer.token()) == 270000);
        JsonNode race = topup(buyer.token(), 90000);
        String raceId = race.path("id").asString();
        List<JsonNode> answers = new ArrayList<>();
        ExecutorService pool = Executors.newFixedThreadPool(6);
        try {
            List<Callable<String>> calls = new ArrayList<>();
            for (String outcome : List.of("SUCCEEDED", "UNKNOWN", "UNKNOWN", "SUCCEEDED", "UNKNOWN", "SUCCEEDED")) calls.add(() -> raw("POST", "/demo/wallet-topups/" + raceId + "/events", support(), of("outcome", outcome), null, null).body().toString());
            for (Future<String> f : pool.invokeAll(calls)) answers.add(tools.jackson.databind.json.JsonMapper.builder().build().readTree(f.get()));
        } catch (Exception e) { throw new AssertionError(e); } finally { pool.shutdownNow(); }
        String finalStatus = dbStatus(raceId);
        long credited = Long.parseLong(sql("select count(*) from wallet_ledger where topup_id='" + raceId + "'"));
        check("R03 a race of success and unknown events ends SUCCEEDED, credited exactly once", finalStatus.equals("SUCCEEDED") && credited == 1 && balance(buyer.token()) == 360000, finalStatus + " credited " + credited);
        check("R03 no answer claims a transition that the stored state contradicts", answers.stream().noneMatch((a) -> a.path("status").asString().equals("UNKNOWN") && a.path("effect").asString().equals("APPLIED") && !finalStatus.equals("SUCCEEDED") && !finalStatus.equals("UNKNOWN")), answers.toString());
        check("R03 balance equals the ledger", sql("select count(*) from wallets w where w.balance<>coalesce((select sum(case entry_type when 'CREDIT' then amount else -amount end) from wallet_ledger l where l.wallet_id=w.id),0)").equals("0"));
    }

    @Test
    void anIdempotencyKeyIsBoundToItsPaymentMethod() {
        var seller = newSeller("r04-seller");
        var buyer = newBuyer("r04");
        JsonNode t = topup(buyer.token(), 1000000);
        event(t.path("id").asString(), "SUCCEEDED");
        var item = product(seller.token(), category(), "r04");
        var order = checkout(buyer.token(), item.id());
        String orderId = order.id();

        String k = key();
        JsonNode viaGateway = post("/orders/" + orderId + "/payments", buyer.token(), of("method", "VNPAY"), k);
        check("R04 the first request (VNPAY) opens one pending attempt", viaGateway.path("status").asString().equals("PENDING"));
        check("R04 the same key and the same method replays the same attempt", post("/orders/" + orderId + "/payments", buyer.token(), of("method", "VNPAY"), k).path("id").asString().equals(viaGateway.path("id").asString()));
        check("R04 a body-less retry of a VNPAY request is still the same VNPAY request", post("/orders/" + orderId + "/payments", buyer.token(), null, k).path("id").asString().equals(viaGateway.path("id").asString()));
        Resp changed = raw("POST", "/orders/" + orderId + "/payments", buyer.token(), of("method", "WALLET"), k, null);
        check("R04 the same key with another method is 409 IDEMPOTENCY_CONFLICT, not the old attempt", changed.status() == 409 && changed.code().equals("IDEMPOTENCY_CONFLICT"), changed.status() + " " + changed.code());
        check("R04 nothing was charged or created by the refused request", balance(buyer.token()) == 1000000 && sql("select count(*) from payments where order_id='" + orderId + "'").equals("1") && sql("select count(*) from wallet_ledger where payment_id in (select id from payments where order_id='" + orderId + "')").equals("0"));
        Resp other = raw("POST", "/orders/" + orderId + "/payments", buyer.token(), of("method", "WALLET"), key(), null);
        check("R04 a NEW key while an attempt is open is refused by the open-attempt rule (no second collection path)", other.status() == 409 && other.code().equals("PAYMENT_UNKNOWN") && balance(buyer.token()) == 1000000, other.status() + " " + other.code());

        var item2 = product(seller.token(), category(), "r04b");
        var order2 = checkout(buyer.token(), item2.id());
        String k2 = key();
        JsonNode viaWallet = post("/orders/" + order2.id() + "/payments", buyer.token(), of("method", "WALLET"), k2);
        long after = balance(buyer.token());
        check("R04 a wallet payment settles at once and debits once", viaWallet.path("status").asString().equals("SUCCEEDED") && after < 1000000);
        check("R04 the same key and method replays the wallet payment without a second debit", post("/orders/" + order2.id() + "/payments", buyer.token(), of("method", "WALLET"), k2).path("id").asString().equals(viaWallet.path("id").asString()) && balance(buyer.token()) == after);
        Resp swapped = raw("POST", "/orders/" + order2.id() + "/payments", buyer.token(), of("method", "VNPAY"), k2, null);
        check("R04 the wallet key reused for VNPAY is 409 IDEMPOTENCY_CONFLICT and creates no gateway collection", swapped.status() == 409 && swapped.code().equals("IDEMPOTENCY_CONFLICT") && sql("select count(*) from payments where order_id='" + order2.id() + "'").equals("1") && balance(buyer.token()) == after);
        check("R04 the ledger and balance still agree", sql("select count(*) from wallets w where w.balance<>coalesce((select sum(case entry_type when 'CREDIT' then amount else -amount end) from wallet_ledger l where l.wallet_id=w.id),0)").equals("0"));
    }

    @Test
    void simulatorModeIsDeclaredByTheServerAndHasNoGatewayToResume() {
        var buyer = newBuyer("r02");
        JsonNode w = get("/wallet", buyer.token());
        check("R02 the wallet declares provider_mode SIMULATED (one vocabulary: SANDBOX | SIMULATED)", w.path("provider_mode").asString().equals("SIMULATED") && w.path("topup_provider").isMissingNode());
        JsonNode t = topup(buyer.token(), 100000);
        check("R02 a simulated top-up carries SIMULATED, no gateway URL, no gateway deadline and is not resumable", t.path("provider_mode").asString().equals("SIMULATED") && t.path("payment_url").isMissingNode() && !t.path("resumable").asBoolean(true) && t.path("expires_at").isMissingNode(), t.toString());
        Resp r = raw("POST", "/wallet/topups/" + t.path("id").asString() + "/resume", buyer.token(), null, null, null);
        check("R02 resume of a simulated top-up is refused with an explanation (no gateway exists)", r.status() == 409 && r.code().equals("TOPUP_NOT_RESUMABLE"), r.status() + " " + r.code());
        check("R02 the buyer cannot confirm their own top-up in any mode", raw("POST", "/demo/wallet-topups/" + t.path("id").asString() + "/events", buyer.token(), of("outcome", "SUCCEEDED"), null, null).status() == 403 && balance(buyer.token()) == 0);
    }
}
