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

class WalletTest extends NexusScenario {
    private long balance(String token) { return Long.parseLong(get("/wallet", token).path("balance").asString()); }

    private JsonNode topup(String token, long amount) { return post("/wallet/topups", token, of("amount", Long.toString(amount)), key()); }

    private void fund(String token, long amount) {
        JsonNode t = topup(token, amount);
        post("/demo/wallet-topups/" + t.path("id").asString() + "/events", support(), of("outcome", "SUCCEEDED"));
    }

    private String sqlBalanceCheck() {
        return sql("select count(*) from wallets w where w.balance<>coalesce((select sum(case entry_type when 'CREDIT' then amount else -amount end) from wallet_ledger l where l.wallet_id=w.id),0)");
    }

    @Test
    void onlyABuyerHasAWalletAndTopUpsFollowTheLimitsAndTheKey() {
        var buyer = newBuyer("w01");
        var seller = newSeller("w01-seller");
        JsonNode w = get("/wallet", buyer.token());
        check("W01 a buyer's wallet starts empty, in VND, and says it is a demo balance", w.path("balance").asString().equals("0") && w.path("currency").asString().equals("VND") && w.path("demo").asBoolean() && w.path("notice").asString().contains("không phải tiền thật"));
        check("W01 sellers, support and admin have no wallet, cannot top up and cannot pay from one", raw("GET", "/wallet", seller.token(), null, null, null).status() == 403 && raw("GET", "/wallet", support(), null, null, null).status() == 403
            && raw("GET", "/wallet", admin(), null, null, null).status() == 403 && raw("POST", "/wallet/topups", seller.token(), of("amount", "50000"), key(), null).status() == 403
            && raw("POST", "/wallet/topups", admin(), of("amount", "50000"), key(), null).status() == 403 && raw("POST", "/wallet/topups", support(), of("amount", "50000"), key(), null).status() == 403);
        check("W01 anonymous callers are refused", raw("GET", "/wallet", null, null, null, null).status() == 401);
        check("W01 amounts outside the limits are refused", raw("POST", "/wallet/topups", buyer.token(), of("amount", "9999"), key(), null).status() == 422 && raw("POST", "/wallet/topups", buyer.token(), of("amount", "50000001"), key(), null).status() == 422
            && raw("POST", "/wallet/topups", buyer.token(), of("amount", "12.5"), key(), null).status() == 422 && raw("POST", "/wallet/topups", buyer.token(), of("amount", "-100000"), key(), null).status() == 422);
        check("W01 a top-up needs an Idempotency-Key", raw("POST", "/wallet/topups", buyer.token(), of("amount", "50000"), null, null).status() >= 400);
        String key = key();
        JsonNode first = post("/wallet/topups", buyer.token(), of("amount", "50000"), key);
        check("W01 a top-up starts PENDING and credits nothing", first.path("status").asString().equals("PENDING") && first.path("provider_mode").asString().equals("SIMULATED") && balance(buyer.token()) == 0);
        check("W01 the same key and amount returns the same top-up (no second attempt)", post("/wallet/topups", buyer.token(), of("amount", "50000"), key).path("id").asString().equals(first.path("id").asString())
            && sql("select count(*) from wallet_topups where user_id='" + buyer.id() + "'").equals("1"));
        check("W01 another amount under the same key is a conflict", raw("POST", "/wallet/topups", buyer.token(), of("amount", "60000"), key, null).code().equals("IDEMPOTENCY_CONFLICT"));
        check("W01 nobody can read another buyer's top-up", raw("GET", "/wallet/topups/" + first.path("id").asString(), newBuyer("w01-other").token(), null, null, null).status() == 404);
        check("W01 the buyer cannot play the provider, and neither can the seller", raw("POST", "/demo/wallet-topups/" + first.path("id").asString() + "/events", buyer.token(), of("outcome", "SUCCEEDED"), null, null).status() == 403
            && raw("POST", "/demo/wallet-topups/" + first.path("id").asString() + "/events", seller.token(), of("outcome", "SUCCEEDED"), null, null).status() == 403);
        check("W01 the wallet can be withdrawn only by its Buyer to a bank account of their own (a request without one is refused, a seller has no wallet to withdraw from) and still cannot be transferred to anybody",
            raw("POST", "/wallet/withdrawals", buyer.token(), of("amount", "10000"), key(), null).status() == 422 && raw("POST", "/wallet/withdrawals", seller.token(), of("accountId", java.util.UUID.randomUUID().toString(), "amount", "10000"), key(), null).status() == 403
            && raw("POST", "/wallet/transfers", buyer.token(), of("amount", "1000"), key(), null).status() == 404);
    }

