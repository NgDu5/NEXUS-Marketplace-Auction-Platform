package com.group04.platform.aftersales.service;

import com.group04.platform.aftersales.dto.ChatDtos.AgentAction;
import com.group04.platform.aftersales.dto.ChatDtos.AgentCard;
import com.group04.platform.aftersales.dto.ChatDtos.AssistantCitation;
import com.group04.platform.aftersales.model.AssistantAction;
import com.group04.platform.aftersales.repository.AssistantActionRepository;
import com.group04.platform.aftersales.repository.AssistantToolRepository;
import com.group04.platform.orders.service.CouponService;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.integration.ai.GeminiAgent.ToolSpec;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * The tools the assistant's model may call. Reading tools return only facts about the signed-in user or public facts, formatted for reading (money, dates, Vietnamese status names) and without any name,
 * phone, address or bank detail. "Propose" tools do not do anything: they store an offer that the user must confirm in the app, after checking that the offer could work. The tool list is fixed here; the model
 * cannot add to it.
 */
@Component
public class AssistantTools {
    static final String REPLY = "reply";
    private static final ZoneId VIETNAM = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter WHEN = DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy").withZone(VIETNAM);
    private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("EEEE dd/MM/yyyy", java.util.Locale.forLanguageTag("vi-VN")).withZone(VIETNAM);
    private static final Duration PROPOSAL_LIFETIME = Duration.ofMinutes(15);
    private static final JsonMapper JSON = JsonMapper.builder().build();

    private static final Map<String, String> ORDER_STATUS = Map.of("AWAITING_PAYMENT", "Chờ thanh toán", "PAID", "Đang chuẩn bị", "PREPARING", "Đang chuẩn bị", "IN_DELIVERY", "Đang giao",
        "DELIVERED", "Đã giao", "COMPLETED", "Hoàn tất", "CANCELLED", "Đã hủy", "REFUNDED", "Đã hoàn tiền");
    private static final Map<String, String> DELIVERY = Map.of("AWAITING_HANDOFF", "Chờ bàn giao cho vận chuyển", "HANDED_OVER", "Đã bàn giao cho vận chuyển", "IN_TRANSIT", "Đang vận chuyển",
        "DELIVERED", "Đã giao", "DELIVERY_FAILED", "Giao thất bại");
    private static final Map<String, String> REFUND_STATUS = Map.of("REQUESTED", "Đang chờ duyệt", "PROCESSING", "Đang xử lý", "SUCCEEDED", "Đã hoàn", "FAILED", "Hoàn thất bại", "UNKNOWN", "Chưa rõ kết quả");
    private static final Map<String, String> REFUND_REASON = Map.of("ORDER_CANCELLED", "Hủy đơn trước khi giao", "SELLER_UNAVAILABLE", "Người bán không còn bán", "COMPLAINT", "Khiếu nại sau giao",
        "DELIVERY_FAILED", "Giao hàng thất bại", "EXTRA_CAPTURE", "Thu thừa", "LATE_CAPTURE", "Thu sau khi hủy");
    private static final Map<String, String> CASE_TYPE = Map.of("COMPLAINT", "Khiếu nại", "CANCEL_REQUEST", "Yêu cầu hủy đơn", "DELIVERY_FAILURE", "Giao hàng thất bại", "SELLER_OVERDUE", "Người bán quá hạn bàn giao",
        "SELLER_UNAVAILABLE", "Người bán không còn bán");
    private static final Map<String, String> CASE_STATUS = Map.of("OPEN", "Mới mở", "IN_REVIEW", "Đang xử lý", "AWAITING_RETURN", "Chờ trả hàng", "RESOLVED", "Đã đóng");
    private static final Map<String, String> DECISION = Map.of("REJECT", "Không chấp nhận", "REFUND_NO_RETURN", "Hoàn tiền, không cần trả hàng", "REQUIRE_RETURN", "Yêu cầu trả hàng", "ACCEPT_RETURN", "Nhận hàng trả và hoàn tiền",
        "REJECT_RETURN", "Không nhận hàng trả", "APPROVE_CANCEL", "Đồng ý hủy đơn và hoàn tiền", "REJECT_CANCEL", "Không đồng ý hủy", "CANCEL_AND_REFUND", "Hủy đơn và hoàn tiền", "EXTEND_HANDOFF", "Gia hạn thời gian bàn giao",
        "CONFIRM_RETURNED_REFUND", "Hàng đã hoàn về, hoàn tiền");
    private static final Map<String, String> AUCTION_STATUS = Map.of("SCHEDULED", "Sắp mở", "ACTIVE", "Đang diễn ra", "WON", "Đã có người thắng", "NO_BIDS", "Kết thúc, không có người đặt giá",
        "RESERVE_NOT_MET", "Kết thúc, chưa đạt giá sàn", "CANCELLED", "Đã hủy");
    private static final Map<String, String> LEDGER = Map.of("TOPUP", "Nạp ví", "ORDER_PAYMENT", "Thanh toán đơn", "REFUND", "Hoàn tiền", "WITHDRAWAL", "Rút tiền");

    private final AssistantToolRepository tools;
    private final AssistantActionRepository actions;
    private final AssistantKnowledge knowledge;
    private final CouponService coupons;

    AssistantTools(AssistantToolRepository tools, AssistantActionRepository actions, AssistantKnowledge knowledge, CouponService coupons) {
        this.tools = tools; this.actions = actions; this.knowledge = knowledge; this.coupons = coupons;
    }

    /** What one question collected: the passages the model may cite, the cards it may show, the offers it made. Built for one question and thrown away. */
    static final class Session {
        final UUID user;
        final Map<String, AssistantCitation> passages = new LinkedHashMap<>();
        final Map<String, AgentCard> cards = new LinkedHashMap<>();
        final Map<UUID, AgentAction> offers = new LinkedHashMap<>();
        final List<String> used = new ArrayList<>();

