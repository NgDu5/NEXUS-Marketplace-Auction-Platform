package com.group04.platform;

import static java.util.Map.of;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.doAnswer;

import com.group04.platform.reputation.repository.ReputationRepository;
import com.group04.platform.support.VnpayScenario;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import tools.jackson.databind.JsonNode;

@TestPropertySource(properties = "nexus.auction.payment-window-seconds=15")
class LockOrderDeadlockTest extends VnpayScenario {
    @MockitoSpyBean ReputationRepository reputation;

    private static final class Gate {
        final AtomicBoolean taken = new AtomicBoolean();
        final CountDownLatch reached = new CountDownLatch(1), release = new CountDownLatch(1);

        void pass() throws InterruptedException {
            if (taken.compareAndSet(false, true)) { reached.countDown(); release.await(90, TimeUnit.SECONDS); }
        }
    }

    private long deadlocks() { return Long.parseLong(sql("select deadlocks from pg_stat_database where datname=current_database()")); }

    private boolean someoneWaitsForALock() { return Integer.parseInt(sql("select count(*) from pg_stat_activity where datname=current_database() and wait_event_type='Lock' and pid<>pg_backend_pid()")) > 0; }

    private String liveLot(String label) {
        var seller = newSeller(label + "-seller");
        var p = auctionProduct(seller.token(), category(), label, 1);
        String lot = post("/seller/auctions", seller.token(), of("productId", p.id(), "eventId", event(1, 900), "startingPrice", "100000", "increment", "10000"), key()).path("id").asString();
        post("/seller/auctions/" + lot + "/schedule", seller.token(), null);
        eventually(() -> get("/auctions/" + lot, seller.token()), n -> n.path("status").asString().equals("ACTIVE"), 20);
        return lot;
    }

    private Future<Resp> bidBlocked(ExecutorService pool, String buyerToken, String lot, long amount) {
        Future<Resp> bid = pool.submit(() -> raw("POST", "/auctions/" + lot + "/bids", buyerToken, of("amount", String.valueOf(amount)), key(), null));
        long end = System.currentTimeMillis() + 15000;
        while (!someoneWaitsForALock() && !bid.isDone() && System.currentTimeMillis() < end) sleep(100);
        return bid;
    }

    private void penaltyRace(String label, Account buyer, String targetLot, boolean targetIsTheExpiredLot) throws Exception {
        Gate gate = new Gate();
        doAnswer(call -> { if (String.valueOf(buyer.id()).equals(String.valueOf((Object) call.getArgument(0)))) gate.pass(); return call.callRealMethod(); }).when(reputation).insertPenalty(any(), any(), anyInt(), anyInt(), anyInt(), any());
        Object[] won = wonAuctionOrderFor(label, buyer);
        String order = (String) won[1];
        String expiredLot = sql("select auction_id from orders where id='" + order + "'");
        check(label + " the penalty job reached its reputation write", gate.reached.await(120, TimeUnit.SECONDS));
        long before = deadlocks();
        ExecutorService pool = Executors.newSingleThreadExecutor();
        Future<Resp> bid = bidBlocked(pool, buyer.token(), targetIsTheExpiredLot ? expiredLot : targetLot, 100000 + (targetIsTheExpiredLot ? 0 : 10000L * (1 + Integer.parseInt(sql("select count(*) from bids where auction_id='" + targetLot + "'")))));
        check(label + " the Buyer's bid is blocked while the penalty is being written", !bid.isDone() || someoneWaitsForALock());
        gate.release.countDown();
        Resp answer = bid.get(60, TimeUnit.SECONDS);
        pool.shutdown();
        eventually(() -> get("/me/reputation", buyer.token()), n -> n.path("entries").size() >= 1, 30);
        sleep(4000);
        check(label + " PostgreSQL detected NO deadlock between the penalty and the bid", deadlocks() == before);
        check(label + " the bid ends with an ordinary answer (" + answer.status() + "), never a server error", answer.status() < 500);
        check(label + " the penalty was written exactly once for the order", sql("select count(*) from reputation_ledger where order_id='" + order + "' and entry_type='NO_PAYMENT_PENALTY'").equals("1"));
    }

    @Test
    void aBidOnTheLotWhoseWinnerJustExpiredNeverDeadlocksWithThePenalty() throws Exception {
        penaltyRace("D01", newBuyer("dl1-buyer"), null, true);
    }

    @Test
    void aBidOnAnotherActiveLotNeverDeadlocksWithThePenalty() throws Exception {
        var buyer = newBuyer("dl2-buyer");
        wonAuctionOrderFor("D02a", buyer);
        eventually(() -> get("/me/reputation", buyer.token()), n -> n.path("entries").size() >= 1, 60);
        penaltyRace("D02", buyer, liveLot("dl2-other"), false);
    }

    @Test
    void aBidOnAnotherActiveLotNeverDeadlocksWithAnAdminReversal() throws Exception {
        var buyer = newBuyer("dl3-buyer");
        String otherLot = liveLot("dl3-other");
        wonAuctionOrderFor("D03", buyer);
        JsonNode earned = eventually(() -> get("/me/reputation", buyer.token()), n -> n.path("entries").size() >= 1, 60);
        String penalty = earned.path("entries").get(0).path("id").asString();
        Gate gate = new Gate();
        doAnswer(call -> { if (String.valueOf(buyer.id()).equals(String.valueOf((Object) call.getArgument(0)))) gate.pass(); return call.callRealMethod(); }).when(reputation).insertReversal(any(), any(), any(), anyInt(), anyInt(), anyInt(), any(), any());
        ExecutorService pool = Executors.newFixedThreadPool(2);
        Future<Resp> reversal = pool.submit(() -> raw("POST", "/operations/reputation/entries/" + penalty + "/reverse", admin(), of("reason", "Deterministic lock order check"), null, null));
        check("D03 the reversal reached its reputation write", gate.reached.await(30, TimeUnit.SECONDS));
        long before = deadlocks();
        Future<Resp> bid = bidBlocked(pool, buyer.token(), otherLot, 100000);
        gate.release.countDown();
        Resp reversed = reversal.get(60, TimeUnit.SECONDS), bidAnswer = bid.get(60, TimeUnit.SECONDS);
        pool.shutdown();
        sleep(4000);
        check("D03 PostgreSQL detected NO deadlock between the Admin reversal and the bid", deadlocks() == before);
        check("D03 the reversal succeeded (" + reversed.status() + ") and the bid ended with an ordinary answer (" + bidAnswer.status() + ")", reversed.status() < 300 && bidAnswer.status() < 500);
        check("D03 the reversal was recorded once", get("/me/reputation", buyer.token()).path("entries").size() == 2 && sql("select count(*) from reputation_ledger where reverses_entry_id='" + penalty + "'").equals("1"));
    }
}
