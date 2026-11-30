package com.group04.platform.catalog.repository;

import com.group04.platform.platform.Failure;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Repository
public class DossierAppraisalRepository {
    private static final String RESPONSE = """
        jsonb_strip_nulls(jsonb_build_object(
            'id', id, 'productId', product_id, 'productTitle', product_title, 'categoryCode', category_code,
            'revision', revision, 'status', status, 'requestedAt', requested_at, 'claimedAt', claimed_at,
            'completedAt', completed_at, 'outcome', outcome, 'note', note
        ))
        """;
    private static final String STAFF_RESPONSE = RESPONSE
        + " || jsonb_strip_nulls(jsonb_build_object('claimedBy', claimed_by)) || jsonb_build_object('dossier', dossier)";
    private final JdbcTemplate jdbc;
    private final ObjectMapper json;

    DossierAppraisalRepository(JdbcTemplate jdbc, ObjectMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    public record Assignment(UUID requester, UUID claimant, JsonNode value) {}

    public List<JsonNode> forProduct(UUID product) {
        return jdbc.query("select (" + RESPONSE + ")::text from dossier_appraisals where product_id=? order by revision desc",
            (row, n) -> json.readTree(row.getString(1)), product);
    }

    public List<JsonNode> queue(String status, int limit, int offset) {
        String order = status.equals("COMPLETED") ? "completed_at desc, id" : "requested_at, id";
        return jdbc.query("select (" + STAFF_RESPONSE + ")::text from dossier_appraisals where status=? order by " + order + " limit ? offset ?",
            (row, n) -> json.readTree(row.getString(1)), status, limit, offset);
    }

    public boolean request(UUID product, String title, String category, int revision, JsonNode dossier, UUID requester) {
        return jdbc.update("""
            insert into dossier_appraisals(product_id, product_title, category_code, revision, dossier, requested_by)
            values(?,?,?,?,?::jsonb,?) on conflict(product_id, revision) do nothing
            """, product, title, category, revision, dossier.toString(), requester) == 1;
    }

    public JsonNode requested(UUID product, int revision) {
        String data = jdbc.queryForObject("select (" + RESPONSE + ")::text from dossier_appraisals where product_id=? and revision=?",
            String.class, product, revision);
        return json.readTree(data);
    }

    public Assignment assignment(UUID id) {
        var rows = jdbc.query("select (" + STAFF_RESPONSE + ")::text, requested_by, claimed_by from dossier_appraisals where id=? for update",
            (row, n) -> new Assignment(row.getObject("requested_by", UUID.class), row.getObject("claimed_by", UUID.class),
                json.readTree(row.getString(1))), id);
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }

    public void claim(UUID id, UUID actor) {
        jdbc.update("update dossier_appraisals set status='IN_REVIEW', claimed_by=?, claimed_at=clock_timestamp() where id=?", actor, id);
    }

    public void complete(UUID id, String outcome, String note) {
        jdbc.update("update dossier_appraisals set status='COMPLETED', completed_at=clock_timestamp(), outcome=?, note=? where id=?",
            outcome, note, id);
    }
}