        Session(UUID user) { this.user = user; }

        void card(AgentCard card) { cards.putIfAbsent(card.kind() + ":" + card.ref(), card); }
    }

    // ---- the list the model sees ----

    List<ToolSpec> specs() {
        var list = new ArrayList<ToolSpec>();
        list.add(new ToolSpec("policy_search", "Tìm hướng dẫn và quy định công khai của Nexus (đơn hàng, hủy đơn, hoàn tiền, khiếu nại, thanh toán, ví, mã giảm giá, đấu giá, vận chuyển, người bán). Dùng cho mọi câu hỏi về cách làm hoặc quy định.",
            schema(Map.of("query", string("Từ khóa hoặc câu hỏi, tiếng Việt")), "query")));
        list.add(new ToolSpec("my_orders", "Liệt kê các đơn gần đây của người dùng (đơn họ mua, hoặc đơn họ bán nếu họ là người bán).",
            schema(Map.of("status", enumOf("Lọc theo trạng thái", "AWAITING_PAYMENT", "PREPARING", "IN_DELIVERY", "DELIVERED", "COMPLETED", "CANCELLED", "REFUNDED"), "limit", integer("Số đơn tối đa, 1 đến 8")))));
        list.add(new ToolSpec("order_detail", "Xem chi tiết một đơn của người dùng theo mã đơn: trạng thái, thanh toán, vận đơn, hoàn tiền, hồ sơ khiếu nại/hủy và bước tiếp theo.",
            schema(Map.of("order_number", string("Mã đơn, ví dụ NX-1A2B3C4D-5E6")), "order_number")));
        list.add(new ToolSpec("my_cases", "Liệt kê hồ sơ khiếu nại, yêu cầu hủy đơn và các hồ sơ liên quan đơn của người dùng, kèm trạng thái và kết quả.", schema(Map.of())));
        list.add(new ToolSpec("my_wallet", "Xem số dư ví Nexus của người dùng và vài giao dịch gần nhất (nạp, thanh toán, hoàn tiền, rút).", schema(Map.of())));
        list.add(new ToolSpec("usable_coupons", "Liệt kê mã giảm giá người dùng có thể dùng ngay bây giờ (mã của sàn và mã riêng của họ; thêm mã của cửa hàng nếu cho biết sản phẩm).",
            schema(Map.of("product_id", string("Mã sản phẩm (UUID) để xem thêm mã của cửa hàng đó, có thể bỏ trống")))));
        list.add(new ToolSpec("auction_calendar", "Xem các phiên đấu giá chung sắp tới (ngày và giờ mở, đóng).", schema(Map.of())));
        list.add(new ToolSpec("my_auctions", "Liệt kê các phiên đấu giá người dùng đang theo dõi, đã đặt giá hoặc đã thắng, kèm giá, thời gian kết thúc và hạn thanh toán.", schema(Map.of())));
        list.add(new ToolSpec("search_products", "Tìm sản phẩm bán giá cố định đang bán công khai trên Nexus theo từ khóa, danh mục, khoảng giá.",
            schema(Map.of("query", string("Từ khóa, ví dụ 'máy ảnh film'"), "category", string("Tên danh mục"), "min_price", integer("Giá tối thiểu (VND)"), "max_price", integer("Giá tối đa (VND)"),
                "in_stock_only", Map.of("type", "boolean", "description", "Chỉ sản phẩm còn hàng"), "limit", integer("Số kết quả tối đa, 1 đến 6")))));
        list.add(new ToolSpec("search_auctions", "Tìm phiên đấu giá sắp mở hoặc đang diễn ra theo từ khóa và giá hiện tại tối đa.",
            schema(Map.of("query", string("Từ khóa"), "state", enumOf("Trạng thái", "ACTIVE", "SCHEDULED"), "max_price", integer("Giá hiện tại tối đa (VND)"), "limit", integer("Số kết quả tối đa, 1 đến 6")))));
        list.add(new ToolSpec("product_detail", "Xem chi tiết một sản phẩm công khai theo mã sản phẩm (UUID lấy từ kết quả tìm kiếm).", schema(Map.of("product_id", string("UUID sản phẩm")), "product_id")));
        list.add(new ToolSpec("auction_detail", "Xem chi tiết một phiên đấu giá theo mã phiên (UUID lấy từ kết quả tìm kiếm).", schema(Map.of("auction_id", string("UUID phiên đấu giá")), "auction_id")));
        list.add(new ToolSpec("propose_cancel_request", "ĐỀ XUẤT gửi yêu cầu hủy một đơn ĐÃ THANH TOÁN nhưng CHƯA bàn giao cho vận chuyển. Chưa gửi gì cho đến khi người dùng bấm xác nhận.",
            schema(Map.of("order_number", string("Mã đơn"), "reason", string("Lý do hủy theo lời người dùng, 5 đến 400 ký tự")), "order_number", "reason")));
        list.add(new ToolSpec("propose_complaint", "ĐỀ XUẤT mở khiếu nại cho đơn ĐÃ bàn giao cho vận chuyển hoặc đã giao. Chưa gửi gì cho đến khi người dùng bấm xác nhận.",
            schema(Map.of("order_number", string("Mã đơn"), "kind", enumOf("Loại vấn đề", "DAMAGED", "NOT_AS_DESCRIBED", "MISSING_ITEM", "NOT_RECEIVED", "OTHER"),
                "description", string("Mô tả vấn đề theo lời người dùng, 5 đến 800 ký tự")), "order_number", "kind", "description")));
        list.add(new ToolSpec("propose_staff_message", "ĐỀ XUẤT gửi tin cho nhân viên hỗ trợ (có thể kèm một đơn). Dùng khi cần người thật. Chưa gửi gì cho đến khi người dùng bấm xác nhận.",
            schema(Map.of("subject", string("Chủ đề ngắn, 3 đến 100 ký tự"), "message", string("Nội dung gửi nhân viên, tóm tắt vấn đề, tối đa 800 ký tự"), "order_number", string("Mã đơn liên quan, có thể bỏ trống")), "subject", "message")));
        list.add(new ToolSpec("propose_add_to_cart", "ĐỀ XUẤT thêm một sản phẩm vào giỏ hàng. Chưa thêm cho đến khi người dùng bấm xác nhận.",
            schema(Map.of("product_id", string("UUID sản phẩm"), "quantity", integer("Số lượng, 1 đến 5")), "product_id")));
        list.add(new ToolSpec("propose_follow_auction", "ĐỀ XUẤT theo dõi một phiên đấu giá để nhận nhắc khi sắp mở hoặc sắp kết thúc. Chưa theo dõi cho đến khi người dùng bấm xác nhận.",
            schema(Map.of("auction_id", string("UUID phiên đấu giá")), "auction_id")));
        list.add(new ToolSpec(REPLY, "Gửi câu trả lời cuối cho người dùng. Luôn kết thúc bằng công cụ này.",
            schema(Map.of("text", string("Câu trả lời tiếng Việt, ngắn gọn, đúng với dữ liệu đã tra cứu"),
                "sources", Map.of("type", "array", "items", Map.of("type", "string"), "description", "Mã các đoạn hướng dẫn (từ policy_search) mà câu trả lời dựa vào"),
                "show", Map.of("type", "array", "items", Map.of("type", "string"), "description", "Mã đơn hoặc UUID của các kết quả muốn hiện thành thẻ cho người dùng, tối đa 5"),
                "needs_staff", Map.of("type", "boolean", "description", "True nếu cần nhân viên người thật xử lý tiếp")), "text")));
        return List.copyOf(list);
    }

