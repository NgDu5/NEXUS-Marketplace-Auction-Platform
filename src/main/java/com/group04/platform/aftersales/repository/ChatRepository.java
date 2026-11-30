package com.group04.platform.aftersales.repository;

import com.group04.platform.aftersales.dto.ChatDtos.MessageView;
import com.group04.platform.aftersales.dto.ChatDtos.AssistantOrder;
import com.group04.platform.aftersales.model.ConversationRecord;
import com.group04.platform.platform.jdbc.Sql;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class ChatRepository {
    private static final String SELECT = "select c.id,c.kind,c.buyer_id,c.seller_id,c.order_id,o.order_number,c.case_id,c.subject,case when c.kind='SUPPORT' and not c.support_primary then 'CLOSED' else c.status end status,c.assigned_to,a.full_name assignee_name,c.created_at,c.last_message_at,b.full_name buyer_name,s.full_name seller_name,c.support_primary,c.topic "
        + "from conversations c join users b on b.id=c.buyer_id left join users s on s.id=c.seller_id left join users a on a.id=c.assigned_to left join orders o on o.id=c.order_id ";

    private final JdbcTemplate jdbc;

    public ChatRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    private static ConversationRecord map(java.sql.ResultSet rs) throws java.sql.SQLException {
        return new ConversationRecord(Sql.uuid(rs, "id"), rs.getString("kind"), Sql.uuid(rs, "buyer_id"), Sql.uuid(rs, "seller_id"), Sql.uuid(rs, "order_id"), rs.getString("order_number"), Sql.uuid(rs, "case_id"), rs.getString("subject"),
            rs.getString("status"), Sql.uuid(rs, "assigned_to"), rs.getString("assignee_name"), Sql.instant(rs, "created_at"), Sql.instant(rs, "last_message_at"), rs.getString("buyer_name"), rs.getString("seller_name"), rs.getBoolean("support_primary"), rs.getString("topic"));
    }

    public ConversationRecord find(UUID id) {
        var rows = jdbc.query(SELECT + "where c.id=?", (rs, n) -> map(rs), id);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public ConversationRecord lock(UUID id) {
        jdbc.queryForList("select id from conversations where id=? for update", UUID.class, id);
        return find(id);
    }

    public ConversationRecord openOfShop(UUID buyer, UUID seller) {
        var rows = jdbc.query(SELECT + "where c.kind='SHOP' and c.buyer_id=? and c.seller_id=? and c.status='OPEN'", (rs, n) -> map(rs), buyer, seller);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public ConversationRecord openOfOrder(UUID order) {
        var rows = jdbc.query(SELECT + "where c.kind='ORDER' and c.order_id=? and c.status='OPEN'", (rs, n) -> map(rs), order);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public UUID insert(String kind, UUID buyer, UUID seller, UUID order, UUID caseId, String subject) {
        return jdbc.queryForObject("insert into conversations(kind,buyer_id,seller_id,order_id,case_id,subject) values(?,?,?,?,?,?) returning id", UUID.class, kind, buyer, seller, order, caseId, subject);
    }

    public void lockSupportOwner(UUID owner) {
        jdbc.query("select pg_advisory_xact_lock(hashtextextended(?::text,5700))", rs -> null, owner);
    }

    public ConversationRecord supportOf(UUID owner) {
        return jdbc.query(SELECT + "where c.buyer_id=? and c.support_primary", (rs, n) -> map(rs), owner).stream().findFirst().orElse(null);
    }

    public UUID insertSupport(UUID owner) {
        return jdbc.queryForObject("insert into conversations(kind,buyer_id,subject,support_primary) values('SUPPORT',?,'Hỗ trợ NEXUS',true) returning id", UUID.class, owner);
    }

    public void reopen(UUID id) {
        jdbc.update("update conversations set status='OPEN',closed_at=null,closed_by=null,assigned_to=null,assigned_at=null where id=? and support_primary and status='CLOSED'", id);
    }

    public record StartReplay(UUID conversation, UUID sender, String hash) {}

    public StartReplay startReplay(UUID key) {
        return jdbc.query("select conversation_id,sender_id,start_hash from conversation_messages where id=?",
            (rs, n) -> new StartReplay(Sql.uuid(rs, "conversation_id"), Sql.uuid(rs, "sender_id"), rs.getString("start_hash")), key).stream().findFirst().orElse(null);
    }

    public List<AssistantOrder> assistantOrders(UUID account, String orderNumber) {
        return jdbc.query("""
            select o.id, o.order_number, o.status, s.delivery_status
              from orders o
              left join shipments s on s.order_id = o.id
             where (o.buyer_id = ? or o.seller_id = ?)
               and strpos(upper(o.order_number), upper(?)) > 0
             order by o.created_at desc, o.id
             limit 20
            """,
            (rs, n) -> new AssistantOrder(Sql.uuid(rs, "id"), rs.getString("order_number"), rs.getString("status"), rs.getString("delivery_status")),
            account, account, orderNumber
        );
    }

    public boolean addMessage(UUID conversation, UUID sender, String body, boolean masked, UUID key, String hash, UUID order, UUID caseId, String subject) {
        if (jdbc.update("insert into conversation_messages(id,conversation_id,sender_id,body,masked,start_hash,context_order_id,context_case_id,context_subject) values(coalesce(?,gen_random_uuid()),?,?,?,?,?,?,?,?) on conflict(id) do nothing",
            key, conversation, sender, body, masked, hash, order, caseId, subject) == 0) return false;
        jdbc.update("update conversations set last_message_at=clock_timestamp() where id=?", conversation);
        return true;
    }

    /** Messages a user has sent in the last minute: the rate limit counts them. */
    public int sentLastMinute(UUID sender) {
        return jdbc.queryForObject("select count(*) from conversation_messages where sender_id=? and created_at>clock_timestamp()-interval '1 minute'", Integer.class, sender);
    }

    public List<MessageView> messages(UUID conversation, UUID viewer, UUID buyer, UUID seller, boolean support) {
        return jdbc.query("select m.id,m.sender_id,u.full_name,m.body,m.masked,m.created_at,m.context_order_id,m.context_case_id,m.context_subject,o.order_number from (select * from conversation_messages where conversation_id=? order by created_at desc,id desc limit 200) m join users u on u.id=m.sender_id left join orders o on o.id=m.context_order_id order by m.created_at,m.id",
            (rs, n) -> {
                UUID sender = Sql.uuid(rs, "sender_id");
                String role = sender.equals(buyer) ? (support ? "CUSTOMER" : "BUYER") : sender.equals(seller) ? "SELLER" : "STAFF";
                return new MessageView(Sql.uuid(rs, "id"), role, role.equals("STAFF") ? "Hỗ trợ NEXUS" : rs.getString("full_name"), sender.equals(viewer), rs.getString("body"), rs.getBoolean("masked"), Sql.instant(rs, "created_at"),
                    Sql.uuid(rs, "context_order_id"), rs.getString("order_number"), Sql.uuid(rs, "context_case_id"), rs.getString("context_subject"));
            }, conversation);
    }

    public String lastMessage(UUID conversation) {
        var rows = jdbc.queryForList("select body from conversation_messages where conversation_id=? order by created_at desc,id desc limit 1", String.class, conversation);
        return rows.isEmpty() ? "" : rows.getFirst();
    }

    /** Messages sent by someone else after the viewer last read the conversation. */
    public int unread(UUID conversation, UUID viewer) {
        return jdbc.queryForObject("select count(*) from conversation_messages m where m.conversation_id=? and m.sender_id<>? and m.created_at>coalesce((select r.last_read_at from conversation_reads r where r.conversation_id=? and r.user_id=?),'-infinity')", Integer.class, conversation, viewer, conversation, viewer);
    }

    public Instant lastRead(UUID conversation, UUID viewer) {
        var rows = jdbc.queryForList("select last_read_at from conversation_reads where conversation_id=? and user_id=?", Timestamp.class, conversation, viewer);
        return rows.isEmpty() ? null : rows.getFirst().toInstant();
    }

    public void markRead(UUID conversation, UUID viewer) {
        jdbc.update("insert into conversation_reads(conversation_id,user_id,last_read_at) values(?,?,clock_timestamp()) on conflict(conversation_id,user_id) do update set last_read_at=excluded.last_read_at", conversation, viewer);
    }

    public List<ConversationRecord> ofUser(UUID user) {
        return jdbc.query(SELECT + "where c.buyer_id=? or c.seller_id=? order by c.last_message_at desc,c.id limit 100", (rs, n) -> map(rs), user, user);
    }

    /** The support queue: {@code state} is active, closed or all; {@code owner} is any, mine or unassigned. */
    public List<ConversationRecord> queue(UUID staff, String state, String owner, String topic) {
        return jdbc.query(SELECT + "where c.kind='SUPPORT' and (?='all' or (?='closed' and (c.status='CLOSED' or not c.support_primary)) or (?='active' and c.status='OPEN' and c.support_primary)) and (?='any' or (?='mine' and c.assigned_to=?) or (?='unassigned' and c.assigned_to is null)) and (?='' or c.topic=?) order by (c.status='OPEN' and c.support_primary) desc,c.last_message_at limit 100",
            (rs, n) -> map(rs), state, state, state, owner, owner, staff, owner, topic, topic);
    }

    /** The topic of a support conversation, as worked out from what its customer wrote (a label to find it by). */
    public void setTopic(UUID id, String topic) {
        jdbc.update("update conversations set topic=? where id=? and kind='SUPPORT'", topic, id);
    }

    public int claim(UUID id, UUID staff) {
        return jdbc.update("update conversations set assigned_to=?,assigned_at=clock_timestamp() where id=? and assigned_to is null and status='OPEN'", staff, id);
    }

    public void reassign(UUID id, UUID staff) {
        jdbc.update("update conversations set assigned_to=?,assigned_at=clock_timestamp() where id=? and support_primary and status='OPEN'", staff, id);
    }

    public int close(UUID id, UUID by) {
        return jdbc.update("update conversations set status='CLOSED',closed_at=clock_timestamp(),closed_by=? where id=? and status='OPEN'", by, id);
    }
}
