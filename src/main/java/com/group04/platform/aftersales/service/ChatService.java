package com.group04.platform.aftersales.service;

import com.group04.platform.aftersales.dto.ChatDtos.AssistantOrder;
import com.group04.platform.aftersales.dto.ChatDtos.Detail;
import com.group04.platform.aftersales.dto.ChatDtos.Say;
import com.group04.platform.aftersales.dto.ChatDtos.Start;
import com.group04.platform.aftersales.dto.ChatDtos.SupportSession;
import com.group04.platform.aftersales.dto.ChatDtos.Summary;
import com.group04.platform.aftersales.model.ConversationRecord;
import com.group04.platform.aftersales.repository.CaseRepository;
import com.group04.platform.aftersales.repository.ChatRepository;
import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.orders.service.OrderService;
import com.group04.platform.platform.Actor;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.crypto.Hashing;
import com.group04.platform.platform.idempotency.Canonical;
import com.group04.platform.platform.live.ConversationChanged;
import com.group04.platform.platform.validation.RequestValidator;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * SUPPORT has one continuing conversation for a buyer or seller. ORDER is the conversation between both parties to an order.
 * Between a buyer and a seller, phone numbers, e-mail addresses and links are hidden, so that a sale does not move outside the platform. Messages are never edited or deleted.
 */
@Service
@org.springframework.modulith.NamedInterface("api")
public class ChatService {
    private static final int PER_MINUTE = 20;
    private static final String HIDDEN = "[đã ẩn]";
    private static final Pattern LINK = Pattern.compile("(?i)\\b(?:https?://|www\\.)\\S+|\\b[a-z0-9-]+\\.(?:com|vn|net|org|me|link|app)\\b\\S*");
    private static final Pattern EMAIL = Pattern.compile("[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+");
    private static final Pattern PHONE = Pattern.compile("(?<!\\d)(?:\\+84|84|0)(?:[\\s.\\-]?\\d){8,10}(?!\\d)");

    private final ChatRepository chats;
    private final CaseRepository cases;
    private final OrderService orders;
    private final Notifier notifier;
    private final Access access;
    private final AuditLog audit;
    private final RequestValidator validator;
    private final ApplicationEventPublisher live;

    ChatService(ChatRepository chats, CaseRepository cases, OrderService orders, Notifier notifier, Access access, AuditLog audit, RequestValidator validator, ApplicationEventPublisher live) {
        this.chats = chats; this.cases = cases; this.orders = orders; this.notifier = notifier; this.access = access; this.audit = audit; this.validator = validator; this.live = live;
    }

    /** Hides phone numbers, e-mail addresses and links. */
    static String mask(String text) {
        // e-mail addresses first: otherwise the link rule would take the domain of "a@b.com" and leave the rest
        return PHONE.matcher(LINK.matcher(EMAIL.matcher(text).replaceAll(HIDDEN)).replaceAll(HIDDEN)).replaceAll(HIDDEN);
    }

    private boolean staff(Actor a) { return access.permitted(a.id(), "CASE.HANDLE") || access.permitted(a.id(), "CASE.MANAGE_ALL"); }

    /** How the viewer relates to the conversation, or a refusal that does not reveal that it exists. */
    private String roleOf(ConversationRecord c, Actor viewer) {
        if (viewer.id().equals(c.buyerId())) return c.kind().equals("SUPPORT") ? "CUSTOMER" : "BUYER";
        if (viewer.id().equals(c.sellerId())) return "SELLER";
        if (c.kind().equals("SUPPORT") && staff(viewer) && (c.assignedTo() == null || viewer.id().equals(c.assignedTo()) || access.permitted(viewer.id(), "CASE.MANAGE_ALL"))) return "STAFF";
        throw Failure.missing();
    }

    private static String permissionFor(String role) {
        return switch (role) { case "BUYER" -> "CASE.OPEN"; case "SELLER" -> "CASE.RESPOND"; case "CUSTOMER" -> "CHAT.SUPPORT"; default -> "CASE.HANDLE"; };
    }

    private String writingPermission(String role, Actor actor) {
        return role.equals("STAFF") && !access.permitted(actor.id(), "CASE.HANDLE") ? "CASE.MANAGE_ALL" : permissionFor(role);
    }

    @Transactional(readOnly = true)
    public List<AssistantOrder> assistantOrders(String query) {
        Actor customer = access.require("CHAT.SUPPORT");
        String orderNumber = query == null ? "" : query.strip();
        if (orderNumber.length() > 80) throw Failure.invalid("Mã đơn hàng tối đa 80 ký tự.");
        return chats.assistantOrders(customer.id(), orderNumber);
    }

