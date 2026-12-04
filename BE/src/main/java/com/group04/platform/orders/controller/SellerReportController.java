package com.group04.platform.orders.controller;

import com.group04.platform.orders.dto.SellerReportDtos.Report;
import com.group04.platform.orders.service.SellerReportService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Báo cáo bán hàng của người bán")
@RestController
@RequestMapping("/api/v1")
class SellerReportController {
    private final SellerReportService report;

    SellerReportController(SellerReportService report) { this.report = report; }

    /** The report of a period (from day to day) as a spreadsheet file. */
    @GetMapping("/seller/reports/sales/export")
    org.springframework.http.ResponseEntity<byte[]> export(@RequestParam String from, @RequestParam String to) {
        byte[] file = report.exportSales(from, to);
        return org.springframework.http.ResponseEntity.ok().header("Content-Type", "text/csv; charset=UTF-8")
            .header("Content-Disposition", "attachment; filename=\"bao-cao-ban-hang-" + from + "_" + to + ".csv\"").body(file);
    }

    @GetMapping("/seller/reports/sales")
    Report sales(@RequestParam(required = false) String from, @RequestParam(required = false) String to, @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "25") int size) { return report.sales(from, to, page, size); }
}
