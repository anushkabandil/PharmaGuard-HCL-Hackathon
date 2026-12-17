package com.example.pharmacy.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record SaleResponse(

        Long saleId,
        LocalDateTime saleDate,
        BigDecimal totalAmount,
        List<Item> items

) {

    public record Item(

            Long medicineId,
            String medicineName,
            Long batchId,
            String batchNumber,
            int quantity,
            BigDecimal unitPrice,
            BigDecimal subtotal

    ) {}
}