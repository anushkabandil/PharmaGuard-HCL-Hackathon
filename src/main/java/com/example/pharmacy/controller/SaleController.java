package com.example.pharmacy.controller;

import com.example.pharmacy.dto.*;
import com.example.pharmacy.service.SaleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/sales")
@RequiredArgsConstructor
public class SaleController {

    private final SaleService saleService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SaleResponse createSale(
            @Valid @RequestBody SaleRequest request) {

        return saleService.createSale(request);
    }

    @GetMapping("/{id}")
    public SaleResponse getSaleById(
            @PathVariable("id") Long id) {

        return saleService.getSaleById(id);
    }
}