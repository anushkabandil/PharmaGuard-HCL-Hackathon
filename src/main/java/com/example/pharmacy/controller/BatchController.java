package com.example.pharmacy.controller;

import com.example.pharmacy.dto.*;
import com.example.pharmacy.service.BatchService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medicines")
@RequiredArgsConstructor
public class BatchController {

    private final BatchService batchService;

    @PostMapping("/{medicineId}/batches")
    @ResponseStatus(HttpStatus.CREATED)
    public BatchResponse addBatch(
            @PathVariable("medicineId") Long medicineId,
            @Valid @RequestBody BatchRequest request) {

        return batchService.addBatch(medicineId, request);
    }

    @PutMapping("/{medicineId}/batches/{batchId}")
    public BatchResponse updateBatch(
            @PathVariable("medicineId") Long medicineId,
            @PathVariable("batchId") Long batchId,
            @Valid @RequestBody BatchRequest request) {

        return batchService.updateBatch(
                medicineId, batchId, request
        );
    }

    @GetMapping("/{medicineId}/batches")
    public List<BatchResponse> getBatchesByMedicine(
            @PathVariable("medicineId") Long medicineId) {

        return batchService.getBatchesByMedicine(medicineId);
    }

    @GetMapping("/expiring")
    public List<BatchResponse> getExpiringBatches(
            @RequestParam(name = "days", defaultValue = "30")
            int days) {

        return batchService.getExpiringBatches(days);
    }

    @GetMapping("/expired")
    public List<BatchResponse> getExpiredBatches() {

        return batchService.getExpiredBatches();
    }
}