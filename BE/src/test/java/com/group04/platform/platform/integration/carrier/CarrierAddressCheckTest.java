package com.group04.platform.platform.integration.carrier;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.group04.platform.platform.Failure;
import org.junit.jupiter.api.Test;

/** Saving an address asks GHN about it: only an answer about the input refuses it; GHN being broken or busy does not. */
class CarrierAddressCheckTest {
    private static CarrierFees fees(String provider, RuntimeException answer) {
        GhnApi ghn = new GhnApi() {
            @Override public long quote(Parcel parcel, Pickup from) {
                if (answer != null) throw answer;
                return 20_900;
            }
            @Override public Created create(Parcel parcel) { throw new UnsupportedOperationException(); }
            @Override public Info info(String orderCode) { throw new UnsupportedOperationException(); }
            @Override public boolean cancel(String orderCode, String reasonCode, String reason) { return false; }
        };
        return new CarrierFees(ghn, provider, 30_000, "", "", "");
    }

    private static void check(CarrierFees fees) { fees.requireDeliverableTo("Hồ Chí Minh", "Phường Sài Gòn", "12 Lê Lợi"); }

    @Test
    void anAnswerAboutTheInputRefusesTheAddress() {
        var fees = fees("ghn", new GhnApi.Rejected(400, "Sai thông tin đầu vào. Vui lòng thử lại."));
        assertThatThrownBy(() -> check(fees)).isInstanceOfSatisfying(Failure.class, (f) -> {
            assertThat(f.code).isEqualTo("CARRIER_REFUSED_ADDRESS");
            assertThat(f.getMessage()).contains("Phường Sài Gòn").contains("Sai thông tin đầu vào");
        });
        assertThatThrownBy(() -> fees.requireCollectableFrom(new GhnApi.Pickup("Shop", "0900000001", "12 Lê Lợi", "Phường Sài Gòn", "Hồ Chí Minh"))).isInstanceOf(Failure.class);
    }

    @Test
    void ghnBeingBrokenBusyOrUnreachableLetsTheAddressThrough() {
        for (RuntimeException answer : new RuntimeException[] {
                new GhnApi.Rejected(400, "Lỗi hệ thống. Vui lòng thử lại sau"), new GhnApi.Rejected(400, "Too many request. This request is processing"),
                new GhnApi.Rejected(429, "slow down"), new GhnApi.Rejected(401, "token"), new IllegalStateException("GHN unreachable: timeout")})
            assertThatCode(() -> check(fees("ghn", answer))).as(answer.getMessage()).doesNotThrowAnyException();
    }

    @Test
    void withoutTheGhnCarrierNothingIsAsked() {
        assertThatCode(() -> check(fees("simulator", new IllegalStateException("must not be called")))).doesNotThrowAnyException();
    }
}
