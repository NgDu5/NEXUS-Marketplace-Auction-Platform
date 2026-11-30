package com.group04.platform.aftersales.repository;

import com.group04.platform.aftersales.model.AssistantAction;
import com.group04.platform.platform.jdbc.Sql;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

/** The assistant's proposals (changes nothing until the user confirms) and its question log (no question text is kept). */
@Repository
public class AssistantActionRepository {
    private static final RowMapper<AssistantAction> ROW = (rs, n) -> new AssistantAction(Sql.uuid(rs, "id"), Sql.uuid(rs, "user_id"), rs.getString("kind"), rs.getString("params"), rs.getString("summary"),
        rs.getString("state"), rs.getString("result"), rs.getString("result_link"), Sql.instant(rs, "created_at"), Sql.instant(rs, "expires_at"));
    private static final String COLUMNS = "select id, user_id, kind, params::text as params, summary, state, result, result_link, created_at, expires_at from assistant_actions ";

    private final JdbcTemplate jdbc;

    AssistantActionRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public UUID propose(UUID user, String kind, String paramsJson, String summary, Instant expiresAt) {
        return jdbc.queryForObject("insert into assistant_actions (user_id, kind, params, summary, expires_at) values (?, ?, ?::jsonb, ?, ?) returning id", UUID.class,
            user, kind, paramsJson, summary, java.sql.Timestamp.from(expiresAt));
    }

    /** The proposal, locked for the rest of the transaction, but only if it belongs to the user. */
    public AssistantAction lockOf(UUID id, UUID user) {
        var rows = jdbc.query(COLUMNS + "where id = ? and user_id = ? for update", ROW, id, user);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public AssistantAction find(UUID id, UUID user) {
        var rows = jdbc.query(COLUMNS + "where id = ? and user_id = ?", ROW, id, user);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public boolean decide(UUID id, String state, String result, String link) {
        return jdbc.update("update assistant_actions set state = ?, result = ?, result_link = ?, decided_at = clock_timestamp() where id = ? and state = 'PROPOSED'", state, result, link, id) == 1;
    }

    /** Pending proposals of this kind for the same target, so the same offer is not made twice in a row. */
    public UUID openDuplicate(UUID user, String kind, String paramsJson) {
        var ids = jdbc.queryForList("select id from assistant_actions where user_id = ? and kind = ? and params = ?::jsonb and state = 'PROPOSED' and expires_at > clock_timestamp() order by created_at desc limit 1",
            UUID.class, user, kind, paramsJson);
        return ids.isEmpty() ? null : ids.getFirst();
    }

    public List<AssistantAction> open(UUID user) {
        return jdbc.query(COLUMNS + "where user_id = ? and state = 'PROPOSED' and expires_at > clock_timestamp() order by created_at desc limit 10", ROW, user);
    }

    public void logTurn(UUID user, String outcome, int rounds, List<String> tools, int proposed, int millis) {
        jdbc.update("insert into assistant_turns (user_id, outcome, rounds, tools, proposed, millis) values (?, ?, ?, ?::text[], ?, ?)", user, outcome, rounds,
            "{" + String.join(",", tools.stream().map(t -> t.replaceAll("[^a-z_]", "")).toList()) + "}", proposed, millis);
    }

    public void pruneTurns(Instant cutoff) {
        jdbc.update("delete from assistant_turns where created_at < ?", java.sql.Timestamp.from(cutoff));
    }
}