    public SupportSession supportSession() {
        var conversation = chats.supportOf(access.require("CHAT.SUPPORT").id());
        return new SupportSession(conversation == null ? null : conversation.id());
    }

    @Transactional
    public Detail start(Start req) {
        Actor me = access.actor();
        validator.check(req);
        UUID order = req.orderId() == null || req.orderId().isBlank() ? null : UUID.fromString(req.orderId());
        UUID caseId = req.caseId() == null || req.caseId().isBlank() ? null : UUID.fromString(req.caseId());
        String subject = req.subject() == null || req.subject().isBlank() ? null : req.subject().strip();
        if (subject != null && subject.length() < 3) throw Failure.invalid("Chủ đề từ 3 đến 120 ký tự.");
        if (req.kind().equals("SUPPORT")) return startSupport(me, order, caseId, subject, req);
        if (req.kind().equals("SHOP")) return startShop(me, order, caseId, subject, req);

        if (req.startKey() != null) throw Failure.invalid("Mã gửi lại chỉ dùng cho yêu cầu hỗ trợ.");
        if (order == null) throw Failure.invalid("Hội thoại về đơn hàng cần chọn đơn.");
        UUID[] parties = orders.partiesOf(order);
        if (!me.id().equals(parties[0]) && !me.id().equals(parties[1])) throw Failure.missing();
        access.writing(me.id().equals(parties[0]) ? "CASE.OPEN" : "CASE.RESPOND");
        var existing = chats.openOfOrder(order);
        if (existing != null) return say(existing.id(), new Say(req.text()));
        UUID id = chats.insert("ORDER", parties[0], parties[1], order, null, subject == null ? "Đơn " + orders.headline(order).orderNumber() : subject);
        return send(id, me, req.text(), MessageContext.PLAIN);
    }

    private record MessageContext(UUID key, String hash, UUID order, UUID caseId, String subject) {
        private static final MessageContext PLAIN = new MessageContext(null, null, null, null, null);
    }

    private Detail startSupport(Actor me, UUID order, UUID caseId, String subject, Start req) {
        access.writing("CHAT.SUPPORT");
        if (order != null) {
            UUID[] parties = orders.partiesOf(order);
            if (!me.id().equals(parties[0]) && !me.id().equals(parties[1])) throw Failure.missing();
        }
        if (caseId != null && (order == null || !cases.orderOf(caseId).equals(order))) throw Failure.invalid("Hồ sơ không thuộc đơn này.");

        chats.lockSupportOwner(me.id());
        UUID key = req.startKey();
        String hash = key == null ? null : Hashing.sha256(Canonical.json(java.util.Arrays.asList(order, caseId, subject, req.text().strip())));
        if (key != null) {
            var prior = chats.startReplay(key);
            if (prior != null) {
                if (!prior.sender().equals(me.id()) || prior.hash() == null) throw Failure.missing();
                if (!prior.hash().equals(hash)) throw supportAlreadySent();
                return view(chats.find(prior.conversation()), me);
            }
            // Previous builds used the conversation identifier as the handoff key.
            var legacy = chats.find(key);
            if (legacy != null) {
                if (!legacy.kind().equals("SUPPORT") || !legacy.buyerId().equals(me.id())) throw Failure.missing();
                if (!Objects.equals(legacy.orderId(), order) || !Objects.equals(legacy.caseId(), caseId) || (subject != null && !legacy.subject().equals(subject))) throw supportAlreadySent();
                return view(legacy, me);
            }
        }
        var conversation = chats.supportOf(me.id());
        UUID id = conversation == null ? chats.insertSupport(me.id()) : conversation.id();
        return send(id, me, req.text(), new MessageContext(key, hash, order, caseId, subject));
    }

    /** A buyer's question to a shop, before any order: one open conversation per buyer and shop. */
    private Detail startShop(Actor me, UUID order, UUID caseId, String subject, Start req) {
        access.writing("CASE.OPEN");
        if (order != null || caseId != null || req.startKey() != null) throw Failure.invalid("Tin nhắn cho cửa hàng không kèm đơn hay hồ sơ.");
        UUID seller = req.sellerId();
        if (seller == null) throw Failure.invalid("Hãy chọn cửa hàng cần nhắn.");
        if (seller.equals(me.id())) throw Failure.conflict("SELF_TRANSACTION_FORBIDDEN", "Không thể nhắn cho cửa hàng của chính mình.");
        if (!access.permitted(seller, "PRODUCT.CREATE")) throw Failure.missing();
        chats.lockSupportOwner(me.id());
        var existing = chats.openOfShop(me.id(), seller);
        if (existing != null) return say(existing.id(), new Say(req.text()));
        UUID id = chats.insert("SHOP", me.id(), seller, null, null, subject == null ? "Hỏi đáp với cửa hàng" : subject);
        return send(id, me, req.text(), MessageContext.PLAIN);
    }