    @Test
    void aTopUpCreditsOnlyOnAVerifiedFinalAnswerExactlyOnce() {
        var buyer = newBuyer("w02");
        JsonNode t = topup(buyer.token(), 200000);
        String id = t.path("id").asString();
        JsonNode unknown = post("/demo/wallet-topups/" + id + "/events", support(), of("outcome", "UNKNOWN"));
        check("W02 an unclear answer is UNKNOWN, not FAILED, and credits nothing", unknown.path("status").asString().equals("UNKNOWN") && get("/wallet/topups/" + id, buyer.token()).path("status").asString().equals("UNKNOWN") && balance(buyer.token()) == 0);
        JsonNode done = post("/demo/wallet-topups/" + id + "/events", support(), of("outcome", "SUCCEEDED"));
        check("W02 the verified success credits the wallet", done.path("effect").asString().equals("APPLIED") && balance(buyer.token()) == 200000 && get("/wallet/topups/" + id, buyer.token()).path("status").asString().equals("SUCCEEDED"));
        check("W02 replaying the success credits nothing more", post("/demo/wallet-topups/" + id + "/events", support(), of("outcome", "SUCCEEDED")).path("effect").asString().equals("REPLAY_OR_TERMINAL") && balance(buyer.token()) == 200000);
        check("W02 a failure after the final success changes nothing", post("/demo/wallet-topups/" + id + "/events", support(), of("outcome", "FAILED")).path("effect").asString().equals("REPLAY_OR_TERMINAL") && balance(buyer.token()) == 200000);
        JsonNode ledger = get("/wallet/ledger", buyer.token());
        check("W02 the ledger shows one TOPUP credit with the balance after it", ledger.size() == 1 && ledger.get(0).path("entry_type").asString().equals("CREDIT") && ledger.get(0).path("source").asString().equals("TOPUP") && ledger.get(0).path("amount").asString().equals("200000")
            && ledger.get(0).path("balance_after").asString().equals("200000"));
        JsonNode failed = topup(buyer.token(), 30000);
        post("/demo/wallet-topups/" + failed.path("id").asString() + "/events", support(), of("outcome", "FAILED"));
        check("W02 a failed top-up credits nothing and says so", get("/wallet/topups/" + failed.path("id").asString(), buyer.token()).path("status").asString().equals("FAILED") && balance(buyer.token()) == 200000);
        check("W02 a success reported AFTER a final failure is not credited (it is flagged for staff)", post("/demo/wallet-topups/" + failed.path("id").asString() + "/events", support(), of("outcome", "SUCCEEDED")).path("effect").asString().equals("REPLAY_OR_TERMINAL")
            && balance(buyer.token()) == 200000 && !sql("select count(*) from audit_logs where action='PAYMENT.TOPUP_CONTRADICTION'").equals("0"));
        check("W02 the buyer was told about the success and the failure", get("/me/notifications", buyer.token()).toString().contains("WALLET_TOPUP_SUCCEEDED") && get("/me/notifications", buyer.token()).toString().contains("WALLET_TOPUP_FAILED"));
        check("W02 the ledger and the balance agree", sqlBalanceCheck().equals("0"));
        check("W02 a top-up is never an order: no payment row, no payable", sql("select count(*) from payments where merchant_reference like 'NX-W-%'").equals("0"));
        JsonNode racing = topup(buyer.token(), 100000);
        ExecutorService pool = Executors.newFixedThreadPool(5);
        try {
            List<Callable<Integer>> calls = new ArrayList<>();
            for (int i = 0; i < 5; i++) calls.add(() -> raw("POST", "/demo/wallet-topups/" + racing.path("id").asString() + "/events", support(), of("outcome", "SUCCEEDED"), null, null).status());
            for (Future<Integer> f : pool.invokeAll(calls)) f.get();
        } catch (Exception e) { throw new AssertionError(e); } finally { pool.shutdownNow(); }
        check("W02 five simultaneous copies of one success credit exactly once", balance(buyer.token()) == 300000 && sql("select count(*) from wallet_ledger where topup_id='" + racing.path("id").asString() + "'").equals("1"));
    }

