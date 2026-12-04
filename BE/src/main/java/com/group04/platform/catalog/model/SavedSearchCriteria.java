package com.group04.platform.catalog.model;

import com.group04.platform.platform.Failure;
import java.util.UUID;

public record SavedSearchCriteria(String q, UUID category, Long minPrice, Long maxPrice, boolean inStock, String maker, String period) {
    public SavedSearchCriteria {
        q = normalize(q);
        maker = normalize(maker);
        period = normalize(period);
    }

    public boolean empty() {
        return q.isEmpty() && category == null && minPrice == null && maxPrice == null && !inStock && maker.isEmpty() && period.isEmpty();
    }

    public void validate() {
        if (q.length() > 200 || maker.length() > 120 || period.length() > 120) {
            throw Failure.invalid("Từ khóa tối đa 200 ký tự. Nghệ nhân hoặc xưởng và niên đại tối đa 120 ký tự mỗi mục.");
        }
        if ((minPrice != null && minPrice < 0) || (maxPrice != null && maxPrice < 0)
                || (minPrice != null && maxPrice != null && minPrice > maxPrice)) {
            throw Failure.invalid("Khoảng giá không hợp lệ.");
        }
    }

    private static String normalize(String value) { return value == null ? "" : value.strip(); }
}
