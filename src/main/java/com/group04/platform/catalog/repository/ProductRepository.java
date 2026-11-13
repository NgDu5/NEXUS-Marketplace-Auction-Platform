package com.group04.platform.catalog.repository;

import com.group04.platform.catalog.model.ProductSnapshot;
import com.group04.platform.catalog.dto.CategoryResponse;
import com.group04.platform.catalog.dto.CategoryResponses.AdminCategory;
import com.group04.platform.catalog.dto.ProductResponse;
import com.group04.platform.catalog.dto.ProductResponses.ModerationRow;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class ProductRepository {
    private static final String VIEW = "select p.id,p.seller_id,p.category_id,p.sku_code,p.title,p.description,p.condition,p.price_amount,p.main_image_ref,p.fixed_sale_enabled,p.auction_enabled,p.status,p.version,p.on_hand_quantity-p.reserved_quantity available_quantity,exists(select 1 from inventory_movements m where m.product_id=p.id) ever_stocked,c.name category_name,u.full_name seller_name,p.moderation_status,p.moderation_reason,p.estimated_value,p.estimate_basis,p.attributes::text attributes from products p join categories c on c.id=p.category_id join users u on u.id=p.seller_id ";
    private static final String PUBLIC = "p.status='ACTIVE' and p.moderation_status='APPROVED' and u.status='ACTIVE' and c.status='ACTIVE'";
    private static final RowMapper<ProductResponse> VIEW_ROW = (rs, n) -> new ProductResponse(Sql.uuid(rs, "id"), Sql.uuid(rs, "seller_id"), Sql.uuid(rs, "category_id"),
        rs.getString("sku_code"), rs.getString("title"), rs.getString("description"), rs.getString("condition"), Sql.decimal(rs, "price_amount"), rs.getString("main_image_ref"),
        Sql.bool(rs, "fixed_sale_enabled"), Sql.bool(rs, "auction_enabled"), rs.getString("status"), Sql.integer(rs, "version"), Sql.integer(rs, "available_quantity"),
        rs.getString("category_name"), rs.getString("seller_name"), rs.getString("moderation_status"), rs.getString("moderation_reason"), saleMode(rs.getBoolean("fixed_sale_enabled"), rs.getBoolean("auction_enabled")), rs.getBoolean("ever_stocked"), rs.getString("estimated_value"), rs.getString("estimate_basis"), attributes(rs.getString("attributes")));
    private static final RowMapper<ProductSnapshot> SNAPSHOT_ROW = (rs, n) -> new ProductSnapshot(Sql.uuid(rs, "id"), Sql.uuid(rs, "seller_id"), rs.getString("sku_code"),
        rs.getString("title"), rs.getString("description"), rs.getString("condition"), rs.getLong("price_amount"), rs.getString("main_image_ref"),
        rs.getBoolean("fixed_sale_enabled"), rs.getBoolean("auction_enabled"), rs.getString("status"), rs.getInt("version"), rs.getInt("on_hand_quantity"), rs.getInt("reserved_quantity"),
        "ACTIVE".equals(rs.getString("category_status")), "ACTIVE".equals(rs.getString("seller_status")), "APPROVED".equals(rs.getString("moderation_status")), rs.getObject("estimated_value", Long.class));
    private static final String SNAPSHOT = "select p.*,c.status category_status,u.status seller_status from products p join categories c on c.id=p.category_id join users u on u.id=p.seller_id where p.id=?";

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

    public boolean categoryCodeExists(String code) { return jdbc.queryForObject("select count(*) from categories where code=?", Integer.class, code) > 0; }

    public UUID insertCategory(String code, String name) { return jdbc.queryForObject("insert into categories(code,name,status) values(?,?,'ACTIVE') returning id", UUID.class, code, name); }

    public int updateCategory(UUID id, String name, String status, int version) {
        return jdbc.update("update categories set name=?,status=?,version=version+1 where id=? and version=?", name, status, id, version);
    }

    public List<ProductResponse> search(String text, UUID category, int page, String sort, Long minPrice, Long maxPrice, boolean inStock) {
        String order = switch (sort) {
            case "price_asc" -> "p.price_amount asc,p.id";
            case "price_desc" -> "p.price_amount desc,p.id";
            default -> "p.created_at desc,p.id";
        };
        return jdbc.query(VIEW + "where " + PUBLIC + " and p.fixed_sale_enabled and (p.title ilike ? or p.sku_code ilike ? or u.full_name ilike ?) and (?::uuid is null or p.category_id=?) and (?::bigint is null or p.price_amount>=?) and (?::bigint is null or p.price_amount<=?) and (not ? or p.on_hand_quantity-p.reserved_quantity>0) order by " + order + " limit 24 offset ?",
            VIEW_ROW, "%" + text + "%", "%" + text + "%", "%" + text + "%", category, category, minPrice, minPrice, maxPrice, maxPrice, inStock, page * 24);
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

    private static final java.security.SecureRandom RANDOM = new java.security.SecureRandom();

    public UUID insertGenerated(UUID seller, UUID category, String title, String description, String condition, long price, String image, String status, String saleMode, String creationKey, String creationHash, int initialQuantity,
                                Long estimatedValue, String estimateBasis, java.util.Map<String, String> attributes) {
        boolean fixed = !saleMode.equals("AUCTION"), auction = !saleMode.equals("FIXED_PRICE");
        for (int attempt = 0; attempt < 12; attempt++) {
            String sku = String.format("%09d", RANDOM.nextInt(1_000_000_000));
            var ids = jdbc.queryForList("insert into products(seller_id,category_id,sku_code,title,description,condition,price_amount,main_image_ref,fixed_sale_enabled,auction_enabled,status,creation_key,creation_hash,estimated_value,estimate_basis,attributes) "
                + "values(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?::jsonb) on conflict (sku_code) where sku_code ~ '^[0-9]{9}$' do nothing returning id", UUID.class,
                seller, category, sku, title, description, condition, price, image, fixed, auction, status, creationKey, creationHash, estimatedValue, estimateBasis, json(attributes));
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
                      Long estimatedValue, String estimateBasis, java.util.Map<String, String> attributes) {
        // an approved product goes back to review when anything the reviewer judged changes: the content AND the estimated value with its basis and fields
        String changed = "(moderation_status='APPROVED' and (title<>? or description<>? or main_image_ref<>? or category_id<>? or condition<>? or estimated_value is distinct from ? or estimate_basis is distinct from ? or attributes is distinct from ?::jsonb))";
        Object[] same = {title, description, image, category, condition, estimatedValue, estimateBasis, json(attributes)};
        var args = new java.util.ArrayList<Object>(java.util.List.of(category, title, description, condition, price, image, status));
        args.add(fixedSale); args.add(auctionSale); args.add(estimatedValue); args.add(estimateBasis); args.add(json(attributes));
        for (int n = 0; n < 5; n++) args.addAll(java.util.Arrays.asList(same));
        args.add(id); args.add(version);
        return jdbc.update("update products set category_id=?,title=?,description=?,condition=?,price_amount=?,main_image_ref=?,status=?,fixed_sale_enabled=coalesce(?,fixed_sale_enabled),auction_enabled=coalesce(?,auction_enabled),"
                + "estimated_value=?,estimate_basis=?,attributes=?::jsonb,"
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
        return jdbc.query("select p.id,p.seller_id,u.full_name seller_name,c.name category_name,p.sku_code,p.title,p.description,p.condition,p.price_amount,p.main_image_ref,p.moderation_status,p.moderation_reason,p.submitted_at,p.moderated_at,p.fixed_sale_enabled,p.auction_enabled,p.estimated_value,p.estimate_basis,p.attributes::text attributes "
                + "from products p join categories c on c.id=p.category_id join users u on u.id=p.seller_id where (?::text is null and p.moderation_status in('PENDING','REJECTED','APPROVED') or p.moderation_status=?) and p.moderation_status<>'DRAFT' order by case p.moderation_status when 'PENDING' then 0 else 1 end,coalesce(p.submitted_at,p.moderated_at),p.id limit 200",
            (rs, n) -> new ModerationRow(Sql.uuid(rs, "id"), Sql.uuid(rs, "seller_id"), rs.getString("seller_name"), rs.getString("category_name"), rs.getString("sku_code"), rs.getString("title"), rs.getString("description"),
                rs.getString("condition"), Sql.decimal(rs, "price_amount"), rs.getString("main_image_ref"), rs.getString("moderation_status"), rs.getString("moderation_reason"), Sql.instant(rs, "submitted_at"),
                Sql.instant(rs, "moderated_at"), saleMode(rs.getBoolean("fixed_sale_enabled"), rs.getBoolean("auction_enabled")), rs.getString("estimated_value"), rs.getString("estimate_basis"), attributes(rs.getString("attributes"))), status, status);
    }

    private static <T> T one(List<T> rows) {
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }
}
