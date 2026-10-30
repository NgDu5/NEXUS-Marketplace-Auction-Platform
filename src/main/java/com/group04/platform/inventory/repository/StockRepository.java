package com.group04.platform.inventory.repository;

import com.group04.platform.inventory.dto.InventoryResponses.Movement;
import com.group04.platform.inventory.dto.InventoryResponses.Reservation;
import com.group04.platform.inventory.dto.InventoryResponses.Stock;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class StockRepository {
    private final JdbcTemplate jdbc;

    public StockRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public List<Stock> stockOf(UUID seller) {
        return jdbc.query("select id,sku_code,title,on_hand_quantity,reserved_quantity,on_hand_quantity-reserved_quantity available_quantity,version,exists(select 1 from inventory_movements m where m.product_id=products.id) ever_stocked from products where seller_id=? order by title",
            (rs, n) -> new Stock(Sql.uuid(rs, "id"), rs.getString("sku_code"), rs.getString("title"), Sql.integer(rs, "on_hand_quantity"), Sql.integer(rs, "reserved_quantity"), Sql.integer(rs, "available_quantity"), Sql.integer(rs, "version"), rs.getBoolean("ever_stocked")), seller);
    }

    public void requireOwnedProduct(UUID product, UUID seller) {
        if (jdbc.queryForList("select id from products where id=? and seller_id=?", UUID.class, product, seller).isEmpty()) throw Failure.missing();
    }

    public List<Movement> movements(UUID product) {
        return jdbc.query("select id,kind,quantity,delta_on_hand,delta_reserved,reason,occurred_at,reservation_id,(actor_id is not null) by_user from inventory_movements where product_id=? order by occurred_at desc,id limit 100",
            (rs, n) -> new Movement(Sql.uuid(rs, "id"), rs.getString("kind"), Sql.integer(rs, "quantity"), Sql.integer(rs, "delta_on_hand"), Sql.integer(rs, "delta_reserved"), rs.getString("reason"),
                Sql.instant(rs, "occurred_at"), Sql.uuid(rs, "reservation_id"), Sql.bool(rs, "by_user")), product);
    }

    public List<Reservation> reservations(UUID product) {
        return jdbc.query("select r.id,r.status,r.quantity,r.expires_at,r.created_at,r.confirmed_at,r.released_at,r.shipped_at,r.transferred_at,r.auction_id,o.id order_id,o.order_number,o.status order_status from inventory_reservations r left join order_items i on i.id=r.order_item_id left join orders o on o.id=i.order_id where r.product_id=? order by (r.status in('HELD','CONFIRMED')) desc,r.created_at desc limit 100",
            (rs, n) -> new Reservation(Sql.uuid(rs, "id"), rs.getString("status"), Sql.integer(rs, "quantity"), Sql.instant(rs, "expires_at"), Sql.instant(rs, "created_at"), Sql.instant(rs, "confirmed_at"),
                Sql.instant(rs, "released_at"), Sql.instant(rs, "shipped_at"), Sql.instant(rs, "transferred_at"), Sql.uuid(rs, "auction_id"), Sql.uuid(rs, "order_id"), rs.getString("order_number"), rs.getString("order_status")), product);
    }

    public boolean operationExists(String operationKey) {
        return !jdbc.queryForList("select id from inventory_movements where operation_key=?", UUID.class, operationKey).isEmpty();
    }

    public UUID adjust(UUID product, int delta, String operationKey, String requestHash, UUID actor, String reason) {
        return jdbc.queryForObject("select apply_inventory_movement(?, 'ADJUST', ?, ?, ?,null,?,?)", UUID.class, product, delta, operationKey, requestHash, actor, reason);
    }

    public UUID insertHold(UUID product, UUID orderItem, UUID auction, int quantity, String creationKey, String requestHash) {
        return jdbc.queryForObject("insert into inventory_reservations(product_id,order_item_id,auction_id,quantity,status,expires_at,creation_key,request_hash) values(?,?,?,?,'HELD',case when ?::uuid is null then clock_timestamp()+interval '30 minutes' else null end,?,?) returning id",
            UUID.class, product, orderItem, auction, quantity, auction, creationKey, requestHash);
    }

    public void reserve(UUID product, int quantity, String operationKey, String requestHash, UUID reservation, UUID actor) {
        jdbc.queryForObject("select apply_inventory_movement(?,'RESERVE',?,?,?,?,?,'Transaction reservation')", UUID.class, product, quantity, operationKey, requestHash, reservation, actor);
    }

    public record Hold(UUID id, UUID productId, int quantity, String status, String requestHash) {}

    public Hold lockAuctionHold(UUID auction) {
        var rows = jdbc.query("select id,product_id,quantity,status,request_hash from inventory_reservations where auction_id=? for update",
            (rs, n) -> new Hold(Sql.uuid(rs, "id"), Sql.uuid(rs, "product_id"), rs.getInt("quantity"), rs.getString("status"), rs.getString("request_hash")), auction);
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }

    public void moveHoldToOrderItem(UUID reservation, UUID orderItem) {
        jdbc.update("update inventory_reservations set order_item_id=?,transferred_at=clock_timestamp(),expires_at=clock_timestamp()+interval '24 hours',version=version+1 where id=?", orderItem, reservation);
    }

    public void recordTransfer(UUID product, String operationKey, String requestHash, UUID reservation) {
        jdbc.queryForObject("select apply_inventory_movement(?,'TRANSFER',1,?,?,?,null,'Auction hold transferred')", UUID.class, product, operationKey, requestHash, reservation);
    }

    public void confirmHolds(UUID order) {
        jdbc.update("update inventory_reservations set status='CONFIRMED',confirmed_at=clock_timestamp(),expires_at=null,version=version+1 where order_item_id in(select id from order_items where order_id=?) and status='HELD'", order);
    }

    public List<Hold> lockHoldsOfOrder(UUID order) {
        return jdbc.query("select r.id,r.product_id,r.quantity,r.status,r.request_hash from inventory_reservations r join order_items i on i.id=r.order_item_id where i.order_id=? order by r.product_id,r.id for update of r",
            (rs, n) -> new Hold(Sql.uuid(rs, "id"), Sql.uuid(rs, "product_id"), rs.getInt("quantity"), rs.getString("status"), rs.getString("request_hash")), order);
    }

    public record Line(UUID itemId, UUID productId, int quantity) {}

    public List<Line> linesOfOrder(UUID order) {
        return jdbc.query("select id,product_id,quantity from order_items where order_id=? order by product_id,id", (rs, n) -> new Line(Sql.uuid(rs, "id"), Sql.uuid(rs, "product_id"), rs.getInt("quantity")), order);
    }

    public void restock(Line line, String requestHash, String reason) {
        jdbc.queryForObject("select apply_inventory_movement(?,'INTAKE',?,?,?,null,null,?)", UUID.class, line.productId(), line.quantity(), "restock:" + line.itemId(), requestHash, reason);
    }

    public void release(Hold hold, String reason) {
        jdbc.queryForObject("select apply_inventory_movement(?,'RELEASE',?,?,?,?,null,?)", UUID.class, hold.productId(), hold.quantity(), "release:" + hold.id(), hold.requestHash(), hold.id(), reason);
    }

    public void releaseCancelled(UUID product, UUID auction, String requestHash, UUID reservation) {
        jdbc.queryForObject("select apply_inventory_movement(?,'RELEASE',1,?,?,?,null,'Auction cancelled')", UUID.class, product, "auction-cancel:" + auction, requestHash, reservation);
    }

    public void releaseUnsold(UUID product, UUID auction, String auctionRequestHash, UUID reservation) {
        jdbc.queryForObject("select apply_inventory_movement(?,'RELEASE',1,?,?,?,null,'Auction has no bids')", UUID.class, product, "auction-no-bids:" + auction, auctionRequestHash, reservation);
    }
}
