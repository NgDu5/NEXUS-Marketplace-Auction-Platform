package com.group04.platform.media.controller;

import com.group04.platform.media.service.MediaService;
import com.group04.platform.media.dto.MediaResponses.Uploaded;
import com.group04.platform.platform.Failure;
import java.io.IOException;
import java.time.Duration;
import java.util.UUID;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@Tag(name = "Tải lên ảnh")
@RestController
@RequestMapping("/api/v1")
class MediaController {
    private final MediaService media;

    MediaController(MediaService media) { this.media = media; }

    @PostMapping(value = "/seller/media", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    Uploaded upload(@RequestParam("file") MultipartFile file) throws IOException { return media.upload(file.getBytes()); }

    @GetMapping("/media/{id}")
    ResponseEntity<byte[]> view(@PathVariable UUID id) {
        var file = media.content(id);
        if (file == null) throw Failure.missing();
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(file.contentType())).header("X-Content-Type-Options", "nosniff").header("Content-Security-Policy", "default-src 'none'")
            .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable()).body(file.data());
    }
}
