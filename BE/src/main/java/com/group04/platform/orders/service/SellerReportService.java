package com.group04.platform.orders.service;

import com.group04.platform.orders.dto.SellerReportDtos.Report;
import com.group04.platform.orders.repository.SellerFundsRepository;
import com.group04.platform.orders.repository.SellerReportRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.auth.Access;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SellerReportService {
    public static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final int MAX_DAYS = 366;

    private final SellerReportRepository report;
    private final SellerFundsRepository funds;
    private final Access access;

    SellerReportService(SellerReportRepository report, SellerFundsRepository funds, Access access) { this.report = report; this.funds = funds; this.access = access; }

    private static final int EXPORT_MAX_ROWS = 20000;
    private static final java.util.Map<String, String> ORDER_STATUS = java.util.Map.of("PAID", "Đang chuẩn bị", "PREPARING", "Đang chuẩn bị", "IN_DELIVERY", "Đang giao", "DELIVERED", "Đã giao", "COMPLETED", "Hoàn tất");
    private static final java.util.Map<String, String> MONEY_STATE = java.util.Map.of("PENDING", "Đang chờ", "HELD", "Đang giữ", "RELEASED", "Đã khả dụng");

    /** The file a seller downloads: one line per paid order between two days (up to 366 days), the same figures as the screen. UTF-8 with a byte-order mark so Excel reads the accents. */
    @Transactional(readOnly = true, isolation = org.springframework.transaction.annotation.Isolation.REPEATABLE_READ)
    public byte[] exportSales(String from, String to) {
        var seller = access.require("PAYABLE.VIEW").id();
        LocalDate start, end;
        try {
            if (from == null || from.isBlank() || to == null || to.isBlank()) throw Failure.invalid("Chọn từ ngày và đến ngày để xuất báo cáo.");
            end = LocalDate.parse(to); start = LocalDate.parse(from);
        } catch (DateTimeParseException e) { throw Failure.invalid("Ngày phải có dạng yyyy-MM-dd."); }
        if (start.isAfter(end) || ChronoUnit.DAYS.between(start, end) >= MAX_DAYS) throw Failure.invalid("Khoảng thời gian không hợp lệ (tối đa 366 ngày, từ ngày không sau đến ngày).");
        Instant begin = start.atStartOfDay(ZONE).toInstant(), finish = end.plusDays(1).atStartOfDay(ZONE).toInstant();
        long count = report.count(seller, begin, finish);
        if (count > EXPORT_MAX_ROWS) throw Failure.invalid("Kỳ này có " + count + " đơn, nhiều hơn mức xuất được (" + EXPORT_MAX_ROWS + "). Hãy chọn kỳ ngắn hơn.");
        var t = report.totals(seller, begin, finish);
        var out = new StringBuilder("\uFEFF");
        out.append(line("Báo cáo bán hàng", start + " đến " + end, "Múi giờ " + ZONE.getId(), "Tiền tệ VND")).append(line());
        out.append(line("Mã đơn", "Trạng thái đơn", "Ngày thanh toán", "Sản phẩm", "Số lượng", "Tiền hàng", "Phí sàn", "Hỗ trợ vận chuyển", "Hoàn tiền", "Thực nhận", "Trạng thái tiền", "Ngày tiền khả dụng"));
        DateTimeFormatter when = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm").withZone(ZONE);
        for (int page = 0; (long) page * 100 < count; page++) {
            for (var r : report.rows(seller, begin, finish, page, 100)) {
                String items = String.join("; ", r.items().stream().map(i -> i.title() + " × " + i.quantity()).toList());
                out.append(line(r.orderNumber(), ORDER_STATUS.getOrDefault(r.orderStatus(), r.orderStatus()), r.paidAt() == null ? "" : when.format(r.paidAt()), items, String.valueOf(r.itemCount()),
                    r.gross(), r.fee(), r.shippingSubsidy() == null ? "0" : r.shippingSubsidy(), r.refund(), r.net(), MONEY_STATE.getOrDefault(r.moneyState(), r.moneyState() == null ? "" : r.moneyState()), r.releasedAt() == null ? "" : when.format(r.releasedAt())));
            }
        }
        out.append(line()).append(line("Tổng", "", "", "", String.valueOf(t.itemsSold()), t.gross(), t.fees(), t.shippingSubsidy() == null ? "0" : t.shippingSubsidy(), t.refunds(), t.net(), "", ""));
        return out.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
    }

    /** One CSV line. A cell that a spreadsheet could read as a formula (starts with = + - @) is written as text, so a product title cannot run anything in the seller's spreadsheet. */
    private static String line(String... cells) {
        var sb = new StringBuilder();
        for (int i = 0; i < cells.length; i++) {
            String c = cells[i] == null ? "" : cells[i];
            if (!c.isEmpty() && "=+-@\t\r".indexOf(c.charAt(0)) >= 0 && !c.matches("-?[0-9]+")) c = "'" + c;
            if (i > 0) sb.append(',');
            sb.append('"').append(c.replace("\"", "\"\"")).append('"');
        }
        return sb.append("\r\n").toString();
    }

    @Transactional(readOnly = true, isolation = org.springframework.transaction.annotation.Isolation.REPEATABLE_READ)
    public Report sales(String from, String to, int page, int size) {
        var seller = access.require("PAYABLE.VIEW").id();
        LocalDate end, start;
        try {
            end = to == null || to.isBlank() ? LocalDate.now(ZONE) : LocalDate.parse(to);
            start = from == null || from.isBlank() ? end.minusDays(29) : LocalDate.parse(from);
        } catch (DateTimeParseException e) { throw Failure.invalid("Ngày phải có dạng yyyy-MM-dd."); }
        if (start.isAfter(end) || ChronoUnit.DAYS.between(start, end) >= MAX_DAYS) throw Failure.invalid("Khoảng thời gian không hợp lệ (tối đa 366 ngày, từ ngày không sau đến ngày).");
        if (page < 0 || page > 100000 || size < 1 || size > 100) throw Failure.invalid("Phân trang không hợp lệ.");
        Instant begin = start.atStartOfDay(ZONE).toInstant(), finish = end.plusDays(1).atStartOfDay(ZONE).toInstant();
        return new Report("VND", ZONE.getId(), start.toString(), end.toString(), report.totals(seller, begin, finish), funds.funds(seller), page, size, report.count(seller, begin, finish), report.rows(seller, begin, finish, page, size), Instant.now());
    }
}
