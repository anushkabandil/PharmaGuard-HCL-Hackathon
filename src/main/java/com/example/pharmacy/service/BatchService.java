package com.example.pharmacy.service;

import com.example.pharmacy.dto.*;
import com.example.pharmacy.entity.*;
import com.example.pharmacy.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BatchService {

    private final BatchRepository batchRepository;
    private final MedicineRepository medicineRepository;

    @Transactional
    public BatchResponse addBatch(
            Long medicineId, BatchRequest request) {

        Medicine medicine = medicineRepository.findById(medicineId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Medicine not found"
                ));

        if (batchRepository.existsByMedicine_IdAndBatchNumber(
                medicineId, request.batchNumber())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Batch number already exists for this medicine"
            );
        }

        Batch batch = new Batch();

        batch.setMedicine(medicine);
        batch.setBatchNumber(request.batchNumber());
        batch.setQuantity(request.quantity());
        batch.setPrice(request.price());
        batch.setExpiryDate(request.expiryDate());

        return toResponse(
                batchRepository.save(batch),
                LocalDate.now()
        );
    }

    @Transactional
    public BatchResponse updateBatch(
            Long medicineId,
            Long batchId,
            BatchRequest request) {

        Batch batch = batchRepository.findByIdForUpdate(batchId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Batch not found"
                ));

        if (!batch.getMedicine().getId().equals(medicineId)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Batch does not belong to this medicine"
            );
        }

        if (!batch.getBatchNumber()
                .equalsIgnoreCase(request.batchNumber())
                && batchRepository.existsByMedicine_IdAndBatchNumber(
                medicineId, request.batchNumber())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Batch number already exists"
            );
        }

        batch.setBatchNumber(request.batchNumber());
        batch.setQuantity(request.quantity());
        batch.setPrice(request.price());
        batch.setExpiryDate(request.expiryDate());

        return toResponse(
                batchRepository.save(batch),
                LocalDate.now()
        );
    }

    public List<BatchResponse> getBatchesByMedicine(
            Long medicineId) {

        if (!medicineRepository.existsById(medicineId)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Medicine not found"
            );
        }

        LocalDate today = LocalDate.now();

        return batchRepository.findByMedicine_Id(medicineId)
                .stream()
                .map(batch -> toResponse(batch, today))
                .toList();
    }

    public List<BatchResponse> getExpiringBatches(int days) {

        if (days < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Days cannot be negative"
            );
        }

        LocalDate today = LocalDate.now();

        return batchRepository
                .findByExpiryDateBetweenAndQuantityGreaterThan(
                        today,
                        today.plusDays(days),
                        0
                )
                .stream()
                .map(batch -> toResponse(batch, today))
                .toList();
    }

    public List<BatchResponse> getExpiredBatches() {

        LocalDate today = LocalDate.now();

        return batchRepository.findByExpiryDateBefore(today)
                .stream()
                .map(batch -> toResponse(batch, today))
                .toList();
    }

    static BatchResponse toResponse(Batch batch, LocalDate today) {

        return new BatchResponse(
                batch.getId(),
                batch.getMedicine().getId(),
                batch.getMedicine().getName(),
                batch.getBatchNumber(),
                batch.getQuantity(),
                batch.getPrice(),
                batch.getExpiryDate(),
                batch.getExpiryDate().isBefore(today)
        );
    }
}