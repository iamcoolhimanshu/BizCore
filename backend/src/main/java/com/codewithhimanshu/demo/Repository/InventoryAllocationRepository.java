package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.InventoryAllocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface InventoryAllocationRepository extends JpaRepository<InventoryAllocation, Long> {

	List<InventoryAllocation> findByAccountId(Long accountId);

	List<InventoryAllocation> findByWarehouseId(Integer warehouseId);

	List<InventoryAllocation> findByWarehouseIdAndRackId(Integer warehouseId, Integer rackId);

	List<InventoryAllocation> findByWarehouseIdAndBinId(Integer warehouseId, Integer binId);

	List<InventoryAllocation> findByProductId(Long productId);

	List<InventoryAllocation> findByInventoryId(Long inventoryId);

	Optional<InventoryAllocation> findByInventoryIdAndWarehouseIdAndRackIdAndBinIdAndBatchNo(Long inventoryId,
			Integer warehouseId, Integer rackId, Integer binId, String batchNo);

	@Query("SELECT a FROM InventoryAllocation a WHERE a.accountId = :accountId "
			+ "AND a.expiryDate IS NOT NULL AND a.expiryDate <= :cutoff AND a.status = 'ACTIVE'")
	List<InventoryAllocation> findExpiringSoon(@Param("accountId") Long accountId, @Param("cutoff") LocalDate cutoff);

	@Query("SELECT a FROM InventoryAllocation a WHERE a.accountId = :accountId "
			+ "AND a.availableQty = 0 AND a.status = 'ACTIVE'")
	List<InventoryAllocation> findDeadStock(@Param("accountId") Long accountId);

	@Query("SELECT a FROM InventoryAllocation a WHERE a.availableQty > 0 AND a.status = 'ACTIVE' "
			+ "AND a.createdAt < :cutoff")
	List<InventoryAllocation> findDeadStockAll(@Param("cutoff") java.time.LocalDateTime cutoff);

	default List<InventoryAllocation> findDeadStockAll() {
		return findDeadStockAll(java.time.LocalDateTime.now().minusDays(90));
	}

	@Query("SELECT SUM(a.availableQty) FROM InventoryAllocation a "
			+ "WHERE a.warehouseId = :warehouseId AND a.accountId = :accountId")
	Double getTotalQtyByWarehouse(@Param("warehouseId") Integer warehouseId, @Param("accountId") Long accountId);
}