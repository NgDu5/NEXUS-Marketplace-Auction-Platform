package com.group04.platform;

import static org.assertj.core.api.Assertions.assertThat;

import com.group04.platform.platform.integration.carrier.GhnNames;
import com.group04.platform.platform.integration.carrier.GhnStatus;
import java.util.List;
import org.junit.jupiter.api.Test;

/** Name matching for GHN's two-level address system and the status mapping, without a database. */
class GhnNamesTest {
    @Test
    void normalizeDropsAccentsCaseAndAdministrativePrefixes() {
        assertThat(GhnNames.normalize("Thành phố Hồ Chí Minh")).isEqualTo("ho chi minh");
        assertThat(GhnNames.normalize("Tỉnh Cao Bằng")).isEqualTo("cao bang");
        assertThat(GhnNames.normalize("Phường Bến Nghé")).isEqualTo("ben nghe");
        assertThat(GhnNames.normalize("  XÃ  Đắk Mil ")).isEqualTo("dak mil");
        assertThat(GhnNames.normalize("Đặc khu Phú Quốc")).isEqualTo("phu quoc");
        assertThat(GhnNames.normalize(null)).isEmpty();
    }

    @Test
    void aNameMatchesTheCanonicalSpellingOrOneOfItsVariants() {
        assertThat(GhnNames.matches("Thành phố Hồ Chí Minh", "Hồ Chí Minh", List.of())).isTrue();
        assertThat(GhnNames.matches("Phường Sài Gòn", "Sài Gòn", List.of("Phường Sài Gòn"))).isTrue();
        assertThat(GhnNames.matches("TP.HCM", "Hồ Chí Minh", List.of("Thành phố Hồ Chí Minh", "TP.HCM"))).isTrue();
        assertThat(GhnNames.matches("Phường Bến Thành", "Bến Nghé", List.of("Phường Bến Nghé"))).isFalse();
        assertThat(GhnNames.matches("", "Hà Nội", List.of())).isFalse();
    }

    @Test
    void ghnStatusesMapToTheFiveDeliveryStates() {
        assertThat(GhnStatus.toDelivery("ready_to_pick")).isNull();
        assertThat(GhnStatus.toDelivery("picking")).isNull();
        assertThat(GhnStatus.toDelivery("picked")).isEqualTo("HANDED_OVER");
        assertThat(GhnStatus.toDelivery("transporting")).isEqualTo("HANDED_OVER");
        assertThat(GhnStatus.toDelivery("delivering")).isEqualTo("IN_TRANSIT");
        assertThat(GhnStatus.toDelivery("delivered")).isEqualTo("DELIVERED");
        for (String bad : List.of("delivery_fail", "waiting_to_return", "returning", "returned", "damage", "lost")) assertThat(GhnStatus.toDelivery(bad)).as(bad).isEqualTo("DELIVERY_FAILED");
        assertThat(GhnStatus.toDelivery("cancel")).isNull();
        assertThat(GhnStatus.toDelivery("something_new")).isNull();
    }

    @Test
    void theDatabaseOnlyAllowsOneStepSoSkippedStatesAreFilledIn() {
        assertThat(GhnStatus.path("AWAITING_HANDOFF", "IN_TRANSIT")).containsExactly("HANDED_OVER", "IN_TRANSIT");
        assertThat(GhnStatus.path("AWAITING_HANDOFF", "DELIVERED")).containsExactly("HANDED_OVER", "IN_TRANSIT", "DELIVERED");
        assertThat(GhnStatus.path("HANDED_OVER", "DELIVERED")).containsExactly("IN_TRANSIT", "DELIVERED");
        assertThat(GhnStatus.path("AWAITING_HANDOFF", "DELIVERY_FAILED")).containsExactly("HANDED_OVER", "DELIVERY_FAILED");
        assertThat(GhnStatus.path("IN_TRANSIT", "DELIVERY_FAILED")).containsExactly("DELIVERY_FAILED");
        assertThat(GhnStatus.path("IN_TRANSIT", "HANDED_OVER")).isEmpty();
        assertThat(GhnStatus.path("DELIVERED", "DELIVERY_FAILED")).isEmpty();
        assertThat(GhnStatus.path("DELIVERY_FAILED", "DELIVERED")).isEmpty();
        assertThat(GhnStatus.path("IN_TRANSIT", "IN_TRANSIT")).isEmpty();
        assertThat(GhnStatus.path("IN_TRANSIT", null)).isEmpty();
    }
}
