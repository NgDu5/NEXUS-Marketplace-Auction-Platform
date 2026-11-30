package com.group04.platform.identity.repository;

import com.group04.platform.identity.dto.SellerApplicationRequest;
import com.group04.platform.identity.dto.SellerApplicationResponses.QueueRow;
import com.group04.platform.identity.dto.SellerApplicationResponses.View;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;
import com.group04.platform.identity.dto.SellerApplicationResponses.DocumentRef;

@Repository
public class SellerApplicationRepository {
    public record Locked(UUID id, UUID userId, String status, String shopName, String contactName, String contactPhone, String pickupAddress) {}

    private static final String COLUMNS = "a.id,a.user_id,a.status,a.applicant_type,a.shop_name,a.legal_name,a.tax_code,a.identity_number,a.contact_name,a.contact_phone,a.pickup_address,a.payout_bank,a.payout_account_name,a.payout_account_number,a.note,a.submitted_at,a.decided_at,a.decision_reason";
    private static final RowMapper<View> VIEW = (rs, n) -> new View(Sql.uuid(rs, "id"), rs.getString("status"), rs.getString("applicant_type"), rs.getString("shop_name"), rs.getString("legal_name"),
        rs.getString("tax_code"), mask(rs.getString("identity_number"), 3), rs.getString("contact_name"), rs.getString("contact_phone"), rs.getString("pickup_address"), rs.getString("payout_bank"),
        rs.getString("payout_account_name"), mask(rs.getString("payout_account_number"), 4), rs.getString("note"), Sql.instant(rs, "submitted_at"), Sql.instant(rs, "decided_at"), rs.getString("decision_reason"), List.of());

    private final JdbcTemplate jdbc;

    public SellerApplicationRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    static String mask(String value, int visible) {
        if (value == null) return null;
        return value.length() <= visible ? value : "•".repeat(value.length() - visible) + value.substring(value.length() - visible);
    }

    public UUID insert(UUID user, SellerApplicationRequest r, String contactName, String contactPhone, String requestHash) {
        return jdbc.queryForObject("insert into seller_applications(user_id,status,applicant_type,shop_name,legal_name,tax_code,identity_number,contact_name,contact_phone,pickup_address,payout_bank,payout_account_name,payout_account_number,note,request_hash) values(?,'SUBMITTED',?,?,?,?,?,?,?,?,?,?,?,?,?) returning id",
            UUID.class, user, r.applicantType(), r.shopName(), r.legalName(), r.taxCode(), r.identityNumber(), contactName, contactPhone, r.pickupAddress(), r.payoutBank(), r.payoutAccountName(), r.payoutAccountNumber(), r.note(), requestHash);
    }

    public View find(UUID id) { return withDocuments(one(jdbc.query("select " + COLUMNS + " from seller_applications a where a.id=?", VIEW, id))); }

    public List<View> ofUser(UUID user) {
        return jdbc.query("select " + COLUMNS + " from seller_applications a where a.user_id=? order by a.submitted_at desc,a.id", VIEW, user).stream().map(this::withDocuments).toList();
    }

    private View withDocuments(View view) {
        return view.with(jdbc.query("select id,kind from seller_application_documents where application_id=? order by position", (rs, n) -> new DocumentRef(Sql.uuid(rs, "id"), rs.getString("kind")), view.id()));
    }

    public void insertDocument(UUID application, int position, String kind, String contentType, byte[] data) {
        jdbc.update("insert into seller_application_documents(application_id,position,kind,content_type,data) values(?,?,?,?,?)", application, position, kind, contentType, data);
    }

    public int documentCount(UUID application) { return jdbc.queryForObject("select count(*) from seller_application_documents where application_id=?", Integer.class, application); }

    public record Stored(String contentType, byte[] data) {}

    /** A document of this application, or null. */
    public Stored document(UUID application, UUID document) {
        var rows = jdbc.query("select content_type,data from seller_application_documents where id=? and application_id=?", (rs, n) -> new Stored(rs.getString("content_type"), rs.getBytes("data")), document, application);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public record Pending(UUID id, String requestHash) {}

    public Pending pendingOf(UUID user) {
        var rows = jdbc.query("select id,request_hash from seller_applications where user_id=? and status='SUBMITTED'", (rs, n) -> new Pending(Sql.uuid(rs, "id"), rs.getString("request_hash")), user);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public boolean hasApproved(UUID user) { return jdbc.queryForObject("select count(*) from seller_applications where user_id=? and status='APPROVED'", Integer.class, user) > 0; }

    public List<QueueRow> queue(String status) {
        return jdbc.query("select " + COLUMNS + ",u.id applicant_id,u.full_name applicant_name,u.email applicant_email from seller_applications a join users u on u.id=a.user_id where (?::text is null or a.status=?) order by case a.status when 'SUBMITTED' then 0 else 1 end,a.submitted_at,a.id limit 200",
            (rs, n) -> new QueueRow(Sql.uuid(rs, "applicant_id"), rs.getString("applicant_name"), rs.getString("applicant_email"), VIEW.mapRow(rs, n)), status, status)
            .stream().map((row) -> new QueueRow(row.applicantId(), row.applicantName(), row.applicantEmail(), withDocuments(row.application()))).toList();
    }

    public Locked lock(UUID id) {
        return one(jdbc.query("select id,user_id,status,shop_name,contact_name,contact_phone,pickup_address from seller_applications where id=? for update",
            (rs, n) -> new Locked(Sql.uuid(rs, "id"), Sql.uuid(rs, "user_id"), rs.getString("status"), rs.getString("shop_name"), rs.getString("contact_name"), rs.getString("contact_phone"), rs.getString("pickup_address")), id));
    }

    public void decide(UUID id, boolean approve, UUID reviewer, String reason) {
        jdbc.update("update seller_applications set status=?,decided_at=clock_timestamp(),decided_by=?,decision_reason=?,version=version+1 where id=? and status='SUBMITTED'", approve ? "APPROVED" : "REJECTED", reviewer, reason, id);
    }

    private static <T> T one(List<T> rows) {
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }
}