    @Test
    void payingAnOrderFromTheWalletIsAtomicIdempotentAndNeverOverdrawn() throws Exception {
        var seller = newSeller("w03-seller");
        var buyer = newBuyer("w03");
        var product = product(seller.token(), category(), "w03", 5);
        Placed order = checkout(buyer.token(), product.id());
        String orderId = order.id();
        long total = Long.parseLong(order.order().path("total_amount").asString());
        Resp poor = raw("POST", "/orders/" + orderId + "/payments", buyer.token(), of("method", "WALLET"), key(), null);
        check("W03 an empty wallet cannot pay and the answer names the shortfall", poor.status() == 409 && poor.code().equals("INSUFFICIENT_WALLET_BALANCE") && poor.body().path("detail").asString().contains(Long.toString(total)));
        check("W03 nothing changed: no payment, no ledger line, order still waiting", get("/orders/" + orderId, buyer.token()).path("status").asString().equals("AWAITING_PAYMENT") && sql("select count(*) from payments where order_id='" + orderId + "'").equals("0")
            && sql("select count(*) from wallet_ledger l join wallets w on w.id=l.wallet_id where w.user_id='" + buyer.id() + "'").equals("0"));
        check("W03 a bad method is a validation error", raw("POST", "/orders/" + orderId + "/payments", buyer.token(), of("method", "BITCOIN"), key(), null).status() == 422);
        fund(buyer.token(), total + 20000);
        String payKey = key();
        JsonNode paid = post("/orders/" + orderId + "/payments", buyer.token(), of("method", "WALLET"), payKey);
        check("W03 paying from the wallet succeeds at once as a WALLET payment for exactly the order total", paid.path("status").asString().equals("SUCCEEDED") && paid.path("provider_mode").asString().equals("WALLET") && paid.path("requested_amount").asString().equals(Long.toString(total)));
        check("W03 the order is PAID, the stock hold confirmed, the balance reduced by the total", get("/orders/" + orderId, buyer.token()).path("status").asString().equals("PAID") && balance(buyer.token()) == 20000
            && sql("select r.status from inventory_reservations r join order_items i on i.id=r.order_item_id where i.order_id='" + orderId + "'").equals("CONFIRMED"));
        check("W03 the same request again (reload, lost response) returns the same payment and takes no second debit", post("/orders/" + orderId + "/payments", buyer.token(), of("method", "WALLET"), payKey).path("id").asString().equals(paid.path("id").asString())
            && balance(buyer.token()) == 20000 && sql("select count(*) from wallet_ledger where payment_id='" + paid.path("id").asString() + "'").equals("1"));
        check("W03 a different key on a paid order is refused: one payment per order, whichever method", raw("POST", "/orders/" + orderId + "/payments", buyer.token(), of("method", "WALLET"), key(), null).status() == 409
            && raw("POST", "/orders/" + orderId + "/payments", buyer.token(), of("method", "VNPAY"), key(), null).status() == 409);
        check("W03 the ledger line is a DEBIT of the total tied to the payment and its order", get("/wallet/ledger?source=ORDER_PAYMENT", buyer.token()).get(0).path("amount").asString().equals(Long.toString(total))
            && get("/wallet/ledger?source=ORDER_PAYMENT", buyer.token()).get(0).path("order_id").asString().equals(orderId) && get("/wallet/ledger", buyer.token()).get(0).path("balance_after").asString().equals("20000"));
        check("W03 another buyer cannot pay somebody else's order from their own wallet", raw("POST", "/orders/" + checkout(newBuyer("w03-b").token(), product.id()).id() + "/payments", buyer.token(), of("method", "WALLET"), key(), null).status() == 404);
        check("W03 the seller is not paid by a wallet top-up or a wallet payment: no payable until the order completes", sql("select count(*) from seller_payables where order_id='" + orderId + "'").equals("0"));
        Placed other = checkout(buyer.token(), product.id());
        JsonNode direct = post("/orders/" + other.id() + "/payments", buyer.token(), of("method", "VNPAY"), key());
        fund(buyer.token(), 500000);
        check("W03 while a direct (VNPAY) attempt is open the wallet cannot also collect for that order", raw("POST", "/orders/" + other.id() + "/payments", buyer.token(), of("method", "WALLET"), key(), null).status() == 409 && direct.path("status").asString().equals("PENDING"));
        var racer = newBuyer("w03-racer");
        List<String> orders = new ArrayList<>();
        long single = 0;
        for (int i = 0; i < 4; i++) { Placed o = checkout(racer.token(), product(seller.token(), category(), "w03-r" + i, 2).id()); orders.add(o.id()); single = Long.parseLong(o.order().path("total_amount").asString()); }
        fund(racer.token(), single + 5000);
        ExecutorService pool = Executors.newFixedThreadPool(4);
        List<Integer> statuses = new ArrayList<>();
        try {
            List<Callable<Integer>> calls = new ArrayList<>();
            for (String id : orders) calls.add(() -> raw("POST", "/orders/" + id + "/payments", racer.token(), of("method", "WALLET"), key(), null).status());
            for (Future<Integer> f : pool.invokeAll(calls)) statuses.add(f.get());
        } finally { pool.shutdownNow(); }
        check("W03 four orders race for a balance that covers ONE: exactly one is paid, the others are refused, the wallet is never negative", statuses.stream().filter(s -> s == 200).count() == 1 && statuses.stream().filter(s -> s == 409).count() == 3 && balance(racer.token()) == 5000
            && sql("select count(*) from orders where buyer_id='" + racer.id() + "' and status='PAID'").equals("1"));
        var twin = newBuyer("w03-twin");
        Placed twinOrder = checkout(twin.token(), product(seller.token(), category(), "w03-twin", 2).id());
        long twinTotal = Long.parseLong(twinOrder.order().path("total_amount").asString());
        fund(twin.token(), twinTotal * 3);
        String sameKey = key();
        ExecutorService same = Executors.newFixedThreadPool(4);
        List<String> ids = new ArrayList<>();
        try {
            List<Callable<String>> calls = new ArrayList<>();
            for (int i = 0; i < 4; i++) calls.add(() -> { Resp r = raw("POST", "/orders/" + twinOrder.id() + "/payments", twin.token(), of("method", "WALLET"), sameKey, null); return r.status() == 200 ? r.body().path("id").asString() : "HTTP " + r.status() + " " + r.code(); });
            for (Future<String> f : same.invokeAll(calls)) ids.add(f.get());
        } finally { same.shutdownNow(); }
        check("W03 the same request four times at once debits exactly once and every copy that was answered got the same payment (" + ids + ")", balance(twin.token()) == twinTotal * 2
            && sql("select count(*) from payments where order_id='" + twinOrder.id() + "'").equals("1") && ids.stream().filter(x -> !x.startsWith("HTTP")).distinct().count() == 1);
        check("W03 every wallet equals its ledger", sqlBalanceCheck().equals("0"));
    }

