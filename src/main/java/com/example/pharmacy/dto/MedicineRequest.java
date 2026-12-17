package com.example.pharmacy.dto;

import jakarta.validation.constraints.*;

public record MedicineRequest(

        @NotBlank(message = "Medicine name is required")
        String name,

        String manufacturer,

        String category,

        @PositiveOrZero(message = "Threshold cannot be negative")
        Integer lowStockThreshold

) {}