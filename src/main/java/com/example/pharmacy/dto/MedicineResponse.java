package com.example.pharmacy.dto;

import java.util.List;

public record MedicineResponse(

        Long id,
        String name,
        String manufacturer,
        String category,
        int lowStockThreshold,
        long totalAvailableStock,
        List<BatchResponse> batches

) {}