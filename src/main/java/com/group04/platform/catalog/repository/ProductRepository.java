package com.group04.platform.catalog.repository;

import com.group04.platform.catalog.model.ProductSnapshot;
import com.group04.platform.catalog.model.SavedSearchCriteria;
import com.group04.platform.catalog.dto.CategoryResponse;
import com.group04.platform.catalog.dto.CategoryResponses.AdminCategory;
import com.group04.platform.catalog.dto.ProductResponse;
import com.group04.platform.catalog.dto.ProductResponses.ModerationRow;
import com.group04.platform.catalog.dto.ShopResponse;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class ProductRepository {
    private static final String VIEW = "select p.id,p.seller_id,p.category_id,p.sku_code,p.title,p.description,p.condition,p.price_amount,p.main_image_ref,p.fixed_sale_enabled,p.auction_enabled,p.status,p.version,p.on_hand_quantity-p.reserved_quantity available_quantity,exists(select 1 from inventory_movements m where m.product_id=p.id) ever_stocked,c.name category_name,u.full_name seller_name,p.moderation_status,p.moderation_reason,p.estimated_value,p.estimate_basis,p.attributes::text attributes,p.document_refs::text document_refs,p.gallery_refs::text gallery_refs from products p join categories c on c.id=p.category_id join users u on u.id=p.seller_id ";
    static final String PUBLIC = "p.status='ACTIVE' and p.moderation_status='APPROVED' and u.status='ACTIVE' and c.status='ACTIVE'";
    private static final RowMapper<ProductResponse> VIEW_ROW = (rs, n) -> new ProductResponse(Sql.uuid(rs, "id"), Sql.uuid(rs, "seller_id"), Sql.uuid(rs, "category_id"),
        rs.getString("sku_code"), rs.getString("title"), rs.getString("description"), rs.getString("condition"), Sql.decimal(rs, "price_amount"), rs.getString("main_image_ref"),
        Sql.bool(rs, "fixed_sale_enabled"), Sql.bool(rs, "auction_enabled"), rs.getString("status"), Sql.integer(rs, "version"), Sql.integer(rs, "available_quantity"),
        rs.getString("category_name"), rs.getString("seller_name"), rs.getString("moderation_status"), rs.getString("moderation_reason"), saleMode(rs.getBoolean("fixed_sale_enabled"), rs.getBoolean("auction_enabled")), rs.getBoolean("ever_stocked"), rs.getString("estimated_value"), rs.getString("estimate_basis"), attributes(rs.getString("attributes")), documents(rs.getString("document_refs")), documents(rs.getString("gallery_refs")));
    private static final RowMapper<ProductSnapshot> SNAPSHOT_ROW = (rs, n) -> new ProductSnapshot(Sql.uuid(rs, "id"), Sql.uuid(rs, "seller_id"), rs.getString("sku_code"),
        rs.getString("title"), rs.getString("description"), rs.getString("condition"), rs.getLong("price_amount"), rs.getString("main_image_ref"),
        rs.getBoolean("fixed_sale_enabled"), rs.getBoolean("auction_enabled"), rs.getString("status"), rs.getInt("version"), rs.getInt("on_hand_quantity"), rs.getInt("reserved_quantity"),
        "ACTIVE".equals(rs.getString("category_status")), "ACTIVE".equals(rs.getString("seller_status")), "APPROVED".equals(rs.getString("moderation_status")), rs.getObject("estimated_value", Long.class), Sql.uuid(rs, "category_id"));
    private static final String SNAPSHOT = "select p.*,c.status category_status,u.status seller_status from products p join categories c on c.id=p.category_id join users u on u.id=p.seller_id where p.id=?";
    private static final String SHOP_VIEW = """
        select u.id,u.full_name,u.created_at,coalesce((select a.shop_name from seller_applications a where a.user_id=u.id and a.status='APPROVED'),u.full_name) shop_name,
               (select count(*) from products p where p.seller_id=u.id and p.status='ACTIVE' and p.moderation_status='APPROVED' and p.fixed_sale_enabled) listed,
               (select count(*) from products p where p.seller_id=u.id and p.status='ACTIVE' and p.moderation_status='APPROVED' and p.fixed_sale_enabled and p.on_hand_quantity-p.reserved_quantity>0) in_stock
        from users u
        """;
    private static final String PUBLIC_SHOP = "u.status='ACTIVE' and user_has_permission(u.id,'PRODUCT.CREATE')";
    private static final RowMapper<ShopResponse> SHOP_ROW = (rs, n) -> new ShopResponse(Sql.uuid(rs, "id"), rs.getString("shop_name"),
        rs.getString("full_name"), Sql.instant(rs, "created_at"), rs.getInt("listed"), rs.getInt("in_stock"));

    private final JdbcTemplate jdbc;

    public ProductRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public static String saleMode(boolean fixed, boolean auction) { return fixed && auction ? "BOTH" : auction ? "AUCTION" : "FIXED_PRICE"; }

    public List<CategoryResponse> activeCategories() {
        return jdbc.query("select id,code,name,attribute_schema from categories where status='ACTIVE' order by name", (rs, n) -> new CategoryResponse(Sql.uuid(rs, "id"), rs.getString("code"), rs.getString("name"), schema(rs.getString("attribute_schema"))));
    }

    private static final tools.jackson.databind.json.JsonMapper JSON = tools.jackson.databind.json.JsonMapper.builder().build();

    static List<com.group04.platform.catalog.dto.AttributeField> schema(String json) {
        try { return json == null ? List.of() : JSON.readValue(json, new tools.jackson.core.type.TypeReference<List<com.group04.platform.catalog.dto.AttributeField>>() {}); }
        catch (RuntimeException e) { return List.of(); }
    }

    static java.util.Map<String, String> attributes(String json) {
        try { return json == null ? java.util.Map.of() : JSON.readValue(json, new tools.jackson.core.type.TypeReference<java.util.LinkedHashMap<String, String>>() {}); }
        catch (RuntimeException e) { return java.util.Map.of(); }
    }

    /** The document photos of a product (media links), oldest first. */
    static List<String> documents(String json) {
        try { return json == null ? List.of() : JSON.readValue(json, new tools.jackson.core.type.TypeReference<List<String>>() {}); }
        catch (RuntimeException e) { return List.of(); }
    }

    private static String jsonList(List<String> values) { return JSON.writeValueAsString(values == null ? List.of() : values); }

    private static String json(java.util.Map<String, String> attributes) { return JSON.writeValueAsString(attributes == null ? java.util.Map.of() : attributes); }

    /** The fields this category asks for (empty for a category without a schema, such as "Khác"). */
    public List<com.group04.platform.catalog.dto.AttributeField> categorySchema(UUID category) {
        var rows = jdbc.queryForList("select attribute_schema::text from categories where id=?", String.class, category);
        return rows.isEmpty() ? List.of() : schema(rows.getFirst());
    }

    public List<AdminCategory> allCategories() {
        return jdbc.query("select c.id,c.code,c.name,c.status,c.version,(select count(*) from products p where p.category_id=c.id) product_count from categories c order by c.name,c.code",
            (rs, n) -> new AdminCategory(Sql.uuid(rs, "id"), rs.getString("code"), rs.getString("name"), rs.getString("status"), Sql.integer(rs, "version"), rs.getInt("product_count")));
    }

    public AdminCategory category(UUID id) {
        return one(jdbc.query("select c.id,c.code,c.name,c.status,c.version,(select count(*) from products p where p.category_id=c.id) product_count from categories c where c.id=?",
            (rs, n) -> new AdminCategory(Sql.uuid(rs, "id"), rs.getString("code"), rs.getString("name"), rs.getString("status"), Sql.integer(rs, "version"), rs.getInt("product_count")), id));
    }

    /** Approved through an application that carried no address, and no shop address entered since. */
    public boolean lacksShopContact(UUID seller) {
        return Boolean.TRUE.equals(jdbc.queryForObject("select exists(select 1 from seller_applications where user_id=? and status='APPROVED' and pickup_address is null) "
            + "and not exists(select 1 from user_addresses where user_id=? and is_active)", Boolean.class, seller, seller));
    }

    public boolean categoryCodeExists(String code) { return jdbc.queryForObject("select count(*) from categories where code=?", Integer.class, code) > 0; }

    public UUID insertCategory(String code, String name) { return jdbc.queryForObject("insert into categories(code,name,status) values(?,?,'ACTIVE') returning id", UUID.class, code, name); }

    public int updateCategory(UUID id, String name, String status, int version) {
        return jdbc.update("update categories set name=?,status=?,version=version+1 where id=? and version=?", name, status, id, version);
    }

    /** Shared by the page of results and its total, so the two can never disagree. */
    private static final String MATCHING = """
        left join product_dossiers d on d.product_id=p.id
        cross join (values (?::text,?::uuid,?::bigint,?::bigint,?::boolean,?::text,?::text,?::uuid))
            f(q,category_id,min_price,max_price,in_stock,maker,period,seller_id)
        where
        """ + PUBLIC + " and p.fixed_sale_enabled and (f.seller_id is null or p.seller_id=f.seller_id)\n"
        + SavedSearchRepository.MATCHES;

    public List<ProductResponse> search(SavedSearchCriteria f, int page, String sort, UUID seller) {
        String order = switch (sort) {
            case "price_asc" -> "p.price_amount asc,p.id";
            case "price_desc" -> "p.price_amount desc,p.id";
            default -> "p.created_at desc,p.id";
        };
        return jdbc.query(VIEW + MATCHING + " order by " + order + " limit 24 offset ?",
            VIEW_ROW, f.q(), f.category(), f.minPrice(), f.maxPrice(), f.inStock(), f.maker(), f.period(), seller, page * 24);
    }

    public long count(SavedSearchCriteria f, UUID seller) {
        return jdbc.queryForObject("select count(*) from (" + VIEW + MATCHING + ") matching", Long.class,
            f.q(), f.category(), f.minPrice(), f.maxPrice(), f.inStock(), f.maker(), f.period(), seller);
    }

    /** The public page of a seller: only someone who may sell and is active has one. The shop name is the one given at approval. */
    public ShopResponse shop(UUID seller) {
        return one(jdbc.query(SHOP_VIEW + "where u.id=? and " + PUBLIC_SHOP, SHOP_ROW, seller));
    }

    public List<ShopResponse> followedShops(UUID buyer) {
        return jdbc.query(SHOP_VIEW + "join shop_follows f on f.seller_id=u.id where f.buyer_id=? and " + PUBLIC_SHOP
            + " order by f.created_at desc,u.id", SHOP_ROW, buyer);
    }

    public void followShop(UUID buyer, UUID seller) {
        jdbc.update("insert into shop_follows (buyer_id,seller_id) values (?,?) on conflict do nothing", buyer, seller);
    }

    public void unfollowShop(UUID buyer, UUID seller) {
        jdbc.update("delete from shop_follows where buyer_id=? and seller_id=?", buyer, seller);
    }

    public List<ProductResponse> publicProducts(List<UUID> ids) {
        String keys = "{" + String.join(",", ids.stream().map(UUID::toString).toList()) + "}";
        return jdbc.query(VIEW + " join unnest(?::uuid[]) with ordinality seen(id,pos) on seen.id=p.id where "
            + PUBLIC + " order by seen.pos", VIEW_ROW, keys);
    }

    public ProductResponse findPublic(UUID id) {
        return one(jdbc.query(VIEW + "where p.id=? and " + PUBLIC, VIEW_ROW, id));
    }

    public ProductResponse find(UUID id) { return one(jdbc.query(VIEW + "where p.id=?", VIEW_ROW, id)); }

    public List<ProductResponse> bySeller(UUID seller) { return jdbc.query(VIEW + "where p.seller_id=? order by p.created_at desc", VIEW_ROW, seller); }

    public void requireActiveCategory(UUID id) {
        if (jdbc.queryForList("select id from categories where id=? and status='ACTIVE'", UUID.class, id).isEmpty()) throw Failure.missing();
    }

    public UUID byCreationKey(UUID seller, String key) {
        var ids = jdbc.queryForList("select id from products where seller_id=? and creation_key=?", UUID.class, seller, key);
        return ids.isEmpty() ? null : ids.getFirst();
    }

    public String creationHash(UUID product) { return jdbc.queryForObject("select creation_hash from products where id=?", String.class, product); }

    /** The next product code of the category this month: category prefix, year and month, running number (CER-2611-0007). One statement, so two sellers posting at once never get the same number. */
    private String nextSku(UUID category) {
        return jdbc.queryForObject("insert into sku_counters(prefix,period,last_value) select c.prefix, to_char(now() at time zone 'Asia/Ho_Chi_Minh','YYMM'), 1 from (select upper(left(regexp_replace(code,'[^A-Za-z]','','g') || 'XXX',3)) prefix from categories where id=?) c "
            + "on conflict (prefix,period) do update set last_value=sku_counters.last_value+1 returning prefix||'-'||period||'-'||lpad(last_value::text,4,'0')", String.class, category);
    }

    public UUID insertGenerated(UUID seller, UUID category, String title, String description, String condition, long price, String image, String status, String saleMode, String creationKey, String creationHash, int initialQuantity,
                                Long estimatedValue, String estimateBasis, java.util.Map<String, String> attributes, java.util.List<String> documents, java.util.List<String> gallery) {
        boolean fixed = !saleMode.equals("AUCTION"), auction = !saleMode.equals("FIXED_PRICE");
        for (int attempt = 0; attempt < 12; attempt++) {
            String sku = nextSku(category);
            var ids = jdbc.queryForList("insert into products(seller_id,category_id,sku_code,title,description,condition,price_amount,main_image_ref,fixed_sale_enabled,auction_enabled,status,creation_key,creation_hash,estimated_value,estimate_basis,attributes,document_refs,gallery_refs) "
                + "values(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?::jsonb,?::jsonb,?::jsonb) on conflict (sku_code) where sku_code ~ '^[A-Z]{3}-[0-9]{4}-[0-9]{4,}$' do nothing returning id", UUID.class,
                seller, category, sku, title, description, condition, price, image, fixed, auction, status, creationKey, creationHash, estimatedValue, estimateBasis, json(attributes), jsonList(documents), jsonList(gallery));
            if (ids.isEmpty()) continue;
            UUID id = ids.getFirst();
            if (initialQuantity > 0) {
                String key = "initial-stock:" + id;
                jdbc.queryForObject("select apply_inventory_movement(?,'INTAKE',?,?,?,null,?,'Opening stock at product creation')", UUID.class, id, initialQuantity, key, com.group04.platform.platform.crypto.Hashing.sha256(key), seller);
            }
            return id;
        }
        throw new Failure(503, "SKU_GENERATION_BUSY", "Chưa sinh được mã SKU duy nhất, vui lòng thử lại.");
    }

    public void lockOwned(UUID id, UUID seller) {
        if (jdbc.queryForList("select id from products where id=? and seller_id=? for update", UUID.class, id, seller).isEmpty()) throw Failure.missing();
    }

    public int update(UUID id, UUID category, String title, String description, String condition, long price, String image, String status, Boolean fixedSale, Boolean auctionSale, int version,
                      Long estimatedValue, String estimateBasis, java.util.Map<String, String> attributes, java.util.List<String> documents, java.util.List<String> gallery) {
        // an approved product goes back to review when anything the reviewer judged changes: the content AND the estimated value with its basis and fields
        String changed = "(moderation_status='APPROVED' and (title<>? or description<>? or main_image_ref<>? or category_id<>? or condition<>? or estimated_value is distinct from ? or estimate_basis is distinct from ? or attributes is distinct from ?::jsonb or document_refs is distinct from ?::jsonb or gallery_refs is distinct from ?::jsonb))";
        Object[] same = {title, description, image, category, condition, estimatedValue, estimateBasis, json(attributes), jsonList(documents), jsonList(gallery)};
        var args = new java.util.ArrayList<Object>(java.util.List.of(category, title, description, condition, price, image, status));
        args.add(fixedSale); args.add(auctionSale); args.add(estimatedValue); args.add(estimateBasis); args.add(json(attributes)); args.add(jsonList(documents)); args.add(jsonList(gallery));
        for (int n = 0; n < 5; n++) args.addAll(java.util.Arrays.asList(same));
        args.add(id); args.add(version);
        return jdbc.update("update products set category_id=?,title=?,description=?,condition=?,price_amount=?,main_image_ref=?,status=?,fixed_sale_enabled=coalesce(?,fixed_sale_enabled),auction_enabled=coalesce(?,auction_enabled),"
                + "estimated_value=?,estimate_basis=?,attributes=?::jsonb,document_refs=?::jsonb,gallery_refs=?::jsonb,"
                + "submitted_at=case when " + changed + " then clock_timestamp() else submitted_at end,"
                + "moderation_reason=case when " + changed + " then null else moderation_reason end,"
                + "moderated_at=case when " + changed + " then null else moderated_at end,"
                + "moderated_by=case when " + changed + " then null else moderated_by end,"
                + "moderation_status=case when " + changed + " then 'PENDING' else moderation_status end,"
                + "version=version+1,updated_at=clock_timestamp() where id=? and version=?", args.toArray());
    }

    public boolean hasOpenAuction(UUID product) {
        return jdbc.queryForObject("select count(*) from auctions where product_id=? and status in('SCHEDULED','ACTIVE')", Integer.class, product) > 0;
    }

    public List<com.group04.platform.catalog.model.OwnListing> listingsOf(UUID seller) {
        return jdbc.query("select p.*,c.status category_status,u.status seller_status,exists(select 1 from inventory_movements m where m.product_id=p.id) ever_stocked from products p join categories c on c.id=p.category_id join users u on u.id=p.seller_id where p.seller_id=? order by p.created_at desc",
            (rs, n) -> new com.group04.platform.catalog.model.OwnListing(SNAPSHOT_ROW.mapRow(rs, n), rs.getBoolean("ever_stocked")), seller);
    }

    public ProductSnapshot snapshot(UUID id, boolean forUpdate) {
        return one(jdbc.query(SNAPSHOT + (forUpdate ? " for update of p" : ""), SNAPSHOT_ROW, id));
    }

    public ProductSnapshot lockedOwnedSnapshot(UUID id, UUID seller) {
        return one(jdbc.query(SNAPSHOT + " and p.seller_id=? for update of p", SNAPSHOT_ROW, id, seller));
    }

    public int submit(UUID id, UUID seller) {
        return jdbc.update("update products set moderation_status='PENDING',submitted_at=clock_timestamp(),moderation_reason=null,moderated_at=null,moderated_by=null,version=version+1,updated_at=clock_timestamp() where id=? and seller_id=? and moderation_status in('DRAFT','REJECTED')", id, seller);
    }

    public int decide(UUID id, boolean approve, String reason, UUID reviewer) {
        return jdbc.update("update products set moderation_status=?,moderation_reason=?,moderated_at=clock_timestamp(),moderated_by=?,version=version+1,updated_at=clock_timestamp() where id=? and moderation_status='PENDING'",
            approve ? "APPROVED" : "REJECTED", reason, reviewer, id);
    }

    public List<ModerationRow> moderationQueue(String status) {
        return jdbc.query("select p.id,p.seller_id,u.full_name seller_name,c.name category_name,c.code category_code,p.sku_code,p.title,p.description,p.condition,p.price_amount,p.main_image_ref,p.moderation_status,p.moderation_reason,p.submitted_at,p.moderated_at,p.fixed_sale_enabled,p.auction_enabled,p.estimated_value,p.estimate_basis,p.attributes::text attributes,p.document_refs::text document_refs,p.gallery_refs::text gallery_refs "
                + "from products p join categories c on c.id=p.category_id join users u on u.id=p.seller_id where (?::text is null and p.moderation_status in('PENDING','REJECTED','APPROVED') or p.moderation_status=?) and p.moderation_status<>'DRAFT' order by case p.moderation_status when 'PENDING' then 0 else 1 end,coalesce(p.submitted_at,p.moderated_at),p.id limit 200",
            (rs, n) -> new ModerationRow(Sql.uuid(rs, "id"), Sql.uuid(rs, "seller_id"), rs.getString("seller_name"), rs.getString("category_name"), rs.getString("sku_code"), rs.getString("title"), rs.getString("description"),
                rs.getString("condition"), Sql.decimal(rs, "price_amount"), rs.getString("main_image_ref"), rs.getString("moderation_status"), rs.getString("moderation_reason"), Sql.instant(rs, "submitted_at"),
                Sql.instant(rs, "moderated_at"), saleMode(rs.getBoolean("fixed_sale_enabled"), rs.getBoolean("auction_enabled")), rs.getString("estimated_value"), rs.getString("estimate_basis"), attributes(rs.getString("attributes")), documents(rs.getString("document_refs")), rs.getString("category_code"), documents(rs.getString("gallery_refs"))), status, status);
    }

    private static <T> T one(List<T> rows) {
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }
}
