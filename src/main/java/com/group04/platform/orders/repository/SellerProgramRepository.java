package com.group04.platform.orders.repository;

import com.group04.platform.orders.dto.SellerProgramDtos.SellerRow;
import com.group04.platform.platform.jdbc.Sql;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class SellerProgramRepository {
    public record Profile(String status, String note, Instant requestedAt, Instant verifiedAt, boolean enhanced, Integer levelOverride) {}
    public record Stats(int completed, int complaints, long daysSinceFirstSale) {}
    public record ActivePackage(String code, Instant startedAt, Instant expiresAt) {}

    private final JdbcTemplate jdbc;

    public SellerProgramRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public Profile profile(UUID seller) {
        var rows = jdbc.query("select verification_status,verification_note,requested_at,verified_at,enhanced,level_override from seller_profiles where seller_id=?",
            (rs, n) -> new Profile(rs.getString("verification_status"), rs.getString("verification_note"), Sql.instant(rs, "requested_at"), Sql.instant(rs, "verified_at"), rs.getBoolean("enhanced"), Sql.integer(rs, "level_override")), seller);
        return rows.isEmpty() ? new Profile("NONE", null, null, null, false, null) : rows.getFirst();
    }

    /** Creates the row if missing and locks it, so two staff decisions or a decision and a request cannot interleave. */
    public Profile lockProfile(UUID seller) {
        jdbc.update("insert into seller_profiles(seller_id) values(?) on conflict (seller_id) do nothing", seller);
        var rows = jdbc.query("select verification_status,verification_note,requested_at,verified_at,enhanced,level_override from seller_profiles where seller_id=? for update",
            (rs, n) -> new Profile(rs.getString("verification_status"), rs.getString("verification_note"), Sql.instant(rs, "requested_at"), Sql.instant(rs, "verified_at"), rs.getBoolean("enhanced"), Sql.integer(rs, "level_override")), seller);
        return rows.getFirst();
    }

    public void decide(UUID seller, String status, String note, UUID by, Boolean enhanced, Integer levelOverride) {
        jdbc.update("update seller_profiles set verification_status=?,verification_note=?,verified_at=case when ?='VERIFIED' then clock_timestamp() else null end,verified_by=case when ?='VERIFIED' then ?::uuid else null end,"
            + "enhanced=coalesce(?,enhanced),level_override=?,version=version+1,updated_at=clock_timestamp() where seller_id=?", status, note, status, status, by, enhanced, levelOverride, seller);
    }

    /** Orders completed, complaint cases ever opened on this seller's orders, and days since the first completed order. */
    public Stats stats(UUID seller) {
        return jdbc.queryForObject("""
            select (select count(*) from orders o where o.seller_id=? and o.status='COMPLETED'),
                   (select count(*) from order_cases c join orders o on o.id=c.order_id where o.seller_id=? and c.case_type='COMPLAINT'),
                   coalesce((select floor(extract(epoch from clock_timestamp()-min(o.completed_at))/86400) from orders o where o.seller_id=? and o.status='COMPLETED' and o.completed_at is not null),0)""",
            (rs, n) -> new Stats(rs.getInt(1), rs.getInt(2), rs.getLong(3)), seller, seller, seller);
    }

    public ActivePackage activePackage(UUID seller) {
        var rows = jdbc.query("select package_code,started_at,expires_at from seller_packages where seller_id=? and started_at<=clock_timestamp() and expires_at>clock_timestamp() order by case package_code when 'PRO' then 0 else 1 end, expires_at desc limit 1",
            (rs, n) -> new ActivePackage(rs.getString("package_code"), Sql.instant(rs, "started_at"), Sql.instant(rs, "expires_at")), seller);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public Instant lastExpiry(UUID seller, String code) {
        var rows = jdbc.query("select max(expires_at) e from seller_packages where seller_id=? and package_code=?", (rs, n) -> Sql.instant(rs, "e"), seller, code);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public void insertPackage(UUID seller, String code, Instant starts, Instant expires, long price, String reference) {
        jdbc.update("insert into seller_packages(seller_id,package_code,started_at,expires_at,price_amount,purchase_reference) values(?,?,?,?,?,?)", seller, code, Timestamp.from(starts), Timestamp.from(expires), price, reference);
    }

    public List<SellerRow> reviewQueue(String status, int page, int size) {
        return jdbc.query("select p.seller_id,u.full_name,u.email,p.verification_status,p.requested_at,(select count(*) from orders o where o.seller_id=p.seller_id and o.status='COMPLETED') completed "
            + "from seller_profiles p join users u on u.id=p.seller_id where (?::text is null or p.verification_status=?) order by p.verified_at desc nulls last,p.requested_at nulls last,p.seller_id limit ? offset ?",
            (rs, n) -> new SellerRow(Sql.uuid(rs, "seller_id"), rs.getString("full_name"), rs.getString("email"), rs.getString("verification_status"), Sql.instant(rs, "requested_at"), 0, rs.getInt("completed")), status, status, size, page * size);
    }

    public boolean isSeller(UUID user) {
        return jdbc.queryForObject("select exists(select 1 from users u join roles r on r.id=u.role_id where u.id=? and r.code='SELLER')", Boolean.class, user);
    }

    /** Value of this seller's auction orders created today (Asia/Ho_Chi_Minh), used to flag a day that exceeds the level's daily limit. */
    public long soldToday(UUID seller) {
        return jdbc.queryForObject("select coalesce(sum(o.total_amount-o.shipping_fee),0) from orders o where o.seller_id=? and o.status<>'CANCELLED' and o.created_at>=date_trunc('day', now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh'", Long.class, seller);
    }

    /** Amount already withdrawn or being withdrawn today by this seller. */
    public long withdrawnToday(UUID seller) {
        return jdbc.queryForObject("select coalesce(sum(amount),0) from seller_fund_ledger where seller_id=? and entry_type='WITHDRAW_HOLD' and created_at>=date_trunc('day', now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh'", Long.class, seller);
    }
}
