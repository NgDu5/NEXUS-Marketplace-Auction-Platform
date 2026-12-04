package com.group04.platform.catalog.repository;

import com.group04.platform.platform.Failure;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Repository
public class DossierRepository {
    private static final String WITHOUT_EVIDENCE = "(dossier - 'evidenceIds') || jsonb_build_object('evidenceCount', jsonb_array_length(dossier->'evidenceIds'))";
    private static final String MASK_SERIAL = """
        CASE WHEN dossier->>'serialNumber' IS NULL THEN '{}'::jsonb
             ELSE jsonb_build_object('serialNumber', '••••' || CASE WHEN char_length(dossier->>'serialNumber') > 4
                 THEN right(dossier->>'serialNumber', 4) ELSE '' END) END
        """;
    private static final String PUBLIC_DOSSIER = WITHOUT_EVIDENCE + " || " + MASK_SERIAL;
    private final JdbcTemplate jdbc;
    private final ObjectMapper json;

    DossierRepository(JdbcTemplate jdbc, ObjectMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    public JsonNode current(UUID id) {
        return first(jdbc.query("select dossier::text from current_product_dossiers where product_id=?",
            (row, n) -> json.readTree(row.getString(1)), id));
    }

    public JsonNode publicProduct(UUID id) {
        var rows = jdbc.query("""
            select (%s)::text from (
                select d.dossier
                from products p join categories c on c.id=p.category_id join users u on u.id=p.seller_id
                    left join current_product_dossiers d on d.product_id=p.id and c.code in ('CERAMICS', 'CAMERAS')
                where p.id=? and %s
            ) d
            """.formatted(PUBLIC_DOSSIER, ProductRepository.PUBLIC), (row, n) -> {
            String data = row.getString(1);
            return data == null ? json.nullNode() : json.readTree(data);
        }, id);
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }

    public JsonNode auction(UUID id) {
        return first(jdbc.query("select (" + PUBLIC_DOSSIER + ")::text from auction_dossier_snapshots where auction_id=?",
            (row, n) -> json.readTree(row.getString(1)), id));
    }

    public List<JsonNode> order(UUID id, boolean evidenceAccess, boolean fullSerialAccess) {
        String fields = evidenceAccess ? "dossier" : WITHOUT_EVIDENCE;
        if (!fullSerialAccess) fields += " || " + MASK_SERIAL;
        return jdbc.query("""
            select jsonb_build_object(
                'productId', i.product_id, 'title', i.product_title_snapshot, 'dossier', %s
            )::text
            from order_dossier_snapshots s join order_items i on i.id=s.order_item_id
            where i.order_id=? order by i.line_number
            """.formatted(fields), (row, n) -> json.readTree(row.getString(1)), id);
    }

    public int save(UUID id, JsonNode declaration) {
        Integer revision = jdbc.queryForObject("""
            update products set dossier_revision=dossier_revision+1, version=version+1, updated_at=clock_timestamp(),
                submitted_at=case when moderation_status='APPROVED' then clock_timestamp() else submitted_at end,
                moderation_reason=case when moderation_status='APPROVED' then null else moderation_reason end,
                moderated_at=case when moderation_status='APPROVED' then null else moderated_at end,
                moderated_by=case when moderation_status='APPROVED' then null else moderated_by end,
                moderation_status=case when moderation_status='APPROVED' then 'PENDING' else moderation_status end
            where id=? returning dossier_revision
            """, Integer.class, id);
        jdbc.update("""
            insert into product_dossiers (product_id, revision, declaration) values(?, ?, ?::jsonb)
            on conflict(product_id) do update set revision=excluded.revision, declaration=excluded.declaration, checked_at=null, checked_by=null
            """, id, revision, declaration.toString());
        return revision;
    }

    public void check(UUID id, UUID reviewer) {
        jdbc.update("update product_dossiers set checked_at=clock_timestamp(), checked_by=? where product_id=?", reviewer, id);
    }

    private JsonNode first(List<JsonNode> rows) { return rows.isEmpty() ? json.nullNode() : rows.getFirst(); }
}
