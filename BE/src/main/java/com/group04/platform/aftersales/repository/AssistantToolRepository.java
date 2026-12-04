package com.group04.platform.aftersales.repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

/**
 * What the assistant may look up, and nothing else. Every query that is about a person is tied to the signed-in user's own id in its WHERE clause, and none of them selects a name, phone number, address, email or
 * bank detail of anyone: the rows leave the system for the AI service. Public queries (products, auction lots, the calendar) return only what any visitor can see on the site.
 */
@Repository
public class AssistantToolRepository {
    private static final String ORDER_HEAD = """
        select o.id, o.order_number, o.status, o.total_amount, o.shipping_fee, o.created_at, o.paid_at, o.completed_at, o.cancelled_at, o.payment_due_at, o.source,
               case when o.buyer_id = ? then 'BUYER' else 'SELLER' end as side,
               (select string_agg(left(i.product_title_snapshot, 80) || ' ×' || i.quantity, '; ' order by i.line_number) from order_items i where i.order_id = o.id) as items,
               s.tracking_code, s.delivery_status, s.handed_over_at, s.delivered_at
          from orders o left join shipments s on s.order_id = o.id
        """;

    private final JdbcTemplate jdbc;

    AssistantToolRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    // ---- the user's own data ----

    public List<Map<String, Object>> orders(UUID user, String status, int limit) {
        return jdbc.queryForList(ORDER_HEAD + " where (o.buyer_id = ? or o.seller_id = ?) and (?::text is null or o.status = ?) order by o.created_at desc, o.id limit ?",
            user, user, user, status, status, limit);
    }

    /** One order of the user (as buyer or seller) by its number, or empty. */
    public List<Map<String, Object>> order(UUID user, String orderNumber) {
        return jdbc.queryForList(ORDER_HEAD + " where (o.buyer_id = ? or o.seller_id = ?) and upper(o.order_number) = upper(?) limit 1", user, user, user, orderNumber);
    }

    public List<Map<String, Object>> paymentsOf(UUID order) {
        return jdbc.queryForList("select attempt_number, provider_mode, status, requested_amount, verified_at from payments where order_id = ? order by attempt_number desc limit 3", order);
    }

    public List<Map<String, Object>> refundsOf(UUID order) {
        return jdbc.queryForList("select reason_code, status, amount, requested_at, processed_at from refunds where order_id = ? order by requested_at desc limit 3", order);
    }

    public List<Map<String, Object>> casesOfOrder(UUID order) {
        return jdbc.queryForList("select id, case_type, status, opened_at, due_at, decision, return_status from order_cases where order_id = ? order by opened_at desc limit 3", order);
    }

