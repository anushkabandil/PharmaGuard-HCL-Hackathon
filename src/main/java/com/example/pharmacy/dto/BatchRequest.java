package com.example.pharmacy.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

public record BatchRequest(

        @NotBlank(message = "Batch number is required")
        String batchNumber,

        @NotNull(message = "Quantity is required")
        @PositiveOrZero(message = "Quantity cannot be negative")
        Integer quantity,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.01", message = "Price must be positive")
        @Digits(integer = 8, fraction = 2)
        BigDecimal price,

        @NotNull(message = "Expiry date is required")
        LocalDate expiryDate

) {}