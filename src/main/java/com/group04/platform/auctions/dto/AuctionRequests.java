package com.group04.platform.auctions.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Messages;
import com.group04.platform.platform.validation.Required;
import com.group04.platform.platform.validation.VndAmount;
import jakarta.validation.constraints.Pattern;

public final class AuctionRequests {
    private AuctionRequests() {}

    public record Create(
        @Required @Pattern(regexp = Messages.UUID_TEXT, message = Messages.ID) String productId,
        @Required @Pattern(regexp = Messages.UUID_TEXT, message = Messages.ID) String eventId,
        @Required @VndAmount String startingPrice,
        @Required @VndAmount String increment) {
        public Create {
            productId = strip(productId); eventId = strip(eventId); startingPrice = strip(startingPrice); increment = strip(increment);
        }
    }

    public record Edit(@Pattern(regexp = "(?i)(" + Messages.UUID_TEXT + ")?", message = Messages.ID) String eventId, @Required @VndAmount String startingPrice, @Required @VndAmount String increment) {
        public Edit {
            eventId = strip(eventId); startingPrice = strip(startingPrice); increment = strip(increment);
        }
    }

    public record Bid(@Required @VndAmount String amount) {
        public Bid {
            amount = strip(amount);
        }
    }
}
