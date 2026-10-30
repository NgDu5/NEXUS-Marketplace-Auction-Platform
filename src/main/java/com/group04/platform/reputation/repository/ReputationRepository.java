package com.group04.platform.reputation.repository;

import com.group04.platform.platform.jdbc.Sql;
import com.group04.platform.reputation.dto.ReputationDtos.Entry;
import com.group04.platform.reputation.dto.ReputationDtos.Suspension;
import com.group04.platform.reputation.model.OpenSuspension;
import com.group04.platform.reputation.model.Violation;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class ReputationRepository {
    private static final String COLUMNS = "id,entry_type,order_id,reverses_entry_id,points,score_before,score_after,reason,actor_id,created_at";
    private static final RowMapper<Entry> ENTRY = (rs, n) -> new Entry(Sql.uuid(rs, "id"), rs.getString("entry_type"), Sql.uuid(rs, "order_id"), Sql.uuid(rs, "reverses_entry_id"), rs.getInt("points"),
        rs.getInt("score_before"), rs.getInt("score_after"), rs.getString("reason"), Sql.uuid(rs, "actor_id"), Sql.instant(rs, "created_at"));

    private final JdbcTemplate jdbc;

    public ReputationRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public void lockUser(UUID user) { jdbc.queryForList("select id from users where id=? for update", UUID.class, user); }

    public int lockScore(UUID user) {
        lockUser(user);
        jdbc.update("insert into buyer_reputation(user_id) values(?) on conflict (user_id) do nothing", user);
        return jdbc.queryForObject("select score from buyer_reputation where user_id=? for update", Integer.class, user);
    }

    public int score(UUID user) {
        var rows = jdbc.queryForList("select score from buyer_reputation where user_id=?", Integer.class, user);
        return rows.isEmpty() ? 100 : rows.getFirst();
    }

    public void setScore(UUID user, int score) { jdbc.update("update buyer_reputation set score=?,version=version+1,updated_at=clock_timestamp() where user_id=?", score, user); }

    public UUID insertPenalty(UUID user, UUID order, int points, int before, int after, String reason) {
        return jdbc.queryForObject("insert into reputation_ledger(user_id,entry_type,order_id,points,score_before,score_after,reason) values(?,'NO_PAYMENT_PENALTY',?,?,?,?,?) returning id", UUID.class, user, order, points, before, after, reason);
    }

    public UUID insertReversal(UUID user, UUID order, UUID penalty, int points, int before, int after, String reason, UUID actor) {
        return jdbc.queryForObject("insert into reputation_ledger(user_id,entry_type,order_id,reverses_entry_id,points,score_before,score_after,reason,actor_id) values(?,'PENALTY_REVERSAL',?,?,?,?,?,?,?) returning id",
            UUID.class, user, order, penalty, points, before, after, reason, actor);
    }

    public Entry penaltyOfOrder(UUID order) {
        var rows = jdbc.query("select " + COLUMNS + " from reputation_ledger where order_id=? and entry_type='NO_PAYMENT_PENALTY'", ENTRY, order);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public Entry find(UUID id) {
        var rows = jdbc.query("select " + COLUMNS + " from reputation_ledger where id=?", ENTRY, id);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public UUID userOf(UUID entry) {
        var rows = jdbc.queryForList("select user_id from reputation_ledger where id=?", UUID.class, entry);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public Entry reversalOf(UUID penalty) {
        var rows = jdbc.query("select " + COLUMNS + " from reputation_ledger where reverses_entry_id=?", ENTRY, penalty);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public List<Violation> validViolations(UUID user) {
        return jdbc.query("select l.id,l.created_at from reputation_ledger l where l.user_id=? and l.entry_type='NO_PAYMENT_PENALTY' and not exists(select 1 from reputation_ledger r where r.reverses_entry_id=l.id) order by l.seq desc limit 50",
            (rs, n) -> new Violation(Sql.uuid(rs, "id"), Sql.instant(rs, "created_at")), user);
    }

    private static final String SUSPENSION = "select id,starts_at,blocked_until,reason,lifted_at,lift_reason,(lifted_at is null and blocked_until>clock_timestamp()) active from buyer_bid_suspensions ";
    private static final RowMapper<Suspension> SUSPENSION_ROW = (rs, n) -> new Suspension(Sql.uuid(rs, "id"), Sql.instant(rs, "starts_at"), Sql.instant(rs, "blocked_until"), rs.getString("reason"),
        Sql.instant(rs, "lifted_at"), rs.getString("lift_reason"), rs.getBoolean("active"));

    public Suspension activeSuspension(UUID user) {
        var rows = jdbc.query(SUSPENSION + "where user_id=? and lifted_at is null and blocked_until>clock_timestamp() order by blocked_until desc limit 1", SUSPENSION_ROW, user);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public List<Suspension> suspensions(UUID user) { return jdbc.query(SUSPENSION + "where user_id=? order by created_at desc", SUSPENSION_ROW, user); }

    public UUID insertSuspension(UUID user, UUID triggeringEntry, Instant triggerAt, String reason) {
        return jdbc.queryForObject("with t as (select clock_timestamp() ts) insert into buyer_bid_suspensions(user_id,triggering_entry_id,trigger_at,starts_at,blocked_until,reason) select ?,?,?,t.ts,t.ts+interval '7 days',? from t returning id",
            UUID.class, user, triggeringEntry, Timestamp.from(triggerAt), reason);
    }

    public void linkViolation(UUID suspension, UUID penalty) { jdbc.update("insert into bid_suspension_violations(suspension_id,penalty_entry_id) values(?,?) on conflict do nothing", suspension, penalty); }

    public List<OpenSuspension> openSuspensionsOf(UUID penalty) {
        return jdbc.query("select s.id,s.trigger_at from buyer_bid_suspensions s join bid_suspension_violations v on v.suspension_id=s.id where v.penalty_entry_id=? and s.lifted_at is null",
            (rs, n) -> new OpenSuspension(Sql.uuid(rs, "id"), Sql.instant(rs, "trigger_at")), penalty);
    }

    public void lift(UUID suspension, String reason, UUID byEntry) {
        jdbc.update("update buyer_bid_suspensions set lifted_at=clock_timestamp(),lift_reason=?,lifted_by_entry_id=? where id=? and lifted_at is null", reason, byEntry, suspension);
    }

    public List<Entry> entries(UUID user) { return jdbc.query("select " + COLUMNS + " from reputation_ledger where user_id=? order by seq desc", ENTRY, user); }
}
