package com.group04.platform.orders.repository;

import com.group04.platform.orders.dto.CouponDtos.CouponCost;
import com.group04.platform.orders.dto.CouponDtos.MonthCost;
import com.group04.platform.orders.model.CouponEvaluation.Applied;
import com.group04.platform.orders.model.CouponRecord;
import com.group04.platform.orders.model.CouponTerms;
import com.group04.platform.platform.jdbc.Sql;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class CouponRepository {
    private static final String SELECT = "select c.id,c.code,c.title,c.kind,c.percent_bps,c.amount,c.max_discount,c.min_order,c.category_id,cat.name category_name,c.user_id,c.grant_on,c.template_id,c.starts_at,c.ends_at,c.total_limit,c.per_user_limit,c.used_count,c.status,c.seller_id,c.funded_by,c.new_buyer_only,c.product_id,pr.title product_title from coupons c left join categories cat on cat.id=c.category_id left join products pr on pr.id=c.product_id ";
    private static final RowMapper<CouponRecord> ROW = (rs, n) -> new CouponRecord(Sql.uuid(rs, "id"), rs.getString("code"), rs.getString("title"), rs.getString("kind"), (Integer) rs.getObject("percent_bps"), (Long) rs.getObject("amount"),
        (Long) rs.getObject("max_discount"), rs.getLong("min_order"), Sql.uuid(rs, "category_id"), rs.getString("category_name"), Sql.uuid(rs, "user_id"), rs.getString("grant_on"), Sql.uuid(rs, "template_id"),
        Sql.instant(rs, "starts_at"), Sql.instant(rs, "ends_at"), (Integer) rs.getObject("total_limit"), rs.getInt("per_user_limit"), rs.getInt("used_count"), rs.getString("status"), Sql.uuid(rs, "seller_id"), rs.getString("funded_by"), rs.getBoolean("new_buyer_only"), Sql.uuid(rs, "product_id"), rs.getString("product_title"));

    private final JdbcTemplate jdbc;

    public CouponRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public CouponRecord byCode(String code) {
        var rows = jdbc.query(SELECT + "where c.code=?", ROW, code);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public CouponRecord find(UUID id) {
        var rows = jdbc.query(SELECT + "where c.id=?", ROW, id);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    /** Takes the row locks of the coupons of a checkout, always in the same order, so two checkouts that share a coupon queue up instead of deadlocking. */
    public void lock(List<UUID> ids) {
        for (UUID id : ids.stream().sorted().toList()) jdbc.queryForList("select id from coupons where id=? for update", UUID.class, id);
    }

    public int usedBy(UUID coupon, UUID user) {
        return jdbc.queryForObject("select count(*) from coupon_redemptions where coupon_id=? and user_id=? and state='APPLIED'", Integer.class, coupon, user);
    }

    /** Counts one more use, unless the coupon is used up; false when it is. */
    public boolean take(UUID coupon) {
        return jdbc.update("update coupons set used_count=used_count+1 where id=? and (total_limit is null or used_count<total_limit)", coupon) == 1;
    }

    public void redeem(UUID coupon, UUID order, UUID user, Applied a) {
        jdbc.update("insert into coupon_redemptions(coupon_id,order_id,user_id,kind,amount,funded_by) values(?,?,?,?,?,?)", coupon, order, user, a.kind(), a.amount(), a.fundedBy());
    }

    public UUID insert(CouponTerms t, UUID by, UUID seller, String status) {
        return jdbc.queryForObject("insert into coupons(code,title,kind,percent_bps,amount,max_discount,min_order,category_id,user_id,grant_on,starts_at,ends_at,total_limit,per_user_limit,created_by,seller_id,funded_by,status,new_buyer_only,product_id) values(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) returning id",
            UUID.class, t.code(), t.title(), t.kind(), t.percentBps(), t.amount(), t.maxDiscount(), t.minOrder(), t.categoryId(), t.userId(), t.grantOn(), Timestamp.from(t.startsAt()), Timestamp.from(t.endsAt()), t.totalLimit(), t.perUserLimit(), by, seller,
            seller == null ? "PLATFORM" : "SELLER", status, t.newBuyerOnly(), t.productId());
    }

    /** Rewrites every term of a coupon that is still a draft; a published coupon is untouched (and the database refuses it too). */
    public int updateTerms(UUID id, CouponTerms t) {
        return jdbc.update("update coupons set code=?,title=?,kind=?,percent_bps=?,amount=?,max_discount=?,min_order=?,category_id=?,user_id=?,grant_on=?,starts_at=?,ends_at=?,total_limit=?,per_user_limit=?,new_buyer_only=?,product_id=? where id=? and status='DRAFT'",
            t.code(), t.title(), t.kind(), t.percentBps(), t.amount(), t.maxDiscount(), t.minOrder(), t.categoryId(), t.userId(), t.grantOn(), Timestamp.from(t.startsAt()), Timestamp.from(t.endsAt()), t.totalLimit(), t.perUserLimit(), t.newBuyerOnly(), t.productId(), id);
    }

    /** Publishing a draft: it is SCHEDULED when it starts later, ACTIVE when it starts now (the status job moves it on from there). */
    public int publish(UUID id) {
        return jdbc.update("update coupons set status=case when starts_at>clock_timestamp() then 'SCHEDULED' else 'ACTIVE' end where id=? and status='DRAFT'", id);
    }

    /**
     * The status follows the calendar: a scheduled campaign whose first day has come becomes ACTIVE, a scheduled or running one past its end becomes ENDED. Paused (INACTIVE) and draft campaigns are left alone.
     * Returns how many rows moved.
     */
    public int rollStatuses() {
        int ended = jdbc.update("update coupons set status='ENDED' where status in('ACTIVE','SCHEDULED') and ends_at<=clock_timestamp()");
        int started = jdbc.update("update coupons set status='ACTIVE' where status='SCHEDULED' and starts_at<=clock_timestamp() and ends_at>clock_timestamp()");
        return ended + started;
    }

    public int deleteDraft(UUID id) { return jdbc.update("delete from coupons where id=? and status='DRAFT'", id); }

    /** True when the buyer already has an order that was not cancelled: on the platform, or, with a seller, at that shop. */
    public boolean hasEarlierOrder(UUID buyer, UUID seller) {
        return Boolean.TRUE.equals(jdbc.queryForObject("select exists(select 1 from orders where buyer_id=? and status<>'CANCELLED' and (?::uuid is null or seller_id=?))", Boolean.class, buyer, seller, seller));
    }

    public UUID sellerOfProduct(UUID product) {
        var rows = jdbc.queryForList("select seller_id from products where id=?", UUID.class, product);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public String titleOfProduct(UUID product) {
        var rows = jdbc.queryForList("select title from products where id=?", String.class, product);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public String nameOf(UUID user) {
        var names = jdbc.queryForList("select full_name from users where id=?", String.class, user);
        return names.isEmpty() ? "" : names.getFirst();
    }

    public int update(UUID id, String status, Instant ends, Integer totalLimit, String title) {
        return jdbc.update("update coupons set status=coalesce(?,status),ends_at=coalesce(?,ends_at),total_limit=coalesce(?,total_limit),title=coalesce(?,title) where id=?", status, ends == null ? null : Timestamp.from(ends), totalLimit, title, id);
    }

    /** A campaign that was paused or ended goes back to the state its calendar says: SCHEDULED before its first day, ACTIVE while it runs, ENDED after. Used after the maker resumed it or moved its end. */
    public void realign(UUID id) {
        jdbc.update("update coupons set status=case when ends_at<=clock_timestamp() then 'ENDED' when starts_at>clock_timestamp() then 'SCHEDULED' else 'ACTIVE' end where id=? and status in('ACTIVE','SCHEDULED','ENDED')", id);
    }

    public List<CouponRecord> all() { return jdbc.query(SELECT + "where c.seller_id is null and (c.template_id is null or c.created_at>clock_timestamp()-interval '90 days') order by c.created_at desc,c.id limit 300", ROW); }

    public List<CouponRecord> ofSeller(UUID seller) { return jdbc.query(SELECT + "where c.seller_id=? order by c.created_at desc,c.id limit 300", ROW, seller); }

    /** What a seller's coupons have cost them: uses and money given, per coupon. */
    public List<CouponCost> costsOfSeller(UUID seller) {
        return jdbc.query("select c.code,c.title,c.kind,count(*) filter(where r.state='APPLIED') applied,count(*) filter(where r.state='RELEASED') released,coalesce(sum(r.amount) filter(where r.state='APPLIED'),0) total from coupons c join coupon_redemptions r on r.coupon_id=c.id where c.seller_id=? group by c.id order by total desc,c.code limit 100",
            (rs, n) -> new CouponCost(rs.getString("code"), rs.getString("title"), rs.getString("kind"), rs.getLong("applied"), rs.getLong("released"), Sql.decimal(rs, "total")), seller);
    }

    /** Coupons a buyer may pick: public ones and their own, in their window, not used up by the sale or by them. */
    public List<CouponRecord> availableTo(UUID user, UUID seller) {
        return jdbc.query(SELECT + "where c.status='ACTIVE' and c.grant_on is null and (c.seller_id is null or c.seller_id=?) and clock_timestamp()>=c.starts_at and clock_timestamp()<c.ends_at and (c.user_id is null or c.user_id=?) and (c.total_limit is null or c.used_count<c.total_limit) "
            + "and (select count(*) from coupon_redemptions r where r.coupon_id=c.id and r.user_id=? and r.state='APPLIED')<c.per_user_limit order by c.ends_at,c.id limit 50", ROW, seller, user, user);
    }

    /** Personal copies of the automatic coupons for buyers who have just earned them. Returns (copy, user, title, code) for each new one so the buyer can be told. */
    public List<Object[]> grant(String event) {
        String earned = event.equals("SIGNUP") ? "u.created_at>=t.created_at" : "exists(select 1 from orders o where o.buyer_id=u.id and o.status='COMPLETED')";
        return jdbc.query("insert into coupons(code,title,kind,percent_bps,amount,max_discount,min_order,category_id,user_id,template_id,starts_at,ends_at,per_user_limit,created_by) "
            + "select t.code||'-'||upper(substr(md5(random()::text||u.id::text||t.id::text),1,6)),t.title,t.kind,t.percent_bps,t.amount,t.max_discount,t.min_order,t.category_id,u.id,t.id,greatest(clock_timestamp(),t.starts_at),t.ends_at,1,t.created_by "
            + "from coupons t join users u on user_has_permission(u.id,'CART.MANAGE') where t.grant_on=? and t.status='ACTIVE' and t.ends_at>clock_timestamp() and " + earned
            + " and not exists(select 1 from coupons c where c.template_id=t.id and c.user_id=u.id) limit 200 on conflict do nothing returning id,user_id,title,code",
            (rs, n) -> new Object[] {Sql.uuid(rs, "id"), Sql.uuid(rs, "user_id"), rs.getString("title"), rs.getString("code")}, event);
    }

    public List<CouponCost> costs() {
        return jdbc.query("select c.code,c.title,c.kind,count(*) filter(where r.state='APPLIED') applied,count(*) filter(where r.state='RELEASED') released,coalesce(sum(r.amount) filter(where r.state='APPLIED'),0) total "
            + "from coupons c join coupon_redemptions r on r.coupon_id=c.id where c.seller_id is null group by c.id order by total desc,c.code limit 100",
            (rs, n) -> new CouponCost(rs.getString("code"), rs.getString("title"), rs.getString("kind"), rs.getLong("applied"), rs.getLong("released"), Sql.decimal(rs, "total")));
    }

    /** Per month, for orders that were paid: what the platform earned in commission, what its coupons cost, and the difference. */
    public List<MonthCost> months() {
        return jdbc.query("select to_char(o.created_at at time zone 'Asia/Ho_Chi_Minh','YYYY-MM') m,count(*) orders,sum(o.goods_amount) goods,sum(o.discount_amount) discount,"
            + "sum(o.shipping_discount-o.seller_shipping_discount) shipping,sum(o.seller_shipping_discount) seller_shipping,sum(" + PayableRepository.FEE + ") commission "
            + "from orders o where o.status in('PAID','PREPARING','IN_DELIVERY','DELIVERED','COMPLETED') group by m order by m desc limit 12",
            (rs, n) -> new MonthCost(rs.getString("m"), rs.getLong("orders"), Sql.decimal(rs, "goods"), Sql.decimal(rs, "discount"), Sql.decimal(rs, "shipping"), Sql.decimal(rs, "commission"),
                Long.toString(rs.getLong("commission") - rs.getLong("discount") - rs.getLong("shipping")), Sql.decimal(rs, "seller_shipping")));
    }
}
