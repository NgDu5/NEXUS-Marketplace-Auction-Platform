package com.group04.platform.identity.service;

import com.group04.platform.identity.dto.SellerApplicationRequest;
import com.group04.platform.identity.dto.SellerApplicationResponses.Decision;
import com.group04.platform.identity.dto.SellerApplicationResponses.QueueRow;
import com.group04.platform.identity.dto.SellerApplicationResponses.View;
import com.group04.platform.identity.repository.SellerApplicationRepository;
import com.group04.platform.identity.repository.UserRepository;
import com.group04.platform.inventory.service.InventoryService;
import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.crypto.Hashing;
import com.group04.platform.platform.validation.RequestValidator;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.group04.platform.media.service.MediaService;
import com.group04.platform.identity.dto.SellerApplicationResponses.DocumentContent;

@Service
public class SellerApplicationService {
    private final SellerApplicationRepository applications;
    private final UserRepository users;
    private final InventoryService inventory;
    private final Access access;
    private final AuditLog audit;
    private final RequestValidator validator;
    private final Notifier notifier;

    SellerApplicationService(SellerApplicationRepository applications, UserRepository users, InventoryService inventory, Access access, AuditLog audit, RequestValidator validator, Notifier notifier) {
        this.applications = applications; this.users = users; this.inventory = inventory; this.access = access; this.audit = audit; this.validator = validator; this.notifier = notifier;
    }

    @Transactional
    public View submit(SellerApplicationRequest req) {
        var actor = access.writing("SELLER_APPLICATION.SUBMIT");
        return createFor(actor.id(), req);
    }

    void validate(SellerApplicationRequest req) {
        validator.check(req);
        requireTypeFields(req);
        photos(req);
    }

    View createFor(UUID user, SellerApplicationRequest req) {
        validate(req);
        if (users.sellerApproved(user)) throw Failure.conflict("ALREADY_SELLER", "Tài khoản người bán đã được duyệt.");
        var photos = photos(req);
        String hash = Hashing.sha256(String.join("|", req.applicantType(), req.shopName(), String.valueOf(req.legalName()), String.valueOf(req.taxCode()), String.valueOf(req.identityNumber()), String.valueOf(req.contactName()),
            String.valueOf(req.contactPhone()), String.valueOf(req.pickupAddress()), req.payoutBank(), req.payoutAccountName(), req.payoutAccountNumber(), String.valueOf(req.note()),
            photos.stream().map((p) -> p.kind() + ":" + Hashing.sha256Bytes(p.data())).collect(java.util.stream.Collectors.joining(","))));
        var pending = applications.pendingOf(user);
        if (pending != null) {
            if (pending.requestHash().equals(hash)) return applications.find(pending.id());
            throw Failure.conflict("APPLICATION_PENDING", "Bạn đã có hồ sơ đang chờ duyệt; chờ kết quả trước khi gửi hồ sơ khác.");
        }
        var account = users.contact(user);
        UUID id = applications.insert(user, req, req.contactName() == null ? account.fullName() : req.contactName(), req.contactPhone() == null ? account.phone() : req.contactPhone(), hash);
        for (int i = 0; i < photos.size(); i++) applications.insertDocument(id, i + 1, photos.get(i).kind(), photos.get(i).contentType(), photos.get(i).data());
        audit.record("seller-application:" + id, user, "SELLER_APPLICATION.SUBMITTED", req.applicantType());
        return applications.find(id);
    }

    public List<View> mine() { return applications.ofUser(access.require("SELLER_APPLICATION.SUBMIT").id()); }

    public List<QueueRow> queue(String status) {
        access.require("SELLER_APPLICATION.REVIEW");
        if (status != null && !Set.of("SUBMITTED", "APPROVED", "REJECTED").contains(status)) throw Failure.invalid("Trạng thái hồ sơ không hợp lệ.");
        return applications.queue(status);
    }

    @Transactional
    public Decision approve(UUID id) {
        var actor = access.writing("SELLER_APPLICATION.REVIEW");
        var app = applications.lock(id);
        if (app.status().equals("APPROVED")) return new Decision(id, "APPROVED", app.userId());
        if (!app.status().equals("SUBMITTED")) throw Failure.conflict("NOT_PENDING", "Hồ sơ đã được xử lý.");
        if (app.userId().equals(actor.id())) throw Failure.conflict("SELF_REVIEW_FORBIDDEN", "Không được tự duyệt hồ sơ của chính mình.");
        users.lock(app.userId());
        if (!users.isActive(app.userId())) throw Failure.conflict("APPLICANT_INACTIVE", "Tài khoản người nộp hồ sơ không còn hoạt động.");
        if (applications.documentCount(id) == 0) throw Failure.conflict("DOCUMENTS_REQUIRED", "Hồ sơ chưa có ảnh giấy tờ hoặc ảnh cửa hàng nên chưa thể duyệt. Hãy từ chối và yêu cầu nộp lại kèm ảnh.");
        if (users.approveSeller(app.userId()) == 0) throw Failure.conflict("APPLICANT_NOT_SELLER", "Hồ sơ này thuộc tài khoản không phải tài khoản Người bán nên không thể duyệt.");
        if (app.pickupAddress() != null) inventory.provisionFirstPickup(app.userId(), app.shopName(), app.contactName(), app.contactPhone(), app.pickupAddress());
        applications.decide(id, true, actor.id(), null);
        audit.record("seller-application-decision:" + id, actor.id(), "SELLER_APPLICATION.APPROVED", "User " + app.userId());
        notifier.notify(app.userId(), "SELLER_APPLICATION_APPROVED", "SELLER_APPLICATION", id, "Hồ sơ bán hàng đã được duyệt", "Shop " + app.shopName() + " đã được duyệt. " + (app.pickupAddress() == null ? "Hãy nhập địa chỉ và số điện thoại cửa hàng ở mục Địa điểm lấy hàng, rồi đăng sản phẩm (qua bước duyệt hàng)." : "Bạn có thể đăng sản phẩm (qua bước duyệt hàng) và nhận đơn."), "seller-application:" + id + ":decision");
        return new Decision(id, "APPROVED", app.userId());
    }

