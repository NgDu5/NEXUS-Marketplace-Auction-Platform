package com.group04.platform.platform.live;

import java.io.IOException;
import java.time.Instant;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.ConcurrentWebSocketSessionDecorator;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * Pushes "this changed, read it again" hints to browsers so that an auction page does not have to ask the server every second. The channel carries no data and
 * needs no sign-in: a browser subscribes to {@code auctions} (the list) or {@code auction:<id>} and gets {@code {"type":"changed","topic":...}} after each committed change.
 * Anything it learns it still reads through the normal, authorised API. Limits: 20 topics per connection, small messages, a slow reader is dropped.
 */
@Component
public class LiveHub extends TextWebSocketHandler {
    private static final Logger LOG = LoggerFactory.getLogger(LiveHub.class);
    private static final JsonMapper JSON = JsonMapper.builder().build();
    private static final Pattern TOPIC = Pattern.compile("^(auctions|(?:auction|conversation):[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$");
    private static final int MAX_TOPICS = 20;

    private final Map<String, Set<WebSocketSession>> topics = new ConcurrentHashMap<>();
    private final Map<String, Set<String>> subscribed = new ConcurrentHashMap<>();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        // a reader that cannot keep up (5 s to send, 64 KB queued) is closed instead of holding the server's memory
        subscribed.put(session.getId(), ConcurrentHashMap.newKeySet());
        sessions.put(session.getId(), new ConcurrentWebSocketSessionDecorator(session, 5000, 64 * 1024));
    }

    private final Map<String, WebSocketSession> sessions = new ConcurrentHashMap<>();

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws IOException {
        if (message.getPayloadLength() > 2048) { session.close(CloseStatus.TOO_BIG_TO_PROCESS); return; }
        JsonNode body;
        try { body = JSON.readTree(message.getPayload()); } catch (RuntimeException bad) { return; }
        String op = body.path("op").asString("");
        if (op.equals("ping")) { send(session.getId(), "{\"type\":\"pong\"}"); return; }
        var mine = subscribed.get(session.getId());
        if (mine == null) return;
        for (JsonNode t : body.path("topics")) {
            String topic = t.asString("");
            if (!TOPIC.matcher(topic).matches()) continue;
            if (op.equals("subscribe")) {
                if (mine.size() >= MAX_TOPICS && !mine.contains(topic)) continue;
                mine.add(topic);
                topics.computeIfAbsent(topic, k -> ConcurrentHashMap.newKeySet()).add(sessions.getOrDefault(session.getId(), session));
            } else if (op.equals("unsubscribe")) {
                mine.remove(topic);
                var set = topics.get(topic);
                if (set != null) set.removeIf((s) -> s.getId().equals(session.getId()));
            }
        }
        send(session.getId(), "{\"type\":\"subscribed\",\"count\":" + mine.size() + "}");
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        var mine = subscribed.remove(session.getId());
        sessions.remove(session.getId());
        if (mine != null) for (String topic : mine) { var set = topics.get(topic); if (set != null) set.removeIf((s) -> s.getId().equals(session.getId())); }
    }

    @Override
    public void handleTransportError(WebSocketSession session, Throwable error) throws IOException {
        if (session.isOpen()) session.close(CloseStatus.SERVER_ERROR);
    }

    /** Sent only after the change has been committed, so a browser that reads again always sees it. */
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void auctionChanged(AuctionChanged event) {
        publish("auctions");
        if (event.auctionId() != null) publish("auction:" + event.auctionId());
    }

    /** The topic is the unguessable id of the conversation; the hint tells a browser to read it again through the authorised API. */
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void conversationChanged(ConversationChanged event) { publish("conversation:" + event.conversationId()); }

    private void publish(String topic) {
        var set = topics.get(topic);
        if (set == null || set.isEmpty()) return;
        String text = "{\"type\":\"changed\",\"topic\":\"" + topic + "\",\"at\":\"" + Instant.now() + "\"}";
        for (WebSocketSession s : set) send(s.getId(), text);
    }

    private void send(String id, String text) {
        var s = sessions.get(id);
        if (s == null) return;
        try { if (s.isOpen()) s.sendMessage(new TextMessage(text)); }
        catch (IOException | RuntimeException failed) { LOG.debug("live push to {} failed: {}", id, failed.toString()); try { s.close(CloseStatus.SESSION_NOT_RELIABLE); } catch (IOException ignored) { /* already gone */ } }
    }

    /** Connections currently open (for tests and the health of the hub). */
    public int connections() { return sessions.size(); }
}
