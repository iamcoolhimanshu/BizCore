package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.StockExpiryTracker;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface StockExpiryTrackerRepository extends JpaRepository<StockExpiryTracker, Long> {
	List<StockExpiryTracker> findByAccountId(Long accountId);

	@Query("SELECT s FROM StockExpiryTracker s WHERE s.accountId = :accountId "
			+ "AND s.expiryDate <= :cutoff AND s.status = 'ACTIVE'")
	List<StockExpiryTracker> findExpiringBefore(@Param("accountId") Long accountId, @Param("cutoff") LocalDate cutoff);

	@Query("SELECT s FROM StockExpiryTracker s WHERE s.accountId = :accountId "
			+ "AND s.expiryDate < :today AND s.status = 'ACTIVE'")
	List<StockExpiryTracker> findExpired(@Param("accountId") Long accountId, @Param("today") LocalDate today);

	List<StockExpiryTracker> findByBatchNoAndAccountId(String batchNo, Long accountId);

	List<StockExpiryTracker> findByStatus(String string);
}