    List<String> names() { return specs().stream().map(ToolSpec::name).toList(); }

    // ---- running one call ----

    /** Runs one call and returns what the model reads back. A refusal or a failure is returned as {"error": ...} so the model can explain it; it never throws. */
    Object run(Session session, String name, JsonNode args) {
        session.used.add(name);
        try {
            return switch (name) {
                case "policy_search" -> policySearch(session, text(args, "query", 200));
                case "my_orders" -> myOrders(session, text(args, "status", 30), number(args, "limit", 5, 1, 8).intValue());
                case "order_detail" -> orderDetail(session, text(args, "order_number", 60));
                case "my_cases" -> myCases(session);
                case "my_wallet" -> myWallet(session);
                case "usable_coupons" -> usableCoupons(session, text(args, "product_id", 40));
                case "auction_calendar" -> calendar();
                case "my_auctions" -> myAuctions(session);
                case "search_products" -> searchProducts(session, args);
                case "search_auctions" -> searchAuctions(session, args);
                case "product_detail" -> productDetail(session, text(args, "product_id", 40));
                case "auction_detail" -> auctionDetail(session, text(args, "auction_id", 40));
                case "propose_cancel_request" -> proposeCancel(session, text(args, "order_number", 60), AssistantMasking.mask(text(args, "reason", 400), 400));
                case "propose_complaint" -> proposeComplaint(session, text(args, "order_number", 60), text(args, "kind", 30), AssistantMasking.mask(text(args, "description", 800), 800));
                case "propose_staff_message" -> proposeStaff(session, AssistantMasking.mask(text(args, "subject", 100), 100), AssistantMasking.mask(text(args, "message", 800), 800), text(args, "order_number", 60));
                case "propose_add_to_cart" -> proposeCart(session, text(args, "product_id", 40), number(args, "quantity", 1, 1, 5).intValue());
                case "propose_follow_auction" -> proposeFollow(session, text(args, "auction_id", 40));
                default -> Map.of("error", "Công cụ không tồn tại.");
            };
        } catch (Failure refused) {
            return Map.of("error", refused.getMessage());
        } catch (RuntimeException broken) {
            return Map.of("error", "Hiện chưa tra cứu được. Hãy thử lại sau hoặc gặp nhân viên.");
        }
    }

    // ---- reading ----

    private Object policySearch(Session s, String query) {
        var found = knowledge.search(query);
        var out = new ArrayList<Map<String, Object>>();
        for (var passage : found) {
            s.passages.putIfAbsent(passage.id(), new AssistantCitation(passage.id(), passage.topicId(), passage.title(), passage.text()));
            out.add(Map.of("id", passage.id(), "article", passage.title(), "text", passage.text()));
        }
        return out.isEmpty() ? Map.of("found", false, "note", "Không có hướng dẫn phù hợp. Đừng đoán; đề nghị gặp nhân viên.") : Map.of("found", true, "passages", out);
    }

    private Object myOrders(Session s, String status, int limit) {
        if (!status.isEmpty() && !ORDER_STATUS.containsKey(status)) throw Failure.invalid("Trạng thái đơn không hợp lệ.");
        var rows = tools.orders(s.user, status.isEmpty() ? null : status, limit);
        var out = new ArrayList<Map<String, Object>>();
        for (var row : rows) {
            out.add(orderSummary(row));
            s.card(orderCard(row));
        }
        return out.isEmpty() ? Map.of("orders", List.of(), "note", "Người dùng chưa có đơn nào" + (status.isEmpty() ? "." : " ở trạng thái này.")) : Map.of("orders", out);
    }

