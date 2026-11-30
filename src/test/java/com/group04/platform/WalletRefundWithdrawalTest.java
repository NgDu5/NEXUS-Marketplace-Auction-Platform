package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.VnpayScenario;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

/**
 * A refund of money collected at VNPAY goes to the Buyer's wallet (the default destination), and the Buyer can take the wallet out to a linked bank account. The bank is a simulator (no real money), but the
 * withdrawal around it is real: the money leaves the balance when it is requested, the transfer goes out after a few seconds, a refusal gives the money back once, an unanswered transfer stays held and is asked
 * about again, and a repeated request is the same withdrawal.
 */
@TestPropertySource(properties = {"nexus.refund.destination=WALLET"})
class WalletRefundWithdrawalTest extends VnpayScenario {
    private static int seq;

    private String adminId() { return sql("select id from users where email='admin@nexus-demo.invalid'"); }

    /** An order paid at the VNPAY sandbox through a signed IPN. Returns {order id, payment reference, buyer token}. */
    private String[] paidOrder(String label) {
        Object[] s = orderAwaitingPayment(label);
        String buyer = (String) s[0], order = (String) s[1];
        String ref = startPayment(buyer, order, key()).path("merchant_reference").asString();
        String tx = T + "8" + (++seq) + "00";
        var answer = ipn(notice(ref, 150000, "00", "00", tx, vnTime(java.time.Instant.now())));
        check(label + " the signed IPN pays the order", answer.body().path("RspCode").asString().equals("00"), answer.body().toString());
        return new String[] {order, ref, buyer};
    }

    private String refundOf(String order, long amount) {
        exec("insert into refunds(order_id,payment_id,amount,reason_code,status,request_key) select '" + order + "',id," + amount + ",'COMPLAINT','REQUESTED','ww-" + run + "-" + (++seq) + "' from payments where order_id='" + order + "' and status='SUCCEEDED'");
        return sql("select id from refunds where order_id='" + order + "' order by requested_at desc limit 1");
    }

    private String balance(String buyer) { return get("/wallet", buyer).path("balance").asString(); }

    private String userOf(String order) { return sql("select buyer_id from orders where id='" + order + "'"); }

    /** A buyer holding 150000 in the wallet, from a refund of a VNPAY-paid order. Returns {buyer token, buyer id, order id, refund id}. */
    private String[] fundedBuyer(String label) {
        String[] r = paidOrder(label);
        String refund = refundOf(r[0], 150000);
        post("/operations/refunds/" + refund + "/approve", admin(), null);
        return new String[] {r[2], userOf(r[0]), r[0], refund};
    }

    private Resp link(String buyer, String bank, String number, String holder) {
        return raw("POST", "/wallet/bank-accounts", buyer, holder == null ? of("bankCode", bank, "accountNumber", number) : of("bankCode", bank, "accountNumber", number, "accountHolder", holder), null, null);
    }

    private String linked(String buyer, String number) {
        Resp r = link(buyer, "VCB", number, null);
        check("the account " + number + " is linked", r.status() == 200, r.body().toString());
        return r.body().path("id").asString();
    }

    private Resp withdraw(String buyer, String account, String amount, String key) {
        return raw("POST", "/wallet/withdrawals", buyer, of("accountId", account, "amount", amount), key, null);
    }

    private JsonNode waitFor(String buyer, String id, String status, int seconds) {
        long end = System.currentTimeMillis() + seconds * 1000L;
        JsonNode last = null;
        while (System.currentTimeMillis() < end) {
            last = get("/wallet/withdrawals/" + id, buyer);
            if (last.path("status").asString().equals(status)) return last;
            try { Thread.sleep(500); } catch (InterruptedException stop) { Thread.currentThread().interrupt(); return last; }
        }
        return last;
    }

    private boolean notified(String buyer, String kind) { return get("/me/notifications", buyer).valueStream().anyMatch((n) -> n.path("kind").asString().equals(kind)); }

