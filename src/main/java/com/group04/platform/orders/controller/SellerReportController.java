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

    @GetMapping("/seller/reports/sales")
    Report sales(@RequestParam(required = false) String from, @RequestParam(required = false) String to, @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "25") int size) { return report.sales(from, to, page, size); }
}