    private static Failure supportAlreadySent() {
        return Failure.conflict("SUPPORT_ALREADY_SENT", "Yêu cầu này đã được gửi. Mở Hỗ trợ để xem lại.");
    }

    @Transactional
    public Detail say(UUID id, Say req) {
        Actor me = access.actor();
        validator.check(req);
        return send(id, me, req.text(), MessageContext.PLAIN);
    }

    private Detail send(UUID id, Actor me, String raw, MessageContext context) {
        ConversationRecord c = chats.lock(id);
        if (c == null) throw Failure.missing();
        String role = roleOf(c, me);
        access.writing(writingPermission(role, me));
        if (!c.open() && !(c.supportPrimary() && role.equals("CUSTOMER"))) throw Failure.conflict("CONVERSATION_CLOSED", "Hội thoại đã đóng.");
        if (chats.sentLastMinute(me.id()) >= PER_MINUTE) throw new Failure(429, "RATE_LIMITED", "Bạn gửi quá nhanh; hãy chờ một chút rồi gửi tiếp.");
        if (!c.open()) chats.reopen(id);
        if (role.equals("STAFF") && c.assignedTo() == null) chats.claim(id, me.id());
        String text = raw.strip();
        boolean between = !c.kind().equals("SUPPORT");
        String body = between ? mask(text) : text;
        if (!chats.addMessage(id, me.id(), body, !body.equals(text), context.key(), context.hash(), context.order(), context.caseId(), context.subject())) throw Failure.missing();
        // what the customer writes about, as a label for the inbox: the last topic that is not "other" (a short "ok, thanks" does not wipe the topic of the conversation)
        if (c.kind().equals("SUPPORT") && role.equals("CUSTOMER")) {
            String topic = SupportTopics.of(text);
            if (!topic.equals(SupportTopics.OTHER) || c.topic() == null) chats.setTopic(id, topic);
        }
        chats.markRead(id, me.id());
        for (UUID to : recipients(c, role)) {
            var seen = chats.lastRead(id, to);
            notifier.notify(to, "CHAT_MESSAGE", "CONVERSATION", id, "Tin nhắn mới: " + c.subject(), body.length() > 120 ? body.substring(0, 120) + "…" : body, "chat:" + id + ":" + to + ":" + (seen == null ? 0 : seen.getEpochSecond()));
        }
        live.publishEvent(new ConversationChanged(id));
        return view(chats.find(id), me);
    }

    private List<UUID> recipients(ConversationRecord c, String senderRole) {
        UUID assigned = chats.find(c.id()).assignedTo();
        return switch (senderRole) {
            case "BUYER" -> List.of(c.sellerId());
            case "CUSTOMER" -> assigned == null ? List.of() : List.of(assigned);
            case "SELLER" -> List.of(c.buyerId());
            default -> List.of(c.buyerId());
        };
    }

    public List<Summary> mine() {
        Actor me = access.actor();
        return chats.ofUser(me.id()).stream().map(c -> summary(c, me, roleOf(c, me))).toList();
    }

    @Transactional
    public Detail open(UUID id) {
        Actor me = access.actor();
        ConversationRecord c = chats.find(id);
        if (c == null) throw Failure.missing();
        String role = roleOf(c, me);
        if (!role.equals("STAFF") || me.id().equals(c.assignedTo())) chats.markRead(id, me.id());
        return view(c, me);
    }

    public List<Summary> queue(String state, String owner, String topic) {
        Actor me = access.actor();
        if (!staff(me)) throw new Failure(403, "PERMISSION_DENIED", "Bạn không có quyền thực hiện thao tác này.");
        if (!Set.of("active", "closed", "all").contains(state) || !Set.of("any", "mine", "unassigned").contains(owner)) throw Failure.invalid("Bộ lọc không hợp lệ.");
        if (!topic.isEmpty() && !SupportTopics.LABEL.containsKey(topic)) throw Failure.invalid("Chủ đề không hợp lệ.");
        return chats.queue(me.id(), state, owner, topic).stream().map(c -> summary(c, me, "STAFF")).toList();
    }