    private Object orderDetail(Session s, String number) {
        if (number.isEmpty()) throw Failure.invalid("Cần mã đơn.");
        var rows = tools.order(s.user, number);
        if (rows.isEmpty()) return Map.of("found", false, "note", "Không tìm thấy đơn mã " + number + " trong tài khoản của người dùng.");
        var row = rows.getFirst();
        UUID id = (UUID) row.get("id");
        boolean buyer = "BUYER".equals(row.get("side"));
        var out = new LinkedHashMap<String, Object>(orderSummary(row));
        var payments = new ArrayList<String>();
        for (var p : tools.paymentsOf(id)) {
            payments.add("Lần " + p.get("attempt_number") + ": " + paymentMode(str(p.get("provider_mode"))) + ", " + paymentStatus(str(p.get("status"))) + ", " + money(p.get("requested_amount")));
        }
        out.put("payments", payments);
        var refunds = new ArrayList<String>();
        for (var r : tools.refundsOf(id)) {
            refunds.add(REFUND_REASON.getOrDefault(str(r.get("reason_code")), "Hoàn tiền") + ": " + money(r.get("amount")) + ", " + REFUND_STATUS.getOrDefault(str(r.get("status")), str(r.get("status")))
                + (r.get("processed_at") != null ? ", xong lúc " + when(r.get("processed_at")) : ", yêu cầu lúc " + when(r.get("requested_at"))));
        }
        out.put("refunds", refunds);
        var cases = new ArrayList<String>();
        for (var c : tools.casesOfOrder(id)) {
            cases.add(CASE_TYPE.getOrDefault(str(c.get("case_type")), "Hồ sơ") + ": " + CASE_STATUS.getOrDefault(str(c.get("status")), str(c.get("status")))
                + (c.get("decision") != null ? ", quyết định: " + DECISION.getOrDefault(str(c.get("decision")), str(c.get("decision"))) : "") + ", mở lúc " + when(c.get("opened_at")));
        }
        out.put("cases", cases);
        if ("CANCELLED".equals(row.get("status"))) {
            String reason = tools.cancelReason(id);
            if (reason != null && !reason.isBlank()) out.put("cancel_reason", AssistantMasking.mask(reason, 200));
        }
        out.put("next_step", nextStep(row, buyer, !cases.isEmpty()));
        s.card(orderCard(row));
        return out;
    }

    private Object myCases(Session s) {
        var out = new ArrayList<Map<String, Object>>();
        for (var c : tools.cases(s.user, 8)) {
            boolean buyer = "BUYER".equals(c.get("side"));
            String title = CASE_TYPE.getOrDefault(str(c.get("case_type")), "Hồ sơ");
            var lines = new ArrayList<String>();
            lines.add("Mở lúc " + when(c.get("opened_at")));
            if (c.get("due_at") != null && !"RESOLVED".equals(c.get("status"))) lines.add("Hạn xử lý " + when(c.get("due_at")));
            if (c.get("decision") != null) lines.add("Quyết định: " + DECISION.getOrDefault(str(c.get("decision")), str(c.get("decision"))));
            s.card(new AgentCard("CASE", str(c.get("id")), title + " · đơn " + c.get("order_number"), CASE_STATUS.getOrDefault(str(c.get("status")), str(c.get("status"))), lines, buyer ? "cases" : "seller/cases"));
            var row = new LinkedHashMap<String, Object>();
            row.put("id", str(c.get("id")));
            row.put("type", title);
            row.put("order_number", c.get("order_number"));
            row.put("status", CASE_STATUS.getOrDefault(str(c.get("status")), str(c.get("status"))));
            row.put("opened_at", when(c.get("opened_at")));
            if (c.get("decision") != null) row.put("decision", DECISION.getOrDefault(str(c.get("decision")), str(c.get("decision"))));
            out.add(row);
        }
        return out.isEmpty() ? Map.of("cases", List.of(), "note", "Người dùng chưa có hồ sơ nào.") : Map.of("cases", out);
    }

    private Object myWallet(Session s) {
        var wallet = tools.wallet(s.user);
        if (wallet.isEmpty()) return Map.of("found", false, "note", "Người dùng chưa có ví hoặc tài khoản này không dùng ví.");
        var lines = new ArrayList<String>();
        for (var l : tools.ledger(s.user, 5)) {
            lines.add(when(l.get("created_at")) + ": " + LEDGER.getOrDefault(str(l.get("source")), str(l.get("source"))) + " " + ("CREDIT".equals(l.get("entry_type")) ? "+" : "-") + money(l.get("amount")));
        }
        String balance = money(wallet.getFirst().get("balance"));
        s.card(new AgentCard("WALLET", "wallet", "Ví Nexus", "Số dư " + balance, lines, "wallet"));
        return Map.of("balance", balance, "recent", lines);
    }

    private Object usableCoupons(Session s, String productId) {
        UUID seller = null;
        if (!productId.isEmpty()) seller = tools.sellerOfProduct(uuid(productId));
        var out = new ArrayList<Map<String, Object>>();
        for (var offer : coupons.offersFor(s.user, seller)) {
            out.add(Map.of("code", offer[0], "terms", offer[1]));
            s.card(new AgentCard("COUPON", offer[0], offer[0], offer[1], List.of(), "cart"));
        }
        return out.isEmpty() ? Map.of("coupons", List.of(), "note", "Hiện không có mã nào người dùng dùng được.") : Map.of("coupons", out, "note", "Mã được nhập ở bước đặt hàng; điều kiện chi tiết do hệ thống kiểm khi đặt.");
    }

    private Object calendar() {
        var out = new ArrayList<String>();
        for (var e : tools.calendar(6)) out.add(day(e.get("starts_at")) + " (từ " + when(e.get("starts_at")) + " đến " + when(e.get("base_ends_at")) + ")");
        return out.isEmpty() ? Map.of("events", List.of(), "note", "Chưa có phiên đấu giá chung nào được mở lịch.") : Map.of("events", out);
    }

