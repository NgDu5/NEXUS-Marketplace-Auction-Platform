package com.group04.platform.media.model;

import java.util.UUID;

@org.springframework.modulith.NamedInterface("api")
public record MediaFile(UUID id, String contentType, byte[] data) {}