    @Transactional
    public Detail claim(UUID id) {
        Actor me = access.actor();
        boolean manage = access.permitted(me.id(), "CASE.MANAGE_ALL");
        access.writing(manage ? "CASE.MANAGE_ALL" : "CASE.HANDLE");
        ConversationRecord c = chats.lock(id);
        if (c == null || !c.kind().equals("SUPPORT")) throw Failure.missing();
        if (me.id().equals(c.buyerId())) throw Failure.conflict("CONFLICT_OF_INTEREST", "Bạn là người mở hội thoại này nên không được xử lý.");
        if (!c.open()) throw Failure.conflict("CONVERSATION_CLOSED", "Hội thoại đã đóng.");
        if (me.id().equals(c.assignedTo())) return view(c, me);
        if (manage && c.assignedTo() != null) chats.reassign(id, me.id());
        else if (chats.claim(id, me.id()) == 0) throw Failure.conflict("CONVERSATION_TAKEN", "Hội thoại đã có người nhận.");
        audit.record("chat-claim:" + id + ":" + UUID.randomUUID(), me.id(), "CHAT.CLAIMED", c.subject());
        live.publishEvent(new ConversationChanged(id));
        return view(chats.find(id), me);
    }

    @Transactional
    public Detail close(UUID id) {
        Actor me = access.actor();
        ConversationRecord c = chats.lock(id);
        if (c == null) throw Failure.missing();
        String role = roleOf(c, me);
        access.writing(writingPermission(role, me));
        if (role.equals("STAFF") && !me.id().equals(c.assignedTo()) && !access.permitted(me.id(), "CASE.MANAGE_ALL")) throw Failure.conflict("CONVERSATION_NOT_YOURS", "Hãy nhận hội thoại trước khi đóng.");
        if (c.open()) {
            chats.close(id, me.id());
            String event = id + ":" + UUID.randomUUID();
            audit.record("chat-close:" + event, me.id(), "CHAT.CLOSED", c.subject());
            UUID other = role.equals("CUSTOMER") ? c.assignedTo() : role.equals("BUYER") ? c.sellerId() : c.buyerId();
            if (other != null) notifier.notify(other, "CHAT_CLOSED", "CONVERSATION", id, "Hội thoại đã đóng: " + c.subject(),
                c.supportPrimary() ? "Bạn có thể nhắn tiếp trong hội thoại này khi cần hỗ trợ." : "Hội thoại đã kết thúc.", "chat-closed:" + event + ":" + other);
            live.publishEvent(new ConversationChanged(id));
        }
        return view(chats.find(id), me);
    }

    // ---- views ----

    private Summary summary(ConversationRecord c, Actor viewer, String role) {
        String with = role.equals("CUSTOMER") ? "Hỗ trợ NEXUS" : role.equals("BUYER") ? c.sellerName() : c.buyerName();
        return new Summary(c.id(), c.kind(), c.subject(), c.status(), c.orderId(), c.orderNumber(), with, preview(chats.lastMessage(c.id())), c.lastMessageAt(), chats.unread(c.id(), viewer.id()), c.assignedTo() != null, viewer.id().equals(c.assignedTo()), role.equals("STAFF") ? c.topic() : null);
    }

    private static String preview(String body) { return body.length() > 80 ? body.substring(0, 80) + "…" : body; }

    private Detail view(ConversationRecord c, Actor viewer) {
        String role = roleOf(c, viewer);
        boolean staffRole = role.equals("STAFF");
        boolean mineAsStaff = staffRole && viewer.id().equals(c.assignedTo());
        boolean manage = staffRole && access.permitted(viewer.id(), "CASE.MANAGE_ALL");
        boolean canReply = c.open() || (c.supportPrimary() && role.equals("CUSTOMER"));
        String notice = !c.kind().equals("SUPPORT") ? "Số điện thoại, email và đường dẫn bị ẩn trong tin nhắn giữa người mua và người bán để giao dịch luôn diễn ra trên sàn." : null;
        return new Detail(summary(c, viewer, role), chats.messages(c.id(), viewer.id(), c.buyerId(), c.sellerId(), c.kind().equals("SUPPORT")), canReply,
            c.open() && (!staffRole || mineAsStaff || manage), staffRole && c.open() && (c.assignedTo() == null || (manage && !mineAsStaff)), c.assigneeName(), notice);
    }
}