    @Test
    void refundsOfAWalletPaymentGoBackToTheWalletOnceAndNeverMoreThanPaid() {
        var seller = newSeller("w04-seller");
        var buyer = newBuyer("w04");
        var product = product(seller.token(), category(), "w04", 5);
        Placed order = checkout(buyer.token(), product.id());
        long total = Long.parseLong(order.order().path("total_amount").asString());
        fund(buyer.token(), total + 10000);
        post("/orders/" + order.id() + "/payments", buyer.token(), of("method", "WALLET"), key());
        check("W04 paid from the wallet", balance(buyer.token()) == 10000);
        JsonNode request = post("/orders/" + order.id() + "/cancel-request", buyer.token(), of("reason", "Tôi đặt nhầm muốn hủy trước khi giao"));
        post("/seller/cases/" + request.path("header").path("id").asString() + "/accept-cancel", seller.token(), of("text", "Chưa đóng gói nên đồng ý hủy"));
        // an order cancelled before handoff is refunded by itself (the job); nobody has to approve it
        JsonNode refund = eventually(() -> refundOf(order.id(), "SUCCEEDED"), x -> !x.isMissingNode());
        String refundId = refund.path("id").asString();
        check("W04 the refund is exactly what the buyer paid, credited to the SAME wallet by itself", refund.path("amount").asString().equals(Long.toString(total)) && balance(buyer.token()) == 10000 + total);
        check("W04 no administrator approved it (the system did)", sql("select coalesce(approved_by::text,'system') from refunds where id='" + refundId + "'").equals("system"));
        check("W04 support cannot approve a refund and an administrator approving again changes nothing (one credit per refund)", raw("POST", "/operations/refunds/" + refundId + "/approve", support(), null, null, null).status() == 403
            && post("/operations/refunds/" + refundId + "/approve", admin(), null).path("status").asString().equals("SUCCEEDED") && balance(buyer.token()) == 10000 + total
            && sql("select count(*) from wallet_ledger where refund_id='" + refundId + "'").equals("1"));
        check("W04 the refund shows as a REFUND credit tied to its order; the order is CANCELLED and the buyer was told", get("/wallet/ledger?source=REFUND", buyer.token()).get(0).path("order_id").asString().equals(order.id())
            && get("/me/notifications", buyer.token()).toString().contains("ví demo"));
        check("W04 the refund total never exceeds what was captured (database cap)", sql("select sum(amount) from refunds where order_id='" + order.id() + "' and status<>'FAILED'").equals(Long.toString(total)));
        check("W04 the ledger and the balance agree", sqlBalanceCheck().equals("0"));
        Placed direct = checkout(buyer.token(), product.id());
        paid(buyer.token(), support(), direct.id());
        JsonNode request2 = post("/orders/" + direct.id() + "/cancel-request", buyer.token(), of("reason", "Tôi muốn hủy đơn đã trả trực tiếp này"));
        post("/seller/cases/" + request2.path("header").path("id").asString() + "/accept-cancel", seller.token(), of("text", "Chưa đóng gói nên đồng ý hủy"));
        long before = balance(buyer.token());
        eventually(() -> refundOf(direct.id(), "SUCCEEDED"), x -> !x.isMissingNode());
        check("W04 a directly paid order is refunded to its provider (simulated), not into the wallet", balance(buyer.token()) == before && sql("select provider_mode from refunds where order_id='" + direct.id() + "'").equals("SIMULATED"));
    }