    public String cancelReason(UUID order) {
        var rows = jdbc.queryForList("select left(cancel_reason, 200) from orders where id = ?", String.class, order);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public List<Map<String, Object>> cases(UUID user, int limit) {
        return jdbc.queryForList("""
            select c.id, c.case_type, c.status, c.opened_at, c.due_at, c.decision, c.return_status, o.order_number, o.id as order_id,
                   case when o.buyer_id = ? then 'BUYER' else 'SELLER' end as side
              from order_cases c join orders o on o.id = c.order_id
             where o.buyer_id = ? or o.seller_id = ?
             order by c.opened_at desc limit ?
            """, user, user, user, limit);
    }

    public List<Map<String, Object>> wallet(UUID user) {
        return jdbc.queryForList("select balance, updated_at from wallets where user_id = ?", user);
    }

    public List<Map<String, Object>> ledger(UUID user, int limit) {
        return jdbc.queryForList("""
            select l.entry_type, l.source, l.amount, l.balance_after, l.created_at
              from wallet_ledger l join wallets w on w.id = l.wallet_id
             where w.user_id = ? order by l.seq desc limit ?
            """, user, limit);
    }

    public List<Map<String, Object>> myAuctions(UUID user, int limit) {
        return jdbc.queryForList("""
            select a.id, a.product_title_snapshot as title, a.status, a.starting_price, a.starts_at, a.ends_at, a.winner_payment_due_at,
                   (select b.amount from bids b where b.id = a.highest_bid_id) as top_bid,
                   (select count(*) from bids x where x.auction_id = a.id) as bids,
                   (select count(distinct x.bidder_id) from bids x where x.auction_id = a.id) as bidders,
                   (select max(b.amount) from bids b where b.auction_id = a.id and b.bidder_id = ?) as my_bid,
                   exists (select 1 from bids b where b.id = a.winning_bid_id and b.bidder_id = ?) as won_by_me,
                   exists (select 1 from auction_watch w where w.auction_id = a.id and w.buyer_id = ?) as watching
              from auctions a
             where exists (select 1 from auction_watch w where w.auction_id = a.id and w.buyer_id = ?)
                or exists (select 1 from bids b where b.auction_id = a.id and b.bidder_id = ?)
             order by coalesce(a.ends_at, a.created_at) desc, a.id limit ?
            """, user, user, user, user, user, limit);
    }

    // ---- public data ----

    public List<Map<String, Object>> calendar(int limit) {
        return jdbc.queryForList("select starts_at, base_ends_at from auction_events where base_ends_at > clock_timestamp() order by starts_at limit ?", limit);
    }

    /** Public fixed-price listings, as the site shows them. {@code words} are plain keywords (accents do not matter); a listing needs to match at least one, and the more it matches the higher it ranks. */
    public List<Map<String, Object>> products(List<String> words, String category, Long minPrice, Long maxPrice, boolean inStockOnly, int limit) {
        var args = new ArrayList<Object>();
        var score = new StringBuilder("0");
        for (var word : words) {
            score.append(" + (case when unaccent(lower(concat_ws(' ', p.title, c.name, u.full_name))) like '%' || unaccent(lower(?)) || '%' then 1 else 0 end)");
            args.add(escape(word));
        }
        var sql = new StringBuilder("""
            select * from (
              select p.id, p.title, p.price_amount, p.condition, c.name as category, u.full_name as seller, p.on_hand_quantity - p.reserved_quantity as stock, p.created_at,
            """);
        sql.append(" (").append(score).append(") as score from products p join users u on u.id = p.seller_id join categories c on c.id = p.category_id ")
            .append("where p.status = 'ACTIVE' and p.moderation_status = 'APPROVED' and u.status = 'ACTIVE' and c.status = 'ACTIVE' and p.fixed_sale_enabled ");
        if (category != null) { sql.append("and unaccent(lower(c.name)) like '%' || unaccent(lower(?)) || '%' "); args.add(escape(category)); }
        if (minPrice != null) { sql.append("and p.price_amount >= ? "); args.add(minPrice); }
        if (maxPrice != null) { sql.append("and p.price_amount <= ? "); args.add(maxPrice); }
        if (inStockOnly) sql.append("and p.on_hand_quantity > p.reserved_quantity ");
        sql.append(") t where ").append(words.isEmpty() ? "true" : "score > 0").append(" order by score desc, created_at desc, id limit ?");
        args.add(limit);
        return jdbc.queryForList(sql.toString(), args.toArray());
    }

    public List<Map<String, Object>> product(UUID id) {
        return jdbc.queryForList("""
            select p.id, p.title, p.price_amount, p.condition, c.name as category, u.full_name as seller, p.on_hand_quantity - p.reserved_quantity as stock,
                   p.fixed_sale_enabled, p.auction_enabled, left(regexp_replace(coalesce(p.description, ''), '\\s+', ' ', 'g'), 400) as description
              from products p join users u on u.id = p.seller_id join categories c on c.id = p.category_id
             where p.id = ? and p.status = 'ACTIVE' and p.moderation_status = 'APPROVED' and u.status = 'ACTIVE' and c.status = 'ACTIVE'
            """, id);
    }

    public List<Map<String, Object>> auctions(List<String> words, String state, Long maxPrice, int limit) {
        var args = new ArrayList<Object>();
        var score = new StringBuilder("0");
        for (var word : words) {
            score.append(" + (case when unaccent(lower(concat_ws(' ', a.product_title_snapshot, u.full_name))) like '%' || unaccent(lower(?)) || '%' then 1 else 0 end)");
            args.add(escape(word));
        }
        var sql = new StringBuilder("select * from (select a.id, a.product_title_snapshot as title, a.status, a.starting_price, a.bid_increment, a.starts_at, a.ends_at, u.full_name as seller, ");
        sql.append("coalesce(b.amount, a.starting_price) as price, (select count(*) from bids x where x.auction_id = a.id) as bids, (select count(distinct x.bidder_id) from bids x where x.auction_id = a.id) as bidders, (").append(score).append(") as score ")
            .append("from auctions a join products p on p.id = a.product_id join users u on u.id = p.seller_id left join bids b on b.id = a.highest_bid_id ")
            .append("where a.status in (").append(state == null ? "'SCHEDULED','ACTIVE'" : "'" + state + "'").append(") ");
        if (maxPrice != null) { sql.append("and coalesce(b.amount, a.starting_price) <= ? "); args.add(maxPrice); }
        sql.append(") t where ").append(words.isEmpty() ? "true" : "score > 0").append(" order by score desc, ends_at, id limit ?");
        args.add(limit);
        return jdbc.queryForList(sql.toString(), args.toArray());
    }

    public List<Map<String, Object>> auction(UUID id, UUID user) {
        return jdbc.queryForList("""
            select a.id, a.product_title_snapshot as title, a.status, a.starting_price, a.bid_increment, a.starts_at, a.ends_at, u.full_name as seller,
                   coalesce(b.amount, a.starting_price) as price, (select count(*) from bids x where x.auction_id = a.id) as bids, (select count(distinct x.bidder_id) from bids x where x.auction_id = a.id) as bidders,
                   (select max(m.amount) from bids m where m.auction_id = a.id and m.bidder_id = ?) as my_bid,
                   exists (select 1 from auction_watch w where w.auction_id = a.id and w.buyer_id = ?) as watching,
                   left(regexp_replace(coalesce(a.product_description_snapshot, ''), '\\s+', ' ', 'g'), 400) as description
              from auctions a join products p on p.id = a.product_id join users u on u.id = p.seller_id left join bids b on b.id = a.highest_bid_id
             where a.id = ? and a.status in ('SCHEDULED', 'ACTIVE', 'WON', 'NO_BIDS', 'RESERVE_NOT_MET')
            """, user, user, id);
    }

    public UUID sellerOfProduct(UUID product) {
        var rows = jdbc.queryForList("select seller_id from products where id = ?", UUID.class, product);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    /** True when the user is the buyer of the order. */
    public boolean isBuyerOf(UUID user, UUID order) {
        return Boolean.TRUE.equals(jdbc.queryForObject("select exists (select 1 from orders where id = ? and buyer_id = ?)", Boolean.class, order, user));
    }

    private static String escape(String word) { return word.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_"); }
}
