package com.example.pharmacy.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record DailySalesReportResponse(

        LocalDate date,
        long totalTransactions,
        long totalQuantitySold,
        BigDecimal totalRevenue

) {}