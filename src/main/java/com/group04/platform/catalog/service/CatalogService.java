package com.group04.platform.catalog.service;

import com.group04.platform.catalog.model.SavedSearchCriteria;
import com.group04.platform.catalog.model.OwnListing;
import com.group04.platform.catalog.model.ProductSnapshot;

import com.group04.platform.catalog.dto.CategoryRequest;
import com.group04.platform.catalog.dto.CategoryResponse;
import com.group04.platform.catalog.dto.CategoryResponses.AdminCategory;
import com.group04.platform.catalog.dto.CategoryUpdateRequest;
import com.group04.platform.catalog.dto.CreateProductRequest;
import com.group04.platform.catalog.dto.ModerationDecisionRequest;
import com.group04.platform.catalog.dto.ProductResponse;
import com.group04.platform.catalog.dto.ProductResponses.ModerationRow;
import com.group04.platform.catalog.dto.ShopResponse;
import com.group04.platform.catalog.dto.UpdateProductRequest;
import com.group04.platform.catalog.repository.ProductRepository;
import com.group04.platform.media.service.MediaService;
import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.audit.AuditRef;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.idempotency.IdempotencyKey;
import com.group04.platform.platform.idempotency.Payload;
import com.group04.platform.platform.validation.Attributes;
import com.group04.platform.platform.validation.RequestValidator;
import com.group04.platform.platform.validation.Text;
import com.group04.platform.platform.validation.Vnd;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.StringJoiner;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@org.springframework.modulith.NamedInterface("api")
public class CatalogService {
    private static final Set<String> SORTS = Set.of("newest", "price_asc", "price_desc");

    private final ProductRepository products;
    private final Access access;
    private final AuditLog audit;
    private final RequestValidator validator;
    private final Notifier notifier;
    private final MediaService media;
    private final boolean estimateRequired;
    private final boolean uploadedImageRequired;

    CatalogService(ProductRepository products, Access access, AuditLog audit, RequestValidator validator, Notifier notifier, MediaService media,
                   @org.springframework.beans.factory.annotation.Value("${nexus.marketplace.require-estimate:true}") boolean estimateRequired,
                   @org.springframework.beans.factory.annotation.Value("${nexus.marketplace.require-uploaded-image:true}") boolean uploadedImageRequired) {
        this.products = products; this.access = access; this.audit = audit; this.validator = validator; this.notifier = notifier; this.media = media; this.estimateRequired = estimateRequired; this.uploadedImageRequired = uploadedImageRequired;
    }

    public List<CategoryResponse> categories() { return products.activeCategories(); }

    /** Builds a preview from the current listing fields and the active category schema. */
    public String descriptionDraft(UUID categoryId, String title, String condition, Map<String, String> attributes) {
        var category = categories().stream().filter(c -> c.id().equals(categoryId)).findFirst()
            .orElseThrow(() -> Failure.invalid("Chọn một danh mục đang hoạt động."));
        var values = checkAttributes(category.attributeSchema(), Attributes.clean(attributes), false);
        var draft = new StringJoiner("\n");
        draft.add(singleLine(title));
        draft.add("Danh mục: " + singleLine(category.name()));
        if (!values.containsKey("freshness")) {
            if ("NEW".equals(condition)) draft.add("Tình trạng: Mới");
            if ("USED".equals(condition)) draft.add("Tình trạng: Đã qua sử dụng");
        }
        for (var field : category.attributeSchema()) {
            String value = values.get(field.key());
            if (value != null) draft.add(singleLine(field.label()) + ": " + singleLine(value));
        }
        return draft.toString();
    }

    private static String singleLine(String value) { return value.strip().replaceAll("\\s+", " "); }

    public List<ProductResponse> search(SavedSearchCriteria filters, int page, String sort, UUID seller) {
        if (page < 0 || page > 10000 || !SORTS.contains(sort)) throw Failure.invalid("Bộ lọc không hợp lệ.");
        filters.validate();
        return products.search(filters, page, sort, seller);
    }

    public long count(SavedSearchCriteria filters, UUID seller) {
        filters.validate();
        return products.count(filters, seller);
    }

