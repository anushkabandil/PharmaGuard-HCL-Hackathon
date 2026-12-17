package com.example.pharmacy.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.List;

public record SaleRequest(

        @NotEmpty(message = "Sale must contain at least one item")
        List<@NotNull @Valid Item> items

) {

    public record Item(

            @NotNull(message = "Medicine ID is required")
            @Positive
            Long medicineId,

            @NotNull(message = "Quantity is required")
            @Positive(message = "Quantity must be greater than zero")
            Integer quantity

    ) {}
}