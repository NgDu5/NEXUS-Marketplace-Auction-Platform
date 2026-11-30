package com.group04.platform.media.service;

import com.group04.platform.media.dto.MediaResponses.Uploaded;
import com.group04.platform.media.repository.MediaRepository;
import com.group04.platform.media.model.MediaFile;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.crypto.Hashing;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@org.springframework.modulith.NamedInterface("api")
public class MediaService {
    public static final String URL_PREFIX = "/api/v1/media/";
    private static final int MAX_BYTES = 2 * 1024 * 1024, MAX_FILES_PER_USER = 600;

    private final MediaRepository media;
    private final Access access;

    MediaService(MediaRepository media, Access access) { this.media = media; this.access = access; }

    @Transactional
    public Uploaded upload(byte[] bytes) {
        var actor = access.writing("MEDIA.UPLOAD");
        return store(actor.id(), bytes, null);
    }

    /** For a module that has already authorised the caller for its own purpose (order evidence): stores the image as the caller's own file without the general upload right. */
    @Transactional
    public String uploadFor(UUID owner, byte[] bytes) { return store(owner, bytes, null).url(); }

    @Transactional
    public UUID uploadDossierEvidence(UUID owner, UUID product, byte[] bytes) {
        return store(owner, bytes, product).id();
    }

    public boolean dossierEvidenceBelongsTo(UUID id, UUID owner, UUID product) { return media.ownedBy(id, owner, product); }

    public MediaFile dossierEvidence(UUID id, UUID product) { return media.content(id, product); }

    private Uploaded store(UUID owner, byte[] bytes, UUID dossierProduct) {
        if (bytes == null || bytes.length == 0) throw Failure.invalid("Tệp ảnh trống.");
        if (bytes.length > MAX_BYTES) throw new Failure(413, "FILE_TOO_LARGE", "Ảnh tối đa 2 MB.");
        String type = sniff(bytes);
        if (type == null) throw Failure.invalid("Chỉ nhận ảnh PNG, JPEG hoặc WebP hợp lệ.");
        if (media.countOf(owner) >= MAX_FILES_PER_USER) throw Failure.conflict("TOO_MANY_FILES", "Bạn đã tải lên quá nhiều ảnh.");
        UUID id = media.insert(owner, type, bytes, Hashing.sha256Bytes(bytes), dossierProduct);
        return new Uploaded(id, URL_PREFIX + id, type, bytes.length);
    }

    public MediaFile content(UUID id) { return media.find(id); }

    public boolean usableBy(String ref, UUID seller) {
        if (ref.startsWith(URL_PREFIX)) {
            try { return media.ownedBy(UUID.fromString(ref.substring(URL_PREFIX.length())), seller); } catch (IllegalArgumentException e) { return false; }
        }
        return ref.startsWith("/assets/") || ref.startsWith("https://");
    }

    /** The image type read from the bytes themselves, or null when they are not a PNG, JPEG or WebP. */
    public static String sniff(byte[] b) {
        if (b.length >= 8 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G' && b[4] == 0x0D && b[5] == 0x0A && b[6] == 0x1A && b[7] == 0x0A) return "image/png";
        if (b.length >= 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) return "image/jpeg";
        if (b.length >= 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F' && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') return "image/webp";
        return null;
    }
}