    private String ledgerCount(String user, String source) { return sql("select count(*) from wallet_ledger l join wallets w on w.id=l.wallet_id where w.user_id='" + user + "' and l.source='" + source + "'"); }

    @Test
    void aRefundOfMoneyCollectedAtVnpayGoesToTheBuyersWalletAndNothingIsSentToVnpay() {
        String[] r = paidOrder("rw01");
        String refund = refundOf(r[0], 150000);
        check("RW01 the Buyer's wallet is empty before the refund", balance(r[2]).equals("0"));
        JsonNode done = post("/operations/refunds/" + refund + "/approve", admin(), null);
        check("RW01 approving credits the wallet at once: the refund is SUCCEEDED, routed to the wallet", done.path("status").asString().equals("SUCCEEDED") && done.path("provider_mode").asString().equals("WALLET"), done.toString());
        check("RW01 the Buyer's wallet now holds the refunded amount", balance(r[2]).equals("150000"));
        check("RW01 nothing was ever sent to the VNPAY refund API", REFUND_REQUESTS.get("NXR" + refund.replace("-", "").substring(0, 29)) == null && sql("select count(*) from vnpay_refund_requests where refund_id='" + refund + "'").equals("0"));
        check("RW01 the Buyer is told the refund went to the wallet", get("/me/notifications", r[2]).valueStream().anyMatch((n) -> n.path("kind").asString().equals("REFUND_SUCCEEDED") && n.path("body").asString().contains("ví")));
        check("RW01 approving again changes nothing", post("/operations/refunds/" + refund + "/approve", admin(), null).path("status").asString().equals("SUCCEEDED") && balance(r[2]).equals("150000"));
        check("RW01 the ledger has exactly one refund credit", ledgerCount(userOf(r[0]), "REFUND").equals("1"));
    }

    @Test
    void aBankAccountIsLinkedOnlyWithTheHolderNameTheBankShowsAndOnlyByItsOwner() {
        String[] f = fundedBuyer("rw02");
        String buyer = f[0];
        check("RW02 the banks of the list include Vietcombank", get("/wallet/banks", buyer).valueStream().anyMatch((b) -> b.path("code").asString().equals("VCB")));
        Resp ok = link(buyer, "VCB", "0123456789", null);
        check("RW02 a number is linked and the holder is the name the bank showed, with the number masked", ok.status() == 200 && ok.body().path("account_number").asString().equals("****6789") && !ok.body().path("account_holder").asString().isBlank(), ok.body().toString());
        check("RW02 a holder name that is not the bank's is refused", link(buyer, "TCB", "5550001111222", "Nguyễn Văn Khác").code().equals("HOLDER_MISMATCH"));
        check("RW02 a number the bank does not know cannot be linked", link(buyer, "TCB", "5550001111", null).code().equals("ACCOUNT_NOT_FOUND"));
        check("RW02 the same account twice is refused", link(buyer, "VCB", "0123456789", null).code().equals("ACCOUNT_ALREADY_LINKED"));
        check("RW02 a bank that is not in the list is refused", link(buyer, "ZZZ", "0123456789", null).status() >= 400);
        check("RW02 a malformed number is refused", link(buyer, "VCB", "12", null).status() >= 400);
        check("RW02 two more accounts can be linked, a fourth cannot", link(buyer, "ACB", "2220000001", null).status() == 200 && link(buyer, "BIDV", "3330000002", null).status() == 200 && link(buyer, "MBB", "4440000003", null).code().equals("TOO_MANY_ACCOUNTS"));
        String account = ok.body().path("id").asString();
        check("RW02 another Buyer cannot see or use that account", get("/wallet/bank-accounts", paidOrder("rw02b")[2]).size() == 0 && withdraw(paidOrder("rw02c")[2], account, "20000", key()).status() == 404);
        check("RW02 staff have no wallet to withdraw from", raw("GET", "/wallet/bank-accounts", support(), null, null, null).status() == 403);
        check("RW02 an account can be removed when nothing is open on it", raw("DELETE", "/wallet/bank-accounts/" + account, buyer, null, null, null).status() == 200 && get("/wallet/bank-accounts", buyer).size() == 2);
    }