    public ProductResponse publicProduct(UUID id) { return products.findPublic(id); }

    public List<ProductResponse> recentlyViewed(List<UUID> ids) {
        if (ids.size() > 20) throw Failure.invalid("Chỉ có thể tải tối đa 20 sản phẩm đã xem.");
        return products.publicProducts(ids.stream().distinct().toList());
    }

    public ShopResponse shop(UUID seller) { return products.shop(seller); }

    public List<ShopResponse> followedShops() {
        return products.followedShops(access.require("CART.MANAGE").id());
    }

    @Transactional
    public List<ShopResponse> followShop(UUID seller) {
        UUID buyer = access.writing("CART.MANAGE").id();
        if (buyer.equals(seller)) throw Failure.invalid("Bạn không thể theo dõi cửa hàng của mình.");
        products.shop(seller);
        products.followShop(buyer, seller);
        return products.followedShops(buyer);
    }

    @Transactional
    public List<ShopResponse> unfollowShop(UUID seller) {
        UUID buyer = access.writing("CART.MANAGE").id();
        products.unfollowShop(buyer, seller);
        return products.followedShops(buyer);
    }

    public List<OwnListing> ownListings() { return products.listingsOf(access.require("PRODUCT.CREATE").id()); }

    public List<ProductResponse> ownProducts() { return products.bySeller(access.require("PRODUCT.CREATE").id()); }

    @Transactional
    public ProductResponse create(String idempotencyKey, Payload body) {
        var actor = access.writing("PRODUCT.CREATE");
        if (body.raw().containsKey("sku") || body.raw().containsKey("skuCode") || body.raw().containsKey("sku_code")) throw Failure.invalid("Mã SKU do hệ thống tự sinh, không nhập tay.");
        Object opening = body.raw().get("initialQuantity");
        if (opening != null && !(opening instanceof Integer || opening instanceof Long)) throw Failure.invalid("Số lượng nhập ban đầu phải là số nguyên.");
        CreateProductRequest req = body.as(CreateProductRequest.class);
        validator.check(req);
        String key = IdempotencyKey.require(idempotencyKey);
        String hash = body.hash();
        UUID previous = products.byCreationKey(actor.id(), key);
        if (previous != null) {
            if (!hash.equals(products.creationHash(previous))) throw Failure.conflict("IDEMPOTENCY_CONFLICT", "Khóa tạo sản phẩm đã dùng cho dữ liệu khác.");
            return products.find(previous);
        }
        requireShopContact(actor.id());
        UUID category = Text.uuid(req.categoryId());
        products.requireActiveCategory(category);
        requireOwnImage(req.image(), actor.id());
        boolean auctionOnly = "AUCTION".equals(req.saleMode());
        var schema = products.categorySchema(category);
        var attributes = checkAttributes(schema, req.attributes(), auctionOnly);
        var documents = checkDocuments(req.documents(), attributes, auctionOnly, actor.id());
        var gallery = checkGallery(req.gallery(), java.util.List.of(), actor.id());
        Long estimate = auctionOnly && (estimateRequired || req.estimatedValue() != null) ? requireEstimate(req.estimatedValue(), req.estimateBasis(), schema.isEmpty()) : null;
        if (estimate == null && req.price() == null) throw Failure.invalid("Giá bán là bắt buộc cho sản phẩm bán ngay.");
        long price = estimate != null ? estimate : Vnd.parse(req.price());
        UUID id = products.insertGenerated(actor.id(), category, req.title(), req.description(), req.condition(), price, req.image(), req.status(), req.saleMode(), key, hash, req.initialQuantity(), estimate, auctionOnly ? req.estimateBasis() : null, attributes, documents, gallery);
        audit.record("product:" + id, actor.id(), "PRODUCT.CREATE", id + (req.initialQuantity() > 0 ? " opening stock " + req.initialQuantity() : ""), AuditRef.none().product(id));
        return products.find(id);
    }

