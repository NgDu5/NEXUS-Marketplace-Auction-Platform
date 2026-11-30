package com.group04.platform.aftersales.service;

import com.group04.platform.aftersales.dto.CaseRequests.CancelRequest;
import com.group04.platform.aftersales.dto.CaseRequests.Complaint;
import com.group04.platform.aftersales.dto.ChatDtos.ActionOutcome;
import com.group04.platform.aftersales.dto.ChatDtos.Start;
import com.group04.platform.aftersales.model.AssistantAction;
import com.group04.platform.aftersales.repository.AssistantActionRepository;
import com.group04.platform.auctions.service.AuctionWatchService;
import com.group04.platform.orders.service.CartService;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.auth.Access;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * Confirming or dismissing what the assistant offered. Confirming is the only moment anything happens, and it happens as the user, through the same use case the app's own button calls (so every rule, check and
 * audit entry of that use case applies). An offer can be confirmed once, only by the user it was made for, only until it expires.
 */
@Service
public class AssistantActionService {
    private static final JsonMapper JSON = JsonMapper.builder().build();

    private final Access access;
    private final AssistantActionRepository actions;
    private final CaseService cases;
    private final ChatService chat;
    private final CartService cart;
    private final AuctionWatchService watch;
    private final TransactionTemplate transaction;

    AssistantActionService(Access access, AssistantActionRepository actions, CaseService cases, ChatService chat, CartService cart, AuctionWatchService watch, PlatformTransactionManager manager) {
        this.access = access; this.actions = actions; this.cases = cases; this.chat = chat; this.cart = cart; this.watch = watch; this.transaction = new TransactionTemplate(manager);
    }

    public ActionOutcome confirm(UUID id) {
        var me = access.require("CHAT.SUPPORT");
        try {
            return transaction.execute(status -> run(id, me.id()));
        } catch (Failure refused) {
            // the use case said no (the order moved on, the product sold out...): the offer is closed with the reason, so a second click shows the same answer
            // (only for an offer that is the user's own: confirming someone else's offer is a plain 404 and touches nothing)
            transaction.executeWithoutResult(status -> { if (actions.find(id, me.id()) != null) actions.decide(id, "FAILED", refused.getMessage(), null); });
            throw refused;
        }
    }

    public ActionOutcome dismiss(UUID id) {
        var me = access.require("CHAT.SUPPORT");
        return transaction.execute(status -> {
            var action = actions.lockOf(id, me.id());
            if (action == null) throw Failure.missing();
            if (action.pending()) actions.decide(id, "DISMISSED", "Bạn đã bỏ qua đề xuất này.", null);
            return outcome(actions.find(id, me.id()));
        });
    }

    private ActionOutcome run(UUID id, UUID user) {
        var action = actions.lockOf(id, user);
        if (action == null) throw Failure.missing();
        if (!action.pending()) return outcome(action);
        if (!action.expiresAt().isAfter(Instant.now())) {
            actions.decide(id, "EXPIRED", "Đề xuất đã hết hạn; hãy nhờ trợ lý đề xuất lại.", null);
            return outcome(actions.find(id, user));
        }
        JsonNode params = JSON.readTree(action.params());
        String link;
        String message;
        switch (action.kind()) {
            case "CANCEL_REQUEST" -> {
                cases.openCancelRequest(UUID.fromString(params.path("orderId").asString()), new CancelRequest(params.path("reason").asString(), List.of()));
                message = "Đã gửi yêu cầu hủy đơn " + params.path("orderNumber").asString() + ". Người bán được báo; nếu họ đồng ý hoặc nhân viên chấp nhận, tiền hoàn tự động về ví Nexus.";
                link = "cases";
            }
            case "COMPLAINT" -> {
                cases.openComplaint(UUID.fromString(params.path("orderId").asString()), new Complaint(params.path("kind").asString(), params.path("description").asString(), List.of()));
                message = "Đã gửi khiếu nại đơn " + params.path("orderNumber").asString() + ". Nhân viên sẽ xem xét; bạn có thể thêm ảnh bằng chứng trong hồ sơ.";
                link = "cases";
            }
            case "STAFF_MESSAGE" -> {
                String order = params.path("orderId").asString("");
                var detail = chat.start(new Start("SUPPORT", order, null, params.path("subject").asString(), params.path("text").asString(), id, null));
                message = "Đã gửi tin cho nhân viên. Bạn sẽ nhận phản hồi trong mục Tin nhắn.";
                link = "messages/" + detail.header().id();
            }
            case "ADD_TO_CART" -> {
                int quantity = cart.addProduct(UUID.fromString(params.path("productId").asString()), params.path("quantity").asInt(1));
                message = "Đã thêm vào giỏ hàng (giỏ có " + quantity + " sản phẩm này). Hãy xem lại giỏ rồi đặt hàng khi sẵn sàng.";
                link = "cart";
            }
            case "FOLLOW_AUCTION" -> {
                watch.followLot(UUID.fromString(params.path("auctionId").asString()));
                message = "Đã theo dõi phiên đấu giá. Bạn sẽ được nhắc khi phiên sắp mở hoặc sắp kết thúc.";
                link = "auctions/" + params.path("auctionId").asString();
            }
            default -> throw Failure.invalid("Đề xuất không hợp lệ.");
        }
        actions.decide(id, "EXECUTED", message, link);
        return outcome(actions.find(id, user));
    }

    private static ActionOutcome outcome(AssistantAction action) { return new ActionOutcome(action.id(), action.state(), action.result(), action.resultLink()); }
}
