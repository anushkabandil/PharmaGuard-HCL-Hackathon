package com.example.pharmacy.repository;

import com.example.pharmacy.entity.Medicine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface MedicineRepository extends JpaRepository<Medicine, Long> {

    List<Medicine> findByNameContainingIgnoreCase(String name);

    List<Medicine> findByCategoryIgnoreCase(String category);

    @Query("""
            SELECT m FROM Medicine m
            WHERE (
                SELECT COALESCE(SUM(b.quantity), 0)
                FROM Batch b
                WHERE b.medicine = m
                AND b.expiryDate >= :today
            ) <= m.lowStockThreshold
            """)
    List<Medicine> findLowStockMedicines(
            @Param("today") LocalDate today
    );
}