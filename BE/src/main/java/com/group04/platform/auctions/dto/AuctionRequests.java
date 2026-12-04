package com.group04.platform.auctions.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Messages;
import com.group04.platform.platform.validation.Required;
import com.group04.platform.platform.validation.Vnd;
import com.group04.platform.platform.validation.VndAmount;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;

public final class AuctionRequests {
    private AuctionRequests() {}

    public record Create(
        @Required @Pattern(regexp = Messages.UUID_TEXT, message = Messages.ID) String productId,
        @Required @Pattern(regexp = Messages.UUID_TEXT, message = Messages.ID) String eventId,
        @Required @VndAmount String startingPrice,
        @Required @VndAmount String increment,
        @VndAmount String reservePrice,
        @VndAmount(max = Vnd.BUY_NOW_MAX) String buyNowPrice,
        @Min(0) @Max(20) Integer autoRelist) {
        public Create {
            productId = strip(productId); eventId = strip(eventId); startingPrice = strip(startingPrice); increment = strip(increment);
            reservePrice = blank(reservePrice); buyNowPrice = blank(buyNowPrice);
        }
    }

    public record Edit(@Pattern(regexp = "(?i)(" + Messages.UUID_TEXT + ")?", message = Messages.ID) String eventId, @Required @VndAmount String startingPrice, @Required @VndAmount String increment,
                       @VndAmount String reservePrice, @VndAmount(max = Vnd.BUY_NOW_MAX) String buyNowPrice, @Min(0) @Max(20) Integer autoRelist) {
        public Edit {
            eventId = strip(eventId); startingPrice = strip(startingPrice); increment = strip(increment); reservePrice = blank(reservePrice); buyNowPrice = blank(buyNowPrice);
        }
    }

    private static String blank(String v) { String t = strip(v); return t == null || t.isEmpty() ? null : t; }

    public record Bid(@Required @VndAmount String amount) {
        public Bid {
            amount = strip(amount);
        }
    }
}