    @Transactional
    public ProductResponse update(UUID id, UpdateProductRequest req) {
        var actor = access.writing("PRODUCT.UPDATE");
        validator.check(req);
        UUID category = Text.uuid(req.categoryId());
        products.requireActiveCategory(category);
        products.lockOwned(id, actor.id());
        Boolean fixed = null, auction = null;
        if (req.saleMode() != null) {
            fixed = !req.saleMode().equals("AUCTION");
            auction = !req.saleMode().equals("FIXED_PRICE");
            if (!auction && products.hasOpenAuction(id)) throw Failure.conflict("SALE_MODE_LOCKED", "Sản phẩm đang có phiên đấu giá chưa kết thúc; chưa thể tắt hình thức đấu giá.");
        }
        var current = products.find(id);
        if (!req.image().equals(current.mainImageRef())) requireOwnImage(req.image(), actor.id());
        boolean willAuction = auction != null ? auction : Boolean.TRUE.equals(current.auctionEnabled());
        boolean willFixed = fixed != null ? fixed : Boolean.TRUE.equals(current.fixedSaleEnabled());
        Long estimate = null; String basis = null;
        var schema = products.categorySchema(category);
        // the edit form always sends the fields; an API client that leaves them out keeps the stored ones (when the category is unchanged)
        var sent = req.attributes().isEmpty() && category.equals(current.categoryId()) ? (current.attributes() == null ? java.util.Map.<String, String>of() : current.attributes()) : req.attributes();
        var attributes = checkAttributes(schema, sent, willAuction);
        var documents = checkDocuments(req.documents() == null ? current.documents() : req.documents(), attributes, willAuction, actor.id());
        var gallery = checkGallery(req.gallery() == null ? current.gallery() : req.gallery(), current.gallery(), actor.id());
        if (willAuction) {
            String estimateText = req.estimatedValue() != null ? req.estimatedValue() : current.estimatedValue();
            basis = req.estimateBasis() != null ? req.estimateBasis() : current.estimateBasis();
            if (estimateRequired || estimateText != null) estimate = requireEstimate(estimateText, basis, schema.isEmpty());
        }
        if (willFixed && req.price() == null) throw Failure.invalid("Giá bán là bắt buộc cho sản phẩm bán ngay.");
        long price = req.price() != null ? Vnd.parse(req.price()) : estimate != null && willAuction && !willFixed ? estimate : Vnd.parse(current.priceAmount());
        String condition = req.condition() != null ? req.condition() : current.condition();
        int changed = products.update(id, category, req.title(), req.description(), condition, price, req.image(), req.status(), fixed, auction, req.version(), estimate, basis, attributes, documents, gallery);
        if (changed == 0) throw Failure.conflict("VERSION_CONFLICT", "Sản phẩm đã được sửa. Hãy tải lại.");
        audit.record("product-edit:" + UUID.randomUUID(), actor.id(), "PRODUCT.UPDATE", id.toString(), AuditRef.none().product(id));
        return products.find(id);
    }

    /**
     * The fields of the category (year, condition, origin, papers, material...). A category without a schema ("Khác") has none and keeps the free-text basis of the estimate.
     * An auction product must fill the required ones: the reviewer judges the estimate from them. Unknown keys are refused so the stored data always matches the schema.
     */
    static java.util.Map<String, String> checkAttributes(List<com.group04.platform.catalog.dto.AttributeField> schema, java.util.Map<String, String> given, boolean auction) {
        var out = new java.util.LinkedHashMap<String, String>();
        if (schema.isEmpty()) return out;
        var known = new java.util.HashSet<String>();
        for (var f : schema) known.add(f.key());
        for (String key : given.keySet()) if (!known.contains(key)) throw Failure.invalid("Thuộc tính \"" + key + "\" không thuộc danh mục này.");
        for (var f : schema) {
            String v = given.get(f.key());
            if (v == null || v.isBlank()) {
                if (f.required() && auction) throw Failure.invalid("Nhập " + f.label().toLowerCase(java.util.Locale.ROOT) + " của sản phẩm.");
                continue;
            }
            switch (f.type()) {
                case "number" -> {
                    if (!v.matches("\\d{1,9}")) throw Failure.invalid(f.label() + " phải là số.");
                    if (f.key().equals("year") && (Integer.parseInt(v) < 1000 || Integer.parseInt(v) > java.time.Year.now().getValue() + 1)) throw Failure.invalid("Năm sản xuất không hợp lệ.");
                }
                case "select" -> { if (!f.options().contains(v)) throw Failure.invalid(f.label() + " chọn một trong các giá trị có sẵn."); }
                default -> { if (v.length() > 120) throw Failure.invalid(f.label() + " tối đa 120 ký tự."); }
            }
            out.put(f.key(), v);
        }
        return out;
    }

