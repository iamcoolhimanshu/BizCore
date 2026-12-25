package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.InventoryEscalation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface InventoryEscalationRepository extends JpaRepository<InventoryEscalation, Long> {

	List<InventoryEscalation> findByAccountIdAndStatus(Long accountId, String status);

	List<InventoryEscalation> findByAccountIdAndEscalationTypeAndStatus(Long accountId, String type, String status);

	List<InventoryEscalation> findByInventoryIdOrderByCreatedAtDesc(Long inventoryId);

	List<InventoryEscalation> findByAccountIdOrderByCreatedAtDesc(Long accountId);

	@Query("SELECT e FROM InventoryEscalation e WHERE e.accountId = :accountId AND e.status = 'OPEN' ORDER BY "
			+ "CASE e.severity WHEN 'CRITICAL' THEN 1 WHEN 'HIGH' THEN 2 WHEN 'MEDIUM' THEN 3 ELSE 4 END")
	List<InventoryEscalation> findOpenByAccountOrderBySeverity(@Param("accountId") Long accountId);

	@Query("SELECT e FROM InventoryEscalation e WHERE e.accountId = :accountId AND e.status = 'RESOLVED' AND e.resolvedAt >= :since")
	List<InventoryEscalation> findResolvedSince(@Param("accountId") Long accountId,
			@Param("since") LocalDateTime since);
}