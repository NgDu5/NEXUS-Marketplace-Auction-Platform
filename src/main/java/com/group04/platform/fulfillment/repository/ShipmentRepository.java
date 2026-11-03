package com.group04.platform.fulfillment.repository;

import com.group04.platform.orders.model.ShipmentView;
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
public class ShipmentRepository {
    private static final RowMapper<ShipmentView> ROW = (rs, n) -> new ShipmentView(Sql.uuid(rs, "id"), Sql.uuid(rs, "order_id"), rs.getString("carrier_code"), rs.getString("provider_mode"),
        rs.getString("request_reference"), rs.getString("request_hash"), rs.getString("tracking_code"), rs.getString("request_status"), rs.getString("delivery_status"), Sql.instant(rs, "carrier_event_at"),
        Sql.instant(rs, "last_synced_at"), Sql.instant(rs, "handed_over_at"), Sql.instant(rs, "delivered_at"), Sql.integer(rs, "version"), Sql.instant(rs, "created_at"), Sql.instant(rs, "updated_at"));

    private final JdbcTemplate jdbc;

    public ShipmentRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public ShipmentView findByOrder(UUID order) {
        var rows = jdbc.query("select * from shipments where order_id=?", ROW, order);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public ShipmentView insertInitiated(UUID id, UUID order, String reference, String requestHash) {
        return jdbc.queryForObject("insert into shipments(id,order_id,carrier_code,provider_mode,request_reference,request_hash,request_status,delivery_status) values(?,?,'NEXUS_CARRIER_SIMULATOR','SIMULATED',?,?,'INITIATED','AWAITING_HANDOFF') returning *", ROW, id, order, reference, requestHash);
    }

    public ShipmentView find(UUID id) { return one(jdbc.query("select * from shipments where id=?", ROW, id)); }

    public ShipmentView findSimulated(UUID id) { return one(jdbc.query("select * from shipments where id=? and provider_mode='SIMULATED'", ROW, id)); }

    public ShipmentView lock(UUID id) { return one(jdbc.query("select * from shipments where id=? for update", ROW, id)); }

    public UUID orderOf(UUID shipment) { return one(jdbc.queryForList("select order_id from shipments where id=?", UUID.class, shipment)); }

    public void updateLabel(UUID id, String requestStatus, String trackingCode) {
        jdbc.update("update shipments set request_status=?,tracking_code=?,version=version+1 where id=?", requestStatus, trackingCode, id);
    }

    public String applyEvent(UUID shipment, String eventKey, String status, Instant eventAt) {
        return jdbc.queryForObject("select apply_shipment_event(?,?,?,?)", String.class, shipment, eventKey, status, Timestamp.from(eventAt));
    }

    public Instant firstEventTime(String eventKey, UUID shipment) {
        var times = jdbc.query("select occurred_at from audit_logs where event_key=? and shipment_id=?", (rs, n) -> Sql.instant(rs, "occurred_at"), eventKey, shipment);
        return times.isEmpty() ? null : times.getFirst();
    }

    public Instant lastEventAt(UUID shipment) {
        var times = jdbc.query("select carrier_event_at from shipments where id=?", (rs, n) -> Sql.instant(rs, "carrier_event_at"), shipment);
        return times.isEmpty() ? null : times.getFirst();
    }

    private static <T> T one(List<T> rows) {
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }
}