    private Object myAuctions(Session s) {
        var out = new ArrayList<Map<String, Object>>();
        for (var a : tools.myAuctions(s.user, 8)) {
            var row = auctionRow(a);
            row.put("watching", Boolean.TRUE.equals(a.get("watching")));
            if (a.get("my_bid") != null) row.put("my_highest_bid", money(a.get("my_bid")));
            if (Boolean.TRUE.equals(a.get("won_by_me"))) {
                row.put("won_by_me", true);
                if (a.get("winner_payment_due_at") != null) row.put("pay_before", when(a.get("winner_payment_due_at")));
            }
            out.add(row);
            s.card(auctionCard(a));
        }
        return out.isEmpty() ? Map.of("auctions", List.of(), "note", "Người dùng chưa theo dõi hay đặt giá phiên nào.") : Map.of("auctions", out);
    }

    private Object searchProducts(Session s, JsonNode args) {
        var rows = tools.products(keywords(text(args, "query", 120)), blankToNull(text(args, "category", 60)), optionalLong(args, "min_price"), optionalLong(args, "max_price"),
            args.path("in_stock_only").asBoolean(false), number(args, "limit", 4, 1, 6).intValue());
        var out = new ArrayList<Map<String, Object>>();
        for (var p : rows) {
            out.add(productRow(p));
            s.card(productCard(p));
        }
        return out.isEmpty() ? Map.of("products", List.of(), "note", "Không có sản phẩm phù hợp. Đừng bịa; gợi ý người dùng đổi từ khóa hoặc khoảng giá.") : Map.of("products", out);
    }

    private Object searchAuctions(Session s, JsonNode args) {
        String state = text(args, "state", 20);
        if (!state.isEmpty() && !state.equals("ACTIVE") && !state.equals("SCHEDULED")) throw Failure.invalid("Trạng thái không hợp lệ.");
        var rows = tools.auctions(keywords(text(args, "query", 120)), state.isEmpty() ? null : state, optionalLong(args, "max_price"), number(args, "limit", 4, 1, 6).intValue());
        var out = new ArrayList<Map<String, Object>>();
        for (var a : rows) {
            out.add(auctionRow(a));
            s.card(auctionCard(a));
        }
        return out.isEmpty() ? Map.of("auctions", List.of(), "note", "Không có phiên đấu giá phù hợp.") : Map.of("auctions", out);
    }

    private Object productDetail(Session s, String id) {
        var rows = tools.product(uuid(id));
        if (rows.isEmpty()) return Map.of("found", false, "note", "Không tìm thấy sản phẩm đang bán với mã này.");
        var p = rows.getFirst();
        var row = new LinkedHashMap<String, Object>(productRow(p));
        row.put("description", AssistantMasking.mask(str(p.get("description")), 400));
        row.put("fixed_price_sale", Boolean.TRUE.equals(p.get("fixed_sale_enabled")));
        row.put("also_in_auction", Boolean.TRUE.equals(p.get("auction_enabled")));
        s.card(productCard(p));
        return row;
    }

    private Object auctionDetail(Session s, String id) {
        var rows = tools.auction(uuid(id), s.user);
        if (rows.isEmpty()) return Map.of("found", false, "note", "Không tìm thấy phiên đấu giá với mã này.");
        var a = rows.getFirst();
        var row = auctionRow(a);
        row.put("description", AssistantMasking.mask(str(a.get("description")), 400));
        row.put("watching", Boolean.TRUE.equals(a.get("watching")));
        if (a.get("my_bid") != null) row.put("my_highest_bid", money(a.get("my_bid")));
        s.card(auctionCard(a));
        return row;
    }

    // ---- proposing (nothing is done here) ----

    private Object proposeCancel(Session s, String number, String reason) {
        if (reason.length() < 5) throw Failure.invalid("Cần lý do hủy từ 5 ký tự.");
        var order = ownOrder(s, number, true);
        String status = str(order.get("status"));
        if (!status.equals("PAID") && !status.equals("PREPARING")) {
            throw Failure.conflict("INVALID_STATE", status.equals("AWAITING_PAYMENT") ? "Đơn chưa thanh toán nên người dùng tự bấm Hủy đơn ở trang đơn, không cần yêu cầu hủy."
                : status.equals("IN_DELIVERY") || status.equals("DELIVERED") ? "Hàng đã bàn giao cho vận chuyển; chỉ còn khiếu nại hoặc trả hàng." : "Đơn ở trạng thái " + ORDER_STATUS.getOrDefault(status, status) + " không yêu cầu hủy được.");
        }
        if (order.get("handed_over_at") != null) throw Failure.conflict("ALREADY_HANDED_OVER", "Hàng đã bàn giao cho vận chuyển; chỉ còn khiếu nại hoặc trả hàng.");
        if (hasOpenCase((UUID) order.get("id"), "CANCEL_REQUEST")) throw Failure.conflict("CANCEL_REQUEST_OPEN", "Đơn này đã có yêu cầu hủy đang chờ.");
        return offer(s, "CANCEL_REQUEST", Map.of("orderId", order.get("id").toString(), "orderNumber", str(order.get("order_number")), "reason", reason),
            "Gửi yêu cầu hủy đơn " + order.get("order_number"), List.of("Lý do: " + reason, "Người bán được báo ngay; nếu họ đồng ý hoặc nhân viên chấp nhận, tiền được hoàn tự động về ví Nexus."), "Gửi yêu cầu hủy");
    }

