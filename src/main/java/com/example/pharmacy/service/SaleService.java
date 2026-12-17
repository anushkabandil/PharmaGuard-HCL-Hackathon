package com.example.pharmacy.service;

import com.example.pharmacy.dto.*;
import com.example.pharmacy.entity.*;
import com.example.pharmacy.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class SaleService {

    private final SaleRepository saleRepository;
    private final SaleDetailsRepository saleDetailsRepository;
    private final BatchRepository batchRepository;
    private final MedicineRepository medicineRepository;

    @Transactional
    public SaleResponse createSale(SaleRequest request) {

        LocalDateTime now = LocalDateTime.now();
        LocalDate today = now.toLocalDate();

        BigDecimal totalAmount = BigDecimal.ZERO;

        List<SaleDetails> detailsList = new ArrayList<>();

        Map<Long, Long> requestedItems = new TreeMap<>();

        for (SaleRequest.Item item : request.items()) {

            requestedItems.merge(
                    item.medicineId(),
                    item.quantity().longValue(),
                    Long::sum
            );
        }

        for (Map.Entry<Long, Long> item
                : requestedItems.entrySet()) {

            Long medicineId = item.getKey();
            long remainingQuantity = item.getValue();

            if (!medicineRepository.existsById(medicineId)) {

                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Medicine not found: " + medicineId
                );
            }

            List<Batch> batches =
                    batchRepository.findAvailableBatches(
                            medicineId, today
                    );

            for (Batch batch : batches) {

                if (remainingQuantity == 0) {
                    break;
                }

                if (batch.getExpiryDate().isBefore(today)
                        || batch.getQuantity() <= 0) {
                    continue;
                }

                int quantityToSell = (int) Math.min(
                        remainingQuantity,
                        batch.getQuantity()
                );

                BigDecimal unitPrice = batch.getPrice();

                BigDecimal subtotal = unitPrice.multiply(
                        BigDecimal.valueOf(quantityToSell)
                );

                batch.setQuantity(
                        batch.getQuantity() - quantityToSell
                );

                batchRepository.save(batch);

                SaleDetails details = new SaleDetails();

                details.setBatch(batch);
                details.setQuantity(quantityToSell);
                details.setUnitPrice(unitPrice);
                details.setSubtotal(subtotal);

                detailsList.add(details);

                totalAmount = totalAmount.add(subtotal);

                remainingQuantity -= quantityToSell;
            }

            if (remainingQuantity > 0) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Insufficient non-expired stock for medicine: "
                                + medicineId
                );
            }
        }

        if (totalAmount.compareTo(
                new BigDecimal("9999999999.99")) > 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Sale amount exceeds supported limit"
            );
        }

        Sale sale = new Sale();

        sale.setSaleDate(now);
        sale.setTotalAmount(totalAmount);

        Sale savedSale = saleRepository.save(sale);

        for (SaleDetails details : detailsList) {

            details.setSale(savedSale);
        }

        saleDetailsRepository.saveAll(detailsList);

        return toResponse(savedSale, detailsList);
    }

    @Transactional(readOnly = true)
    public SaleResponse getSaleById(Long saleId) {

        Sale sale = saleRepository.findById(saleId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Sale not found"
                ));

        List<SaleDetails> details =
                saleDetailsRepository.findBySale_Id(saleId);

        return toResponse(sale, details);
    }

    private SaleResponse toResponse(
            Sale sale, List<SaleDetails> details) {

        List<SaleResponse.Item> items = details.stream()
                .map(detail -> new SaleResponse.Item(
                        detail.getBatch().getMedicine().getId(),
                        detail.getBatch().getMedicine().getName(),
                        detail.getBatch().getId(),
                        detail.getBatch().getBatchNumber(),
                        detail.getQuantity(),
                        detail.getUnitPrice(),
                        detail.getSubtotal()
                ))
                .toList();

        return new SaleResponse(
                sale.getId(),
                sale.getSaleDate(),
                sale.getTotalAmount(),
                items
        );
    }
}