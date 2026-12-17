package com.example.pharmacy.repository;

import com.example.pharmacy.entity.Batch;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface BatchRepository extends JpaRepository<Batch, Long> {

    List<Batch> findByMedicine_Id(Long medicineId);

    boolean existsByMedicine_IdAndBatchNumber(
            Long medicineId, String batchNumber
    );

    List<Batch> findByExpiryDateBefore(LocalDate date);

    List<Batch> findByExpiryDateBetweenAndQuantityGreaterThan(
            LocalDate startDate,
            LocalDate endDate,
            int quantity
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT b FROM Batch b
        WHERE b.medicine.id = :medicineId
        AND b.quantity > 0
        AND b.expiryDate >= :today
        ORDER BY b.expiryDate ASC, b.id ASC
        """)
    List<Batch> findAvailableBatches(
            @Param("medicineId") Long medicineId,
            @Param("today") LocalDate today
    );
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Batch b WHERE b.id = :id")
    Optional<Batch> findByIdForUpdate(@Param("id") Long id);
}