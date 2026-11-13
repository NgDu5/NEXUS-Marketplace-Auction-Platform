package com.group04.platform.catalog.dto;

import java.util.List;

/** One field a category asks for when a product is listed (year, condition, origin, material...). {@code type} is text, number or select; a select lists its options. */
public record AttributeField(String key, String label, String type, boolean required, List<String> options) {
    public AttributeField { options = options == null ? List.of() : List.copyOf(options); }
}
