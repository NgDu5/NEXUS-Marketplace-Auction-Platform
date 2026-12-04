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
        Sql.instant(rs, "last_synced_at"), Sql.instant(rs, "handed_over_at"), Sql.instant(rs, "delivered_at"), Sql.integer(rs, "version"), Sql.instant(rs, "created_at"), Sql.instant(rs, "updated_at"), rs.getString("carrier_status"), rs.getString("failure_reason"));

    private final JdbcTemplate jdbc;

    public ShipmentRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public ShipmentView findByOrder(UUID order) {
        var rows = jdbc.query("select * from shipments where order_id=?", ROW, order);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public ShipmentView insertInitiated(UUID id, UUID order, String reference, String requestHash, String carrierCode, String providerMode) {
        return jdbc.queryForObject("insert into shipments(id,order_id,carrier_code,provider_mode,request_reference,request_hash,request_status,delivery_status) values(?,?,?,?,?,?,'INITIATED','AWAITING_HANDOFF') returning *", ROW, id, order, carrierCode, providerMode, reference, requestHash);
    }

    /** What a carrier needs to know about an order: the receiver, the pickup contact and the items. */
    public record CarrierOrder(String orderNumber, String recipientName, String recipientPhone, String deliveryAddress, String province, String ward, String pickupName, String pickupPhone, String pickupAddress, String pickupStreet, String pickupWard, String pickupProvince, long goods,
                               java.util.List<com.group04.platform.platform.integration.carrier.GhnApi.Item> items) {}

    public CarrierOrder carrierOrder(UUID order) {
        var items = jdbc.query("select product_title_snapshot,sku_snapshot,quantity,unit_price_snapshot from order_items where order_id=? order by line_number",
            (rs, n) -> new com.group04.platform.platform.integration.carrier.GhnApi.Item(rs.getString(1), rs.getString(2), rs.getInt(3), rs.getLong(4)), order);
        return one(jdbc.query("select order_number,recipient_name,recipient_phone,delivery_address,delivery_province_name,delivery_ward_name,pickup_contact_name_snapshot,pickup_contact_phone_snapshot,pickup_address_snapshot,pa.street_line,pw.name,pp.name,goods_amount goods from orders o left join user_addresses pa on pa.id=o.pickup_address_id left join admin_wards pw on pw.code=pa.ward_code and pw.province_code=pa.province_code left join admin_provinces pp on pp.code=pa.province_code where o.id=?",
            (rs, n) -> new CarrierOrder(rs.getString(1), rs.getString(2), rs.getString(3), rs.getString(4), rs.getString(5), rs.getString(6), rs.getString(7), rs.getString(8), rs.getString(9), rs.getString(10), rs.getString(11), rs.getString(12), rs.getLong(13), items), order));
    }

    /** The shipment a carrier order code belongs to (null when unknown). */
    public UUID findByTracking(String carrierCode, String tracking) {
        var rows = jdbc.queryForList("select id from shipments where carrier_code=? and tracking_code=?", UUID.class, carrierCode, tracking);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    /** GHN shipments still on their way that were not synchronised for a while (the webhook is the main path, this is the safety net). */
    public java.util.List<UUID> dueForCarrierSync(String carrierCode, int minutes) {
        return jdbc.queryForList("select id from shipments where carrier_code=? and request_status='SUCCEEDED' and delivery_status in('AWAITING_HANDOFF','HANDED_OVER','IN_TRANSIT') and (last_synced_at is null or last_synced_at<clock_timestamp()-?*interval '1 minute') order by coalesce(last_synced_at,created_at),id limit 25", UUID.class, carrierCode, minutes);
    }

    public void setCarrierStatus(UUID id, String status) { jdbc.update("update shipments set carrier_status=? where id=? and carrier_status is distinct from ?", status, id, status); }

    /** Demo only: SANDBOX GHN shipments that the clock says should have moved on (picked at once, in transit after the first delay, delivered after the second). */
    public java.util.List<UUID> dueForDemo(int transitSeconds, int deliveredSeconds) {
        return jdbc.queryForList("select id from shipments where carrier_code='GHN' and provider_mode='SANDBOX' and request_status='SUCCEEDED' and (delivery_status='AWAITING_HANDOFF' or (delivery_status='HANDED_OVER' and handed_over_at<clock_timestamp()-?*interval '1 second') or (delivery_status='IN_TRANSIT' and handed_over_at<clock_timestamp()-?*interval '1 second')) order by created_at,id limit 25", UUID.class, transitSeconds, deliveredSeconds);
    }

    public void touchSynced(UUID id) { jdbc.update("update shipments set last_synced_at=clock_timestamp() where id=?", id); }

    public ShipmentView find(UUID id) { return one(jdbc.query("select * from shipments where id=?", ROW, id)); }

    public ShipmentView findSimulated(UUID id) { return one(jdbc.query("select * from shipments where id=? and provider_mode='SIMULATED'", ROW, id)); }

    /** A shipment whose events may be simulated for the demo: the simulator's own and those of a carrier's SANDBOX (staging, no real parcel). A LIVE shipment moves only on the carrier's word. */
    public ShipmentView findSimulatable(UUID id) { return one(jdbc.query("select * from shipments where id=? and provider_mode in('SIMULATED','SANDBOX')", ROW, id)); }

    public ShipmentView lock(UUID id) { return one(jdbc.query("select * from shipments where id=? for update", ROW, id)); }

    public UUID orderOf(UUID shipment) { return one(jdbc.queryForList("select order_id from shipments where id=?", UUID.class, shipment)); }

    public void updateLabel(UUID id, String requestStatus, String trackingCode, String failureReason) {
        jdbc.update("update shipments set request_status=?,tracking_code=?,failure_reason=?,version=version+1 where id=?", requestStatus, trackingCode, failureReason, id);
    }

    /** A new attempt for a refused shipment: same row and same carrier reference, a new attempt hash (the database allows that change only from FAILED). */
    public void reopen(UUID id, String requestHash) {
        jdbc.update("update shipments set request_status='INITIATED',request_hash=?,failure_reason=null,version=version+1,updated_at=clock_timestamp() where id=? and request_status='FAILED'", requestHash, id);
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
