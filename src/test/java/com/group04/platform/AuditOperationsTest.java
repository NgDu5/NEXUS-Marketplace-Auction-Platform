package com.group04.platform;

import static java.util.Map.of;
import static org.assertj.core.api.Assertions.assertThat;

import com.group04.platform.support.NexusScenario;
import java.time.Instant;
import org.junit.jupiter.api.Test;

class AuditOperationsTest extends NexusScenario {
    private static final String AUDIT = "/operations/audit";

    @Test
    void manualAdjustmentRecordsExactlyOneEventAfterASuccessfulChange() {
        var seller = newSeller("audit-stock");
        var buyer = newBuyer("audit-buyer");
        var product = product(seller.token(), category(), "audit-stock-" + run, 4);
        String adjustment = "/seller/products/" + product.id() + "/adjustments";
        String reason = "QA-stock-" + run;
        String key = key();
        Instant started = Instant.now().minusSeconds(2);

        var first = post(adjustment, seller.token(), of("delta", 3, "reason", reason), key);
        post(adjustment, seller.token(), of("delta", 2, "reason", "Later movement"), key());
        assertThat(post(adjustment, seller.token(), of("delta", 3, "reason", reason), key)).isEqualTo(first);
        assertThat(raw("POST", adjustment, seller.token(), of("delta", -100, "reason", reason), key(), null).status()).isEqualTo(409);
        assertThat(raw("POST", adjustment, buyer.token(), of("delta", 1, "reason", reason), key(), null).status()).isEqualTo(403);

        String search = AUDIT + "?actor=USER&scopes=INVENTORY&q=" + reason;
        var events = get(search, admin());
        assertThat(events.size()).isEqualTo(1);
        var event = events.get(0);
        assertThat(event.path("action").asString()).isEqualTo("INVENTORY.ADJUSTED");
        assertThat(event.path("actor_id").asString()).isEqualTo(seller.id());
        assertThat(event.path("product_id").asString()).isEqualTo(product.id());
        assertThat(event.path("details").asString()).contains(first.path("movementId").asString());
        assertThat(event.path("reason").asString()).isEqualTo(reason);
        assertThat(event.path("old_state").asString()).isEqualTo("4");
        assertThat(event.path("new_state").asString()).isEqualTo("7");
        var occurred = Instant.parse(event.path("occurred_at").asString());
        assertThat(occurred).isBetween(started, Instant.now().plusSeconds(2));
        assertThat(get(search + "&until=" + occurred.minusSeconds(1), admin()).size()).isZero();
        assertThat(get(search + "&since=" + occurred.minusSeconds(1), admin()).size()).isEqualTo(1);
        assertThat(get(AUDIT + "?actor=SYSTEM&scopes=INVENTORY&q=" + reason, admin()).size()).isZero();
        assertThat(get(AUDIT + "?excludeScopes=true&scopes=INVENTORY&q=" + reason, admin()).size()).isZero();
        for (String token : new String[] {buyer.token(), seller.token(), support()}) {
            assertThat(raw("GET", search, token, null, null, null).status()).isEqualTo(403);
        }
        assertThat(raw("GET", search, null, null, null, null).status()).isEqualTo(401);
    }

    @Test
    void searchFindsOlderEventsBeforeApplyingPagination() {
        String marker = "audit-paging-" + run;
        jdbc.update("""
            insert into audit_logs (event_key,actor_kind,action,occurred_at,correlation_id,details)
            select ? || '-' || n,'SYSTEM','DEMO.SETUP',clock_timestamp() - n * interval '1 day',gen_random_uuid(),
                   case when n=120 then ? else 'Newer fixture' end
            from generate_series(1,120) n
            """, marker, marker);

        assertThat(get(AUDIT + "?size=100", admin()).toString()).doesNotContain(marker);
        var found = get(AUDIT + "?actor=SYSTEM&scopes=DEMO&q=" + marker + "&size=1", admin());
        assertThat(found.size()).isEqualTo(1);
        assertThat(found.get(0).path("details").asString()).isEqualTo(marker);
        assertThat(get(AUDIT + "?actor=SYSTEM&scopes=DEMO&q=" + marker + "&size=1&page=1", admin()).size()).isZero();
    }
}
