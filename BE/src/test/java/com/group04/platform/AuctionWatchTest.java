package com.group04.platform;

import static java.util.Map.of;
import static org.assertj.core.api.Assertions.assertThat;

import com.group04.platform.auctions.service.AuctionWatchService;
import com.group04.platform.support.NexusScenario;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class AuctionWatchTest extends NexusScenario {
    @Autowired AuctionWatchService watch;

    @Test
    void reminderIsOptInPrivateAndSentOnceForTheOpening() {
        var seller = newSeller("watch-seller");
        var subscribed = newBuyer("watch-notified");
        var silent = newBuyer("watch-silent");
        var event = post("/operations/auction-events/demo", admin(), of("durationMinutes", 10, "startsInSeconds", 480));
        var product = auctionProduct(seller.token(), category(), "watch-lot", 1);
        var draft = post("/seller/auctions", seller.token(),
            of("productId", product.id(), "eventId", event.path("id").asString(), "startingPrice", "100000", "increment", "10000"), key());
        var lot = draft.path("id").asString();
        var path = "/me/auction-watch/" + lot;
        assertThat(raw("PUT", path, subscribed.token(), of("remind", true), null, null).status()).isEqualTo(409);
        post("/seller/auctions/" + lot + "/schedule", seller.token(), null);
        assertThat(raw("PUT", path, seller.token(), of("remind", true), null, null).status()).isEqualTo(403);
        assertThat(raw("PUT", path, subscribed.token(), of("remind", true), null, null).status()).isEqualTo(200);
        assertThat(raw("PUT", path, subscribed.token(), of("remind", true), null, null).status()).isEqualTo(200);
        assertThat(get(path, silent.token()).path("following").asBoolean()).isFalse();
        assertThat(raw("PUT", path, silent.token(), of("remind", false), null, null).status()).isEqualTo(200);
        // the list the screen reads uses the same field names as every other answer
        var listed = get("/me/auction-watch", subscribed.token());
        assertThat(listed.get(0).has("starts_at") && listed.get(0).has("ends_at")).isTrue();
        watch.sendDue();
        watch.sendDue();
        var fromLot = " from notifications where kind='AUCTION_REMINDER' and entity_id='" + lot + "'";
        assertThat(sql("select count(*)" + fromLot + " and user_id='" + subscribed.id() + "'")).isEqualTo("1");
        assertThat(sql("select count(*)" + fromLot + " and user_id='" + silent.id() + "'")).isEqualTo("0");
        assertThat(raw("DELETE", path, subscribed.token(), null, null, null).status()).isEqualTo(200);
        assertThat(get(path, subscribed.token()).path("following").asBoolean()).isFalse();
    }
}
