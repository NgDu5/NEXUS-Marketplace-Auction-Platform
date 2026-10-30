package com.group04.platform;

import com.group04.platform.support.VnpayScenario;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;

class DefaultPaymentWindowTest extends VnpayScenario {
    @Value("${nexus.auction.payment-window-minutes}") int minutes;
    @Value("${nexus.auction.payment-window-seconds:0}") int seconds;

    @Test
    void theShippedDefaultIsFiveMinutesFromTheResultAndNeverMoves() {
        check("W01 the shipped configuration is 5 minutes and no seconds override", minutes == 5 && seconds == 0);
        Object[] won = wonAuctionOrder("dw01");
        String order = (String) won[1];
        String lot = sql("select auction_id from orders where id='" + order + "'");
        check("W01 the lot stores a 300-second window", sql("select payment_window_seconds from auctions where id='" + lot + "'").equals("300"));
        check("W01 payment_due_at is exactly result_ready_at + 300 s", Double.parseDouble(sql("select extract(epoch from o.payment_due_at-a.result_ready_at) from orders o join auctions a on a.id=o.auction_id where o.id='" + order + "'")) == 300.0);
        check("W01 the result time is the settlement time, stored once", sql("select (a.result_ready_at=a.settled_at)::text from auctions a where a.id='" + lot + "'").equals("true"));
        String due = sql("select payment_due_at from orders where id='" + order + "'");
        sleep(3000);
        check("W01 the deadline does not move later", sql("select payment_due_at from orders where id='" + order + "'").equals(due));
        check("W01 the production profile is 24 hours", prodDefault());
    }

    private boolean prodDefault() {
        try (var in = getClass().getResourceAsStream("/application-prod.yml")) {
            return in != null && new String(in.readAllBytes(), java.nio.charset.StandardCharsets.UTF_8).contains("payment-window-minutes: 1440");
        } catch (java.io.IOException e) { return false; }
    }
}
