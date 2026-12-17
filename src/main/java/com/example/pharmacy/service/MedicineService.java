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
public class MedicineService {

    private final MedicineRepository medicineRepository;
    private final BatchRepository batchRepository;

    @Transactional
    public MedicineResponse createMedicine(MedicineRequest request) {

        Medicine medicine = new Medicine();

        medicine.setName(request.name());
        medicine.setManufacturer(request.manufacturer());
        medicine.setCategory(request.category());

        medicine.setLowStockThreshold(
                request.lowStockThreshold() == null
                        ? 10
                        : request.lowStockThreshold()
        );

        return toResponse(medicineRepository.save(medicine));
    }

    @Transactional
    public MedicineResponse updateMedicine(
            Long id, MedicineRequest request) {

        Medicine medicine = findMedicine(id);

        medicine.setName(request.name());
        medicine.setManufacturer(request.manufacturer());
        medicine.setCategory(request.category());

        if (request.lowStockThreshold() != null) {
            medicine.setLowStockThreshold(
                    request.lowStockThreshold()
            );
        }

        return toResponse(medicineRepository.save(medicine));
    }

    public List<MedicineResponse> getAllMedicines() {

        return medicineRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public MedicineResponse getMedicineById(Long id) {

        return toResponse(findMedicine(id));
    }

    public List<MedicineResponse> searchMedicines(String name) {

        return medicineRepository
                .findByNameContainingIgnoreCase(name)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<MedicineResponse> getLowStockMedicines() {

        return medicineRepository
                .findLowStockMedicines(LocalDate.now())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private Medicine findMedicine(Long id) {

        return medicineRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Medicine not found: " + id
                ));
    }

    private MedicineResponse toResponse(Medicine medicine) {

        LocalDate today = LocalDate.now();

        List<Batch> batches =
                batchRepository.findByMedicine_Id(medicine.getId());

        long totalStock = batches.stream()
                .filter(batch ->
                        !batch.getExpiryDate().isBefore(today))
                .mapToLong(Batch::getQuantity)
                .sum();

        List<BatchResponse> batchResponses = batches.stream()
                .map(batch -> BatchService.toResponse(batch, today))
                .toList();

        return new MedicineResponse(
                medicine.getId(),
                medicine.getName(),
                medicine.getManufacturer(),
                medicine.getCategory(),
                medicine.getLowStockThreshold(),
                totalStock,
                batchResponses
        );
    }
}