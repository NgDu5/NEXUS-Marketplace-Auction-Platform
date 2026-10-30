package com.group04.platform.orders.service;

import com.group04.platform.orders.dto.SellerReportDtos.Report;
import com.group04.platform.orders.repository.SellerFundsRepository;
import com.group04.platform.orders.repository.SellerReportRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.auth.Access;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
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
