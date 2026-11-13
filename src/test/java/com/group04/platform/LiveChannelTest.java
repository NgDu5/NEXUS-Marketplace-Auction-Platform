package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.WebSocket;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.CompletionStage;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/** The live channel: browsers are told "read it again" when an auction they watch changes, so pages need not poll every second. */
class LiveChannelTest extends NexusScenario {
    private record Client(WebSocket socket, BlockingQueue<String> inbox, java.util.concurrent.atomic.AtomicReference<Integer> closed) {
        String next(long seconds) throws InterruptedException { return inbox.poll(seconds, TimeUnit.SECONDS); }
    }

    private Client connect() throws Exception {
        BlockingQueue<String> inbox = new LinkedBlockingQueue<>();
        var closed = new java.util.concurrent.atomic.AtomicReference<Integer>();
        WebSocket ws = HttpClient.newHttpClient().newWebSocketBuilder().buildAsync(URI.create("ws://127.0.0.1:" + port + "/ws/live"), new WebSocket.Listener() {
            @Override public void onOpen(WebSocket w) { w.request(1); }
            @Override public CompletionStage<?> onText(WebSocket w, CharSequence data, boolean last) { inbox.add(data.toString()); w.request(1); return null; }
            @Override public CompletionStage<?> onClose(WebSocket w, int code, String reason) { closed.set(code); return null; }
        }).get(10, TimeUnit.SECONDS);
        return new Client(ws, inbox, closed);
    }

    private String liveLot(String label) {
        var seller = newSeller(label + "-seller");
        var p = auctionProduct(seller.token(), category(), label, 1);
        String lot = post("/seller/auctions", seller.token(), of("productId", p.id(), "eventId", event(1, 900), "startingPrice", "100000", "increment", "10000"), key()).path("id").asString();
        post("/seller/auctions/" + lot + "/schedule", seller.token(), null);
        eventually(() -> get("/auctions/" + lot, seller.token()), n -> n.path("status").asString().equals("ACTIVE"), 20);
        return lot;
    }

    @Test
    void aBrowserWatchingAnAuctionIsToldWhenItChangesAndOnlyThen() throws Exception {
        String lot = liveLot("lv1"), other = liveLot("lv2");
        var buyer = newBuyer("lv1-buyer");
        var watcher = connect();
        watcher.socket().sendText("{\"op\":\"subscribe\",\"topics\":[\"auction:" + lot + "\"]}", true);
        String ack = watcher.next(5);
        check("LV01 a subscription is acknowledged", ack != null && ack.contains("\"subscribed\"") && ack.contains("\"count\":1"), String.valueOf(ack));
        while (watcher.inbox().poll() != null) { /* nothing else expected yet */ }

        Resp bid = raw("POST", "/auctions/" + lot + "/bids", buyer.token(), of("amount", "110000"), key(), null);
        String pushed = watcher.next(10);
        check("LV01 an accepted bid is announced on the auction's channel after it was committed", bid.status() == 200 && pushed != null && pushed.contains("\"changed\"") && pushed.contains("auction:" + lot), bid.status() + " " + pushed);
        JsonNode after = get("/auctions/" + lot, buyer.token());
        check("LV01 what the browser then reads already contains that bid", after.path("highest_amount").asString().equals("110000"), after.toString());

        var third = newBuyer("lv1-buyer2");
        raw("POST", "/auctions/" + other + "/bids", third.token(), of("amount", "110000"), key(), null);
        check("LV01 a change of another auction is not announced to this watcher", watcher.next(2) == null);

        watcher.socket().sendText("{\"op\":\"unsubscribe\",\"topics\":[\"auction:" + lot + "\"]}", true);
        watcher.next(5);
        raw("POST", "/auctions/" + lot + "/bids", third.token(), of("amount", "120000"), key(), null);
        check("LV02 after unsubscribing nothing more arrives", watcher.next(2) == null);
        watcher.socket().abort();
    }

    @Test
    void theListChannelAndTheLimitsOfTheChannel() throws Exception {
        String lot = liveLot("lv3");
        var buyer = newBuyer("lv3-buyer");
        var client = connect();
        client.socket().sendText("{\"op\":\"subscribe\",\"topics\":[\"auctions\",\"not-a-topic\",\"auction:../../etc\"]}", true);
        String ack = client.next(5);
        check("LV03 only well-formed topics are accepted", ack != null && ack.contains("\"count\":1"), String.valueOf(ack));
        raw("POST", "/auctions/" + lot + "/bids", buyer.token(), of("amount", "110000"), key(), null);
        String pushed = client.next(10);
        check("LV03 the list channel hears about every auction", pushed != null && pushed.contains("\"topic\":\"auctions\""), String.valueOf(pushed));

        client.socket().sendText("{\"op\":\"ping\"}", true);
        String pong = client.next(5);
        check("LV04 a ping gets a pong (the browser's keep-alive)", pong != null && pong.contains("pong"), String.valueOf(pong));

        var big = connect();
        big.socket().sendText("{\"op\":\"subscribe\",\"topics\":[\"auctions\"],\"pad\":\"" + "x".repeat(4000) + "\"}", true);
        for (int i = 0; i < 100 && big.closed().get() == null; i++) sleep(100);
        check("LV04 an oversized message closes the connection", big.closed().get() != null);
        client.socket().abort();
    }
}