    @Transactional
    public Decision reject(UUID id, String reason) {
        var actor = access.writing("SELLER_APPLICATION.REVIEW");
        if (reason == null || reason.strip().length() < 5) throw Failure.invalid("Từ chối cần nêu lý do (tối thiểu 5 ký tự).");
        var app = applications.lock(id);
        if (app.status().equals("REJECTED")) return new Decision(id, "REJECTED", app.userId());
        if (!app.status().equals("SUBMITTED")) throw Failure.conflict("NOT_PENDING", "Hồ sơ đã được xử lý.");
        if (app.userId().equals(actor.id())) throw Failure.conflict("SELF_REVIEW_FORBIDDEN", "Không được tự duyệt hồ sơ của chính mình.");
        applications.decide(id, false, actor.id(), reason.strip());
        audit.record("seller-application-decision:" + id, actor.id(), "SELLER_APPLICATION.REJECTED", reason.strip());
        notifier.notify(app.userId(), "SELLER_APPLICATION_REJECTED", "SELLER_APPLICATION", id, "Hồ sơ bán hàng bị từ chối", "Lý do: " + reason.strip() + ". Bạn có thể chỉnh sửa và nộp lại hồ sơ.", "seller-application:" + id + ":decision");
        return new Decision(id, "REJECTED", app.userId());
    }

    /** The photo of one document, for a reviewer. */
    public DocumentContent document(UUID application, UUID document) {
        access.require("SELLER_APPLICATION.REVIEW");
        var stored = applications.document(application, document);
        if (stored == null) throw Failure.missing();
        return new DocumentContent(stored.contentType(), stored.data());
    }

    private record Photo(String kind, String contentType, byte[] data) {}

    private static final int MAX_PHOTOS = 4, MAX_PHOTO_BYTES = 700 * 1024;

    /** Decodes and checks the photos: one to four real images, and the business registration for a household or a company. */
    private static List<Photo> photos(SellerApplicationRequest r) {
        if (r.documents().isEmpty()) throw Failure.invalid("Gửi kèm ít nhất một ảnh giấy tờ hoặc ảnh cửa hàng để được duyệt.");
        if (r.documents().size() > MAX_PHOTOS) throw Failure.invalid("Tối đa " + MAX_PHOTOS + " ảnh hồ sơ.");
        var photos = new java.util.ArrayList<Photo>();
        for (var d : r.documents()) {
            if (d == null || d.data() == null || !("PAPER".equals(d.kind()) || "SHOP".equals(d.kind()))) throw Failure.invalid("Ảnh hồ sơ không hợp lệ.");
            byte[] bytes;
            try { bytes = java.util.Base64.getDecoder().decode(d.data().substring(d.data().indexOf(',') + 1)); }
            catch (IllegalArgumentException broken) { throw Failure.invalid("Ảnh hồ sơ không đọc được."); }
            if (bytes.length > MAX_PHOTO_BYTES) throw Failure.invalid("Mỗi ảnh hồ sơ tối đa 700 KB.");
            String type = MediaService.sniff(bytes);
            if (type == null) throw Failure.invalid("Ảnh hồ sơ chỉ nhận PNG, JPEG hoặc WebP.");
            photos.add(new Photo(d.kind(), type, bytes));
        }
        if (!r.applicantType().equals("INDIVIDUAL") && photos.stream().noneMatch((p) -> p.kind().equals("PAPER")))
            throw Failure.invalid("Hộ kinh doanh/doanh nghiệp cần ảnh giấy đăng ký kinh doanh.");
        return photos;
    }

    private static void requireTypeFields(SellerApplicationRequest r) {
        if (r.applicantType().equals("INDIVIDUAL")) {
            if (r.identityNumber() == null) throw Failure.invalid("Cá nhân cần số định danh (CCCD/CMND).");
        } else if (r.taxCode() == null || r.legalName() == null) {
            throw Failure.invalid("Hộ kinh doanh/doanh nghiệp cần tên pháp lý và mã số thuế.");
        }
    }
}
