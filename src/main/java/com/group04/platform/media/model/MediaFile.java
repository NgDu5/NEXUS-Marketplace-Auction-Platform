package com.group04.platform.media.model;

import java.util.UUID;

public record MediaFile(UUID id, String contentType, byte[] data) {}
