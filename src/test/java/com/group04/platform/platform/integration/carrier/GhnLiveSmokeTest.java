package com.group04.platform.platform.integration.carrier;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;

/**
 * The real GHN client against the real GHN STAGING gateway. It runs only when NEXUS_CARRIER_GHN_TOKEN and NEXUS_CARRIER_GHN_SHOP_ID are in the environment (never in CI, never committed),
 * and it refuses to run against anything but the staging gateway. Every order it creates is cancelled at the end; staging creates mock orders, no real parcel.
 */
@EnabledIfEnvironmentVariable(named = "NEXUS_CARRIER_GHN_TOKEN", matches = ".+")
class GhnLiveSmokeTest {
    private static final String BASE = "https://dev-online-gateway.ghn.vn";

    private HttpGhnApi api() {
        return new HttpGhnApi(BASE, System.getenv("NEXUS_CARRIER_GHN_TOKEN"), Long.parseLong(System.getenv().getOrDefault("NEXUS_CARRIER_GHN_SHOP_ID", "0")), 2,
            "Kho Nexus", "0900000020", "12 Le Loi", "Phường Sài Gòn", "Hồ Chí Minh");
    }

    @Test
    void ourAddressNamesResolveToGhnsSpellingAndAnOrderCanBeCreatedReadAndCancelled() {
        var api = api();
        var names = api.resolve("Thành phố Hồ Chí Minh", "Phường Sài Gòn");
        assertThat(names.province()).isEqualTo("Hồ Chí Minh");
        assertThat(GhnNames.normalize(names.ward())).isEqualTo("sai gon");

        String client = "NX-LIVE-" + Long.toString(System.nanoTime(), 36).toUpperCase();
        var parcel = new GhnApi.Parcel(client, "Nguoi nhan thu", "0900000021", "12 Le Loi", names.ward(), names.province(), 500, 20, 15, 10, 120_000, 120_000, "Nexus live smoke test, khong giao that",
            List.of(new GhnApi.Item("Hang thu", "SMOKE", 1, 120_000)));
        var created = api.create(parcel);
        try {
            assertThat(created.orderCode()).isNotBlank();
            assertThat(created.totalFee()).isPositive();
            assertThat(api.create(parcel).orderCode()).as("the same client order code is the same order, so a retry after a timeout is safe").isEqualTo(created.orderCode());
            var info = api.info(created.orderCode());
            assertThat(GhnStatus.toDelivery(info.status())).as("a new order has not been picked up yet (status " + info.status() + ")").isNull();
        } finally {
            assertThat(api.cancel(created.orderCode(), "GHN-CANCEL-OTHER", "Nexus live smoke test")).isTrue();
        }
    }

    @Test
    void aWrongTokenIsRejectedAsAKnownAnswerNotAsAnUnknownOutcome() {
        var api = new HttpGhnApi(BASE, "00000000-0000-0000-0000-000000000000", Long.parseLong(System.getenv().getOrDefault("NEXUS_CARRIER_GHN_SHOP_ID", "0")), 2, "", "", "", "", "");
        var parcel = new GhnApi.Parcel("NX-LIVE-BAD", "A", "0900000021", "12 Le Loi", "Phường Sài Gòn", "Hồ Chí Minh", 500, 20, 15, 10, 1000, 1000, "x", List.of(new GhnApi.Item("x", "x", 1, 1000)));
        org.junit.jupiter.api.Assertions.assertThrows(GhnApi.Rejected.class, () -> api.create(parcel));
    }
}
