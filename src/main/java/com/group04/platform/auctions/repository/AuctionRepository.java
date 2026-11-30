package com.group04.platform.auctions.repository;

import com.group04.platform.auctions.dto.AuctionResponses.BidAccepted;
import com.group04.platform.auctions.dto.AuctionResponses.BidLine;
import com.group04.platform.auctions.dto.AuctionResponses.Summary;
import com.group04.platform.auctions.dto.AuctionResponses.WithOrder;
import com.group04.platform.auctions.model.AuctionCreationKey;
import com.group04.platform.auctions.model.AuctionRecord;
import com.group04.platform.auctions.model.AuctionWinner;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class AuctionRepository {

    private static final String VIEW = "select a.id,a.product_id,a.status,a.starting_price,a.bid_increment,a.starts_at,a.ends_at,a.highest_bid_id,a.winning_bid_id,a.product_title_snapshot,a.image_ref_snapshot,a.shipping_fee_snapshot,a.settled_at,a.winner_payment_due_at,p.seller_id,u.full_name seller_name,b.amount highest_amount,o.id order_id,(select count(*) from bids x where x.auction_id=a.id) bid_count,(select count(distinct x.bidder_id) from bids x where x.auction_id=a.id) bidder_count,a.sku_snapshot,a.condition_snapshot,a.product_description_snapshot,a.created_at,a.event_id,a.buy_now_price,a.reserve_price,case when a.reserve_price is null then 'NONE' when b.amount is not null and b.amount>=a.reserve_price then 'MET' else 'NOT_MET' end reserve_status,(a.buy_now_price is not null and a.status in('SCHEDULED','ACTIVE') and a.starts_at<=clock_timestamp() and a.ends_at>clock_timestamp() and ((select count(*) from bids x where x.auction_id=a.id)=0 or (a.reserve_price is not null and b.amount<a.reserve_price and a.buy_now_price>=b.amount+a.bid_increment))) buy_now_available,a.bought_now,a.auto_relist_remaining,a.relist_count,a.relist_of from auctions a join products p on p.id=a.product_id join users u on u.id=p.seller_id left join bids b on b.id=a.highest_bid_id left join orders o on o.auction_id=a.id ";
    private static final RowMapper<Summary> SUMMARY = (rs, n) -> new Summary(Sql.uuid(rs, "id"), Sql.uuid(rs, "product_id"), rs.getString("status"), Sql.decimal(rs, "starting_price"), Sql.decimal(rs, "bid_increment"),
        Sql.instant(rs, "starts_at"), Sql.instant(rs, "ends_at"), Sql.uuid(rs, "highest_bid_id"), Sql.uuid(rs, "winning_bid_id"), rs.getString("product_title_snapshot"), rs.getString("image_ref_snapshot"),
        Sql.decimal(rs, "shipping_fee_snapshot"), Sql.instant(rs, "settled_at"), Sql.instant(rs, "winner_payment_due_at"), Sql.uuid(rs, "seller_id"), rs.getString("seller_name"), Sql.decimal(rs, "highest_amount"),
        rs.getString("bid_count"), rs.getString("bidder_count"), rs.getString("sku_snapshot"), rs.getString("condition_snapshot"), rs.getString("product_description_snapshot"), Sql.instant(rs, "created_at"), Sql.uuid(rs, "event_id"),
        rs.getString("buy_now_price"), rs.getString("reserve_price"), rs.getString("reserve_status"), rs.getBoolean("buy_now_available"), rs.getBoolean("bought_now"), rs.getInt("auto_relist_remaining"), rs.getInt("relist_count"), Sql.uuid(rs, "relist_of"));
    private static final RowMapper<WithOrder> WITH_ORDER = (rs, n) -> new WithOrder(SUMMARY.mapRow(rs, n), Sql.uuid(rs, "order_id"));
    private static final RowMapper<AuctionRecord> ROW = (rs, n) -> new AuctionRecord(Sql.uuid(rs, "id"), Sql.uuid(rs, "product_id"), rs.getString("status"), Sql.instant(rs, "starts_at"), Sql.instant(rs, "ends_at"),
        Sql.uuid(rs, "highest_bid_id"), Sql.uuid(rs, "winning_bid_id"), rs.getString("request_hash"), rs.getLong("shipping_fee_snapshot"), rs.getString("shipping_quote_reference"), Sql.uuid(rs, "pickup_address_id"),
        rs.getString("pickup_contact_name_snapshot"), rs.getString("pickup_contact_phone_snapshot"), rs.getString("pickup_address_snapshot"), rs.getString("sku_snapshot"), rs.getString("product_title_snapshot"),
        rs.getString("product_description_snapshot"), rs.getString("condition_snapshot"), rs.getString("image_ref_snapshot"), rs.getInt("product_version_snapshot"), Sql.instant(rs, "winner_payment_due_at"),
        rs.getLong("starting_price"), rs.getLong("bid_increment"), rs.getObject("reserve_price", Long.class), rs.getObject("buy_now_price", Long.class), rs.getBoolean("bought_now"), rs.getInt("auto_relist_remaining"), rs.getInt("relist_count"), Sql.uuid(rs, "event_id"));

    private final JdbcTemplate jdbc;

    public AuctionRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public List<Summary> openList(String status, int page, int size) {
        return jdbc.query(VIEW + "where a.status<>'DRAFT' and (?::text is null or a.status=?) order by a.created_at desc,a.id limit ? offset ?", SUMMARY, status, status, size, page * size);
    }

    public List<WithOrder> ofSeller(UUID seller) { return jdbc.query(VIEW + "where p.seller_id=? order by a.created_at desc", WITH_ORDER, seller); }

    public WithOrder visible(UUID id) { return one(jdbc.query(VIEW + "where a.id=? and a.status<>'DRAFT'", WITH_ORDER, id)); }

    public WithOrder find(UUID id) { return one(jdbc.query(VIEW + "where a.id=?", WITH_ORDER, id)); }

    public List<BidLine> bids(UUID auction, UUID viewer) {
        return jdbc.query("select sequence_number,amount,accepted_at,'Người tham gia '||left(md5(bidder_id::text),6) bidder_label,coalesce(bidder_id=?::uuid,false) mine from bids where auction_id=? order by sequence_number desc",
            (rs, n) -> new BidLine(Sql.integer(rs, "sequence_number"), Sql.decimal(rs, "amount"), Sql.instant(rs, "accepted_at"), rs.getString("bidder_label"), Sql.bool(rs, "mine")), viewer, auction);
    }

    public List<com.group04.platform.auctions.dto.AuctionResponses.Extension> extensions(UUID auction) {
        return jdbc.query("select b.sequence_number,x.previous_ends_at,x.new_ends_at,x.created_at from auction_extensions x join bids b on b.id=x.bid_id where x.auction_id=? order by b.sequence_number",
            (rs, n) -> new com.group04.platform.auctions.dto.AuctionResponses.Extension(Sql.integer(rs, "sequence_number"), Sql.instant(rs, "previous_ends_at"), Sql.instant(rs, "new_ends_at"), Sql.instant(rs, "created_at")), auction);
    }

    public BidAccepted bid(UUID id) {
        return one(jdbc.query("select b.id,b.auction_id,b.amount,b.sequence_number,b.accepted_at,a.ends_at,exists(select 1 from auction_extensions x where x.bid_id=b.id) extended from bids b join auctions a on a.id=b.auction_id where b.id=?",
            (rs, n) -> new BidAccepted(Sql.uuid(rs, "id"), Sql.uuid(rs, "auction_id"), Sql.decimal(rs, "amount"), Sql.integer(rs, "sequence_number"), Sql.instant(rs, "accepted_at"), Sql.instant(rs, "ends_at"), Sql.bool(rs, "extended")), id));
    }

    public AuctionWinner bidderOf(UUID bid) { return one(jdbc.query("select bidder_id,amount from bids where id=?", (rs, n) -> new AuctionWinner(Sql.uuid(rs, "bidder_id"), rs.getLong("amount")), bid)); }

    public UUID sellerOfAuction(UUID auction) { return one(jdbc.queryForList("select p.seller_id from auctions a join products p on p.id=a.product_id where a.id=?", UUID.class, auction)); }

    public AuctionCreationKey findByCreationKey(UUID product, String key) {
        var rows = jdbc.query("select id,request_hash from auctions where product_id=? and creation_key=?", (rs, n) -> new AuctionCreationKey(Sql.uuid(rs, "id"), rs.getString("request_hash")), product, key);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public UUID insertDraft(UUID eventId, UUID product, String creationKey, String requestHash, long startingPrice, long increment, Instant starts, Instant ends, String sku, String title, String description,
                            String condition, String image, int productVersion, UUID pickupId, String pickupName, String pickupPhone, String pickupAddress,
                            Long reserve, Long buyNow, Long estimate, int autoRelist, UUID relistOf, int relistCount) {
        return jdbc.queryForObject("insert into auctions(product_id,creation_key,request_hash,status,starting_price,bid_increment,starts_at,ends_at,sku_snapshot,product_title_snapshot,product_description_snapshot,condition_snapshot,image_ref_snapshot,product_version_snapshot,shipping_fee_snapshot,shipping_quote_reference,pickup_address_id,pickup_contact_name_snapshot,pickup_contact_phone_snapshot,pickup_address_snapshot,event_id,reserve_price,buy_now_price,estimated_value,auto_relist_remaining,relist_of,relist_count) values(?,?,?,'DRAFT',?,?,?,?,?,?,?,?,?,?,30000,?,?,?,?,?,?,?,?,?,?,?,?) returning id",
            UUID.class, product, creationKey, requestHash, startingPrice, increment, Timestamp.from(starts), Timestamp.from(ends), sku, title, description, condition, image, productVersion,
            "AUCTION-QUOTE-" + UUID.randomUUID(), pickupId, pickupName, pickupPhone, pickupAddress, eventId, reserve, buyNow, estimate, autoRelist, relistOf, relistCount);
    }

    public boolean takeSlot(UUID event, UUID seller, int limit) {
        return !jdbc.queryForList("insert into seller_event_slots(event_id,seller_id,used) values(?,?,1) on conflict (event_id,seller_id) do update set used=seller_event_slots.used+1 where seller_event_slots.used<? returning used",
            Integer.class, event, seller, limit).isEmpty();
    }

    public UUID eventOf(UUID auction) { return one(jdbc.queryForList("select event_id from auctions where id=?", UUID.class, auction)); }

    public UUID productIdOf(UUID auction) { return one(jdbc.queryForList("select product_id from auctions where id=?", UUID.class, auction)); }

    public AuctionRecord lock(UUID id) { return one(jdbc.query("select * from auctions where id=? for update", ROW, id)); }

    public AuctionRecord get(UUID id) { return one(jdbc.query("select * from auctions where id=?", ROW, id)); }

    public void updateDraft(UUID id, long startingPrice, long increment, Instant starts, Instant ends, UUID eventId, Long reserve, Long buyNow, int autoRelist) {
        jdbc.update("update auctions set starting_price=?,bid_increment=?,starts_at=?,ends_at=?,event_id=?,reserve_price=?,buy_now_price=?,auto_relist_remaining=?,version=version+1 where id=?",
            startingPrice, increment, Timestamp.from(starts), Timestamp.from(ends), eventId, reserve, buyNow, autoRelist, id);
    }

    /** Amount of the highest bid, null when nobody has bid. */
    public Long highestAmount(UUID id) {
        var rows = jdbc.queryForList("select b.amount from auctions a join bids b on b.id=a.highest_bid_id where a.id=?", Long.class, id);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public void markBoughtNow(UUID id) { jdbc.update("update auctions set bought_now=true,version=version+1 where id=?", id); }

    /** A relist is attempted once per ended lot: remaining relists drop to 0 when it ends, is created, or cannot be created. */
    public void stopRelist(UUID id) { jdbc.update("update auctions set auto_relist_remaining=0,version=version+1 where id=? and auto_relist_remaining>0", id); }

    /** Ended lots (no bids, or reserve not met) that asked for an automatic relist and have none yet. */
    public List<UUID> dueForRelist() {
        return jdbc.queryForList("select a.id from auctions a where a.status in('NO_BIDS','RESERVE_NOT_MET') and a.auto_relist_remaining>0 and not exists(select 1 from auctions c where c.relist_of=a.id) order by a.created_at,a.id limit 25", UUID.class);
    }

    public int cancel(UUID id, UUID by, String reason) {
        return jdbc.update("update auctions set status='CANCELLED',cancelled_at=clock_timestamp(),cancelled_by=?,cancel_reason=?,version=version+1 where id=? and status in('DRAFT','SCHEDULED','ACTIVE')", by, reason, id);
    }

    public boolean hasOpenAuction(UUID product) {
        return jdbc.queryForObject("select exists(select 1 from auctions where product_id=? and status in('SCHEDULED','ACTIVE'))", Boolean.class, product);
    }

    public int bidCount(UUID id) { return jdbc.queryForObject("select count(*) from bids where auction_id=?", Integer.class, id); }

    public List<UUID> bidderIds(UUID id) { return jdbc.queryForList("select distinct bidder_id from bids where auction_id=?", UUID.class, id); }

    public void publish(UUID id) { jdbc.update("update auctions set status='SCHEDULED',published_at=clock_timestamp(),version=version+1 where id=?", id); }

    public void setStatus(UUID id, String status) { jdbc.update("update auctions set status=?,version=version+1 where id=?", status, id); }

    public void settleWon(UUID id, int paymentWindowSeconds) {
        jdbc.update("""
            with t as (select clock_timestamp() ts)
            update auctions a set status='WON',winning_bid_id=a.highest_bid_id,settled_at=t.ts,result_ready_at=t.ts,payment_window_seconds=?,
                   winner_payment_due_at=t.ts+?*interval '1 second',version=a.version+1
            from t where a.id=? and a.status in('SCHEDULED','ACTIVE')""", paymentWindowSeconds, paymentWindowSeconds, id);
    }

    public UUID placeBid(UUID auction, UUID bidder, long amount, String key, String requestHash) {
        return jdbc.queryForObject("select place_bid(?,?,?,?,?)", UUID.class, auction, bidder, amount, key, requestHash);
    }

    public List<UUID> dueForAdvance() {
        return jdbc.queryForList("select id from auctions where (status='SCHEDULED' and starts_at<=clock_timestamp()) or (status in('SCHEDULED','ACTIVE') and ends_at<=clock_timestamp()) order by ends_at,id limit 25", UUID.class);
    }

    public List<UUID> dueForPaymentExpiry() {
        return jdbc.queryForList("select a.id from auctions a where a.status='WON' and a.winner_payment_due_at<clock_timestamp() and exists(select 1 from orders o where o.auction_id=a.id and o.status='CANCELLED' and o.payment_due_at<clock_timestamp()) order by a.winner_payment_due_at,a.id limit 25", UUID.class);
    }

    private static <T> T one(List<T> rows) {
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }
}
