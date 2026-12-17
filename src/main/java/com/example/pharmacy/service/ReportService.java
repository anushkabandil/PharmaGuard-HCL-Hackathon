package com.example.pharmacy.service;

import com.example.pharmacy.dto.DailySalesReportResponse;
import com.example.pharmacy.repository.SaleRepository;
import com.example.pharmacy.repository.SaleDetailsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReportService {

    private final SaleRepository saleRepository;
    private final SaleDetailsRepository saleDetailsRepository;

    public DailySalesReportResponse getDailySalesReport(
            LocalDate date) {

        if (date == null) {
            date = LocalDate.now();
        }

        LocalDateTime startDate = date.atStartOfDay();

        LocalDateTime endDate =
                date.plusDays(1).atStartOfDay();

        long totalTransactions = saleRepository
                .countBySaleDateGreaterThanEqualAndSaleDateLessThan(
                        startDate, endDate
                );

        BigDecimal totalRevenue =
                saleRepository.calculateTotalSales(
                        startDate, endDate
                );

        long totalQuantitySold =
                saleDetailsRepository.calculateTotalQuantitySold(
                        startDate, endDate
                );

        return new DailySalesReportResponse(
                date,
                totalTransactions,
                totalQuantitySold,
                totalRevenue
        );
    }
}