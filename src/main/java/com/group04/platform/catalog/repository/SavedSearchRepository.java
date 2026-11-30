package com.group04.platform.catalog.repository;

import com.group04.platform.catalog.dto.SavedSearchDtos.Item;
import com.group04.platform.catalog.model.SavedSearchCriteria;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class SavedSearchRepository {
    private static final String FIELDS = "id,name,q,category_id,min_price,max_price,in_stock,maker,period,alerts,created_at";
    static final String MATCHES = """
        and (f.q='' or unaccent(p.title) ilike unaccent('%' || f.q || '%')
             or unaccent(p.sku_code) ilike unaccent('%' || f.q || '%')
             or unaccent(u.full_name) ilike unaccent('%' || f.q || '%'))
        and (f.category_id is null or p.category_id=f.category_id)
        and (f.min_price is null or p.price_amount>=f.min_price)
        and (f.max_price is null or p.price_amount<=f.max_price)
        and (not f.in_stock or p.on_hand_quantity>p.reserved_quantity)
        and (f.maker='' or strpos(lower(unaccent(concat_ws(' ', p.attributes->>'maker', p.attributes->>'brand',
             d.declaration->>'maker', d.declaration->>'manufacturer'))), lower(unaccent(f.maker)))>0)
        and (f.period='' or strpos(lower(unaccent(concat_ws(' ', p.attributes->>'year', d.declaration->>'period',
             d.declaration->>'year'))), lower(unaccent(f.period)))>0)
        """;
    private static final RowMapper<Item> ITEM = (rs, row) -> new Item(Sql.uuid(rs, "id"), rs.getString("name"),
        new SavedSearchCriteria(rs.getString("q"), Sql.uuid(rs, "category_id"), rs.getObject("min_price", Long.class),
            rs.getObject("max_price", Long.class), rs.getBoolean("in_stock"), rs.getString("maker"), rs.getString("period")),
        rs.getBoolean("alerts"), Sql.instant(rs, "created_at"));

    public record Recipient(UUID buyerId, String title) {}

    private final JdbcTemplate jdbc;
    SavedSearchRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public List<Item> list(UUID buyer) {
        return jdbc.query("select " + FIELDS + " from saved_searches where buyer_id=? order by created_at desc,id", ITEM, buyer);
    }

    public Item create(UUID buyer, String name, SavedSearchCriteria f, boolean alerts) {
        if (jdbc.queryForObject("select count(*) from saved_searches where buyer_id=?", Integer.class, buyer) >= 20) {
            throw Failure.conflict("SAVED_SEARCH_LIMIT", "Bạn đã lưu 20 tìm kiếm. Hãy xóa một tìm kiếm trước khi lưu thêm.");
        }
        return jdbc.queryForObject("""
            insert into saved_searches (buyer_id,name,q,category_id,min_price,max_price,in_stock,maker,period,alerts)
            values (?,?,?,?,?,?,?,?,?,?) returning
            """ + FIELDS, ITEM, buyer, name, f.q(), f.category(), f.minPrice(), f.maxPrice(), f.inStock(), f.maker(), f.period(), alerts);
    }

    public Item update(UUID buyer, UUID id, String name, SavedSearchCriteria f, boolean alerts) {
        return required(jdbc.query("""
            update saved_searches set active_since=case
                when (q,category_id,min_price,max_price,in_stock,maker,period,alerts)
                    is distinct from (?::text,?::uuid,?::bigint,?::bigint,?::boolean,?::text,?::text,?::boolean)
                then clock_timestamp() else active_since end,
                name=?,q=?,category_id=?,min_price=?,max_price=?,in_stock=?,maker=?,period=?,alerts=?
            where buyer_id=? and id=? returning
            """ + FIELDS, ITEM, f.q(), f.category(), f.minPrice(), f.maxPrice(), f.inStock(), f.maker(), f.period(), alerts,
            name, f.q(), f.category(), f.minPrice(), f.maxPrice(), f.inStock(), f.maker(), f.period(), alerts, buyer, id));
    }

    public Item alerts(UUID buyer, UUID id, boolean enabled) {
        return required(jdbc.query("""
            update saved_searches set active_since=case when alerts<>? then clock_timestamp() else active_since end, alerts=?
            where buyer_id=? and id=? returning
            """ + FIELDS, ITEM, enabled, enabled, buyer, id));
    }

    public void delete(UUID buyer, UUID id) {
        if (jdbc.update("delete from saved_searches where buyer_id=? and id=?", buyer, id) == 0) throw Failure.missing();
    }

    public List<UUID> pending() {
        return jdbc.queryForList("""
            select product_id from saved_search_publications where processed_at is null order by published_at,product_id limit 30
            """, UUID.class);
    }

    public boolean claim(UUID product) {
        return !jdbc.queryForList("""
            select product_id from saved_search_publications
            where product_id=? and processed_at is null for update skip locked
            """, UUID.class, product).isEmpty();
    }

    public List<Recipient> recipients(UUID product) {
        return jdbc.query("""
            select distinct f.buyer_id,p.title
            from saved_search_publications e
            join products p on p.id=e.product_id
            join categories c on c.id=p.category_id
            join users u on u.id=p.seller_id
            left join product_dossiers d on d.product_id=p.id
            join saved_searches f on f.alerts and f.active_since<=e.published_at and f.buyer_id<>p.seller_id
            join users buyer on buyer.id=f.buyer_id and buyer.status='ACTIVE' and user_has_permission(buyer.id,'CART.MANAGE')
            where p.id=? and p.fixed_sale_enabled and
            """ + ProductRepository.PUBLIC + "\n" + MATCHES + " order by f.buyer_id",
            (rs, row) -> new Recipient(Sql.uuid(rs, "buyer_id"), rs.getString("title")), product);
    }

    public void markProcessed(UUID product) {
        jdbc.update("update saved_search_publications set processed_at=clock_timestamp() where product_id=?", product);
    }

    private static Item required(List<Item> items) {
        if (items.isEmpty()) throw Failure.missing();
        return items.getFirst();
    }
}