    /** An auction product needs an estimated value (at least the lowest start price) and a basis the reviewer can check. */
    private static Long requireEstimate(String estimatedValue, String basis, boolean basisRequired) {
        if (estimatedValue == null) throw Failure.invalid("Sản phẩm đấu giá cần khai giá trị ước tính.");
        long value = Vnd.parse(estimatedValue);
        if (value < 50_000) throw Failure.invalid("Giá trị ước tính tối thiểu là 50.000 ₫.");
        if (basisRequired && (basis == null || basis.length() < 10)) throw Failure.invalid("Nêu căn cứ giá trị ước tính (hóa đơn mua, giấy chứng nhận, tác phẩm tương tự đã bán...), tối thiểu 10 ký tự.");
        return value;
    }

    @Transactional
    public ProductResponse submitForReview(UUID id) {
        var actor = access.writing("PRODUCT.UPDATE");
        products.lockOwned(id, actor.id());
        requireShopContact(actor.id());
        if (products.submit(id, actor.id()) > 0) audit.record("product-submit:" + id + ":" + UUID.randomUUID(), actor.id(), "PRODUCT.SUBMITTED", "Submitted for moderation", AuditRef.none().product(id).because("Gửi duyệt sản phẩm"));
        var current = products.find(id);
        if (current.moderationStatus().equals("APPROVED")) throw Failure.conflict("ALREADY_APPROVED", "Sản phẩm đã được duyệt.");
        return current;
    }

    private void requireShopContact(UUID seller) {
        if (products.lacksShopContact(seller))
            throw Failure.conflict("SHOP_CONTACT_REQUIRED", "Hãy nhập địa chỉ và số điện thoại cửa hàng (mục Địa điểm lấy hàng) trước khi đăng bán.");
    }

    public List<ModerationRow> moderationQueue(String status) {
        access.require("PRODUCT.MODERATE");
        if (status != null && !Set.of("PENDING", "APPROVED", "REJECTED").contains(status)) throw Failure.invalid("Trạng thái duyệt không hợp lệ.");
        return products.moderationQueue(status);
    }

    @Transactional
    public ProductResponse approve(UUID id, ModerationDecisionRequest req) { return decide(id, true, req); }

    @Transactional
    public ProductResponse reject(UUID id, ModerationDecisionRequest req) { return decide(id, false, req); }

    private ProductResponse decide(UUID id, boolean approve, ModerationDecisionRequest req) {
        var actor = access.writing("PRODUCT.MODERATE");
        validator.check(req);
        var product = products.snapshot(id, true);
        if (product.sellerId().equals(actor.id())) throw Failure.conflict("SELF_REVIEW_FORBIDDEN", "Không được tự duyệt sản phẩm của chính mình.");
        String reason = req.reason();
        if (!approve && (reason == null || reason.length() < 5)) throw Failure.invalid("Từ chối cần nêu lý do (tối thiểu 5 ký tự).");
        var current = products.find(id);
        if (!current.moderationStatus().equals("PENDING")) {
            if (current.moderationStatus().equals(approve ? "APPROVED" : "REJECTED")) return current;
            throw Failure.conflict("NOT_PENDING", "Sản phẩm không ở trạng thái chờ duyệt.");
        }
        products.decide(id, approve, reason, actor.id());
        audit.record("product-moderation:" + id + ":" + UUID.randomUUID(), actor.id(), approve ? "PRODUCT.APPROVED" : "PRODUCT.REJECTED", approve ? "Approved" : "Rejected",
            AuditRef.none().product(id).because(reason == null ? "Đã duyệt" : reason));
        String eventKey = "product-moderation:" + id + ":" + (approve ? "approved" : "rejected") + ":" + current.version();
        notifier.notify(product.sellerId(), approve ? "PRODUCT_APPROVED" : "PRODUCT_REJECTED", "PRODUCT", id, approve ? "Sản phẩm đã được duyệt" : "Sản phẩm bị từ chối",
            approve ? "\"" + product.title() + "\" đã được duyệt và hiển thị cho người mua." : "\"" + product.title() + "\" chưa được duyệt. Lý do: " + reason, eventKey);
        return products.find(id);
    }

