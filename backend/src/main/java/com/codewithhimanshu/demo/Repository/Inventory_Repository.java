package com.codewithhimanshu.demo.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.codewithhimanshu.demo.Entity.Inventory_t;

import java.util.List;
import java.util.Optional;

@Repository
public interface Inventory_Repository extends JpaRepository<Inventory_t, Long> {

	List<Inventory_t> findByAccountId(Long accountId);

	List<Inventory_t> findBySkuCode(String skuCode);

	List<Inventory_t> findByOrgIdAndAccountId(Long orgId, Long accountId);

	List<Inventory_t> findByItemIdAndAccountId(Long itemId, Long accountId);

	// Product-master-level query (new)
	List<Inventory_t> findByProductMasterIdAndAccountId(Integer productMasterId, Long accountId);

	Optional<Inventory_t> findByOrgIdAndItemIdAndBatchIdAndAccountId(Long orgId, Long itemId, String batchId,
			Long accountId);

	List<Inventory_t> findAllByOrgIdAndItemIdAndBatchIdAndAccountId(Long orgId, Long itemId, String batchId,
			Long accountId);

	// Warehouse-level stock
	List<Inventory_t> findByWarehouseIdAndAccountId(Integer warehouseId, Long accountId);

	// Rack-level
	List<Inventory_t> findByRackIdAndAccountId(Integer rackId, Long accountId);

	// Bin-level
	List<Inventory_t> findByBinIdAndAccountId(Integer binId, Long accountId);

	@Query("SELECT SUM(i.qty) FROM Inventory_t i WHERE i.itemId = :itemId AND i.accountId = :accountId")
	Double getTotalQtyByItem(@Param("itemId") Long itemId, @Param("accountId") Long accountId);

	@Query("SELECT SUM(i.qty) FROM Inventory_t i WHERE i.warehouseId = :warehouseId AND i.accountId = :accountId")
	Double getTotalQtyByWarehouse(@Param("warehouseId") Integer warehouseId, @Param("accountId") Long accountId);

	// Dead-stock check
	@Query("SELECT i FROM Inventory_t i WHERE i.accountId = :accountId AND i.qty = 0 AND i.status = 'ACTIVE'")
	List<Inventory_t> findDeadStock(@Param("accountId") Long accountId);
}