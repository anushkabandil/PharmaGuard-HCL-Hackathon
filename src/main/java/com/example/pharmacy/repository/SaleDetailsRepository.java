package com.example.pharmacy.repository;

import com.example.pharmacy.entity.SaleDetails;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SaleDetailsRepository
        extends JpaRepository<SaleDetails, Long> {

    List<SaleDetails> findBySale_Id(Long saleId);

    List<SaleDetails> findByBatch_Id(Long batchId);

    @Query("""
            SELECT COALESCE(SUM(sd.quantity), 0)
            FROM SaleDetails sd
            WHERE sd.sale.saleDate >= :startDate
            AND sd.sale.saleDate < :endDate
            """)
    Long calculateTotalQuantitySold(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );
}