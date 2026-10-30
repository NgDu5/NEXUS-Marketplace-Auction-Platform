package com.group04.platform.platform.audit;

import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
class AuditRepository {
    private final JdbcTemplate jdbc;

    AuditRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    void insert(String eventKey, UUID actor, String action, String details, AuditRef ref) {
        jdbc.update("insert into audit_logs(event_key,actor_id,actor_kind,action,product_id,order_id,payment_id,auction_id,shipment_id,old_state,new_state,reason,correlation_id,details) values(?,?,?,?,?,?,?,?,?,?,?,?,?,?) on conflict(event_key) do nothing",
            eventKey, actor, actor == null ? "SYSTEM" : "USER", action, ref.productId(), ref.orderId(), ref.paymentId(), ref.auctionId(), ref.shipmentId(), ref.oldState(), ref.newState(), ref.reason(), UUID.randomUUID(), details);
    }
}
