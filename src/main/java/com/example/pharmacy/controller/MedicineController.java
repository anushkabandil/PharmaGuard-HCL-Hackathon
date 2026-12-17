package com.example.pharmacy.controller;

import com.example.pharmacy.dto.*;
import com.example.pharmacy.service.MedicineService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medicines")
@RequiredArgsConstructor
public class MedicineController {

    private final MedicineService medicineService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MedicineResponse createMedicine(
            @Valid @RequestBody MedicineRequest request) {

        return medicineService.createMedicine(request);
    }

    @PutMapping("/{id}")
    public MedicineResponse updateMedicine(
            @PathVariable("id") Long id,
            @Valid @RequestBody MedicineRequest request) {

        return medicineService.updateMedicine(id, request);
    }

    @GetMapping
    public List<MedicineResponse> getAllMedicines(
            @RequestParam(name = "name", required = false)
            String name) {

        if (name != null && !name.isBlank()) {
            return medicineService.searchMedicines(name);
        }

        return medicineService.getAllMedicines();
    }

    @GetMapping("/{id}")
    public MedicineResponse getMedicineById(
            @PathVariable("id") Long id) {

        return medicineService.getMedicineById(id);
    }

    @GetMapping("/low-stock")
    public List<MedicineResponse> getLowStockMedicines() {

        return medicineService.getLowStockMedicines();
    }
}