package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.StockRecommendation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StockRecommendationRepository extends JpaRepository<StockRecommendation, Long> {

	List<StockRecommendation> findByAccountIdAndStatus(Long accountId, String status);

	List<StockRecommendation> findByAccountIdAndWarehouseId(Long accountId, Integer warehouseId);

	List<StockRecommendation> findByInventoryIdAndStatus(Long inventoryId, String status);

	List<StockRecommendation> findByAccountIdOrderByCreatedAtDesc(Long accountId);

	@Query("SELECT r FROM StockRecommendation r WHERE r.accountId = :accountId AND r.status = 'OPEN' ORDER BY r.createdAt DESC")
	List<StockRecommendation> findOpenByAccount(@Param("accountId") Long accountId);
}