    @Test
    void aWithdrawalLeavesTheBalanceAtOnceAndTheBankConfirmsItAfterAFewSeconds() {
        String[] f = fundedBuyer("rw03");
        String buyer = f[0];
        String account = linked(buyer, "0123456789");
        String key = key();
        Resp first = withdraw(buyer, account, "40000", key);
        check("RW03 the request is accepted and is PROCESSING, with its own reference", first.status() == 200 && first.body().path("status").asString().equals("PROCESSING") && first.body().path("reference").asString().startsWith("NXWD"), first.body().toString());
        String id = first.body().path("id").asString();
        check("RW03 the money has left the balance already, and the wallet says it is on its way", balance(buyer).equals("110000") && get("/wallet", buyer).path("withdrawing").asString().equals("40000"));
        check("RW03 the same key again is the same withdrawal and takes nothing more", withdraw(buyer, account, "40000", key).body().path("id").asString().equals(id) && balance(buyer).equals("110000") && ledgerCount(f[1], "WITHDRAWAL").equals("1"));
        check("RW03 the same key for another amount is refused", withdraw(buyer, account, "50000", key).code().equals("IDEMPOTENCY_CONFLICT"));
        check("RW03 an account with a withdrawal on its way cannot be removed", raw("DELETE", "/wallet/bank-accounts/" + account, buyer, null, null, null).code().equals("ACCOUNT_IN_USE"));
        check("RW03 below the minimum is refused", withdraw(buyer, account, "5000", key()).status() >= 400);
        check("RW03 more than the balance is refused", withdraw(buyer, account, "5000000", key()).code().equals("INSUFFICIENT_WALLET_BALANCE") && balance(buyer).equals("110000"));

        JsonNode done = waitFor(buyer, id, "SUCCEEDED", 30);
        check("RW03 the bank confirms within seconds: SUCCEEDED with the bank's transaction id", done.path("status").asString().equals("SUCCEEDED") && done.path("bank_transaction_id").asString().startsWith("SIMBANK-"), String.valueOf(done));
        double seconds = Double.parseDouble(sql("select extract(epoch from finished_at-requested_at) from wallet_withdrawals where id='" + id + "'"));
        check("RW03 it took between 4 and 14 seconds, not instant", seconds >= 4 && seconds <= 14, seconds + "s");
        check("RW03 the balance stays down and nothing is held any more", balance(buyer).equals("110000") && get("/wallet", buyer).path("withdrawing").asString().equals("0"));
        check("RW03 the Buyer is told, and the notice says no real money moved", notified(buyer, "WALLET_WITHDRAWAL_SUCCEEDED"));
        check("RW03 the ledger has one withdrawal debit and no return", ledgerCount(f[1], "WITHDRAWAL").equals("1") && ledgerCount(f[1], "WITHDRAWAL_RETURN").equals("0"));
        check("RW03 the audit trail records the request and the result", sql("select count(*) from audit_logs where event_key in('wallet-withdraw:" + id + "','wallet-withdraw-result:" + id + ":SUCCEEDED')").equals("2"));
        check("RW03 once done, the account can be removed", raw("DELETE", "/wallet/bank-accounts/" + account, buyer, null, null, null).status() == 200);
    }