    private Object proposeComplaint(Session s, String number, String kind, String description) {
        if (!List.of("DAMAGED", "NOT_AS_DESCRIBED", "MISSING_ITEM", "NOT_RECEIVED", "OTHER").contains(kind)) throw Failure.invalid("Loại khiếu nại không hợp lệ.");
        if (description.length() < 5) throw Failure.invalid("Cần mô tả từ 5 ký tự.");
        var order = ownOrder(s, number, true);
        String status = str(order.get("status"));
        if (!status.equals("IN_DELIVERY") && !status.equals("DELIVERED")) throw Failure.conflict("INVALID_STATE", "Chỉ khiếu nại được khi hàng đã bàn giao cho vận chuyển hoặc đã giao; đơn này đang " + ORDER_STATUS.getOrDefault(status, status).toLowerCase() + ".");
        if (hasOpenCase((UUID) order.get("id"), "COMPLAINT")) throw Failure.conflict("COMPLAINT_OPEN", "Đơn này đã có khiếu nại đang xử lý.");
        var labels = Map.of("DAMAGED", "Hàng bị hư hỏng", "NOT_AS_DESCRIBED", "Không đúng mô tả", "MISSING_ITEM", "Thiếu hàng", "NOT_RECEIVED", "Chưa nhận được hàng", "OTHER", "Vấn đề khác");
        return offer(s, "COMPLAINT", Map.of("orderId", order.get("id").toString(), "orderNumber", str(order.get("order_number")), "kind", kind, "description", description),
            "Gửi khiếu nại đơn " + order.get("order_number") + ": " + labels.get(kind), List.of("Mô tả: " + description, "Bạn có thể thêm ảnh bằng chứng (tối đa 5) trong hồ sơ sau khi gửi."), "Gửi khiếu nại");
    }

    private Object proposeStaff(Session s, String subject, String message, String number) {
        if (subject.length() < 3) throw Failure.invalid("Chủ đề cần từ 3 ký tự.");
        if (message.isBlank()) throw Failure.invalid("Cần nội dung gửi nhân viên.");
        var params = new LinkedHashMap<String, Object>();
        params.put("subject", subject);
        params.put("text", message);
        String about = "";
        if (!number.isEmpty()) {
            var order = ownOrder(s, number, false);
            params.put("orderId", order.get("id").toString());
            params.put("orderNumber", str(order.get("order_number")));
            about = " (đơn " + order.get("order_number") + ")";
        }
        return offer(s, "STAFF_MESSAGE", params, "Gửi tin cho nhân viên: " + subject + about, List.of("Nội dung: " + message), "Gửi cho nhân viên");
    }

    private Object proposeCart(Session s, String productId, int quantity) {
        UUID id = uuid(productId);
        var rows = tools.product(id);
        if (rows.isEmpty()) throw Failure.conflict("NOT_AVAILABLE", "Sản phẩm này hiện không bán công khai.");
        var p = rows.getFirst();
        if (!Boolean.TRUE.equals(p.get("fixed_sale_enabled"))) throw Failure.conflict("NOT_FIXED_PRICE", "Sản phẩm này không bán giá cố định nên không thêm vào giỏ được.");
        long stock = ((Number) p.get("stock")).longValue();
        if (stock < 1) throw Failure.conflict("OUT_OF_STOCK", "Sản phẩm đã hết hàng.");
        if (quantity > stock) throw Failure.conflict("NOT_ENOUGH_STOCK", "Chỉ còn " + stock + " sản phẩm.");
        if (s.user.equals(tools.sellerOfProduct(id))) throw Failure.conflict("SELF_TRANSACTION_FORBIDDEN", "Không được mua hàng của chính mình.");
        return offer(s, "ADD_TO_CART", Map.of("productId", id.toString(), "quantity", quantity), "Thêm " + quantity + " × " + str(p.get("title")) + " vào giỏ hàng",
            List.of("Giá " + money(p.get("price_amount")) + " · cửa hàng " + str(p.get("seller")), "Chưa đặt hàng: bạn vẫn xem lại giỏ và thanh toán ở bước sau."), "Thêm vào giỏ");
    }

    private Object proposeFollow(Session s, String auctionId) {
        UUID id = uuid(auctionId);
        var rows = tools.auction(id, s.user);
        if (rows.isEmpty()) throw Failure.conflict("NOT_AVAILABLE", "Không tìm thấy phiên đấu giá này.");
        var a = rows.getFirst();
        String status = str(a.get("status"));
        if (!status.equals("SCHEDULED") && !status.equals("ACTIVE")) throw Failure.conflict("AUCTION_NOT_FOLLOWABLE", "Chỉ theo dõi được phiên sắp mở hoặc đang diễn ra.");
        if (Boolean.TRUE.equals(a.get("watching"))) throw Failure.conflict("ALREADY_FOLLOWING", "Người dùng đã theo dõi phiên này rồi.");
        return offer(s, "FOLLOW_AUCTION", Map.of("auctionId", id.toString()), "Theo dõi phiên đấu giá: " + str(a.get("title")), List.of("Bạn được nhắc khi phiên sắp mở hoặc sắp kết thúc."), "Theo dõi phiên");
    }

    /** Stores the offer (or finds the same pending one) and tells the model it is waiting for the user. */
    private Object offer(Session s, String kind, Map<String, Object> params, String summary, List<String> lines, String confirmLabel) {
        var stored = new LinkedHashMap<String, Object>(params);
        stored.put("lines", lines);
        stored.put("confirmLabel", confirmLabel);
        String json = JSON.writeValueAsString(stored);
        UUID existing = actions.openDuplicate(s.user, kind, json);
        UUID id = existing != null ? existing : actions.propose(s.user, kind, json, summary, Instant.now().plus(PROPOSAL_LIFETIME));
        var row = actions.find(id, s.user);
        s.offers.put(id, view(row));
        return Map.of("proposed", true, "note", "Đã tạo đề xuất; trên màn hình người dùng có nút xác nhận. CHƯA có gì được gửi hay thực hiện cho đến khi họ bấm xác nhận (hiệu lực 15 phút). Hãy nói rõ điều này.");
    }