    public List<AdminCategory> adminCategories() {
        access.require("CATEGORY.MANAGE");
        return products.allCategories();
    }

    @Transactional
    public AdminCategory createCategory(CategoryRequest req) {
        var actor = access.writing("CATEGORY.MANAGE");
        validator.check(req);
        if (products.categoryCodeExists(req.code())) throw Failure.conflict("CATEGORY_EXISTS", "Mã danh mục đã tồn tại.");
        UUID id = products.insertCategory(req.code(), req.name());
        audit.record("category:" + id, actor.id(), "CATEGORY.CREATED", req.code());
        return products.category(id);
    }

    @Transactional
    public AdminCategory updateCategory(UUID id, CategoryUpdateRequest req) {
        var actor = access.writing("CATEGORY.MANAGE");
        validator.check(req);
        var before = products.category(id);
        if (products.updateCategory(id, req.name(), req.status(), req.version()) == 0) throw Failure.conflict("VERSION_CONFLICT", "Danh mục đã được sửa. Hãy tải lại.");
        audit.record("category-edit:" + id + ":" + UUID.randomUUID(), actor.id(), "CATEGORY.UPDATED", before.code() + " " + before.status() + " -> " + req.status());
        return products.category(id);
    }

    private static final String MEDIA_PREFIX = "/api/v1/media/";
    private static final String WITH_PAPERS = "Có giấy tờ kèm theo";

    private void requireOwnImage(String image, UUID seller) {
        if (uploadedImageRequired && !image.startsWith(MEDIA_PREFIX)) throw Failure.invalid("Hãy tải ảnh sản phẩm lên từ máy của bạn; ảnh có sẵn và liên kết ngoài không được dùng.");
        if (!media.usableBy(image, seller)) throw Failure.invalid("Ảnh sản phẩm phải là ảnh bạn đã tải lên, ảnh có sẵn (/assets/) hoặc liên kết HTTPS.");
    }

    /** The other photos of a product follow the same rule as its cover; photos it already has stay as they are. */
    private List<String> checkGallery(List<String> gallery, List<String> kept, UUID seller) {
        if (gallery == null) return java.util.List.of();
        for (String ref : gallery) if (kept == null || !kept.contains(ref)) requireOwnImage(ref, seller);
        return gallery;
    }

    /** The photos of the papers that come with the product: uploaded by the seller, and required when an auction product says it has papers. */
    private List<String> checkDocuments(List<String> documents, java.util.Map<String, String> attributes, boolean auction, UUID seller) {
        for (String ref : documents) if (!ref.startsWith(MEDIA_PREFIX) || !media.usableBy(ref, seller)) throw Failure.invalid("Ảnh giấy tờ phải là ảnh bạn đã tải lên.");
        if (auction && WITH_PAPERS.equals(attributes.get("papers")) && documents.isEmpty()) throw Failure.invalid("Sản phẩm có giấy tờ kèm theo: hãy tải lên ít nhất một ảnh giấy tờ (hóa đơn, giấy chứng nhận, giấy giám định...), hoặc chọn \"Không có giấy tờ\".");
        return documents;
    }

    public ProductSnapshot snapshot(UUID id, boolean forUpdate) { return products.snapshot(id, forUpdate); }

    public ProductSnapshot lockOwned(UUID id, UUID seller) { return products.lockedOwnedSnapshot(id, seller); }
}
