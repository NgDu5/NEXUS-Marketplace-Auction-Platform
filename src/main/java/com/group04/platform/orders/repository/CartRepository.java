package com.group04.platform.orders.repository;

import com.group04.platform.orders.dto.OrderResponses.CartLine;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class CartRepository {
    private final JdbcTemplate jdbc;

    public CartRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public UUID lockCart(UUID user) {
        jdbc.update("insert into carts(user_id) values(?) on conflict(user_id) do nothing", user);
        return jdbc.queryForObject("select id from carts where user_id=? for update", UUID.class, user);
    }

    public List<CartLine> lines(UUID cart) {
        return jdbc.query("select i.id,i.product_id,i.quantity,p.title,p.price_amount,p.main_image_ref,p.seller_id,p.status,p.on_hand_quantity-p.reserved_quantity available_quantity from cart_items i join products p on p.id=i.product_id where i.cart_id=? order by i.added_at",
            (rs, n) -> new CartLine(Sql.uuid(rs, "id"), Sql.uuid(rs, "product_id"), Sql.integer(rs, "quantity"), rs.getString("title"), Sql.decimal(rs, "price_amount"),
                rs.getString("main_image_ref"), Sql.uuid(rs, "seller_id"), rs.getString("status"), Sql.integer(rs, "available_quantity")), cart);
    }

    public boolean holdsOtherSeller(UUID cart, UUID seller) {
        return jdbc.queryForObject("select count(*) from cart_items i join products p on p.id=i.product_id where i.cart_id=? and p.seller_id<>?", Integer.class, cart, seller) > 0;
    }

    public void upsert(UUID cart, UUID product, int quantity) {
        jdbc.update("insert into cart_items(cart_id,product_id,quantity,added_at) values(?,?,?,clock_timestamp()) on conflict(cart_id,product_id) do update set quantity=excluded.quantity", cart, product, quantity);
    }

    public void remove(UUID item, UUID cart) {
        if (jdbc.queryForList("select id from cart_items where id=? and cart_id=?", UUID.class, item, cart).isEmpty()) throw Failure.missing();
        jdbc.update("delete from cart_items where id=?", item);
    }

    public void consume(UUID cart, UUID product, int quantity) {
        jdbc.update("delete from cart_items where cart_id=? and product_id=? and quantity<=?", cart, product, quantity);
        jdbc.update("update cart_items set quantity=quantity-? where cart_id=? and product_id=? and quantity>?", quantity, cart, product, quantity);
    }
}
