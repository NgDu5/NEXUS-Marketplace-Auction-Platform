package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.sql.Connection;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class FulfillmentRaceTest extends NexusScenario {
    private static final int ROUNDS = 40;

    private record Answer(String call, int status, String code) {}

    private List<Answer> race(List<Callable<Answer>> calls) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(calls.size());
        CountDownLatch go = new CountDownLatch(1);
        try {
            List<Future<Answer>> futures = new ArrayList<>();
            for (Callable<Answer> c : calls) futures.add(pool.submit(() -> { go.await(); return c.call(); }));
            go.countDown();
            List<Answer> out = new ArrayList<>();
            for (Future<Answer> f : futures) out.add(f.get(60, TimeUnit.SECONDS));
            return out;
        } finally { pool.shutdownNow(); }
    }

    private Answer call(String name, String method, String path, String token, Object body, String key) {
        Resp r = raw(method, path, token, body, key, null);
        return new Answer(name, r.status(), r.code());
    }

    @Test
    void prepareLabelAndCarrierHandoverOnOneOrderNeverDeadlockOrDoubleWrite() throws Exception {
        var seller = newSeller("r07-seller");
        var buyer = newBuyer("r07-buyer");
        List<Answer> failures = new ArrayList<>();
        long deadlocksBefore = Long.parseLong(sql("select deadlocks from pg_stat_database where datname=current_database()"));
        for (int round = 0; round < ROUNDS; round++) {
            var order = paidOrder(seller.token(), buyer.token(), "r07-" + round, 2);
            String orderId = order.id();
            post("/seller/orders/" + orderId + "/prepare", seller.token(), null);
            String labelKey = key();
            JsonNode ship = post("/seller/orders/" + orderId + "/shipment", seller.token(), null, labelKey);
            String shipmentId = ship.path("id").asString();
            String eventKey = key();
            List<Callable<Answer>> calls = List.of(
                () -> call("carrier HANDED_OVER", "POST", "/demo/shipments/" + shipmentId + "/events", support(), of("status", "HANDED_OVER"), eventKey),
                () -> call("seller prepare #1", "POST", "/seller/orders/" + orderId + "/prepare", seller.token(), null, null),
                () -> call("seller prepare #2", "POST", "/seller/orders/" + orderId + "/prepare", seller.token(), null, null),
                () -> call("seller prepare #3", "POST", "/seller/orders/" + orderId + "/prepare", seller.token(), null, null),
                () -> call("seller prepare #4", "POST", "/seller/orders/" + orderId + "/prepare", seller.token(), null, null),
                () -> call("seller prepare #5", "POST", "/seller/orders/" + orderId + "/prepare", seller.token(), null, null),
                () -> call("seller label replay #2", "POST", "/seller/orders/" + orderId + "/shipment", seller.token(), null, labelKey),
                () -> call("seller label replay", "POST", "/seller/orders/" + orderId + "/shipment", seller.token(), null, labelKey),
                () -> call("carrier HANDED_OVER replay", "POST", "/demo/shipments/" + shipmentId + "/events", support(), of("status", "HANDED_OVER"), eventKey));
            for (Answer a : race(calls)) if (a.status() >= 500) failures.add(a);
            String status = sql("select status from orders where id='" + orderId + "'");
            check("R07 round " + round + ": the order ends IN_DELIVERY after the handover", status.equals("IN_DELIVERY"), status);
            check("R07 round " + round + ": one shipment, one HANDED_OVER carrier event (audit), one SHIP movement, one ORDER_SHIPPED notice, one PREPARING audit row",
                sql("select count(*) from shipments where order_id='" + orderId + "'").equals("1")
                    && sql("select count(*) from audit_logs where action='SHIPMENT.CARRIER_EVENT' and shipment_id='" + shipmentId + "' and new_state='HANDED_OVER'").equals("1")
                    && sql("select count(*) from inventory_movements where kind='SHIP' and product_id in (select product_id from order_items where order_id='" + orderId + "')").equals("1")
                    && sql("select count(*) from notifications where entity_id='" + orderId + "' and kind='ORDER_SHIPPED'").equals("1")
                    && sql("select count(*) from audit_logs where action='ORDER.PREPARING' and order_id='" + orderId + "'").equals("1"));
        }
        long deadlocks = Long.parseLong(sql("select deadlocks from pg_stat_database where datname=current_database()")) - deadlocksBefore;
        check("R07 PostgreSQL itself recorded no deadlock during the races (pg_stat_database.deadlocks)", deadlocks == 0, deadlocks + " deadlock(s)");
        check("R07 no call of any race ended in a server error (a deadlock victim is a 500)", failures.isEmpty(), failures.toString());
    }

    @Test
    void aCommitThatChecksTheSellerForeignKeyDoesNotWaitForASellerCallThatWaitsForItsProducts() throws Exception {
        var seller = newSeller("r07-cycle-seller");
        var buyer = newBuyer("r07-cycle-buyer");
        var order = paidOrder(seller.token(), buyer.token(), "r07-cycle", 2);
        String orderId = order.id();
        post("/seller/orders/" + orderId + "/prepare", seller.token(), null);
        long deadlocksBefore = Long.parseLong(sql("select deadlocks from pg_stat_database where datname=current_database()"));
        ExecutorService pool = Executors.newFixedThreadPool(2);
        try (Connection c = jdbc.getDataSource().getConnection()) {
            c.setAutoCommit(false);
            try (var st = c.createStatement()) {
                st.execute("select p.id from products p join order_items i on i.product_id=p.id where i.order_id='" + orderId + "' order by p.id for update of p");
                st.execute("insert into notifications(user_id,kind,entity_type,entity_id,title,body,event_key) values('" + seller.id() + "','ORDER_SHIPPED','ORDER','" + orderId + "','t','b','r07-cycle:" + orderId + "')");
            }
            long start = System.nanoTime();
            Future<Answer> seller_ = pool.submit(() -> call("seller prepare", "POST", "/seller/orders/" + orderId + "/prepare", seller.token(), null, null));
            for (int i = 0; i < 100 && sql("select count(*) from pg_stat_activity where datname=current_database() and wait_event_type='Lock' and query ilike '%from products p join order_items%'").equals("0"); i++) Thread.sleep(50);
            String commitError = null;
            try { c.commit(); } catch (java.sql.SQLException e) { commitError = e.getSQLState() + " " + e.getMessage(); c.rollback(); }
            Answer a = seller_.get(30, TimeUnit.SECONDS);
            long ms = (System.nanoTime() - start) / 1_000_000;
            long deadlocks = Long.parseLong(sql("select deadlocks from pg_stat_database where datname=current_database()")) - deadlocksBefore;
            check("R07 cycle: PostgreSQL recorded no deadlock (pg_stat_database.deadlocks)", deadlocks == 0, deadlocks + " deadlock(s); commit: " + commitError + "; seller call: " + a);
            check("R07 cycle: the carrier-style commit succeeded and the seller's call was answered normally (no 500) within the bound", commitError == null && a.status() == 200, "commit " + commitError + " seller " + a + " after " + ms + " ms");
            check("R07 cycle: the notification row exists once", sql("select count(*) from notifications where event_key='r07-cycle:" + orderId + "'").equals("1"));
        } finally { pool.shutdownNow(); }
    }
}