    /** The offer as the page shows it. */
    AgentAction view(AssistantAction row) {
        List<String> lines = List.of();
        String label = "Xác nhận";
        try {
            JsonNode node = JSON.readTree(row.params());
            var parsed = new ArrayList<String>();
            for (var line : node.path("lines")) parsed.add(line.asString(""));
            lines = parsed;
            label = node.path("confirmLabel").asString("Xác nhận");
        } catch (RuntimeException unreadable) {
            // an offer whose text cannot be read is still shown by its title
        }
        return new AgentAction(row.id(), row.kind(), row.summary(), lines, label, row.expiresAt());
    }

    // ---- helpers ----

    private Map<String, Object> ownOrder(Session s, String number, boolean buyerOnly) {
        if (number.isEmpty()) throw Failure.invalid("Cần mã đơn.");
        var rows = tools.order(s.user, number);
        if (rows.isEmpty()) throw Failure.conflict("NOT_FOUND", "Không tìm thấy đơn mã " + number + " trong tài khoản của người dùng.");
        var row = rows.getFirst();
        if (buyerOnly && !"BUYER".equals(row.get("side"))) throw Failure.conflict("NOT_BUYER", "Chỉ người mua của đơn mới gửi được yêu cầu này.");
        return row;
    }

    private boolean hasOpenCase(UUID order, String type) {
        return tools.casesOfOrder(order).stream().anyMatch(c -> type.equals(c.get("case_type")) && !"RESOLVED".equals(c.get("status")));
    }

    private Map<String, Object> orderSummary(Map<String, Object> row) {
        var out = new LinkedHashMap<String, Object>();
        out.put("order_number", row.get("order_number"));
        out.put("role", "BUYER".equals(row.get("side")) ? "người mua" : "người bán");
        out.put("status", ORDER_STATUS.getOrDefault(str(row.get("status")), str(row.get("status"))));
        out.put("items", str(row.get("items")));
        out.put("total", money(row.get("total_amount")));
        out.put("created_at", when(row.get("created_at")));
        if (row.get("paid_at") != null) out.put("paid_at", when(row.get("paid_at")));
        if (row.get("payment_due_at") != null && "AWAITING_PAYMENT".equals(row.get("status"))) out.put("pay_before", when(row.get("payment_due_at")));
        if (row.get("tracking_code") != null) out.put("tracking_code", row.get("tracking_code"));
        if (row.get("delivery_status") != null) out.put("shipment", DELIVERY.getOrDefault(str(row.get("delivery_status")), str(row.get("delivery_status"))));
        if (row.get("delivered_at") != null) out.put("delivered_at", when(row.get("delivered_at")));
        return out;
    }

    private AgentCard orderCard(Map<String, Object> row) {
        boolean buyer = "BUYER".equals(row.get("side"));
        var lines = new ArrayList<String>();
        lines.add(str(row.get("items")));
        lines.add("Tổng " + money(row.get("total_amount")) + " · đặt lúc " + when(row.get("created_at")));
        if (row.get("tracking_code") != null) lines.add("Vận đơn " + row.get("tracking_code") + (row.get("delivery_status") != null ? " · " + DELIVERY.getOrDefault(str(row.get("delivery_status")), str(row.get("delivery_status"))) : ""));
        return new AgentCard("ORDER", str(row.get("order_number")), "Đơn " + row.get("order_number") + (buyer ? "" : " (bạn bán)"), ORDER_STATUS.getOrDefault(str(row.get("status")), str(row.get("status"))), lines,
            (buyer ? "orders/" : "seller/orders/") + row.get("id"));
    }

    private static String nextStep(Map<String, Object> row, boolean buyer, boolean hasCase) {
        String status = str(row.get("status"));
        boolean handed = row.get("handed_over_at") != null;
        if (!buyer) {
            return switch (status) {
                case "AWAITING_PAYMENT" -> "Chờ người mua thanh toán.";
                case "PAID", "PREPARING" -> "Chuẩn bị hàng, tạo vận đơn và bàn giao cho đơn vị vận chuyển đúng hạn.";
                case "IN_DELIVERY" -> "Hàng đang giao; theo dõi vận đơn.";
                case "DELIVERED" -> "Chờ người mua xác nhận hoặc hết thời hạn khiếu nại 3 ngày.";
                default -> "Không còn việc cần làm cho đơn này.";
            };
        }
        return switch (status) {
            case "AWAITING_PAYMENT" -> "Thanh toán đơn trước hạn " + (row.get("payment_due_at") != null ? when(row.get("payment_due_at")) : "") + " (hoặc hủy đơn nếu không mua nữa).";
            case "PAID", "PREPARING" -> handed ? "Hàng đã bàn giao cho vận chuyển." : "Người bán đang chuẩn bị hàng. Bạn có thể gửi yêu cầu hủy đơn cho đến khi hàng bàn giao cho vận chuyển.";
            case "IN_DELIVERY" -> "Hàng đang trên đường giao. Khi nhận được, hãy kiểm tra; nếu có vấn đề thì mở khiếu nại.";
            case "DELIVERED" -> hasCase ? "Hồ sơ đang được xử lý." : "Kiểm tra hàng rồi xác nhận đã nhận, hoặc mở khiếu nại trong thời hạn 3 ngày.";
            case "COMPLETED" -> "Đơn đã hoàn tất.";
            case "CANCELLED" -> "Đơn đã hủy. Nếu đã thanh toán, tiền được hoàn theo mục hoàn tiền.";
            case "REFUNDED" -> "Đơn đã được hoàn tiền.";
            default -> "";
        };
    }

    private Map<String, Object> productRow(Map<String, Object> p) {
        var row = new LinkedHashMap<String, Object>();
        row.put("product_id", str(p.get("id")));
        row.put("title", str(p.get("title")));
        row.put("price", money(p.get("price_amount")));
        row.put("condition", str(p.get("condition")));
        row.put("category", str(p.get("category")));
        row.put("shop", str(p.get("seller")));
        row.put("in_stock", ((Number) p.get("stock")).longValue());
        return row;
    }