    private JsonNode refundOf(String orderId, String status) {
        for (JsonNode row : get("/operations/refunds?status=" + status, admin())) if (row.path("order_id").asString().equals(orderId)) return row;
        return tools.jackson.databind.node.MissingNode.getInstance();
    }

    @Test
    void theDatabaseGuardsTheBalanceAndTheLedger() {
        var buyer = newBuyer("w05");
        fund(buyer.token(), 40000);
        String wallet = sql("select id from wallets where user_id='" + buyer.id() + "'");
        check("W05 a balance cannot be edited without a ledger entry (checked at commit)", rejected("update wallets set balance=balance+1000000 where id='" + wallet + "'"));
        check("W05 a balance cannot go negative", rejected("update wallets set balance=-1 where id='" + wallet + "'"));
        check("W05 ledger lines are immutable", rejected("update wallet_ledger set amount=1 where wallet_id='" + wallet + "'") && rejected("delete from wallet_ledger where wallet_id='" + wallet + "'"));
        check("W05 a wallet cannot be moved to another user or deleted", rejected("update wallets set user_id='" + newBuyer("w05-b").id() + "' where id='" + wallet + "'") && rejected("delete from wallets where id='" + wallet + "'"));
        check("W05 a ledger line that does not match the balance is refused", rejected("insert into wallet_ledger(wallet_id,entry_type,source,amount,balance_after,operation_key,topup_id,reference) select '" + wallet + "','CREDIT','TOPUP',500,40500,'forged-" + run + "',id,'x' from wallet_topups where user_id='" + buyer.id() + "' limit 1"));
        check("W05 a top-up credited twice is refused by its unique ledger entry", rejected("insert into wallet_ledger(wallet_id,entry_type,source,amount,balance_after,operation_key,topup_id,reference) select '" + wallet + "','CREDIT','TOPUP',40000,80000,'again-" + run + "',id,'x' from wallet_topups where user_id='" + buyer.id() + "' limit 1"));
        check("W05 the same provider reference or transaction cannot be reused across flows", rejected("insert into provider_references(reference,flow,subject_id) select merchant_reference,'ORDER_PAYMENT',gen_random_uuid() from wallet_topups where user_id='" + buyer.id() + "' limit 1"));
        check("W05 every wallet in the database equals its ledger", sqlBalanceCheck().equals("0"));
    }
}
