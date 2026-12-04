package com.group04.platform.catalog.service;

import com.group04.platform.catalog.dto.DossierDtos.Save;
import com.group04.platform.catalog.model.DossierImage;
import com.group04.platform.catalog.repository.DossierRepository;
import com.group04.platform.catalog.repository.ProductRepository;
import com.group04.platform.media.model.MediaFile;
import com.group04.platform.media.service.MediaService;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.audit.AuditRef;
import com.group04.platform.platform.validation.RequestValidator;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.modulith.NamedInterface;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ObjectNode;

@Service
@NamedInterface("api")
public class DossierService {
    private static final Set<String> ANGLES = Set.of("front", "back", "left", "right", "base", "detail");
    private static final Set<String> CATEGORIES = Set.of("CERAMICS", "CAMERAS");
    private static final List<String> CAMERA_FIELDS = List.of("cameraModel", "serialNumber", "bodyCondition", "lensCondition");
    private final ProductRepository products;
    private final DossierRepository dossiers;
    private final MediaService media;
    private final Access access;
    private final AuditLog audit;
    private final RequestValidator validator;
    private final ObjectMapper json;

    DossierService(ProductRepository products, DossierRepository dossiers, MediaService media,
                   Access access, AuditLog audit, RequestValidator validator, ObjectMapper json) {
        this.products = products;
        this.dossiers = dossiers;
        this.media = media;
        this.access = access;
        this.audit = audit;
        this.validator = validator;
        this.json = json;
    }

    public JsonNode publicProduct(UUID id) { return dossiers.publicProduct(id); }

    public JsonNode auctionSnapshot(UUID id) { return dossiers.auction(id); }

    public List<JsonNode> orderSnapshots(UUID id, boolean evidenceAccess, boolean fullSerialAccess) {
        return dossiers.order(id, evidenceAccess, fullSerialAccess);
    }

    public JsonNode own(UUID id) {
        var actor = access.require("PRODUCT.UPDATE");
        if (!products.find(id).sellerId().equals(actor.id())) throw Failure.missing();
        return dossiers.current(id);
    }

    public JsonNode moderation(UUID id) {
        access.require("PRODUCT.MODERATE");
        return dossiers.current(id);
    }

    @Transactional
    public JsonNode save(UUID id, Save request) {
        var actor = access.writing("PRODUCT.UPDATE");
        validator.check(request);
        var product = products.lockedOwnedSnapshot(id, actor.id());
        String category = requireSupportedCategory(product.categoryId());
        var current = dossiers.current(id);
        int revision = current.path("revision").asInt(0);
        if (revision != request.revision()) throw Failure.conflict("VERSION_CONFLICT", "Hồ sơ đã thay đổi. Hãy tải lại trang.");
        if (!ANGLES.containsAll(request.photos().keySet()) || !request.photos().containsKey("front") || !request.photos().containsKey("base"))
            throw Failure.invalid("Hồ sơ cần ảnh mặt trước và ảnh đáy.");
        for (String ref : request.photos().values()) {
            if (!ref.startsWith(MediaService.URL_PREFIX) || !media.usableBy(ref, actor.id()))
                throw Failure.invalid("Chỉ sử dụng ảnh hiện vật do bạn tải lên Nexus.");
        }
        if (request.evidenceIds().stream().distinct().count() != request.evidenceIds().size())
            throw Failure.invalid("Tài liệu bị trùng.");
        for (UUID evidence : request.evidenceIds()) {
            if (!media.dossierEvidenceBelongsTo(evidence, actor.id(), id))
                throw Failure.invalid("Tài liệu phải được tải lên trong hồ sơ hiện vật này.");
        }
        ObjectNode declaration = json.valueToTree(request);
        declaration.remove("revision");
        if (category.equals("CAMERAS")) {
            if (blank(request.cameraModel()) || blank(request.bodyCondition()))
                throw Failure.invalid("Hồ sơ nhiếp ảnh cần model và tình trạng thân máy.");
            for (String field : CAMERA_FIELDS) {
                String value = declaration.path(field).asString(null);
                if (blank(value)) declaration.remove(field);
                else declaration.put(field, value.strip());
            }
        } else declaration.remove(CAMERA_FIELDS);
        if (!current.isNull()) {
            ObjectNode previous = (ObjectNode) current.deepCopy();
            previous.remove(List.of("revision", "checkedAt", "appraisal"));
            if (previous.equals(declaration)) return current;
        }
        int savedRevision = dossiers.save(id, declaration);
        audit.record("dossier-save:" + UUID.randomUUID(), actor.id(), "PRODUCT.DOSSIER_UPDATED",
            "Đã lưu bản " + savedRevision, AuditRef.none().product(id));
        return dossiers.current(id);
    }

    @Transactional
    public JsonNode check(UUID id, int revision) {
        var actor = access.writing("PRODUCT.MODERATE");
        var product = products.snapshot(id, true);
        if (product.sellerId().equals(actor.id())) throw Failure.conflict("SELF_REVIEW_FORBIDDEN", "Không được đối chiếu hồ sơ của chính mình.");
        if (!products.find(id).moderationStatus().equals("PENDING"))
            throw Failure.conflict("NOT_PENDING", "Chỉ đối chiếu tài liệu khi sản phẩm đang chờ duyệt.");
        var current = dossiers.current(id);
        if (current.isNull()) throw Failure.missing();
        if (current.path("revision").asInt() != revision)
            throw Failure.conflict("VERSION_CONFLICT", "Hồ sơ đã thay đổi. Hãy mở lại hồ sơ.");
        if (current.path("evidenceIds").isEmpty()) throw Failure.invalid("Hồ sơ chưa có tài liệu để đối chiếu.");
        if (current.hasNonNull("checkedAt")) return current;
        dossiers.check(id, actor.id());
        audit.record("dossier-check:" + UUID.randomUUID(), actor.id(), "PRODUCT.DOSSIER_CHECKED",
            "Đã đối chiếu tài liệu bản " + revision, AuditRef.none().product(id));
        return dossiers.current(id);
    }

    @Transactional
    public UUID upload(UUID id, byte[] bytes) {
        var actor = access.writing("PRODUCT.UPDATE");
        var product = products.lockedOwnedSnapshot(id, actor.id());
        requireSupportedCategory(product.categoryId());
        return media.uploadDossierEvidence(actor.id(), id, bytes);
    }

    public DossierImage evidence(UUID productId, UUID mediaId) {
        var actor = access.actor();
        var product = products.find(productId);
        if (!product.sellerId().equals(actor.id()) && !access.permitted(actor.id(), "PRODUCT.MODERATE")) throw Failure.missing();
        MediaFile image = media.dossierEvidence(mediaId, productId);
        if (image == null) throw Failure.missing();
        return new DossierImage(image.contentType(), image.data());
    }

    String requireSupportedCategory(UUID categoryId) {
        String code = products.category(categoryId).code();
        if (!CATEGORIES.contains(code))
            throw Failure.invalid("Hồ sơ hiện vật hiện áp dụng cho Gốm nghệ thuật và Nhiếp ảnh cổ điển.");
        return code;
    }

    private static boolean blank(String text) { return text == null || text.isBlank(); }
}