    @Test
    void aTransferTheBankRefusesGivesTheMoneyBackExactlyOnce() {
        String[] f = fundedBuyer("rw04");
        String buyer = f[0];
        String account = linked(buyer, "9990000000"); // ends in 000: the bank refuses the transfer
        String id = withdraw(buyer, account, "30000", key()).body().path("id").asString();
        check("RW04 the money leaves at once even though the bank will refuse", balance(buyer).equals("120000"));
        JsonNode failed = waitFor(buyer, id, "FAILED", 30);
        check("RW04 the bank refuses: FAILED with the bank's reason", failed.path("status").asString().equals("FAILED") && failed.path("failure_code").asString().equals("ACCOUNT_CLOSED"), String.valueOf(failed));
        check("RW04 the money is back in the wallet", balance(buyer).equals("150000") && get("/wallet", buyer).path("withdrawing").asString().equals("0"));
        check("RW04 it came back exactly once", ledgerCount(f[1], "WITHDRAWAL").equals("1") && ledgerCount(f[1], "WITHDRAWAL_RETURN").equals("1"));
        check("RW04 the Buyer is told it failed and the money is back", notified(buyer, "WALLET_WITHDRAWAL_FAILED"));
        try { Thread.sleep(3000); } catch (InterruptedException stop) { Thread.currentThread().interrupt(); }
        check("RW04 later ticks change nothing: still one return and the same balance", ledgerCount(f[1], "WITHDRAWAL_RETURN").equals("1") && balance(buyer).equals("150000"));
        check("RW04 a refused withdrawal does not count against the day's limit", sql("select coalesce(sum(amount),0) from wallet_withdrawals where user_id='" + f[1] + "' and status<>'FAILED'").equals("0"));
    }

    @Test
    void aTransferTheBankDoesNotAnswerStaysHeldUntilTheBankSettlesIt() {
        String[] f = fundedBuyer("rw05");
        String buyer = f[0];
        String account = linked(buyer, "7770000999"); // ends in 999: no answer, confirmed only when asked again after half a minute
        String id = withdraw(buyer, account, "50000", key()).body().path("id").asString();
        JsonNode unknown = waitFor(buyer, id, "UNKNOWN", 25);
        check("RW05 with no answer the withdrawal is UNKNOWN, not failed", unknown.path("status").asString().equals("UNKNOWN"), String.valueOf(unknown));
        check("RW05 the money stays held: it is neither spent nor handed back", balance(buyer).equals("100000") && get("/wallet", buyer).path("withdrawing").asString().equals("50000") && ledgerCount(f[1], "WITHDRAWAL_RETURN").equals("0"));
        JsonNode settled = waitFor(buyer, id, "SUCCEEDED", 60);
        check("RW05 when the bank is asked again it confirms: SUCCEEDED, still one debit and no return", settled.path("status").asString().equals("SUCCEEDED") && ledgerCount(f[1], "WITHDRAWAL").equals("1") && ledgerCount(f[1], "WITHDRAWAL_RETURN").equals("0"), String.valueOf(settled));
        check("RW05 nothing was held after it settled", get("/wallet", buyer).path("withdrawing").asString().equals("0") && balance(buyer).equals("100000"));
    }

    @Test
    void theDailyLimitCountsWhatWasAskedAndHoldsEvenWhenTheBalanceWouldAllowIt() {
        String[] f = fundedBuyer("rw06");
        String buyer = f[0];
        String account = linked(buyer, "0123450001");
        exec("insert into wallet_withdrawals(wallet_id,user_id,account_id,request_key,request_hash,amount,bank_code,account_number,account_holder,reference,status,due_at,submitted_at,finished_at,bank_transaction_id) "
            + "select w.id,w.user_id,'" + account + "','seed-" + run + "',repeat('a',64),19990000,'VCB','0123450001','seed','NXWDSEED" + run + "','SUCCEEDED',now(),now(),now(),'SEED-" + run + "' from wallets w where w.user_id='" + f[1] + "'");
        Resp over = withdraw(buyer, account, "20000", key());
        check("RW06 with 19.990.000 ₫ already asked today, 20.000 ₫ more passes the 20.000.000 ₫ limit", over.code().equals("DAILY_LIMIT_EXCEEDED") && balance(buyer).equals("150000"), over.body().toString());
        check("RW06 exactly up to the limit is still allowed", withdraw(buyer, account, "10000", key()).status() == 200 && balance(buyer).equals("140000"));
    }
}
