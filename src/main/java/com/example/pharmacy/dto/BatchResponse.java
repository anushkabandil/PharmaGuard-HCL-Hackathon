package com.example.pharmacy.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record BatchResponse(

        Long id,
        Long medicineId,
        String medicineName,
        String batchNumber,
        int quantity,
        BigDecimal price,
        LocalDate expiryDate,
        boolean expired

) {}