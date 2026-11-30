package com.group04.platform.catalog.repository;

import com.group04.platform.catalog.dto.ReviewDtos.ModerationPage;
import com.group04.platform.catalog.dto.ReviewDtos.ModerationReview;
import com.group04.platform.catalog.dto.ReviewDtos.ReviewFeed;
import com.group04.platform.catalog.model.OrderReviewRecord;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class ReviewRepository {
    public static final int PAGE_SIZE = 12;

    private static final String JOIN_ORDER = " from order_reviews r join orders o on o.id=r.order_id ";
    private static final String JOIN_BUYER = " join users b on b.id=o.buyer_id ";
    private static final String FIELDS = "select r.*,coalesce(nullif(left(btrim(b.full_name),1),'') || '•••','Người mua') reviewer ";

    private final JdbcTemplate jdbc;

    ReviewRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public record ReviewOrder(UUID buyer, UUID seller, String status, Instant completedAt) {}

    public ReviewOrder order(UUID id, UUID actor, boolean locking) {
        return jdbc.query("select buyer_id,seller_id,status,completed_at from orders where id=? and (buyer_id=? or seller_id=?)"
                + (locking ? " for update" : ""),
            (rs, n) -> new ReviewOrder(Sql.uuid(rs, "buyer_id"), Sql.uuid(rs, "seller_id"), rs.getString("status"),
                Sql.instant(rs, "completed_at")), id, actor, actor).stream().findFirst().orElseThrow(Failure::missing);
    }

    public boolean containsProduct(UUID order, UUID product) {
        return Boolean.TRUE.equals(jdbc.queryForObject("select exists(select 1 from order_items where order_id=? and product_id=?)",
            Boolean.class, order, product));
    }

    public List<OrderReviewRecord> forOrder(UUID id) {
        return jdbc.query(FIELDS + JOIN_ORDER + JOIN_BUYER + "where r.order_id=? order by r.created_at,r.id", ReviewRepository::row, id);
    }

    public OrderReviewRecord lockForOrder(UUID order, UUID review) {
        return one(jdbc.query(FIELDS + JOIN_ORDER + JOIN_BUYER + "where r.id=? and r.order_id=? for update of r",
            ReviewRepository::row, review, order));
    }

    public OrderReviewRecord lock(UUID id) {
        return one(jdbc.query(FIELDS + JOIN_ORDER + JOIN_BUYER + "where r.id=? for update of r", ReviewRepository::row, id));
    }

    public boolean insert(UUID order, UUID product, int rating, String comment) {
        return jdbc.update("insert into order_reviews(order_id,product_id,rating,comment) values(?,?,?,?) on conflict do nothing",
            order, product, rating, comment) == 1;
    }

    public void edit(UUID id, int rating, String comment) {
        jdbc.update("update order_reviews set rating=?,comment=?,edited_at=clock_timestamp() where id=?", rating, comment, id);
    }

    public void reply(UUID id, String reply) {
        jdbc.update("update order_reviews set seller_reply=?,seller_replied_at=clock_timestamp() where id=?", reply, id);
    }

    public void hide(UUID id, UUID actor, String reason) {
        jdbc.update("update order_reviews set hidden_by=?,hidden_reason=?,hidden_at=clock_timestamp() where id=?", actor, reason, id);
    }

    public ReviewFeed publicForProduct(UUID product, int page) {
        return publicFeed("r.product_id=?", product, page);
    }

    public ReviewFeed publicForShop(UUID seller, int page) {
        return publicFeed("r.product_id is null and o.seller_id=?", seller, page);
    }

    private ReviewFeed publicFeed(String target, UUID id, int page) {
        String scope = JOIN_ORDER + "where r.hidden_at is null and " + target;
        Summary summary = jdbc.queryForObject("select count(*) review_count,coalesce(round(avg(r.rating),1),0) review_average" + scope,
            (rs, n) -> new Summary(rs.getLong("review_count"), rs.getDouble("review_average")), id);
        if (summary == null || summary.count() == 0) return new ReviewFeed(0, 0, List.of());
        var list = jdbc.query(FIELDS + JOIN_ORDER + JOIN_BUYER + "where r.hidden_at is null and " + target
            + " order by r.created_at desc,r.id limit ? offset ?", ReviewRepository::row, id, PAGE_SIZE, page * PAGE_SIZE);
        return new ReviewFeed(summary.count(), summary.average(), list.stream().map(OrderReviewRecord::publicView).toList());
    }

    public ModerationPage moderation(String orderNumber, boolean hidden, int page) {
        var list = jdbc.query(FIELDS + """
            , o.order_number,
            coalesce((select a.shop_name from seller_applications a where a.user_id=s.id and a.status='APPROVED'),s.full_name) shop_name,
            i.product_title_snapshot
            """ + JOIN_ORDER + JOIN_BUYER + """
            join users s on s.id=o.seller_id
            left join order_items i on i.order_id=o.id and i.product_id=r.product_id
            where (r.hidden_at is not null)=? and position(lower(?) in lower(o.order_number))>0
            order by r.created_at desc,r.id limit ? offset ?
            """, (rs, n) -> new ModerationReview(Sql.uuid(rs, "order_id"), rs.getString("order_number"),
            rs.getString("shop_name"), rs.getString("product_title_snapshot"), row(rs, n).publicView(),
            Sql.instant(rs, "hidden_at"), rs.getString("hidden_reason")), hidden, orderNumber, PAGE_SIZE + 1, page * PAGE_SIZE);
        return new ModerationPage(list.stream().limit(PAGE_SIZE).toList(), list.size() > PAGE_SIZE);
    }

    private static OrderReviewRecord row(ResultSet rs, int row) throws SQLException {
        return new OrderReviewRecord(Sql.uuid(rs, "id"), Sql.uuid(rs, "order_id"), Sql.uuid(rs, "product_id"),
            rs.getString("reviewer"), rs.getInt("rating"), rs.getString("comment"), Sql.instant(rs, "created_at"),
            Sql.instant(rs, "edited_at"), rs.getString("seller_reply"), Sql.instant(rs, "seller_replied_at"), Sql.instant(rs, "hidden_at"));
    }

    private static OrderReviewRecord one(List<OrderReviewRecord> rows) {
        return rows.stream().findFirst().orElseThrow(Failure::missing);
    }

    private record Summary(long count, double average) {}
}