    private AgentCard productCard(Map<String, Object> p) {
        long stock = ((Number) p.get("stock")).longValue();
        return new AgentCard("PRODUCT", str(p.get("id")), str(p.get("title")), money(p.get("price_amount")), List.of(str(p.get("category")) + " · cửa hàng " + str(p.get("seller")), stock > 0 ? "Còn " + stock + " sản phẩm" : "Hết hàng"), "products/" + p.get("id"));
    }

    private Map<String, Object> auctionRow(Map<String, Object> a) {
        var row = new LinkedHashMap<String, Object>();
        row.put("auction_id", str(a.get("id")));
        row.put("title", str(a.get("title")));
        row.put("status", AUCTION_STATUS.getOrDefault(str(a.get("status")), str(a.get("status"))));
        Object price = a.get("price") != null ? a.get("price") : a.get("top_bid") != null ? a.get("top_bid") : a.get("starting_price");
        row.put("current_price", money(price));
        if (a.get("starting_price") != null) row.put("starting_price", money(a.get("starting_price")));
        if (a.get("bid_increment") != null) row.put("bid_increment", money(a.get("bid_increment")));
        if (a.get("bids") != null) row.put("bids", ((Number) a.get("bids")).longValue());
        if (a.get("bidders") != null) row.put("participants", ((Number) a.get("bidders")).longValue());
        if (a.get("starts_at") != null) row.put("starts_at", when(a.get("starts_at")));
        if (a.get("ends_at") != null) row.put("ends_at", when(a.get("ends_at")));
        if (a.get("seller") != null) row.put("shop", str(a.get("seller")));
        return row;
    }

    private AgentCard auctionCard(Map<String, Object> a) {
        Object price = a.get("price") != null ? a.get("price") : a.get("top_bid") != null ? a.get("top_bid") : a.get("starting_price");
        var lines = new ArrayList<String>();
        lines.add("Giá hiện tại " + money(price));
        if (a.get("bidders") != null) lines.add(((Number) a.get("bidders")).longValue() + " người tham gia · " + ((Number) a.get("bids")).longValue() + " lượt đặt giá");
        if (a.get("ends_at") != null) lines.add("Kết thúc " + when(a.get("ends_at")));
        if (a.get("my_bid") != null) lines.add("Giá bạn đặt cao nhất " + money(a.get("my_bid")));
        return new AgentCard("AUCTION", str(a.get("id")), str(a.get("title")), AUCTION_STATUS.getOrDefault(str(a.get("status")), str(a.get("status"))), lines, "auctions/" + a.get("id"));
    }

    private static String paymentMode(String mode) { return "WALLET".equals(mode) ? "ví Nexus" : "SANDBOX".equals(mode) ? "VNPAY" : "thanh toán thử"; }

    private static String paymentStatus(String status) {
        return switch (status) { case "SUCCEEDED" -> "thành công"; case "FAILED" -> "thất bại"; case "UNKNOWN" -> "chưa rõ kết quả"; case "PENDING", "INITIATED" -> "đang chờ"; default -> status; };
    }

    private static List<String> keywords(String query) {
        var words = new ArrayList<String>();
        for (var word : query.toLowerCase(java.util.Locale.ROOT).split("[^\\p{L}\\p{N}]+")) if (word.length() >= 2 && words.size() < 4) words.add(word);
        return words;
    }

    private static String blankToNull(String s) { return s.isEmpty() ? null : s; }

    private static Long optionalLong(JsonNode args, String field) {
        var node = args.path(field);
        if (!node.isNumber()) return null;
        long v = node.asLong();
        return v < 0 || v > 1_000_000_000_000L ? null : v;
    }

    private static Number number(JsonNode args, String field, int fallback, int min, int max) {
        var node = args.path(field);
        long v = node.isNumber() ? node.asLong() : fallback;
        return Math.max(min, Math.min(max, v));
    }

    private static String text(JsonNode args, String field, int max) {
        var node = args.path(field);
        String s = node.isString() ? node.asString("").strip() : "";
        return s.length() > max ? s.substring(0, max) : s;
    }

    private static UUID uuid(String text) {
        try {
            return UUID.fromString(text);
        } catch (IllegalArgumentException bad) {
            throw Failure.invalid("Mã không hợp lệ; dùng đúng mã lấy từ kết quả tìm kiếm.");
        }
    }

    private static Map<String, Object> schema(Map<String, Object> properties, String... required) {
        var out = new LinkedHashMap<String, Object>();
        out.put("type", "object");
        out.put("properties", properties);
        if (required.length > 0) out.put("required", List.of(required));
        return out;
    }

    private static Map<String, Object> string(String description) { return Map.of("type", "string", "description", description); }

    private static Map<String, Object> integer(String description) { return Map.of("type", "integer", "description", description); }

    private static Map<String, Object> enumOf(String description, String... values) { return Map.of("type", "string", "description", description, "enum", List.of(values)); }

    private static String str(Object value) { return value == null ? "" : value.toString(); }

    static String money(Object value) {
        if (value == null) return "";
        long v = ((Number) value).longValue();
        var digits = new StringBuilder(Long.toString(Math.abs(v)));
        for (int i = digits.length() - 3; i > 0; i -= 3) digits.insert(i, '.');
        return (v < 0 ? "-" : "") + digits + " ₫";
    }

    private static Instant instant(Object value) {
        if (value instanceof Timestamp t) return t.toInstant();
        if (value instanceof java.time.OffsetDateTime o) return o.toInstant();
        if (value instanceof Instant i) return i;
        return null;
    }

    static String when(Object value) {
        var at = instant(value);
        return at == null ? "" : WHEN.format(at.truncatedTo(ChronoUnit.MINUTES));
    }

    private static String day(Object value) {
        var at = instant(value);
        return at == null ? "" : DAY.format(at);
    }
}
